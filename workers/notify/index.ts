// Deploy: cd workers/notify && npx wrangler deploy (its wrangler.toml is gitignored:
// name = "pbidocs-notify", main = "index.ts", workers_dev = false, [[send_email]] name = "EMAIL").
// Recipient: secret NOTIFY_TO (a verified Email Routing destination).
// Pages project pbidocs needs a service binding NOTIFY -> pbidocs-notify (set in the dashboard).
import { EmailMessage } from "cloudflare:email";

interface Env {
  EMAIL: { send(message: EmailMessage): Promise<void> };
  NOTIFY_TO: string;
}

const FROM = "alerts@pbidocs.com";

function clean(value: unknown, max: number): string {
  return String(value ?? "").replace(/[\r\n]+/g, " ").slice(0, max);
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
    if (!env.NOTIFY_TO) return new Response("NOTIFY_TO not set", { status: 500 });

    const body = (await request.json().catch(() => ({}))) as { subject?: unknown; text?: unknown };
    const subject = clean(body.subject, 200) || "PBIDocs alert";
    const text = String(body.text ?? "").slice(0, 5000);

    const raw = [
      `From: PBIDocs alerts <${FROM}>`,
      `To: ${env.NOTIFY_TO}`,
      `Subject: ${subject}`,
      `Message-ID: <${crypto.randomUUID()}@pbidocs.com>`,
      `Date: ${new Date().toUTCString()}`,
      "MIME-Version: 1.0",
      'Content-Type: text/plain; charset="utf-8"',
      "Content-Transfer-Encoding: 8bit",
      "",
      text,
    ].join("\r\n");

    await env.EMAIL.send(new EmailMessage(FROM, env.NOTIFY_TO, raw));
    return new Response("sent");
  },
};

export default worker;
