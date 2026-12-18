import { notFound } from "next/navigation";
import { content, type Locale } from "@/lib/content";
import { PortfolioPage } from "@/components/portfolio-page";
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return { title: lang === "ar" ? "عبدالرحمن أبو ليل — مهندس ذكاء اصطناعي وأنظمة خلفية" : "Abdulrahman Abulail — AI & Backend Engineer", description: lang === "ar" ? content.ar.intro : content.en.intro, alternates: { languages: { en: "/en", ar: "/ar" } } };
}
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "ar") notFound();
  return <PortfolioPage lang={lang as Locale} />;
}
