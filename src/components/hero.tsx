"use client";
import { useEffect, useRef } from "react";
import { content, type Locale } from "@/lib/content";
import "./hero.css";
export function Hero({ lang, projectCount: _projectCount }: { lang: Locale; projectCount: number }) {
 const ar=lang==="ar", t=content[lang];
 const chips=["Python","FastAPI","React","Next.js","PostgreSQL","LLM Systems"];
 const repeated=[...chips,...chips,...chips,...chips];
 const svgRef=useRef<SVGSVGElement>(null);
 useEffect(()=>{let alive=true;document.fonts.ready.then(()=>{if(!alive||!svgRef.current)return;const text=svgRef.current.querySelector("text");if(!text)return;const b=text.getBBox();svgRef.current.setAttribute("viewBox",`${b.x-8} ${b.y-8} ${b.width+16} ${b.height+16}`)});return()=>{alive=false}},[lang]);
 return <section className="hero" id="top" aria-labelledby="hero-title">
  <svg ref={svgRef} className="giant" viewBox="0 0 1000 300" aria-hidden="true"><defs><linearGradient id="nameFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ebdcd2"/><stop offset="1" stopColor="#ebdcd2"/></linearGradient></defs><text x="500" y="215" textAnchor="middle" direction={ar?"rtl":"ltr"}>{ar?"\u0639\u0628\u062f\u0627\u0644\u0631\u062d\u0645\u0646":"ABDALRAHMAN"}</text></svg>
  <img className="portrait" src="/images/portrait-plum-trimmed.webp" alt="" fetchPriority="high"/>
  <div className="intro"><span className="about-label">{ar?"\u0646\u0628\u0630\u0629 \u0639\u0646\u064a":"ABOUT ME"}</span><p>{ar?"\u0623\u062d\u0648\u0651\u0644 \u0627\u0644\u0623\u0641\u0643\u0627\u0631 \u0627\u0644\u0645\u0639\u0642\u0651\u062f\u0629 \u0625\u0644\u0649 \u0645\u0646\u0635\u0627\u062a \u0628\u0631\u0645\u062c\u064a\u0629 \u0645\u0648\u062b\u0648\u0642\u0629\u060c \u0648\u0648\u0643\u0644\u0627\u0621 \u0630\u0643\u0627\u0621 \u0627\u0635\u0637\u0646\u0627\u0639\u064a\u060c \u0648\u0623\u062a\u0645\u062a\u0629 \u062a\u062f\u0641\u0639 \u0623\u0639\u0645\u0627\u0644\u0643 \u0644\u0644\u0623\u0645\u0627\u0645.":t.intro}</p></div>
  <div className="numbers">{[["+2",ar?"\u0633\u0646\u0648\u0627\u062a \u062e\u0628\u0631\u0629":"Years of experience"],[String(_projectCount||8),ar?"\u0645\u0634\u0627\u0631\u064a\u0639 \u0645\u062e\u062a\u0627\u0631\u0629":"Selected projects"],["AR / EN",ar?"\u0644\u063a\u0627\u062a \u0627\u0644\u062a\u0648\u0627\u0635\u0644":"Languages"]].map(([n,label])=><div className="number-row" key={label}><strong>{n}</strong><span>{label}</span></div>)}</div>
  <h1 className="hero-role" id="hero-title">{ar?"\u0645\u0647\u0646\u062f\u0633 \u0630\u0643\u0627\u0621 \u0627\u0635\u0637\u0646\u0627\u0639\u064a":"AI Engineer"}<span>{ar?"\u0648\u0623\u0646\u0638\u0645\u0629 \u062e\u0644\u0641\u064a\u0629":"& Backend Systems"}</span></h1>
  <div className="hero-social-row"><a className="hero-collab" href={`/${lang}/contact`}>{ar?"\u0644\u0646\u062a\u0639\u0627\u0648\u0646":"Let’s collaborate"}</a><a href="https://github.com/abedAbulail" target="_blank" rel="noopener noreferrer" aria-label="GitHub">GH</a><a href="https://www.linkedin.com/in/abdulrahman-abulail-5192b8300" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">in</a><a href="mailto:abulailabood7@gmail.com" aria-label="Email">@</a></div>
  <div className="marquee" aria-label={ar?"\u0627\u0644\u062a\u0642\u0646\u064a\u0627\u062a":"Technologies"}><div className="marquee-track">{[0,1].map(copy=><div className="chip-half" key={copy} aria-hidden={copy===1}>{repeated.map((label,i)=><span className="chip" key={`${label}-${i}`}><i aria-hidden="true">+</i>{label}</span>)}</div>)}</div></div>
 </section>;
}
