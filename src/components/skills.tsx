import { Code2, Database, GitBranch, Layers3, Sparkles, Terminal } from "lucide-react";
import type { Locale } from "@/lib/content";

const groups = [
  { icon: Code2, en: "Languages", ar: "لغات البرمجة", skills: ["Python", "JavaScript", "PHP", "SQL"] },
  { icon: Terminal, en: "Backend & APIs", ar: "الأنظمة الخلفية", skills: ["FastAPI", "Laravel", "REST APIs", "API Architecture"] },
  { icon: Sparkles, en: "AI & automation", ar: "الذكاء الاصطناعي والأتمتة", skills: ["LLM Integration", "RAG", "AI Agents", "Voice AI", "Prompt Engineering"] },
  { icon: Layers3, en: "Frontend", ar: "واجهات المستخدم", skills: ["React.js", "Next.js", "JavaScript"] },
  { icon: Database, en: "Databases", ar: "قواعد البيانات", skills: ["PostgreSQL", "MySQL", "ChromaDB", "Vector Search"] },
  { icon: GitBranch, en: "Engineering practices", ar: "ممارسات هندسية", skills: ["Git", "Multi-tenant SaaS", "OOP", "Agile", "Scalable Architecture"] }
];

export function Skills({ lang }: { lang: Locale }) {
  const ar = lang === "ar";
  return <section className="section skills-section" id="skills"><div className="container">
    <div className="section-heading reveal"><div><p className="section-label">{ar ? "الأدوات وراء الحلول" : "THE TOOLS BEHIND THE SOLUTIONS"}</p><h2>{ar ? "مهاراتي،" : "My toolkit,"}<br/><em>{ar ? "في خدمة فكرتك." : "your next advantage."}</em></h2></div><p>{ar ? "تقنيات أستخدمها لربط الفكرة بالتنفيذ، وبناء أنظمة تعمل في العالم الحقيقي." : "The technologies I use to connect ideas with execution and build systems that work in the real world."}</p></div>
    <div className="skills-grid">{groups.map((group,i)=><article className="skill-card reveal" key={group.en} style={{ transitionDelay: `${(i%3)*70}ms` }}><div className="skill-card-top"><group.icon size={25} strokeWidth={1.3}/><span>0{i+1}</span></div><h3>{ar ? group.ar : group.en}</h3><div className="skill-list">{group.skills.map(skill=><span key={skill}>{skill}</span>)}</div></article>)}</div>
  </div></section>;
}
