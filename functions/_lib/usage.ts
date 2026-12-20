import type { D1Database } from './types';
import { checkSubscriber } from './subscriber';

// Free: 5 requests a day per tool, counted per (hashed) IP.
// Pro: 1,000 requests a calendar month across every AI tool, counted per
// Stripe customer, so the cap holds whichever network they're on.
export const FREE_LIMIT_PER_DAY = 5;
export const PRO_LIMIT_PER_MONTH = 1000;

// Every table that counts toward the Pro monthly allowance.
const USAGE_TABLES = ['ask_ai_usage', 'dax_builder_usage'] as const;
export type UsageTable = (typeof USAGE_TABLES)[number];

export interface UsageCheck {
  isSubscriber: boolean;
  clientId: string;
  limit: number;
  used: number;
  setCookieHeader?: Record<string, string>;
}

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Works out who is asking and how much of their allowance is used. Throws if D1 fails. */
export async function checkUsage(
  request: Request,
  env: { DB: D1Database; COOKIE_SIGNING_SECRET?: string },
  table: UsageTable,
): Promise<UsageCheck> {
  const subscriber = await checkSubscriber(request, env);
  const setCookieHeader = subscriber.setCookieHeader ? { 'Set-Cookie': subscriber.setCookieHeader } : undefined;

  if (subscriber.isSubscriber && subscriber.customerId) {
    const clientId = await sha256Hex('sub:' + subscriber.customerId);
    const union = USAGE_TABLES.map(
      (t) => `SELECT COUNT(*) AS n FROM ${t} WHERE client_id = ?1 AND created_at >= datetime('now', 'start of month')`,
    ).join(' UNION ALL ');
    const row = await env.DB.prepare(`SELECT SUM(n) AS count FROM (${union})`)
      .bind(clientId)
      .first<{ count: number }>();
    return { isSubscriber: true, clientId, limit: PRO_LIMIT_PER_MONTH, used: row?.count ?? 0, setCookieHeader };
  }

  const clientId = await sha256Hex(request.headers.get('CF-Connecting-IP') ?? 'unknown');
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS count FROM ${table} WHERE client_id = ? AND created_at >= datetime('now', '-1 day')`,
  )
    .bind(clientId)
    .first<{ count: number }>();
  return { isSubscriber: false, clientId, limit: FREE_LIMIT_PER_DAY, used: row?.count ?? 0, setCookieHeader };
}

export function limitMessage(usage: UsageCheck, noun = 'requests'): string {
  return usage.isSubscriber
    ? `You've used all ${usage.limit.toLocaleString('en-US')} Pro ${noun} this month. They reset on the 1st.`
    : `You've used all ${usage.limit} free ${noun} for today. Upgrade to Pro for more, or try again tomorrow.`;
}

export async function recordUsage(env: { DB: D1Database }, table: UsageTable, clientId: string): Promise<void> {
  try {
    await env.DB.prepare(`INSERT INTO ${table} (client_id) VALUES (?)`).bind(clientId).run();
  } catch {
    // Non-fatal: the reply is still returned even if usage logging fails.
  }
}
