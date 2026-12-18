"use client";
import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, Maximize2, X, ChevronLeft, ChevronRight } from "lucide-react";
import type { Project } from "@/lib/project-types";
import type { Locale } from "@/lib/content";

export function ProjectDetails({ lang, project }: { lang: Locale; project: Project }) {
  const ar = lang === "ar";
  const [imageIndex,setImageIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  if (!project) return null;
  return <article className="project-detail-page"><div className="container">
    <Link className="project-back" href={`/${lang}/projects`}><ArrowLeft size={15}/>{ar ? "كل المشاريع" : "All projects"}</Link>
    <header className="project-detail-heading reveal"><p className="section-label">{project.category}</p><h1 className="route-title">{project.short}</h1><p>{project.description}</p><div className="tags">{project.tags.map(tag=><span key={tag}>{tag}</span>)}</div><div className="project-public-actions">{project.status==="in-progress"&&<span className="project-progress-badge">{ar?"قيد التطوير":"In progress"}</span>}{project.liveUrl&&<a className="project-live-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">{ar?"زيارة المشروع":"Visit project"}<ArrowUpRight size={17}/></a>}</div></header>
    {!project.gallery.length&&<div className="project-coming-soon"><span>Flutter</span><p>{ar?"تطبيق خدمات التوصيل — قيد التطوير":"Delivery mobile application — in development"}</p></div>}
    {project.gallery.length>0 && <section className="project-gallery reveal" aria-label={ar ? "صور المشروع" : "Project gallery"}><button className="gallery-main" onClick={()=>dialog.current?.showModal()} aria-label={ar ? "تكبير صورة المشروع" : "Enlarge project image"}><Image src={project.gallery[imageIndex].src} alt={project.gallery[imageIndex].alt} width={project.gallery[imageIndex].width} height={project.gallery[imageIndex].height} priority sizes="(max-width: 800px) 88vw, 1100px"/><span><Maximize2 size={17}/></span></button><div className="gallery-caption"><p>{project.gallery[imageIndex].caption}</p><span>{imageIndex+1} / {project.gallery.length}</span></div>{project.gallery.length>1&&<div className="gallery-thumbnails">{project.gallery.map((image,i)=><button key={image.src} onClick={()=>setImageIndex(i)} aria-label={`${ar ? "صورة" : "Image"} ${i+1}`} aria-pressed={i===imageIndex}><Image src={image.src} alt="" width={180} height={120}/></button>)}</div>}</section>}
    <div className="project-detail-layout"><div className="project-story">{[
      {title:ar ? "الفكرة والتحدّي" : "The challenge",text:project.challenge},
      {title:ar ? "كيف بنيت الحل" : "The approach",text:project.approach},
      {title:ar ? "كيف يعمل المشروع" : "How it works",text:project.flow},
      {title:ar ? "التركيز الهندسي" : "Engineering focus",text:project.focus}
    ].map((item,i)=><section key={item.title} className="reveal"><span className="story-index">0{i+1}</span><h2>{item.title}</h2><p>{item.text}</p></section>)}</div><aside className="project-detail-aside reveal"><div><p className="section-label">{project.status==="in-progress" ? (ar?"نطاق المشروع والتطوير":"SCOPE & DEVELOPMENT") : (ar ? "ما تم تنفيذه" : "WHAT I BUILT")}</p><ul>{project.bullets.map(feature=><li key={feature}><Check size={15}/>{feature}</li>)}</ul></div><div><p className="section-label">{ar ? "مكوّنات الحل" : "SOLUTION COMPONENTS"}</p><div className="tags">{project.stack.map(tag=><span key={tag}>{tag}</span>)}</div></div><Link href={`/${lang}/contact?project=${project.slug}`} className="button button-gold">{ar ? "لنبنِ مشروعك" : "Let's build yours"}<ArrowUpRight size={17}/></Link></aside></div>
    <Link className="project-bottom-link" href={`/${lang}/projects`}>{ar ? "استكشف بقية المشاريع" : "Explore more projects"}<ArrowUpRight size={24}/></Link>
    {project.gallery.length>0 && <dialog ref={dialog} className="gallery-lightbox" onClick={event=>{if(event.target===dialog.current)dialog.current?.close();}} onKeyDown={event=>{if(project.gallery.length>1&&event.key==='ArrowRight')setImageIndex((imageIndex+1)%project.gallery.length);if(project.gallery.length>1&&event.key==='ArrowLeft')setImageIndex((imageIndex+project.gallery.length-1)%project.gallery.length);}}><button className="gallery-close icon-button" onClick={()=>dialog.current?.close()} aria-label={ar ? "إغلاق الصورة" : "Close image"}><X size={22}/></button><img src={project.gallery[imageIndex].src} alt={project.gallery[imageIndex].alt}/>{project.gallery.length>1&&<div className="gallery-lightbox-controls"><button onClick={()=>setImageIndex((imageIndex+project.gallery.length-1)%project.gallery.length)} aria-label={ar ? "الصورة السابقة" : "Previous image"}><ChevronLeft/></button><button onClick={()=>setImageIndex((imageIndex+1)%project.gallery.length)} aria-label={ar ? "الصورة التالية" : "Next image"}><ChevronRight/></button></div>}</dialog>}
  </div></article>;
}
