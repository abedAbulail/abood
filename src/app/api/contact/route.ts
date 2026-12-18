import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { apiError, rateLimit, sameOrigin } from "@/lib/http";
const schema = z.object({ name: z.string().trim().min(2).max(100), email: z.email().max(254), subject: z.string().trim().min(2).max(150), message: z.string().trim().min(10).max(5000), locale: z.enum(["en", "ar"]), website: z.string().max(0).optional() });
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  try {
    const body = schema.safeParse(await request.json());
    if (!body.success) return NextResponse.json({ error: "Please check your details. Message must contain 10–5,000 characters." }, { status: 400 });
    if (!await rateLimit(request, "contact", 5)) return NextResponse.json({ error: "Too many messages. Please try again in an hour." }, { status: 429 });
    const { name, email, subject, message, locale } = body.data;
    await query("INSERT INTO portfolio_messages (name,email,subject,message,locale) VALUES ($1,$2,$3,$4,$5)", [name,email,subject,message,locale]);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) { return apiError(error); }
}
