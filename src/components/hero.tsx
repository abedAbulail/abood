"use client";
import { useRef, type PointerEvent } from "react";
import { Download, Mail, MessageCircle } from "lucide-react";
import { content, type Locale } from "@/lib/content";
import "./hero.css";

function GitHubIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 19c-4.3 1.3-4.3-2.2-6-2.7m12 5v-3.5a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6A4.7 4.7 0 0 0 18.5 6a4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.7 11.7 0 0 0-6 0C6.6 2.5 5.6 2.8 5.6 2.8A4.3 4.3 0 0 0 5.5 6a4.7 4.7 0 0 0-1.2 3.5c0 4.7 2.8 5.7 5.5 6A3 3 0 0 0 9 17.8v3.5"/></svg>;
}

export function Hero({ lang, projectCount }: { lang: Locale; projectCount: number }) {
  const t = content[lang];
  const ar = lang === "ar";
  const portrait = useRef<HTMLDivElement>(null);
  function followPointer(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    portrait.current?.style.setProperty("--portrait-x", `${((event.clientX-bounds.left)/bounds.width-.5)*14}px`);
    portrait.current?.style.setProperty("--portrait-y", `${((event.clientY-bounds.top)/bounds.height-.5)*10}px`);
  }
  return <section className="hero hero-reference" id="top" aria-labelledby="hero-title" onPointerMove={followPointer} onPointerLeave={()=>{portrait.current?.style.setProperty("--portrait-x","0px");portrait.current?.style.setProperty("--portrait-y","0px");}}>
    <div className="rf-shell"><div className="rf-main">
      <div className="rf-copy">
        <p className="rf-greeting">{ar ? "مرحبًا، أنا" : "Hi, I am"}<strong>{t.name}</strong></p>
        <h1 className="rf-title" id="hero-title">{ar ? <>مهندس ذكاء اصطناعي<span>وأنظمة خلفية</span></> : <>AI & Backend<span>Engineer</span></>}</h1>
        <p className="rf-description">{t.intro}</p>
        <div className="rf-socials" aria-label={ar ? "روابط التواصل" : "Social links"}>
          <a href="https://github.com/abedAbulail" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GitHubIcon/></a>
          <a href="https://www.linkedin.com/in/abdulrahman-abulail-5192b8300" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><span className="rf-linkedin">in</span></a>
          <a href="mailto:abulailabood7@gmail.com" aria-label={ar ? "البريد الإلكتروني" : "Email"}><Mail size={17}/></a>
          <a href="https://wa.me/972594435028" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><MessageCircle size={17}/></a>
        </div>
        <div className="rf-actions"><a className="rf-hire" href={"/"+lang+"/contact"}>{ar ? "لنتعاون" : "Hire me"}</a><a className="rf-cv" href={`/api/cv?lang=${lang}`} download><Download size={16}/>{t.cv}</a></div>
        <div className="rf-stats">
          <div><strong dir="ltr">2+</strong><span>{ar ? "سنوات خبرة" : "Years experience"}</span></div>
          <div><strong>{projectCount}</strong><span>{ar ? "مشاريع مختارة" : "Featured projects"}</span></div>
          <div><strong dir="ltr">AR / EN</strong><span>{ar ? "لغات التواصل" : "Languages"}</span></div>
        </div>
      </div>
      <div className="rf-visual"><div className="rf-circle" aria-hidden="true"/><div ref={portrait} className="hero-portrait rf-cutout"><img src="/images/portrait-cutout.png" alt={t.name} width={1086} height={1448} fetchPriority="high"/></div></div>
    </div></div>
  </section>;
}
