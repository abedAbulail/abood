import { Pool } from "pg";

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const base = process.env.NEON_AUTH_BASE_URL;
if (!email || !password || !base) throw new Error("ADMIN_EMAIL, ADMIN_PASSWORD and NEON_AUTH_BASE_URL are required");
async function call(path: string, body: object) {
  const response = await fetch(`${base}/${path}`, { method: "POST", headers: { "Content-Type": "application/json", Origin: process.env.APP_URL || "http://localhost:3000" }, body: JSON.stringify(body) });
  return { ok: response.ok, data: await response.json() };
}
let result = await call("sign-in/email", { email, password });
if (!result.ok) result = await call("sign-up/email", { email, password, name: "Abdulrahman Abulail" });
if (!result.ok || !result.data.user?.id) throw new Error(`Admin setup failed: ${result.data.message || result.data.code || "check auth configuration"}`);
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
try {
  await pool.query("INSERT INTO portfolio_admins (user_id) VALUES ($1) ON CONFLICT DO NOTHING", [result.data.user.id]);
  console.log("PASS: Admin account authenticated and its verified user ID authorized.");
} finally { await pool.end(); }
