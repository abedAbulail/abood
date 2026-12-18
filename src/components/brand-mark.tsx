import { content, type Locale } from "@/lib/content";
import Image from "next/image";

export function BrandMark({ lang }: { lang: Locale }) {
  const t = content[lang];
  return <span className="brand-lockup"><Image src="/images/brand-portrait.png" width={64} height={64} sizes="64px" alt=""/><span className="brand-name" dir={lang === "ar" ? "rtl" : "ltr"}><span>{t.firstName}</span><strong>{t.lastName}</strong></span></span>;
}
