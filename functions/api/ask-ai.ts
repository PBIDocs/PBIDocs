import type { D1Database } from '../_lib/types';
import { checkUsage, limitMessage, recordUsage, type UsageCheck } from '../_lib/usage';

interface Env {
  DB: D1Database;
  ANTHROPIC_API_KEY: string;
  ANTHROPIC_MODEL?: string;
  COOKIE_SIGNING_SECRET?: string;
}

interface RequestContext {
  request: Request;
  env: Env;
}

const MAX_MESSAGE_LENGTH = 500;
const MAX_MESSAGES = 20;
const DEFAULT_MODEL = 'claude-sonnet-5';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

function json(body: unknown, status: number, extraHeaders?: HeadersInit): Response {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  if (extraHeaders) {
    for (const [key, value] of new Headers(extraHeaders)) headers.append(key, value);
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function isValidMessage(value: unknown): value is ChatMessage {
  return (
    typeof value === 'object' &&
    value !== null &&
    ((value as ChatMessage).role === 'user' || (value as ChatMessage).role === 'assistant') &&
    typeof (value as ChatMessage).content === 'string' &&
    (value as ChatMessage).content.length > 0 &&
    (value as ChatMessage).content.length <= MAX_MESSAGE_LENGTH
  );
}

export async function onRequestPost({ request, env }: RequestContext): Promise<Response> {
  let messages: unknown;
  let pageTitle: unknown;
  try {
    const body = (await request.json()) as { messages?: unknown; pageTitle?: unknown };
    messages = body?.messages;
    pageTitle = body?.pageTitle;
  } catch {
    return json({ error: 'Invalid request body.' }, 400);
  }

  if (typeof pageTitle !== 'string' || pageTitle.trim().length === 0 || pageTitle.length > 200) {
    return json({ error: 'Invalid page.' }, 400);
  }

  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    return json({ error: 'Invalid conversation.' }, 400);
  }
  if (!messages.every(isValidMessage)) {
    return json({ error: 'Invalid message in conversation.' }, 400);
  }

  let usage: UsageCheck;
  try {
    usage = await checkUsage(request, env, 'ask_ai_usage');
  } catch {
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
  const { setCookieHeader } = usage;

  if (usage.used >= usage.limit) {
    return json({ error: limitMessage(usage, 'questions') }, 429, setCookieHeader);
  }

  const systemPrompt = `You are a concise Power BI expert helping a user who is reading the pbidocs.com documentation page titled "${pageTitle}". Keep answers short, practical, and specific to Power BI, DAX, and Power Query. Use backticks for formulas and function names.`;

  let reply: string;
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: env.ANTHROPIC_MODEL ?? DEFAULT_MODEL,
        // Room for the model's thinking as well as the answer: only tokens used are billed.
        // The system prompt keeps answers short.
        max_tokens: 2000,
        system: systemPrompt,
        messages,
      }),
    });

    if (!res.ok) {
      console.error('ask-ai: Anthropic API', res.status, (await res.text()).slice(0, 300));
      return json(
        { error: 'Ask AI is temporarily unavailable. Please try again shortly.' },
        500,
        setCookieHeader,
      );
    }

    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    reply = data.content?.find((block) => block.type === 'text')?.text ?? '';
  } catch {
    return json(
      { error: 'Ask AI is temporarily unavailable. Please try again shortly.' },
      500,
      setCookieHeader,
    );
  }

  if (!reply) {
    return json({ error: 'Something went wrong. Please try again.' }, 500, setCookieHeader);
  }

  await recordUsage(env, 'ask_ai_usage', usage.clientId);

  return json(
    {
      reply,
      remaining: Math.max(0, usage.limit - usage.used - 1),
      isSubscriber: usage.isSubscriber,
    },
    200,
    setCookieHeader,
  );
}
