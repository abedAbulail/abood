import { getAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { apiError, sameOrigin } from "@/lib/http";
import { z } from "zod";
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  try {
    if (!await getAdmin()) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    const body = z.object({ is_read: z.boolean() }).safeParse(await request.json());
    if (!z.uuid().safeParse(id).success || !body.success) return Response.json({ error: "Invalid request" }, { status: 400 });
    const rows = await query("UPDATE portfolio_messages SET is_read=$1 WHERE id=$2 RETURNING id", [body.data.is_read,id]);
    if (!rows.length) return Response.json({ error: "Message not found" }, { status: 404 });
    return Response.json({ ok: true });
  } catch (error) { return apiError(error); }
}
