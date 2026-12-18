import { notFound } from "next/navigation";
import { PortfolioPage } from "@/components/portfolio-page";
import { getProject } from "@/lib/projects";
import type { Locale } from "@/lib/content";
type Params = { params: Promise<{ lang: string; slug: string }> };
export async function generateMetadata({ params }: Params) {
  const {lang,slug}=await params;
  if(lang!=="en"&&lang!=="ar") return {};
  const project=await getProject(slug,lang);
  if(!project) return {};
  return {title:project.short,description:project.description,alternates:{languages:{en:`/en/projects/${slug}`,ar:`/ar/projects/${slug}`}},openGraph:{images:project.gallery.length ? [project.gallery[0].src] : []}};
}
export default async function ProjectPage({ params }: Params) {
  const {lang,slug}=await params;
  if((lang!=="en"&&lang!=="ar")||!(await getProject(slug,lang as Locale)))notFound();
  return <PortfolioPage lang={lang as Locale} page="project" projectSlug={slug}/>;
}
