import { notFound } from "next/navigation";
import { PortfolioPage } from "@/components/portfolio-page";
import type { Locale } from "@/lib/content";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return {
    title: lang === "ar" ? "نبذة عني — عبدالرحمن أبو ليل" : "About me — Abdulrahman Abulail",
    description: lang === "ar" ? "تعرّف على عبدالرحمن، مهندس الذكاء الاصطناعي والأنظمة الخلفية، والعب تحديات تفاعلية." : "Meet Abdulrahman, an AI and backend engineer, and play a couple of interactive get-to-know-me games.",
    alternates: { languages: { en: "/en/about", ar: "/ar/about" } },
  };
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "ar") notFound();
  return <PortfolioPage lang={lang as Locale} page="about"/>;
}
