import { getAdmin } from "@/lib/auth";
import { apiError, sameOrigin } from "@/lib/http";
import { functionBaseUrl } from "@neon/env";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  try {
    if (!await getAdmin()) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (process.env.ENABLE_AI_GATEWAY !== "true") return Response.json({ error: "AI insights are disabled. Enable AI Gateway after upgrading Neon." }, { status: 503 });
    const url = functionBaseUrl("insights");
    if (!url || !process.env.ORIGIN_SECRET) throw new Error("Insights function is not configured");
    const result = await fetch(url, { method: "POST", headers: { "x-secret": process.env.ORIGIN_SECRET }, redirect: "manual", signal: AbortSignal.timeout(90000) });
    return Response.json(await result.json(), { status: result.status });
  } catch (error) { return apiError(error); }
}
