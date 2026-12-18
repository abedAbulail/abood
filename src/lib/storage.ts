import "server-only";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
export const ASSET_BUCKET = "assets";
export function storage() { return new S3Client({ forcePathStyle: true }); }
export async function getCV() {
  const result = await storage().send(new GetObjectCommand({ Bucket: ASSET_BUCKET, Key: "portfolio/Abdulrahman-Abulail-CV.pdf" }));
  if (!result.Body) throw new Error("CV is missing from storage");
  return result.Body.transformToByteArray();
}
