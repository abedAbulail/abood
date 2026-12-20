import "server-only";
import { query } from "./db";

export async function getDashboard() {
  const [totals, days, visitors, messages, ratings, devices, aboutVisitors] = await Promise.all([
    query(`SELECT count(*) FILTER (WHERE kind='visit')::int AS visits, count(DISTINCT visitor_id) FILTER (WHERE kind='visit')::int AS visitors,
      count(*) FILTER (WHERE kind='download')::int AS downloads,
      (SELECT count(*)::int FROM portfolio_messages) AS messages,
      (SELECT count(*)::int FROM portfolio_messages WHERE NOT is_read) AS unread,
      (SELECT round(avg(score),1)::float FROM portfolio_ratings) AS rating,
      (SELECT count(*)::int FROM portfolio_ratings) AS ratings FROM portfolio_events`),
    query(`SELECT to_char(day, 'Mon DD') AS day,
      count(e.id) FILTER (WHERE e.kind='visit')::int AS visits, count(e.id) FILTER (WHERE e.kind='download')::int AS downloads
      FROM generate_series(date_trunc('day', now()) - interval '13 days', date_trunc('day', now()), interval '1 day') AS day
      LEFT JOIN portfolio_events e ON e.created_at >= day AND e.created_at < day + interval '1 day'
      GROUP BY day ORDER BY day`),
    query(`SELECT id, left(visitor_id::text,8) AS visitor, device, locale, referrer, created_at FROM portfolio_events WHERE kind='visit' ORDER BY created_at DESC LIMIT 50`),
    query("SELECT * FROM portfolio_messages ORDER BY created_at DESC LIMIT 100"),
    query("SELECT id,score,comment,locale,created_at FROM portfolio_ratings ORDER BY created_at DESC LIMIT 100"),
    query("SELECT device, count(*)::int AS count FROM portfolio_events WHERE kind='visit' GROUP BY device ORDER BY count DESC"),
    query(`SELECT visitor_id::text AS id, coalesce(name,'Anonymous') AS name, locale,
      question_answers, would_you_rather_answers, similarity, hire_clicks, compliment_clicks, page_visits,
      created_at, updated_at FROM portfolio_about_visitors ORDER BY updated_at DESC LIMIT 200`)
  ]);
  return { totals: totals[0], days, visitors, messages, ratings, devices, aboutVisitors, aiEnabled: process.env.ENABLE_AI_GATEWAY === "true" };
}
