import { GetObjectCommand } from "@aws-sdk/client-s3";
import { query } from "@/lib/db";
import { storage, ASSET_BUCKET } from "@/lib/storage";

export const runtime = "nodejs";
export async function GET(request: Request, {params}: {params: Promise<{id: string}>}) {
  const {id}=await params;
  if (!/^[a-f0-9]{64}$/.test(id)) return new Response(null,{status:404});
  try {
    const [image]=await query<{object_key:string;content_type:string;byte_size:number}>(
      "SELECT object_key,content_type,byte_size FROM portfolio_project_images WHERE id=$1",[id]);
    if (!image) return new Response(null,{status:404});
    const headers={"Content-Type":image.content_type,"Cache-Control":"public, max-age=31536000, immutable",ETag:`"${id}"`};
    if(request.headers.get("if-none-match")===headers.ETag) return new Response(null,{status:304,headers});
    const result=await storage().send(new GetObjectCommand({Bucket:ASSET_BUCKET,Key:image.object_key}));
    if(!result.Body) throw new Error("Missing project image");
    return new Response(new Uint8Array(await result.Body.transformToByteArray()).buffer,{headers:{...headers,"Content-Length":String(image.byte_size)}});
  } catch {
    console.error("Project image could not be loaded",id);
    return new Response(null,{status:503,headers:{"Cache-Control":"no-store"}});
  }
}
