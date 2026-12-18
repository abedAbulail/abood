import { notFound } from "next/navigation";
import { PortfolioPage } from "@/components/portfolio-page";
import type { Locale } from "@/lib/content";
export async function generateMetadata({params}:{params:Promise<{lang:string}>}){const{lang}=await params;return{title:lang==="ar"?"أسعار المشاريع — عبدالرحمن أبو ليل":"Project pricing — Abdulrahman Abulail",description:lang==="ar"?"موقع عادي 300 شيكل، متجر إلكتروني 700 شيكل، ومشاريع مخصصة بالتواصل.":"Business websites for ILS 300, online stores for ILS 700, and custom projects by discussion.",alternates:{languages:{en:"/en/pricing",ar:"/ar/pricing"}}};}
export default async function PricingPage({params}:{params:Promise<{lang:string}>}){const{lang}=await params;if(lang!=="ar"&&lang!=="en")notFound();return <PortfolioPage lang={lang as Locale} page="pricing"/>;}
