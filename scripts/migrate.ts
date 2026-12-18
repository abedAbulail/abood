import { Pool } from "pg";
import { readFile } from "node:fs/promises";

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");
const pool = new Pool({ connectionString, max: 1 });
try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS portfolio_admins (user_id text PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now());
    CREATE TABLE IF NOT EXISTS portfolio_events (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), kind text NOT NULL CHECK (kind IN ('visit','download')),
      visitor_id uuid NOT NULL, session_id uuid NOT NULL, locale text NOT NULL DEFAULT 'en',
      page text NOT NULL DEFAULT '/', referrer text NOT NULL DEFAULT '', device text NOT NULL DEFAULT 'desktop',
      created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS portfolio_visit_session ON portfolio_events (session_id) WHERE kind = 'visit';
    CREATE INDEX IF NOT EXISTS portfolio_events_date ON portfolio_events (created_at DESC);
    CREATE TABLE IF NOT EXISTS portfolio_messages (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, email text NOT NULL,
      subject text NOT NULL, message text NOT NULL, locale text NOT NULL DEFAULT 'en',
      is_read boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS portfolio_ratings (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), visitor_id uuid NOT NULL UNIQUE,
      score integer NOT NULL CHECK (score BETWEEN 1 AND 5), comment text NOT NULL DEFAULT '',
      locale text NOT NULL DEFAULT 'en', created_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS portfolio_limits (key text PRIMARY KEY, hits integer NOT NULL, reset_at timestamptz NOT NULL);
    DELETE FROM portfolio_limits WHERE reset_at < now();
  `);
  await pool.query(await readFile(new URL("./project-schema.sql",import.meta.url),"utf8"));
  console.log("PASS: Portfolio schema applied (admins, events, messages, ratings, rate limits, projects, project images).");
} finally { await pool.end(); }
