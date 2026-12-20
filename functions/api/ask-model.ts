import Anthropic from '@anthropic-ai/sdk';
import type { D1Database } from '../_lib/types';
import { checkUsage, limitMessage, recordUsage, type UsageCheck } from '../_lib/usage';

// "Ask about your model": questions answered against an outline of the user's
// own model (tables, columns, relationships, measures), built in the browser
// from their .vpax by lib/model-context.ts. Counts toward the Ask AI allowance.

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

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// Must match MAX_CONTEXT_LENGTH in lib/model-context.ts.
const MAX_CONTEXT_LENGTH = 90_000;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_REPLY_LENGTH = 8000;
const MAX_MESSAGES = 20;
const DEFAULT_MODEL = 'claude-sonnet-5';

const INSTRUCTIONS = `You are a Power BI expert answering questions about one specific Power BI semantic model. Its outline (tables, columns, relationships, measures and their DAX) follows, taken from a VertiPaq Analyzer export. You can't see any data rows.

- Answer from this model: use its real table, column and measure names, quoted the DAX way ('Table'[Column], [Measure]).
- When you write DAX, write it for this model and put it in a \`\`\`dax code block.
- If the answer depends on something the outline doesn't show (data values, report visuals, filters on a page, Power Query steps), say so and say what to check.
- Never invent tables, columns or measures that aren't in the outline. If something the user names isn't there, say so.
- Keep answers short and practical: lead with the answer, then the why. Plain text with short lists; no headings.`;

function json(body: unknown, status: number, extraHeaders?: HeadersInit): Response {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  if (extraHeaders) {
    for (const [key, value] of new Headers(extraHeaders)) headers.append(key, value);
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function isValidMessage(value: unknown): value is ChatMessage {
  const m = value as ChatMessage;
  if (typeof value !== 'object' || value === null || typeof m.content !== 'string' || !m.content.length) return false;
  if (m.role === 'user') return m.content.length <= MAX_MESSAGE_LENGTH;
  return m.role === 'assistant' && m.content.length <= MAX_REPLY_LENGTH;
}

export async function onRequestPost({ request, env }: RequestContext): Promise<Response> {
  let body: { modelName?: unknown; context?: unknown; messages?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return json({ error: 'Invalid request body.' }, 400);
  }

  const { modelName, context, messages } = body ?? {};
  if (typeof modelName !== 'string' || modelName.length > 200) {
    return json({ error: 'Invalid model.' }, 400);
  }
  if (typeof context !== 'string' || !context.trim() || context.length > MAX_CONTEXT_LENGTH) {
    return json({ error: 'The model outline is missing or too large.' }, 400);
  }
  if (!Array.isArray(messages) || !messages.length || messages.length > MAX_MESSAGES) {
    return json({ error: 'Start a new conversation: this one is too long.' }, 400);
  }
  if (!messages.every(isValidMessage) || messages[messages.length - 1].role !== 'user') {
    return json({ error: `Keep each question under ${MAX_MESSAGE_LENGTH} characters.` }, 400);
  }

  let usage: UsageCheck;
  try {
    usage = await checkUsage(request, env, 'ask_ai_usage');
  } catch {
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
  const { setCookieHeader } = usage;
  if (usage.used >= usage.limit) {
    return json({ error: limitMessage(usage, 'questions'), limited: true }, 429, setCookieHeader);
  }

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  let reply = '';
  try {
    const response = await client.messages.create({
      model: env.ANTHROPIC_MODEL ?? DEFAULT_MODEL,
      max_tokens: 2000,
      output_config: { effort: 'low' },
      system: [
        { type: 'text', text: INSTRUCTIONS },
        {
          type: 'text',
          text: `# Model: ${modelName || 'Untitled'}\n\n${context}`,
          // Follow-up questions about the same model reuse the cached outline.
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: messages as ChatMessage[],
    });

    if (response.stop_reason === 'refusal') {
      return json({ error: "That question couldn't be answered. Try rephrasing it." }, 422, setCookieHeader);
    }
    for (const block of response.content) {
      if (block.type === 'text') reply += block.text;
    }
    if (response.stop_reason === 'max_tokens') reply += '\n\n(Answer cut short. Ask for the rest.)';
  } catch (err) {
    console.error('ask-model', err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err);
    return json({ error: 'Ask about your model is unavailable right now. Try again shortly.' }, 500, setCookieHeader);
  }

  reply = reply.trim();
  if (!reply) {
    return json({ error: 'Something went wrong. Please try again.' }, 500, setCookieHeader);
  }

  await recordUsage(env, 'ask_ai_usage', usage.clientId);

  return json(
    { reply, remaining: Math.max(0, usage.limit - usage.used - 1), isSubscriber: usage.isSubscriber },
    200,
    setCookieHeader,
  );
}
