"use client";
import { useEffect, useRef, useState } from "react";
import { Check, ClipboardList, Code2, Compass, Paintbrush, Pause, Play, Rocket, ShieldCheck } from "lucide-react";
import type { Locale } from "@/lib/content";

const stages = [
  { icon: ClipboardList, en: "Discover", ar: "نفهم فكرتك", shortEn: "Your goals, your business, your project.", shortAr: "معلوماتك وأهدافك ومتطلبات المشروع.", enText: "We start with a conversation about your business, users, and what the project needs to achieve. We collect the information and content needed to move forward.", arText: "نبدأ بحديث عن نشاطك ومستخدميك والهدف من المشروع، ونجمع المعلومات والمحتوى والمتطلبات اللازمة للانطلاق.", outputEn: "A clear project brief", outputAr: "متطلبات واضحة للمشروع" },
  { icon: Compass, en: "Study & plan", ar: "ندرس ونخطّط", shortEn: "Define the scope and the right approach.", shortAr: "نحدّد النطاق والحل المناسب.", enText: "We review the requirements, work out the main flows and integrations, and agree on the project scope and a practical plan before building.", arText: "نحلّل المتطلبات ومسارات الاستخدام والتكاملات المطلوبة، ونتفق على نطاق المشروع وخطة عمل واضحة قبل التنفيذ.", outputEn: "An agreed scope and plan", outputAr: "نطاق وخطة عمل متفق عليهما" },
  { icon: Paintbrush, en: "Design", ar: "نصمّم التجربة", shortEn: "Shape the interface and user journey.", shortAr: "نرسم الواجهات ورحلة المستخدم.", enText: "The idea becomes an interface and a clear user journey. We review the direction together so the product feels right before development moves ahead.", arText: "نحوّل الفكرة إلى واجهات ورحلة استخدام مفهومة، ونراجع الاتجاه معك حتى يكون شكل المنتج وتجربته واضحين قبل إكمال التطوير.", outputEn: "A reviewed design direction", outputAr: "تصميم واتجاه واضحان" },
  { icon: Code2, en: "Build", ar: "نبني ونربط", shortEn: "Develop the product and its integrations.", shortAr: "نطوّر المنتج ونربط مكوّناته.", enText: "I build the interfaces, backend, database, and the integrations agreed in the scope. We keep in touch as the project takes shape.", arText: "أطوّر الواجهات والأنظمة الخلفية وقاعدة البيانات والتكاملات المتفق عليها، ونتابع معًا تقدّم المشروع أثناء التنفيذ.", outputEn: "A working product", outputAr: "نسخة عملية من المشروع" },
  { icon: ShieldCheck, en: "Test & refine", ar: "نفحص ونراجع", shortEn: "Check the details together.", shortAr: "نجرّب التفاصيل ونراجعها معك.", enText: "We test the main flows, check the experience across screen sizes, and review your feedback to resolve issues before delivery.", arText: "نفحص المسارات الرئيسية وتجربة الشاشات المختلفة، ونراجع ملاحظاتك لمعالجة المشاكل قبل التسليم.", outputEn: "A reviewed, tested version", outputAr: "نسخة مجرّبة وجاهزة للتسليم" },
  { icon: Rocket, en: "Deliver & launch", ar: "نسلّم وننطلق", shortEn: "Handover, setup, and the next step.", shortAr: "تسليم وتجهيز وتشغيل المشروع.", enText: "We prepare the agreed launch setup, hand over the project, and walk through how to use and manage what has been built.", arText: "نجهّز الإطلاق حسب الاتفاق، ونسلّمك المشروع ونشرح لك طريقة استخدام وإدارة ما تم بناؤه.", outputEn: "Project handover", outputAr: "تسليم المشروع وشرح استخدامه" }
];
const positions = [[200,110],[600,110],[1000,110],[1000,330],[600,330],[200,330]];
const progress = [0,22,44,56,78,100];

export function WorkProcess({ lang }: { lang: Locale }) {
  const ar=lang==="ar";
  const [active,setActive]=useState(0);
  const [playing,setPlaying]=useState(true);
  const [reduced,setReduced]=useState(false);
  const [inView,setInView]=useState(false);
  const section=useRef<HTMLElement>(null);
  useEffect(()=>{const media=window.matchMedia("(prefers-reduced-motion: reduce)");const update=()=>setReduced(media.matches);update();media.addEventListener("change",update);const observer=new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:.15});if(section.current)observer.observe(section.current);return()=>{media.removeEventListener("change",update);observer.disconnect();};},[]);
  useEffect(()=>{if(!playing||reduced||!inView)return;const timer=setInterval(()=>setActive(value=>(value+1)%stages.length),3400);return()=>clearInterval(timer);},[playing,reduced,inView]);
  const stage=stages[active];
  return <section ref={section} className="section process-section" id="process"><div className="container">
    <div className="section-heading reveal"><div><p className="section-label">{ar ? "رحلتنا معًا" : "HOW WE WORK TOGETHER"}</p><h2>{ar ? "من أول حديث،" : "From first hello,"}<br/><em>{ar ? "لحدّ التسليم." : "to the final handover."}</em></h2></div><div className="process-intro"><p>{ar ? "مسار واضح، خطوة بخطوة. اختَر مرحلة لتعرف تفاصيلها." : "A clear path, one step at a time. Select a stage to explore it."}</p><button className="process-play" onClick={()=>setPlaying(value=>!value)} disabled={reduced} aria-label={playing ? (ar ? "إيقاف حركة المسار" : "Pause process animation") : (ar ? "تشغيل حركة المسار" : "Play process animation")}>{playing&&!reduced ? <Pause size={13}/> : <Play size={13}/>}<span>{ar ? (playing&&!reduced ? "إيقاف الحركة" : "تشغيل المسار") : (playing&&!reduced ? "Pause journey" : "Play journey")}</span></button></div></div>
    <div className="process-board reveal" dir={ar ? "rtl" : "ltr"}>
      <svg className="process-route" viewBox="0 0 1200 440" preserveAspectRatio="none" aria-hidden="true" style={{transform:ar ? "scaleX(-1)" : undefined}}><path className="process-track" d="M200 110H1000V330H200" fill="none"/><path className="process-progress" d="M200 110H1000V330H200" pathLength={100} fill="none" strokeDasharray={100} strokeDashoffset={100-progress[active]}/><g className="process-traveler" style={{transform:`translate(${positions[active][0]}px,${positions[active][1]}px) rotate(${active<2 ? 0 : active===2 ? 90 : 180}deg)`}}><circle r="17"/><path d="M-6 0H6M1-5L6 0 1 5"/></g></svg>
      <ol className="process-steps">{stages.map((item,index)=><li key={item.en} className={`process-step ${index===active ? "is-active" : ""} ${index<active ? "is-done" : ""}`}><button onClick={()=>{setActive(index);setPlaying(false);}} aria-pressed={active===index}><div className="process-step-top"><span className="process-step-icon">{index<active ? <Check size={21}/> : <item.icon size={21}/>}</span><span>0{index+1}</span></div><h3>{ar ? item.ar : item.en}</h3><p>{ar ? item.shortAr : item.shortEn}</p></button></li>)}</ol>
    </div>
    <div className="process-explanation reveal"><div><span className="process-current">0{active+1} / 06</span><h3>{ar ? stage.ar : stage.en}</h3><p>{ar ? stage.arText : stage.enText}</p></div><span className="process-output"><Check size={16}/>{ar ? stage.outputAr : stage.outputEn}</span></div>
  </div></section>;
}
