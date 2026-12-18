import { notFound } from "next/navigation";
import { PortfolioPage } from "@/components/portfolio-page";
import type { Locale } from "@/lib/content";
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return { title: lang === "ar" ? "المشاريع — عبدالرحمن أبو ليل" : "Projects — Abdulrahman Abulail", description: lang === "ar" ? "مشاريع في الذكاء الاصطناعي ومنصات SaaS والأتمتة." : "Selected AI, SaaS, voice, and automation projects.", alternates: { languages: { en: "/en/projects", ar: "/ar/projects" } } };
}
export default async function ProjectsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "ar") notFound();
  return <PortfolioPage lang={lang as Locale} page="projects"/>;
}
