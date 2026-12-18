import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { apiError, identity, rateLimit, sameOrigin, withIdentity } from "@/lib/http";
const schema = z.object({ score: z.number().int().min(1).max(5), comment: z.string().trim().max(1000), locale: z.enum(["en", "ar"]) });
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  try {
    const body = schema.safeParse(await request.json());
    if (!body.success) return NextResponse.json({ error: "Choose a rating from 1 to 5." }, { status: 400 });
    if (!await rateLimit(request, "rating", 3)) return NextResponse.json({ error: "Please try again in an hour." }, { status: 429 });
    const ids = identity(request);
    await query(`INSERT INTO portfolio_ratings (visitor_id,score,comment,locale) VALUES ($1,$2,$3,$4)
      ON CONFLICT (visitor_id) DO UPDATE SET score = EXCLUDED.score, comment = EXCLUDED.comment, locale = EXCLUDED.locale, created_at = now()`, [ids.visitor,body.data.score,body.data.comment,body.data.locale]);
    return withIdentity(NextResponse.json({ ok: true }), ids, request);
  } catch (error) { return apiError(error); }
}
