import { getAdmin } from "@/lib/auth";
import { getDashboard } from "@/lib/admin-data";
import { apiError } from "@/lib/http";
export async function GET() {
  try {
    if (!await getAdmin()) return Response.json({ error: "Unauthorized" }, { status: 401 });
    return Response.json(await getDashboard(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return apiError(error); }
}
