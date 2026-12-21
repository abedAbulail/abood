import type { Metadata } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import "./globals.css";

const lalezar = localFont({ src: "../../public/fonts/lalezar.ttf", variable: "--font-lalezar", display: "swap" });
const cairo = localFont({ src: "../../public/fonts/cairo-800.ttf", variable: "--font-cairo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  title: { default: "Abdulrahman Abulail — AI & Backend Engineer", template: "%s | Abdulrahman Abulail" },
  description: "AI Automation & Backend Engineer based in Palestine. Scalable SaaS platforms, LLM systems, RAG pipelines, and intelligent automation.",
  robots: { index: true, follow: true },
  icons: { icon: "/images/brand-portrait.png", apple: "/images/brand-portrait.png" },
  openGraph: { title: "Abdulrahman Abulail — Intelligent systems. Real-world impact.", description: "AI Automation & Backend Engineer · Palestine", type: "website", images: ["/images/ad2091e5-b221-46c6-b3e9-81b765c522d5.jpg"] }
};
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = (await headers()).get("x-portfolio-locale") === "ar" ? "ar" : "en";
  return <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${lalezar.variable} ${cairo.variable}`}><body>{children}</body></html>;
}
