import { createRealtime, rawSql } from "@neon/realtime/server";
import { getAdmin } from "@/lib/auth";
import { apiError } from "@/lib/http";
export async function GET() {
  try {
    const admin = await getAdmin();
    if (!admin) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (!process.env.NEON_REALTIME_SECRET || !process.env.NEON_REALTIME_URL) return Response.json({ error: "Live updates not configured" }, { status: 503 });
    const db = new URL(process.env.DATABASE_URL!).pathname.slice(1);
    const realtime = createRealtime({ secret: process.env.NEON_REALTIME_SECRET, db });
    // Recheck access in the live query so removing an admin also removes their results.
    const sealed = await realtime.seal({ query: rawSql(`SELECT 'events' AS id, count(*)::text AS version FROM portfolio_events WHERE EXISTS (SELECT 1 FROM portfolio_admins WHERE user_id=$1)
      UNION ALL SELECT 'messages' AS id, (count(*)::text || ':' || count(*) FILTER (WHERE is_read)::text) AS version FROM portfolio_messages WHERE EXISTS (SELECT 1 FROM portfolio_admins WHERE user_id=$1)
      UNION ALL SELECT 'ratings' AS id, (count(*)::text || ':' || coalesce(sum(score),0)::text || ':' || coalesce(max(created_at)::text,'')) AS version FROM portfolio_ratings WHERE EXISTS (SELECT 1 FROM portfolio_admins WHERE user_id=$1)
      UNION ALL SELECT 'about' AS id, (count(*)::text || ':' || coalesce(max(updated_at)::text,'')) AS version FROM portfolio_about_visitors WHERE EXISTS (SELECT 1 FROM portfolio_admins WHERE user_id=$1)`, [admin.id]) });
    return Response.json({ sealed, url: process.env.NEON_REALTIME_URL }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return apiError(error); }
}
