import "server-only";
import { createHmac, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { query } from "./db";

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin || origin === process.env.APP_URL;
}
export async function rateLimit(request: Request, scope: string, limit: number) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const hash = createHmac("sha256", process.env.ANALYTICS_SECRET!).update(`${scope}:${ip}`).digest("hex");
  const rows = await query(`INSERT INTO portfolio_limits (key, hits, reset_at) VALUES ($1, 1, now() + interval '1 hour')
    ON CONFLICT (key) DO UPDATE SET hits = CASE WHEN portfolio_limits.reset_at < now() THEN 1 ELSE portfolio_limits.hits + 1 END,
    reset_at = CASE WHEN portfolio_limits.reset_at < now() THEN now() + interval '1 hour' ELSE portfolio_limits.reset_at END RETURNING hits`, [hash]);
  return Number(rows[0].hits) <= limit;
}
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function identity(request: NextRequest) {
  const visitor = request.cookies.get("portfolio_visitor")?.value;
  const session = request.cookies.get("portfolio_session")?.value;
  return { visitor: visitor && uuid.test(visitor) ? visitor : randomUUID(), session: session && uuid.test(session) ? session : randomUUID() };
}
export function withIdentity(response: NextResponse, ids: ReturnType<typeof identity>, request: Request) {
  const options = { httpOnly: true, sameSite: "lax" as const, secure: new URL(request.url).protocol === "https:", path: "/" };
  response.cookies.set("portfolio_visitor", ids.visitor, { ...options, maxAge: 60 * 60 * 24 * 365 });
  response.cookies.set("portfolio_session", ids.session, { ...options, maxAge: 60 * 30 });
  return response;
}
export function apiError(error: unknown) {
  console.error("Portfolio API request failed", error instanceof Error ? error.message.replace(/postgres(?:ql)?:\/\/[^\s]+/g, "[redacted]") : "Unknown error");
  return NextResponse.json({ error: "Service temporarily unavailable. Please try again shortly." }, { status: 503 });
}
