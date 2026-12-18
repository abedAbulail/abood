import { Pool } from "pg";
import { functionBaseUrl } from "@neon/env";
import { S3Client, HeadObjectCommand } from "@aws-sdk/client-s3";
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
try {
  await pool.query("SELECT 1");
  console.log("PASS: Postgres connection and query.");
  const auth = await fetch(`${process.env.NEON_AUTH_BASE_URL}/get-session`);
  if (!auth.ok) throw new Error(`Auth endpoint failed (${auth.status})`);
  console.log("PASS: Managed Neon Auth endpoint responds.");
  const s3 = new S3Client({ forcePathStyle: true });
  const cv = await s3.send(new HeadObjectCommand({ Bucket: "assets", Key: "portfolio/Abdulrahman-Abulail-CV.pdf" }));
  if (cv.ContentLength !== 218256) throw new Error("CV object size mismatch");
  console.log(`PASS: Private CV object verified (${cv.ContentLength} bytes).`);
  const url = functionBaseUrl("insights");
  const authorized = await fetch(url, { headers: { "x-secret": process.env.ORIGIN_SECRET! } });
  const health = await authorized.json();
  if (!authorized.ok || health.database !== "connected") throw new Error("Protected Function health failed");
  const unauthorized = await fetch(url);
  if (unauthorized.status !== 401) throw new Error("Function must reject unauthenticated access");
  console.log("PASS: Neon Function resolved through current env, database health 200, unauthorized caller 401.");
  console.log("INFO: Run npm run test:e2e for the separate browser-level Realtime and dashboard verification.");
  console.log("SKIP: AI inference disabled by request (Neon Free plan). No inference success claimed.");
} finally { await pool.end(); }
