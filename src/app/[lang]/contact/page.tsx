import { notFound } from "next/navigation";
import { PortfolioPage } from "@/components/portfolio-page";
import type { Locale } from "@/lib/content";
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return { title: lang === "ar" ? "تواصل معي — عبدالرحمن أبو ليل" : "Contact — Abdulrahman Abulail", description: lang === "ar" ? "لنبدأ الحديث عن مشروعك القادم." : "Let's talk about your next project.", alternates: { languages: { en: "/en/contact", ar: "/ar/contact" } } };
}
export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "ar") notFound();
  return <PortfolioPage lang={lang as Locale} page="contact"/>;
}
