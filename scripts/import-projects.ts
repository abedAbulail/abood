import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { Pool } from "pg";
import sharp from "sharp";
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { projects } from "./project-content";

const pool=new Pool({connectionString:process.env.DATABASE_URL_UNPOOLED||process.env.DATABASE_URL,max:1});
const s3=new S3Client({forcePathStyle:true});
const digest=(bytes: Uint8Array|string)=>createHash("sha256").update(bytes).digest("hex");
const verifyOnly=process.argv.includes("--verify-only");
const imported: {project:typeof projects[number];images:{id:string;key:string;order:number;type:string;size:number;width:number;height:number;labels:{en:string;ar:string}}[]}[]=[];
try {
  for(const project of projects){
    let names=project.folder ? (await readdir(`public/${project.folder}`)).filter(name=>/\.(png|jpe?g|webp)$/i.test(name)).sort() : [];
    if(project.slug==="voice-call-center") names=["voice-call-center.png"];
    const ordered=names.map((name,index)=>({name,index}));
    if(project.cover!==undefined) ordered.unshift(...ordered.splice(project.cover,1));
    if(names.length && (project.captions?.en.length!==names.length||project.captions?.ar.length!==names.length)) throw Error(`Caption count mismatch: ${project.slug}`);
    const images=[];
    for(const [order,{name,index}] of ordered.entries()){
      const bytes=await readFile(`public/${project.folder}/${name}`);
      const meta=await sharp(bytes).metadata();
      if(!meta.width||!meta.height)throw Error(`Invalid image: ${name}`);
      const type=name.match(/\.png$/i)?"image/png":name.match(/\.webp$/i)?"image/webp":"image/jpeg";
      const extension=type==="image/png"?"png":type==="image/webp"?"webp":"jpg";
      const id=digest(`${project.slug}:${digest(bytes)}`),key=`portfolio/projects/${project.slug}/${id}.${extension}`;
      if(!verifyOnly) await s3.send(new PutObjectCommand({Bucket:"assets",Key:key,Body:bytes,ContentType:type,CacheControl:"public, max-age=31536000, immutable"}));
      const stored=await s3.send(new GetObjectCommand({Bucket:"assets",Key:key}));
      const downloaded=await stored.Body?.transformToByteArray();
      if(!downloaded||digest(downloaded)!==digest(bytes)||stored.ContentType!==type)throw Error(`Storage verification failed: ${key}`);
      images.push({id,key,order,type,size:bytes.length,width:meta.width,height:meta.height,labels:{en:project.captions!.en[index],ar:project.captions!.ar[index]}});
    }
    imported.push({project,images});
    console.log(`PASS: ${project.slug}: ${images.length} images verified byte-for-byte in Neon Object Storage.`);
  }
  if(!verifyOnly){
    const client=await pool.connect();
    try{
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(73429518)");
      await client.query(await readFile(new URL("./project-schema.sql",import.meta.url),"utf8"));
      for(const [sort,{project,images}] of imported.entries()){
        await client.query(`INSERT INTO portfolio_projects(slug,sort_order,status,live_url,content) VALUES($1,$2,$3,$4,$5::jsonb)
          ON CONFLICT(slug) DO UPDATE SET sort_order=EXCLUDED.sort_order,status=EXCLUDED.status,live_url=EXCLUDED.live_url,content=EXCLUDED.content,updated_at=now()`,
          [project.slug,sort,project.status||"published",project.liveUrl||null,JSON.stringify({en:project.en,ar:project.ar})]);
        await client.query("DELETE FROM portfolio_project_images WHERE project_slug=$1",[project.slug]);
        for(const image of images)await client.query(`INSERT INTO portfolio_project_images
          (id,project_slug,object_key,sort_order,content_type,byte_size,width,height,labels,illustrative)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10)`,[image.id,project.slug,image.key,image.order,image.type,image.size,image.width,image.height,JSON.stringify(image.labels),!!project.illustrative]);
      }
      await client.query("COMMIT");
    }catch(error){await client.query("ROLLBACK");throw error;}finally{client.release();}
  }
  for(const {project,images} of imported){
    const {rows:[record]}=await pool.query("SELECT content,live_url,status FROM portfolio_projects WHERE slug=$1",[project.slug]);
    // Compare fields separately because Postgres normalizes JSONB object key order.
    for(const locale of ["en","ar"] as const)for(const [key,value] of Object.entries(project[locale])){
      if(JSON.stringify(record?.content?.[locale]?.[key])!==JSON.stringify(value))throw Error(`Content verification failed: ${project.slug}/${locale}/${key}`);
    }
    const {rows:[count]}=await pool.query("SELECT count(*)::int AS total FROM portfolio_project_images WHERE project_slug=$1",[project.slug]);
    if(count.total!==images.length||record.live_url!==(project.liveUrl||null)||record.status!==(project.status||"published"))throw Error(`Record verification failed: ${project.slug}`);
  }
  console.log(`PASS: ${projects.length} bilingual project records and ${imported.reduce((n,p)=>n+p.images.length,0)} image records verified in Neon Postgres.`);
}finally{await pool.end();s3.destroy();}
