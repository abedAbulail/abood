import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { content, type Locale } from "@/lib/content";
import type { Project } from "@/lib/project-types";
import { Smartphone } from "lucide-react";

export function ProjectGrid({ lang, projects }: { lang: Locale; projects: Project[] }) {
  const t = content[lang];
  return <section className="section project-grid-section" id="projects"><div className="container">
    <div className="section-heading reveal"><div><p className="section-label">{t.projectsLabel}</p><h1 className="route-title">{t.projectsTitle}<br/><em>{t.projectsAccent}</em></h1></div><p>{lang === "ar" ? "كل مشروع يبدأ بمشكلة واضحة، وينتهي بنظام له دور حقيقي." : "Each project starts with a clear problem and becomes a system with a real purpose."}</p></div>
    <div className="project-cards-grid">{projects.map((project,index)=><Link href={`/${lang}/projects/${project.slug}`} className="project-tile reveal" key={project.slug} aria-label={`${t.projectDetail}: ${project.short}`}><div className="project-tile-image">{project.gallery.length ? <Image src={project.gallery[0].src} alt={project.short} width={1440} height={960} sizes="(max-width: 650px) 88vw, (max-width: 1050px) 44vw, 30vw"/> : <span className="project-image-placeholder"><Smartphone size={56}/><span>Flutter</span></span>}<span className="project-tile-arrow"><ArrowUpRight size={21}/></span></div><div className="project-tile-copy"><p className="project-category"><span>0{index+1}</span>{project.category}</p><h2>{project.short}</h2>{project.status==="in-progress"&&<span className="project-progress-badge">{lang === "ar" ? "\u0642\u064a\u062f \u0627\u0644\u062a\u0637\u0648\u064a\u0631" : "In progress"}</span>}<p>{project.description}</p><div className="tags">{project.tags.map(tag=><span key={tag}>{tag}</span>)}</div><span className="project-tile-link">{t.projectDetail}<ArrowUpRight size={16}/></span></div></Link>)}</div>
  </div></section>;
}
