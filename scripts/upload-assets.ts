import { readFile } from "node:fs/promises";
import { S3Client, PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
const s3 = new S3Client({ forcePathStyle: true });
const Key = "portfolio/Abdulrahman-Abulail-CV.pdf";
const Body = await readFile("Abdulrahman_Abulail_CV (1).pdf");
await s3.send(new PutObjectCommand({ Bucket: "assets", Key, Body, ContentType: "application/pdf", CacheControl: "private, max-age=0" }));
const result = await s3.send(new HeadObjectCommand({ Bucket: "assets", Key }));
if (result.ContentLength !== Body.byteLength) throw new Error("CV upload size mismatch");
console.log(`PASS: CV stored and verified in Neon Object Storage (${result.ContentLength} bytes).`);
