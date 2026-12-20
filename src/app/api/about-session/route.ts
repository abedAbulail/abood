import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { apiError, identity, rateLimit, sameOrigin, withIdentity } from "@/lib/http";

const requestSchema = z.object({
  name: z.string().trim().max(80).nullable().optional(),
  locale: z.enum(["en", "ar"]),
  action: z.enum(["page_enter", "question_answer", "match_answer", "similarity", "hire_click", "compliment_click"]),
  details: z.record(z.string(), z.unknown()).optional(),
});

const questionAnswerSchema = z.object({
  questionId: z.number().int().min(0).max(49), question: z.string().trim().max(250),
  selected: z.string().trim().max(150), correct: z.string().trim().max(150), isCorrect: z.boolean(),
});
const matchAnswerSchema = z.object({
  questionId: z.number().int().min(0).max(4), chosen: z.string().trim().max(150),
  myChoice: z.string().trim().max(150), matched: z.boolean(),
});
const similaritySchema = z.object({ score: z.number().int().min(0).max(100) });

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  try {
    const parsed = requestSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Invalid About page activity." }, { status: 400 });
    if (!await rateLimit(request, "about-session", 240)) return NextResponse.json({ error: "Please try again later." }, { status: 429 });

    const input = parsed.data;
    const ids = identity(request);
    let questionAnswers: unknown[] = [];
    let matchAnswers: unknown[] = [];
    let similarity: number | null = null;
    let actionDetails: Record<string, unknown> = {};

    if (input.action === "question_answer") {
      const detail = questionAnswerSchema.safeParse(input.details);
      if (!detail.success) return NextResponse.json({ error: "Invalid answer details." }, { status: 400 });
      questionAnswers = [detail.data];
      actionDetails = detail.data;
    } else if (input.action === "match_answer") {
      const detail = matchAnswerSchema.safeParse(input.details);
      if (!detail.success) return NextResponse.json({ error: "Invalid match details." }, { status: 400 });
      matchAnswers = [detail.data];
      actionDetails = detail.data;
    } else if (input.action === "similarity") {
      const detail = similaritySchema.safeParse(input.details);
      if (!detail.success) return NextResponse.json({ error: "Invalid similarity score." }, { status: 400 });
      similarity = detail.data.score;
      actionDetails = detail.data;
    }

    const name = input.name?.trim() || null;
    const actionLog = [{ action: input.action, details: actionDetails, at: new Date().toISOString() }];
    await query(`INSERT INTO portfolio_about_visitors
      (visitor_id,name,locale,question_answers,would_you_rather_answers,similarity,hire_clicks,compliment_clicks,page_visits,actions)
      VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7,$8,$9,$10::jsonb)
      ON CONFLICT (visitor_id) DO UPDATE SET
        name = COALESCE(EXCLUDED.name, portfolio_about_visitors.name),
        locale = EXCLUDED.locale,
        question_answers = portfolio_about_visitors.question_answers || EXCLUDED.question_answers,
        would_you_rather_answers = portfolio_about_visitors.would_you_rather_answers || EXCLUDED.would_you_rather_answers,
        similarity = COALESCE(EXCLUDED.similarity, portfolio_about_visitors.similarity),
        hire_clicks = portfolio_about_visitors.hire_clicks + EXCLUDED.hire_clicks,
        compliment_clicks = portfolio_about_visitors.compliment_clicks + EXCLUDED.compliment_clicks,
        page_visits = portfolio_about_visitors.page_visits + EXCLUDED.page_visits,
        actions = portfolio_about_visitors.actions || EXCLUDED.actions,
        updated_at = now()`, [
      ids.visitor, name, input.locale, JSON.stringify(questionAnswers), JSON.stringify(matchAnswers), similarity,
      input.action === "hire_click" ? 1 : 0,
      input.action === "compliment_click" ? 1 : 0,
      input.action === "page_enter" ? 1 : 0,
      JSON.stringify(actionLog),
    ]);

    return withIdentity(NextResponse.json({ ok: true }), ids, request);
  } catch (error) { return apiError(error); }
}
