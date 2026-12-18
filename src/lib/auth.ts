import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";
import { query } from "./db";

export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! }
});
export async function getAdmin() {
  const { data } = await auth.getSession();
  if (!data?.user) return null;
  const admins = await query("SELECT user_id FROM portfolio_admins WHERE user_id = $1", [data.user.id]);
  return admins.length ? data.user : null;
}
