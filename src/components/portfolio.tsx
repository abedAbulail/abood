"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, ArrowRight, Download, Menu, X, Code2, Sparkles, Workflow, Layers3, Mail, Phone, Star, Check, GraduationCap, Globe2, AudioLines, Send, ShoppingBag, Terminal, Atom } from "lucide-react";
import { content, type Locale } from "@/lib/content";
import { Hero } from "./hero";
import { Skills } from "./skills";
import { BrandMark } from "./brand-mark";
import { WorkProcess } from "./work-process";
import { Pricing, projectPlans, getPlanLabel } from "./pricing";
import { ProjectGrid } from "./project-grid";
import { ProjectDetails } from "./project-details";
import { AboutExperience } from "./about-experience";
import type { Project } from "@/lib/project-types";
import "./portfolio-theme.css";
import "./portfolio-enhancements.css";
import "./portfolio-plum.css";

const serviceIcons = [Code2, Sparkles, Workflow, Layers3];

export type PortfolioProps = { lang: Locale; page?: "home" | "about" | "projects" | "contact" | "pricing" | "project"; projectSlug?: string; projects: Project[] };
export function Portfolio({ lang, page = "home", projectSlug, projects }: PortfolioProps) {
  const getProject = (slug: string, _lang: Locale) => projects.find(project=>project.slug===slug);
  const t = content[lang];
  const searchParams = useSearchParams();
  const ar = lang === "ar";
  const base = "/" + lang;
  const homeAnchor = (id: string) => page === "home" ? "#" + id : base + "#" + id;
  const navItems = [
    { id: "home", label: ar ? "الرئيسية" : "Home", href: base },
    { id: "about", label: ar ? "نبذة عني" : "About", href: base + "/about" },
    { id: "skills", label: ar ? "المهارات" : "Skills", href: homeAnchor("skills") },
    { id: "projects", label: ar ? "المشاريع" : "Projects", href: base + "/projects" },
    { id: "pricing", label: ar ? "الأسعار" : "Pricing", href: base + "/pricing" },
    { id: "contact", label: ar ? "تواصل معي" : "Contact", href: base + "/contact" }
  ];
  const enquiryPlan = page === "contact" && projectPlans.some(plan=>plan.id===searchParams.get("plan")) ? searchParams.get("plan") : "";
  const enquiryProject = page === "contact" && getProject(searchParams.get("project") || "",lang) ? searchParams.get("project") : "";
  const languageHref = "/" + (ar ? "en" : "ar") + (page === "home" ? "" : page === "project" ? "/projects/" + projectSlug : "/" + page) + (enquiryPlan ? "?plan=" + enquiryPlan : enquiryProject ? "?project=" + enquiryProject : "");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedPlan,setSelectedPlan] = useState("");
  const [subject,setSubject] = useState("");
  const [formState, setFormState] = useState<"idle"|"sending"|"sent"|"error">("idle");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [ratingState, setRatingState] = useState<"idle"|"sending"|"sent"|"error"|"empty">("idle");
  const [feedback, setFeedback] = useState("");


  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    fetch("/api/visit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ locale: lang, referrer: document.referrer }), keepalive: true }).catch(() => {});
    document.querySelector(".portfolio-site")?.classList.add("motion-enabled");
    setMenuOpen(false);
    if(page === "contact") {
      const params = searchParams;
      const requested = params.get("plan") || "";
      const validPlan = projectPlans.some(plan=>plan.id === requested) ? requested : "";
      const selectedProject = getProject(params.get("project") || "",lang);
      setSelectedPlan(validPlan);
      setSubject(validPlan ? getPlanLabel(validPlan,lang) : selectedProject?.short || "");
      setFormState("idle");
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); } }), { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [lang, page, projectSlug, searchParams, projects]);


  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormState("sending");
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), locale: lang }) });
      if (!response.ok) throw new Error("Message failed");
      setFormState("sent"); form.reset(); setSubject(""); setSelectedPlan("");
    } catch { setFormState("error"); }
  }

  async function sendRating(event: FormEvent) {
    event.preventDefault();
    if (!rating) { setRatingState("empty"); return; }
    setRatingState("sending");
    try {
      const response = await fetch("/api/rating", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ score: rating, comment: feedback, locale: lang }) });
      if (!response.ok) throw new Error("Rating failed");
      setRatingState("sent");
    } catch { setRatingState("error"); }
  }

  return <div className="portfolio-site" data-page={page}>
    <a className="skip-link" href="#main">{ar ? "تخطَّ إلى المحتوى" : "Skip to content"}</a>
    <header className="site-header">
      <Link href={base} className="wordmark portrait-wordmark" aria-label={t.name}><BrandMark lang={lang}/></Link>
      <nav className="desktop-nav" aria-label={ar ? "القائمة الرئيسية" : "Main navigation"}>{navItems.map(item=><Link key={item.id} href={item.href} className={(item.id===page || (page==="project"&&item.id==="projects")) ? "active" : ""} aria-current={(item.id===page || (page==="project"&&item.id==="projects")) ? "page" : undefined}>{item.label}</Link>)}</nav>
      <div className="header-actions"><Link className="language-switch" href={languageHref} hrefLang={ar ? "en" : "ar"}><Globe2 size={14}/>{ar ? "EN" : "عربي"}</Link><Link href={base+"/contact"} className="header-contact">{ar ? "لنتعاون" : "Let's talk"}<ArrowUpRight size={15}/></Link><button className="menu-toggle icon-button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button></div>
      {menuOpen && <nav className="mobile-nav" aria-label={ar ? "قائمة الهاتف" : "Mobile navigation"}>{navItems.map((item,i)=><Link key={item.id} href={item.href} onClick={()=>setMenuOpen(false)}><span>0{i+1}</span>{item.label}<ArrowUpRight size={20}/></Link>)}</nav>}
    </header>

    <main id="main" className="public-main" key={page}>
      {page === "home" && <Hero lang={lang} projectCount={projects.length}/>}

      {page === "home" && (<div className="tech-strip"><div className="container"><span className="tech-caption">{ar ? "\u062a\u0642\u0646\u064a\u0627\u062a\u064a" : "MY STACK"}</span><div className="tech-names"><span><Code2 size={18}/> Python</span><span>FastAPI</span><span><Atom size={17}/> React</span><span>Next.js</span><span><Layers3 size={17}/> PostgreSQL</span><span className="tech-last">LLM Systems</span></div><div className="tech-contact"><a className="tech-cta" href={base+"/contact"}>{ar?"\u0644\u0646\u062a\u0639\u0627\u0648\u0646":"Let?s collaborate"}<ArrowUpRight size={16}/></a><a href="https://github.com/abedAbulail" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><span className="social-mark">GH</span></a><a href="https://www.linkedin.com/in/abdulrahman-abulail-5192b8300" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><span className="social-mark">in</span></a><a href="mailto:abulailabood7@gmail.com" aria-label="Email"><Mail size={18}/></a></div></div></div>)}

      {page === "home" && (<section id="about" className="section about-section"><div className="container"><p className="section-label reveal">{t.aboutLabel}</p><div className="about-grid"><div className="about-image-wrap reveal"><img src="/images/portrait-plum-cutout.webp" alt={t.name} className="about-image" loading="lazy" width={1050} height={1400}/><div className="image-grain"/><div className="about-photo-caption"><span>{t.name}</span><span>ENGINEER / HUMAN</span></div><div className="experience-stamp"><strong>2<span>+</span></strong><span>{t.years}</span></div></div><div className="about-copy reveal"><h2>{t.aboutTitle}<br/><em>{t.aboutAccent}</em></h2><p className="lead">{t.aboutLead}</p><p>{t.aboutBody}</p><p>{t.aboutBody2}</p><div className="education-line"><GraduationCap size={23}/><div><strong>{t.education}</strong><span>{t.university}</span></div></div><div className="about-small"><Globe2 size={14}/>{t.language}</div></div></div></div></section>)}

      {page === "home" && (<section id="expertise" className="section expertise-section"><div className="container"><div className="section-heading reveal"><div><p className="section-label">{t.expertiseLabel}</p><h2>{t.expertiseTitle}<br/><em>{t.expertiseAccent}</em></h2></div><p>{t.expertiseIntro}</p></div><div className="service-grid">{t.services.map((service,i) => { const Icon = serviceIcons[i]; return <article key={service.title} className="service-card reveal"><div className="service-top"><Icon size={27} strokeWidth={1.4}/><span>0{i+1}</span></div><h3>{service.title}</h3><p>{service.description}</p><div className="tags">{service.tags.map(tag => <span key={tag}>{tag}</span>)}</div></article>; })}</div></div></section>)}
      {page === "home" && <Skills lang={lang}/>}
      {page === "home" && <WorkProcess lang={lang}/>}

      {page === "about" && <>
        <section className="section about-page-intro"><div className="container"><p className="section-label">{ar ? "نبذة عني" : "A LITTLE ABOUT ME"}</p><div className="about-grid"><div className="about-image-wrap about-text-panel"><div className="about-text-portrait"><span className="about-text-index">01 / ENGINEER</span><strong>{t.name}</strong><span className="about-text-role">{ar?"\u0645\u0647\u0646\u062f\u0633 \u0630\u0643\u0627\u0621 \u0627\u0635\u0637\u0646\u0627\u0639\u064a":"AI & BACKEND ENGINEER"}</span><span className="about-text-location">{ar?"\u0646\u0627\u0628\u0644\u0633\u060c \u0641\u0644\u0633\u0637\u064a\u0646":"NABLUS, PALESTINE"}</span></div><div className="experience-stamp"><strong>2<span>+</span></strong><span>{t.years}</span></div></div><div className="about-copy"><h1 className="route-title">{t.aboutTitle}<br/><em>{t.aboutAccent}</em></h1><p className="lead">{t.aboutLead}</p><p>{t.aboutBody}</p><p>{t.aboutBody2}</p><div className="education-line"><GraduationCap size={23}/><div><strong>{t.education}</strong><span>{t.university}</span></div></div><div className="about-small"><Globe2 size={14}/>{t.language}</div></div></div></div></section>
        <AboutExperience lang={lang} betweenChallengeAndChoice={(        <section className="section about-principles"><div className="container"><div className="section-heading"><div><p className="section-label">{ar?"\u0643\u064a\u0641 \u0623\u0639\u0645\u0644":"HOW I APPROACH ENGINEERING"}</p><h2>{ar?"\u0645\u0646 \u0627\u0644\u0623\u0633\u0627\u0633\u060c":"From solid foundations"}<br/><em>{ar?"\u0625\u0644\u0649 \u0645\u0646\u062a\u062c \u064a\u0639\u062a\u0645\u062f \u0639\u0644\u064a\u0647.":"to dependable products."}</em></h2></div><p>{ar?"\u0623\u0648\u0627\u0632\u0646 \u0628\u064a\u0646 \u0628\u0646\u064a\u0629 \u0648\u0627\u0636\u062d\u0629\u060c \u062a\u0646\u0641\u064a\u0630 \u0639\u0645\u0644\u064a\u060c \u0648\u062a\u062c\u0631\u0628\u0629 \u0645\u0641\u0647\u0648\u0645\u0629 \u0644\u0644\u0641\u0631\u064a\u0642.":"I balance clear architecture, practical implementation, and experiences teams can maintain."}</p></div><div className="about-principle-list"><article><span>01</span><div><h3>{ar?"\u0628\u0646\u064a\u0629 \u0648\u0627\u0636\u062d\u0629":"Clear foundations"}</h3><p>{ar?"\u0623\u0646\u0638\u0645\u0629 \u062e\u0644\u0641\u064a\u0629 \u0648\u0648\u0627\u062c\u0647\u0627\u062a API \u0645\u0646\u0638\u0645\u0629\u060c \u062a\u0633\u0647\u0651\u0644 \u0627\u0644\u062a\u0637\u0648\u064a\u0631 \u0648\u0627\u0644\u062a\u0648\u0633\u0651\u0639.":"Reliable APIs and organized backend systems that stay understandable as products grow."}</p></div></article><article><span>02</span><div><h3>{ar?"\u0630\u0643\u0627\u0621 \u0627\u0635\u0637\u0646\u0627\u0639\u064a \u0645\u0641\u064a\u062f":"Useful applied AI"}</h3><p>{ar?"\u0648\u0643\u0644\u0627\u0621 \u0648\u062e\u0637\u0648\u0637 RAG \u062a\u0631\u062a\u0628\u0637 \u0628\u0645\u0639\u0631\u0641\u0629 \u0627\u0644\u0639\u0645\u0644 \u0648\u062a\u062e\u062f\u0645 \u0645\u0647\u0627\u0645\u0627\u064b \u0648\u0627\u0636\u062d\u0629.":"AI agents and RAG workflows grounded in business knowledge and connected to practical tasks."}</p></div></article><article><span>03</span><div><h3>{ar?"\u062c\u0648\u062f\u0629 \u062a\u062f\u0648\u0645":"Quality that lasts"}</h3><p>{ar?"\u0623\u0647\u062a\u0645 \u0628\u0643\u0648\u062f \u0646\u0638\u064a\u0641\u060c \u062a\u0643\u0627\u0645\u0644\u0627\u062a \u0645\u0648\u062b\u0648\u0642\u0629\u060c \u0648\u0623\u062f\u0648\u0627\u062a \u062a\u062e\u0644\u064a \u0639\u0645\u0644 \u0627\u0644\u0641\u0631\u064a\u0642 \u0623\u0633\u0647\u0644.":"Clean code, dependable integrations, and tools that reduce friction for teams."}</p></div></article></div></div></section>)} betweenChoiceAndHire={(<section className="section about-collaboration-note"><div className="container"><div className="collaboration-note-inner"><p className="section-label">{ar?"\u062e\u0637\u0629 \u0639\u0645\u0644\u064a":"HOW I BUILD"}</p><h2>{ar?"\u0645\u0646 \u062d\u0627\u062c\u0629 \u0648\u0627\u0636\u062d\u0629\u060c":"From a clear need,"}<br/><em>{ar?"\u0625\u0644\u0649 \u062d\u0644\u0651 \u064a\u0646\u0645\u0648.":"to a solution that grows."}</em></h2><p className="collaboration-note-copy">{ar?"\u0623\u062d\u0648\u0651\u0644 \u0627\u062d\u062a\u064a\u0627\u062c \u0627\u0644\u0645\u0634\u0631\u0648\u0639 \u0625\u0644\u0649 \u062e\u0637\u0648\u0627\u062a \u0639\u0645\u0644\u064a\u0629\u060c \u062b\u0645 \u0623\u0628\u0646\u064a \u0623\u0646\u0638\u0645\u0629 \u0645\u0648\u062b\u0648\u0642\u0629 \u062a\u0643\u0628\u0631 \u0645\u0639 \u0646\u0645\u0648 \u0627\u0644\u0639\u0645\u0644.":"I turn a project need into practical steps, then build dependable systems that can grow with the work."}</p><div className="collaboration-note-steps"><span>{ar?"\u062a\u062d\u062f\u064a\u062f \u0627\u0644\u0623\u0648\u0644\u0648\u064a\u0629":"Set the direction"}</span><span>{ar?"\u0628\u0646\u0627\u0621 \u0627\u0644\u0623\u0633\u0627\u0633":"Build the foundation"}</span><span>{ar?"\u062c\u0627\u0647\u0632 \u0644\u0644\u0646\u0645\u0648":"Ready to grow"}</span></div></div></div></section>)}/>
      </>}

      {page === "projects" && <ProjectGrid lang={lang} projects={projects}/>}
      {page === "project" && projectSlug && <ProjectDetails lang={lang} project={projects.find(project=>project.slug===projectSlug)!} key={projectSlug}/>}
      {page === "pricing" && <Pricing lang={lang} standalone/>}

      {page === "home" && (<section id="experience" className="section experience-section"><div className="container experience-grid"><div className="experience-title reveal"><p className="section-label">{t.experienceLabel}</p><h2>{t.experienceTitle}<br/><em>{t.experienceAccent}</em></h2><div className="terminal-note"><Terminal size={16}/><span>while (curious) &#123; build(); &#125;</span></div></div><div className="timeline">{t.experience.map((item,i) => <article className="timeline-item reveal" key={item.company}><div className="timeline-dot"/><div className="timeline-meta"><span>{item.period}</span>{i === 0 && <span className="current-badge">{ar ? "حاليًا" : "CURRENT"}</span>}</div><h3>{item.role}</h3><span className="company">{item.company}</span><p>{item.text}</p></article>)}</div></div></section>)}

      {page === "contact" && (<section id="contact" className="section contact-section"><div className="container"><div className="contact-grid"><div className="contact-copy reveal"><p className="section-label">{t.contactLabel}</p><h1 className="route-title">{t.contactTitle}<br/><em>{t.contactAccent}</em><span className="contact-spark">✳</span></h1><p>{t.contactIntro}</p><a className="contact-method" href="mailto:abulailabood7@gmail.com"><span className="contact-icon"><Mail size={19}/></span><span><small>{t.emailLabel}</small><strong>abulailabood7@gmail.com</strong></span><ArrowUpRight size={18}/></a><a className="contact-method" href="tel:+972594435028"><span className="contact-icon"><Phone size={19}/></span><span><small>{t.phoneLabel}</small><strong dir="ltr">+972 59 443 5028</strong></span><ArrowUpRight size={18}/></a><div className="availability-note"><span className="status-dot"/>{t.available}</div></div><form className="contact-form reveal" onSubmit={sendMessage}><label>{ar ? "نوع المشروع" : "Project type"}<select value={selectedPlan} onChange={event=>{setSelectedPlan(event.target.value);setSubject(getPlanLabel(event.target.value,lang));}}><option value="">{ar ? "اختر نوع المشروع (اختياري)" : "Choose a project type (optional)"}</option>{projectPlans.map(plan=><option key={plan.id} value={plan.id}>{ar ? plan.ar : plan.en}{plan.price!==null ? ` — ${plan.price} ${ar ? "شيكل" : "ILS"}` : ""}</option>)}</select></label><div className="form-row"><label>{t.nameLabel}<input name="name" placeholder={t.namePlaceholder} required minLength={2} maxLength={100} autoComplete="name"/></label><label>{t.emailField}<input name="email" type="email" placeholder="you@company.com" required maxLength={254} autoComplete="email" dir="ltr"/></label></div><label>{t.subjectLabel}<input name="subject" value={subject} onChange={event=>setSubject(event.target.value)} placeholder={t.subjectPlaceholder} required minLength={2} maxLength={150}/></label><label>{t.messageLabel}<textarea name="message" placeholder={t.messagePlaceholder} required minLength={10} maxLength={5000} rows={5}/></label><div className="honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div><button className="button button-gold send-button" disabled={formState === "sending"} type="submit">{formState === "sending" ? t.sending : t.send}<ArrowUpRight size={18}/></button><p className={`form-status ${formState === "error" ? "error" : ""}`} role="status" aria-live="polite">{formState === "sent" ? t.sent : formState === "error" ? t.error : ""}</p></form></div></div></section>)}
      {(page === "home" || page === "contact") && <Pricing lang={lang}/>}
      {page === "home" && <section className="home-work-link"><div className="container reveal"><div><p className="section-label">{ar ? "من الفكرة إلى الواقع" : "FROM IDEA TO REALITY"}</p><h2>{ar ? "العمل يتحدث." : "Let the work speak."}</h2><p>{ar ? "اكتشف مشاريع في الذكاء الاصطناعي ومنصات SaaS والأتمتة." : "Explore selected projects in AI, SaaS, and intelligent automation."}</p></div><Link href={base+"/projects"} className="work-link-circle" aria-label={ar ? "استكشف المشاريع" : "Explore projects"}><ArrowUpRight size={45} strokeWidth={1}/></Link></div></section>}
    </main>

    <footer className="site-footer"><div className="container">
      <div className="footer-upper"><div><p className="section-label">{ar ? "لنصنع شيئًا يستحق." : "LET'S MAKE SOMETHING MATTER."}</p><Link className="footer-cta" href={base+"/contact"}>{ar ? "فكرتك التالية،" : "Your next idea,"}<br/><span>{ar ? "لنبدأ بها." : "starts here."}</span><ArrowUpRight size={44} strokeWidth={1}/></Link><a className="footer-email" href="mailto:abulailabood7@gmail.com">abulailabood7@gmail.com</a></div><div className="footer-nav"><div><span>{ar ? "تصفّح" : "EXPLORE"}</span>{navItems.map(item=><Link key={item.id} href={item.href}>{item.label}</Link>)}</div><div><span>{ar ? "لنتواصل" : "CONNECT"}</span><a href="https://github.com/abedAbulail" target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={12}/></a><a href="https://www.linkedin.com/in/abdulrahman-abulail-5192b8300" target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={12}/></a><a href={"/api/cv?lang="+lang} download>{t.cv}<Download size={12}/></a><a href="tel:+972594435028" dir="ltr">+972 59 443 5028</a></div></div></div>
      <div className="feedback-panel reveal"><div><span className="feedback-symbol">✧</span><h3>{t.rateTitle}</h3><p>{t.rateText}</p></div><form onSubmit={sendRating}><div className="star-picker" role="group" aria-label={t.rateLabel}>{[1,2,3,4,5].map(value => <button key={value} type="button" aria-label={`${value} / 5`} aria-pressed={rating === value} onMouseEnter={() => setHoverRating(value)} onMouseLeave={() => setHoverRating(0)} onClick={() => { setRating(value); setRatingState("idle"); }} className={(hoverRating || rating) >= value ? "active" : ""}><Star size={25} strokeWidth={1.2} fill={(hoverRating || rating) >= value ? "currentColor" : "none"}/></button>)}</div><div className="rating-input-row"><input value={feedback} onChange={e => setFeedback(e.target.value)} placeholder={t.ratePlaceholder} aria-label={t.ratePlaceholder} maxLength={1000}/><button type="submit" disabled={ratingState === "sending"} aria-label={t.rateButton}>{ratingState === "sent" ? <Check size={18}/> : <ArrowRight size={18}/>}</button></div><p className={`rating-status ${ratingState === "error" ? "error" : ""}`} role="status">{ratingState === "sent" ? t.rated : ratingState === "error" ? t.error : ratingState === "empty" ? t.selectStar : ""}</p></form></div>
      <p className="privacy-note">{t.privacy}</p>
      <div className="footer-main"><Link href={base} className="wordmark portrait-wordmark" aria-label={t.name}><BrandMark lang={lang}/></Link><p>{t.footer}</p><a href={page === "home" ? "#top" : "#main"} className="back-top" aria-label={t.back}><ArrowUpRight size={23}/></a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} {t.name}. {t.rights}</span><Link href="/admin">{t.admin}<ArrowUpRight size={12}/></Link></div>
    </div></footer>

  </div>;
}
