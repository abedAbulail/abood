import { NextRequest, NextResponse } from "next/server";
import { getCV } from "@/lib/storage";
import { query } from "@/lib/db";
import { apiError, identity, rateLimit, withIdentity } from "@/lib/http";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  try {
    if (!await rateLimit(request, "download", 30)) return NextResponse.json({ error: "Please try again in an hour." }, { status: 429 });
    const bytes = await getCV();
    const ids = identity(request);
    await query("INSERT INTO portfolio_events (kind,visitor_id,session_id,locale) VALUES ('download',$1,$2,$3)", [ids.visitor,ids.session,request.nextUrl.searchParams.get("lang") === "ar" ? "ar" : "en"]);
    return withIdentity(new NextResponse(new Uint8Array(bytes), { headers: { "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="Abdulrahman-Abulail-CV.pdf"', "Cache-Control": "no-store", "Content-Length": String(bytes.length) } }), ids, request);
  } catch (error) { return apiError(error); }
}
