import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import type { Locale } from "@/lib/content";

export const projectPlans = [
  { id: "website", price: 300, en: "Business website", ar: "موقع عادي", enDescription: "A clear online presence for your business or idea.", arDescription: "حضور واضح على الإنترنت لنشاطك أو فكرتك.", enFeatures: ["Responsive website design", "Your services and contact details", "Scope agreed before we begin"], arFeatures: ["تصميم متجاوب مع الشاشات", "عرض خدماتك ومعلومات التواصل", "تحديد نطاق العمل قبل البدء"] },
  { id: "ecommerce", price: 700, en: "Online store", ar: "متجر إلكتروني", enDescription: "A place to showcase your products and start selling.", arDescription: "مساحة لعرض منتجاتك والبدء بالبيع.", enFeatures: ["A storefront for your products", "Product browsing and ordering flow", "Store requirements agreed together"], arFeatures: ["واجهة متجر لعرض المنتجات", "مسار تصفّح وطلب المنتجات", "الاتفاق على متطلبات المتجر معًا"] },
  { id: "custom", price: null, en: "Custom project", ar: "مشروع مخصّص", enDescription: "For SaaS, AI, integrations, or a more ambitious idea.", arDescription: "لمنصات SaaS والذكاء الاصطناعي والتكاملات والأفكار الأكبر.", enFeatures: ["A conversation about your idea", "A solution tailored to your needs", "A quote based on the project scope"], arFeatures: ["نقاش لفهم فكرتك ومتطلباتك", "حل يناسب احتياجك", "عرض سعر حسب نطاق المشروع"] }
] as const;
export function getPlanLabel(id: string,lang:Locale){const plan=projectPlans.find(plan=>plan.id===id);return plan ? (lang==="ar" ? plan.ar : plan.en) : "";}

export function Pricing({ lang, standalone=false }: { lang:Locale; standalone?:boolean }) {
  const ar=lang==="ar";
  const Heading=standalone ? "h1" : "h2";
  return <section className={`section pricing-section ${standalone ? "pricing-page" : ""}`} id="pricing"><div className="container">
    <div className="section-heading reveal"><div><p className="section-label">{ar ? "بداية تناسب مشروعك" : "A START THAT FITS YOUR PROJECT"}</p><Heading className={standalone ? "route-title" : undefined}>{ar ? "فكرتك،" : "Your idea,"}<br/><em>{ar ? "وباقة تناسبها." : "the right starting point."}</em></Heading></div><p>{ar ? "أسعار واضحة لبناء المشاريع، وليست اشتراكات شهرية." : "Clear project pricing, rather than monthly subscriptions."}</p></div>
    <div className="pricing-grid">{projectPlans.map((plan,index)=><article className={`price-card reveal ${index===1 ? "price-featured" : ""}`} key={plan.id}><div className="price-card-top"><span>0{index+1}</span>{index===1&&<span className="price-badge">{ar ? "للتجارة الإلكترونية" : "FOR ONLINE SELLING"}</span>}</div><h3>{ar ? plan.ar : plan.en}</h3><p className="price-description">{ar ? plan.arDescription : plan.enDescription}</p><div className="plan-price">{plan.price!==null ? <><strong>{plan.price}</strong><span>{ar ? "شيكل" : "ILS"}<small>{ar ? "للمشروع" : "per project"}</small></span></> : <strong className="custom-price">{ar ? "خلّينا نحكي" : "Let's talk"}</strong>}</div><ul>{(ar ? plan.arFeatures : plan.enFeatures).map(feature=><li key={feature}><Check size={15}/>{feature}</li>)}</ul><Link href={`/${lang}/contact?plan=${plan.id}`} className="plan-action">{ar ? (plan.price===null ? "تواصل معي" : "اختَر هذه الباقة") : (plan.price===null ? "Discuss your project" : "Choose this plan")}<ArrowUpRight size={17}/></Link></article>)}</div>
    <p className="pricing-note">{ar ? "نتفق على المتطلبات ونطاق العمل والتفاصيل النهائية قبل البدء بتنفيذ المشروع." : "Requirements, scope, and final project details are agreed before work begins."}</p>
    {standalone&&<div className="pricing-faq reveal"><h2>{ar ? "قبل ما نبدأ" : "Before we begin"}</h2>{[
      {q:ar ? "كيف أختار الباقة؟" : "How do I choose a plan?",a:ar ? "اختَر الباقة الأقرب لفكرتك، وسيتم نقل اختيارك إلى نموذج التواصل لنناقش التفاصيل." : "Choose the plan closest to your idea. Your selection is carried into the contact form so we can discuss the details."},
      {q:ar ? "هل هذه أسعار شهرية؟" : "Are these monthly prices?",a:ar ? "لا، الأسعار المعروضة لبناء المشروع، وليست اشتراكًا شهريًا." : "No. These are project prices for the build, rather than a recurring monthly subscription."},
      {q:ar ? "ماذا لو احتجت مشروعًا مختلفًا؟" : "What if my project is different?",a:ar ? "اختَر مشروعًا مخصّصًا، وأخبرني عن فكرتك ومتطلباتك حتى نحدّد الحل والنطاق المناسبين." : "Choose a custom project and tell me about your requirements so we can define the right solution and scope."}
    ].map(item=><details key={item.q}><summary>{item.q}<span>+</span></summary><p>{item.a}</p></details>)}</div>}
  </div></section>;
}
