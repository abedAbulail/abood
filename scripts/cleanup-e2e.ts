import { Pool } from "pg";
import { createHmac } from "node:crypto";
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
const client = await pool.connect();
try {
  await client.query("BEGIN");
  const events = await client.query(`DELETE FROM portfolio_events WHERE visitor_id IN (
    SELECT visitor_id FROM portfolio_ratings WHERE comment LIKE 'E2E verification %' OR comment LIKE 'E2E feedback %'
  )`);
  const ratings = await client.query("DELETE FROM portfolio_ratings WHERE comment LIKE 'E2E verification %' OR comment LIKE 'E2E feedback %'");
  const messages = await client.query("DELETE FROM portfolio_messages WHERE email='portfolio-e2e@example.com' AND name='E2E Verification' AND subject LIKE 'E2E verification %'");
  const keys = ["visit", "contact", "rating", "download"].flatMap(scope => ["local", "127.0.0.1", "::1"].map(ip => createHmac("sha256", process.env.ANALYTICS_SECRET!).update(`${scope}:${ip}`).digest("hex")));
  await client.query("DELETE FROM portfolio_limits WHERE key=ANY($1::text[])", [keys]);
  await client.query("COMMIT");
  console.log(`Removed only labeled E2E data: ${events.rowCount} events, ${ratings.rowCount} ratings, ${messages.rowCount} messages. Reset local test rate-limit buckets.`);
} catch(error) { await client.query("ROLLBACK"); throw error; }
finally { client.release(); await pool.end(); }
