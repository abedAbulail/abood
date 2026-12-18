import { timingSafeEqual } from "node:crypto";
import { Pool } from "pg";
import { attachDatabasePool } from "@neon/functions";

const originSecret = process.env.ORIGIN_SECRET;
if (!originSecret) throw new Error("ORIGIN_SECRET is required");
const expected = Buffer.from(originSecret);
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
attachDatabasePool(pool);

export default {
  async fetch(request: Request): Promise<Response> {
    const received = Buffer.from(request.headers.get("x-secret") || "");
    if (received.length !== expected.length || !timingSafeEqual(received, expected)) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (request.method === "GET") {
      await pool.query("SELECT 1");
      return Response.json({ ok: true, database: "connected", aiConfigured: Boolean(process.env.NEON_AI_GATEWAY_TOKEN) });
    }
    if (request.method !== "POST") return new Response(null, { status: 405 });
    if (!process.env.NEON_AI_GATEWAY_TOKEN || !process.env.NEON_AI_GATEWAY_BASE_URL) return Response.json({ error: "AI insights need a paid Neon plan and AI Gateway credits." }, { status: 503 });
    try {
      const { rows } = await pool.query(`SELECT (SELECT count(*) FROM portfolio_events WHERE kind='visit') AS visits,
        (SELECT count(*) FROM portfolio_events WHERE kind='download') AS downloads,
        (SELECT count(*) FROM portfolio_messages) AS messages,
        (SELECT round(avg(score),1) FROM portfolio_ratings) AS rating`);
      const modelsResponse = await fetch(`${process.env.NEON_AI_GATEWAY_BASE_URL}/v1/models`, { headers: { Authorization: `Bearer ${process.env.NEON_AI_GATEWAY_TOKEN}` }, signal: AbortSignal.timeout(20000) });
      if (!modelsResponse.ok) return Response.json({ error: "AI Gateway is unavailable. Check the Neon plan and credits." }, { status: 503 });
      const models = await modelsResponse.json() as { data: { id: string; enabled: boolean }[] };
      const enabled = models.data.filter(model => model.enabled);
      const model = enabled.find(model => /haiku|mini|flash/.test(model.id)) || enabled[0];
      if (!model) return Response.json({ error: "No AI models enabled. Upgrade Neon and add AI Gateway credits." }, { status: 503 });
      const result = await fetch(`${process.env.NEON_AI_GATEWAY_BASE_URL}/v1/chat/completions`, {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.NEON_AI_GATEWAY_TOKEN}` },
        body: JSON.stringify({ model: model.id, max_tokens: 350, messages: [
          { role: "system", content: "You help a portfolio owner understand aggregate analytics. Give 3 short practical insights in English. Distinguish counts from inferred trends. Never invent comparisons or metrics. Note if sample size is small. No visitor personal data is provided." },
          { role: "user", content: JSON.stringify(rows[0]) }
        ] }), signal: AbortSignal.timeout(60000)
      });
      if (!result.ok) return Response.json({ error: "AI request failed. Check your gateway plan and credits." }, { status: 503 });
      const data = await result.json() as { choices?: { message: { content: string } }[] };
      return Response.json({ summary: data.choices?.[0]?.message.content || "No insights available." });
    } catch { return Response.json({ error: "Insights are temporarily unavailable." }, { status: 503 }); }
  }
};
