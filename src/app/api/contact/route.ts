import { profile } from "@/content/profile";

const subject = "Portfolio enquiry";
const recent = new Map<string, number>();

function failure(status: number, reason: string) {
  return Response.json({ success: false, reason }, { status });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = URL.parse(origin ?? "")?.host;
  if (!origin || !host || ![new URL(request.url).host, request.headers.get("host"),
      process.env.CODEX_PREVIEW_HOST].includes(host)) {
    return failure(403, "origin");
  }
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json" ||
      Number(request.headers.get("content-length")) > 24000) {
    return failure(400, "invalid");
  }
  const data = await request.json().catch(() => null);
  const field = (key: string) => typeof data?.[key] === "string" ? data[key].trim() : "";
  const name = field("name"), email = field("email"), message = field("message");
  if (field("_honey") || !name || name.length > 100 || /[\r\n]/.test(name) ||
      !message || message.length > 3000 || email.length > 254 ||
      !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
    return failure(400, "invalid");
  }

  // Best-effort throttling per running instance. Never log the message or address.
  const now = Date.now();
  const client = request.headers.get("x-vercel-forwarded-for") || "local";
  for (const [key, expires] of recent) if (expires <= now) recent.delete(key);
  if (recent.has(client) || recent.size >= 2000) return failure(429, "busy");
  recent.set(client, now + 15000);

  const key = process.env.RESEND_API_KEY;
  const sender = process.env.CONTACT_FROM;
  if (!key || !sender) return failure(503, "unavailable");
  const payload = {
    from: sender, to: [profile.email], reply_to: email, subject,
    text: `${name} <${email}>\n\n${message}`,
  };
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload), redirect: "error",
      signal: AbortSignal.timeout(20000), cache: "no-store",
    });
    const result = await response.json().catch(() => null);
    if (response.status === 429) return failure(429, "busy");
    if (!response.ok || !result?.id) return failure(502, "unconfirmed");
    return Response.json({ success: true });
  } catch {
    // Never retry after a timeout. The provider may have accepted the message.
    return failure(504, "unconfirmed");
  }
}
