import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Smartphone } from "lucide-react";
import { content, type Locale } from "@/lib/content";
import type { Project } from "@/lib/project-types";

export function ProjectGrid({ lang, projects }: { lang: Locale; projects: Project[] }) {
  const t = content[lang];
  const isArabic = lang === "ar";

  return (
    <section className="section project-grid-section" id="projects">
      <div className="projects-hero">
        <div className="container">
          <div className="section-heading projects-hero-heading reveal">
            <div>
              <p className="section-label">{t.projectsLabel}</p>
              <h1 className="route-title">{t.projectsTitle}<br /><em>{t.projectsAccent}</em></h1>
            </div>
            <p>{isArabic
              ? "\u0643\u0644 \u0645\u0634\u0631\u0648\u0639 \u064a\u0628\u062f\u0623 \u0628\u062d\u0627\u062c\u0629 \u0648\u0627\u0636\u062d\u0629\u060c \u0648\u064a\u062a\u062d\u0648\u0651\u0644 \u0625\u0644\u0649 \u062d\u0644 \u064a\u0635\u0646\u0639 \u0641\u0631\u0642\u0627\u064b."
              : "Every project starts with a clear need and becomes a solution that makes a difference."}</p>
          </div>
        </div>
      </div>

      <div className="container projects-list-container">
        <div className="project-cards-grid">
          {projects.map((project, index) => (
            <Link href={`/${lang}/projects/${project.slug}`} className="project-tile reveal" key={project.slug} aria-label={`${t.projectDetail}: ${project.short}`}>
              <div className="project-tile-image">
                {project.gallery.length ? (
                  <Image src={project.gallery[0].src} alt={project.short} width={1440} height={960} sizes="(max-width: 650px) 88vw, (max-width: 1050px) 44vw, 30vw" />
                ) : (
                  <span className="project-image-placeholder"><Smartphone size={56} /><span>Flutter</span></span>
                )}
                <span className="project-tile-arrow"><ArrowUpRight size={21} /></span>
              </div>
              <div className="project-tile-copy">
                <p className="project-category"><span>0{index + 1}</span>{project.category}</p>
                <h2>{project.short}</h2>
                {project.status === "in-progress" && <span className="project-progress-badge">{isArabic ? "\u0642\u064a\u062f \u0627\u0644\u062a\u0637\u0648\u064a\u0631" : "In progress"}</span>}
                <p>{project.description}</p>
                <div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                <span className="project-tile-link">{t.projectDetail}<ArrowUpRight size={16} /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
