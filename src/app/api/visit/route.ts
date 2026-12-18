import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { apiError, identity, rateLimit, sameOrigin, withIdentity } from "@/lib/http";
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  try {
    if (!await rateLimit(request, "visit", 120)) return new NextResponse(null, { status: 429 });
    const body = await request.json();
    const ids = identity(request);
    const locale = body.locale === "ar" ? "ar" : "en";
    let referrer = "";
    try { referrer = new URL(String(body.referrer)).hostname.slice(0, 200); } catch { /* direct visit */ }
    const agent = request.headers.get("user-agent") || "";
    const device = /mobile|android|iphone/i.test(agent) ? "mobile" : /ipad|tablet/i.test(agent) ? "tablet" : "desktop";
    await query(`INSERT INTO portfolio_events (kind,visitor_id,session_id,locale,page,referrer,device) VALUES ('visit',$1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING`, [ids.visitor, ids.session, locale, `/${locale}`, referrer, device]);
    return withIdentity(NextResponse.json({ ok: true }), ids, request);
  } catch (error) { return apiError(error); }
}
