"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, RotateCw } from "lucide-react";
import type { Locale } from "@/lib/content";

const facts = [
  { key: "hometown", en: ["Which village am I from?", "Where is my hometown?", "Which place near Nablus do I come from?", "Where in Palestine did I grow up?", "What is my hometown called?"], ar: ["من أي بلدة أنا؟", "وين بلدتي؟", "من أي منطقة قريبة من نابلس أنا؟", "من وين أنا بفلسطين؟", "شو اسم بلدتي؟"], answer: ["Burqa, near Nablus", "Burqa, near Nablus", "Burqa, near Nablus", "Burqa, near Nablus", "Burqa, near Nablus"] },
  { key: "graduation", en: ["When did I graduate?", "What year did I finish university?", "Which year is my graduation year?", "When did I complete my Computer Science degree?", "What year did I graduate from An-Najah?"], ar: ["متى تخرجت؟", "بأي سنة خلصت الجامعة؟", "شو سنة تخرجي؟", "متى أنهيت تخصص علوم الحاسوب؟", "بأي سنة تخرجت من جامعة النجاح؟"], answer: ["2025", "2025", "2025", "2025", "2025"] },
  { key: "employer", en: ["Which company did I work with in Nablus?", "Where did I gain close to a year of office experience?", "Which AI company is part of my work story?", "Where is my recent company experience from?", "What is the name of the company I worked at?"], ar: ["بأي شركة اشتغلت في نابلس؟", "وين أخذت خبرة مكتب تقارب السنة؟", "شو اسم شركة الذكاء الاصطناعي اللي اشتغلت فيها؟", "من وين خبرتي الأخيرة بالشركات؟", "شو اسم الشركة اللي اشتغلت معها؟"], answer: ["Zuccess AI", "Zuccess AI", "Zuccess AI", "Zuccess AI", "Zuccess AI"] },
  { key: "role", en: ["What is my current developer role?", "How do I describe my development work?", "Which broad developer role have I worked in?", "What kind of developer am I?", "What is my hands-on software role?"], ar: ["شو دوري كمطوّر؟", "كيف بوصف شغلي بالبرمجة؟", "شو نوع التطوير اللي بشتغل فيه؟", "أي نوع مطوّر أنا؟", "شو دوري العملي بالبرمجيات؟"], answer: ["Full Stack Developer", "Full Stack Developer", "Full Stack Developer", "Full Stack Developer", "Full Stack Developer"] },
  { key: "focus", en: ["Which two areas do I especially like?", "Where do I want to build my career?", "What are my main technical interests?", "Which areas do I want to specialize in?", "What is my preferred engineering direction?"], ar: ["شو المجالين اللي بميل إلهم أكثر؟", "وين حاب أبني مسيرتي؟", "شو اهتماماتي التقنية الأساسية؟", "بأي مجالين بدي أتخصص؟", "شو الاتجاه المهني اللي بناسبني؟"], answer: ["Backend and AI Automation", "Backend and AI Automation", "Backend and AI Automation", "Backend and AI Automation", "Backend and AI Automation"] },
  { key: "automation", en: ["Which tools do I use for business automation?", "What do I use with WhatsApp APIs to automate work?", "Which workflow tool is part of my toolkit?", "What do I connect to automate business tasks?", "Which tools support my automation work?"], ar: ["شو الأدوات اللي بستخدمها لأتمتة الأعمال؟", "شو بستخدم مع WhatsApp APIs لأتمتة الشغل؟", "أي أداة لسير العمل موجودة بتقنياتي؟", "شو بربط لأتمتة مهام الأعمال؟", "شو الأدوات اللي بتساعدني بالأتمتة؟"], answer: ["n8n and WhatsApp APIs", "n8n and WhatsApp APIs", "n8n and WhatsApp APIs", "n8n and WhatsApp APIs", "n8n and WhatsApp APIs"] },
  { key: "kataloji", en: ["What is my digital catalog SaaS called?", "Which project helps shops and restaurants show products?", "What is my catalog platform project?", "Which SaaS takes orders through WhatsApp?", "What is the name of my catalog builder?"], ar: ["شو اسم مشروع الكتالوجات الرقمية تبعي؟", "أي مشروع بساعد المحلات والمطاعم يعرضوا منتجاتهم؟", "شو اسم منصة الكتالوجات؟", "أي SaaS بستقبل طلبات عبر واتساب؟", "شو اسم أداة بناء الكتالوجات تبعتي؟"], answer: ["Kataloji", "Kataloji", "Kataloji", "Kataloji", "Kataloji"] },
  { key: "cyperx", en: ["What is the name of my own tech brand?", "Which brand do I use for technology solutions?", "What is my business brand called?", "Under what name do I offer tech solutions?", "What is my personal technology brand?"], ar: ["شو اسم علامتي التقنية الخاصة؟", "تحت أي اسم بقدم حلول تقنية؟", "شو اسم البراند تبعي؟", "بأي اسم بشتغل بحلول الشركات؟", "شو اسم علامتي التجارية؟"], answer: ["CyperX", "CyperX", "CyperX", "CyperX", "CyperX"] },
  { key: "projects", en: ["Which is one of my other projects?", "What project did I build for sales teams?", "Which project helps plan AI content?", "Name one project besides Kataloji.", "Which project is part of my portfolio?"], ar: ["شو واحد من مشاريعي الثانية؟", "شو المشروع اللي بنيته لفرق المبيعات؟", "أي مشروع بساعد بتخطيط محتوى الذكاء الاصطناعي؟", "اذكر مشروعًا غير Kataloji.", "أي مشروع موجود ضمن أعمالي؟"], answer: ["CyperX Sales Desk", "CyperX Sales Desk", "AI Content Planner", "FarmCare, U-Turn, or Docktor", "AI Content Planner"] },
  { key: "design", en: ["What kind of design do I prefer?", "What do I want my portfolio design to feel like?", "Which design style do I avoid?", "What matters to me in a user experience?", "What do I value in visual design?"], ar: ["شو نوع التصاميم اللي بفضلها؟", "كيف بحب يكون تصميم موقعي؟", "أي أسلوب تصميم ما بحبه؟", "شو بهمني بتجربة المستخدم؟", "شو بقدّر بالتصميم البصري؟"], answer: ["Distinctive, polished design", "Distinctive, polished design", "Distinctive, polished design", "Detailed UX and visual consistency", "Distinctive, polished design"] },
  { key: "interests", en: ["What do I enjoy beyond programming?", "Which topics excite me?", "What interests do I combine with technology?", "What kind of games have I looked for?", "What do I like exploring in tech?"], ar: ["شو بهتم فيه غير البرمجة؟", "شو المواضيع اللي بتحمسني؟", "شو بجمع مع اهتمامي بالتكنولوجيا؟", "أي نوع ألعاب دورت عليها؟", "شو بحب أستكشف بالتقنية؟"], answer: ["Technology and entrepreneurship", "Technology and entrepreneurship", "Technology and entrepreneurship", "Tactical mobile games", "AI tools and productivity"] },
];

const answers = ["Burqa, near Nablus", "2025", "Zuccess AI", "Full Stack Developer", "Backend and AI Automation", "n8n and WhatsApp APIs", "Kataloji", "CyperX", "CyperX Sales Desk", "AI Content Planner", "Distinctive, polished design", "Technology and entrepreneurship", "Tactical mobile games", "Computer Science"];
const choices = [
  { en: ["Build a useful tool", "Explore a new place", "Relax with a good book"], ar: ["أبني أداة مفيدة", "أستكشف مكانًا جديدًا", "أسترخي مع كتاب ممتع"], me: 0 },
  { en: ["A clean API", "A polished interface", "A clever automation"], ar: ["واجهة API مرتبة", "واجهة أنيقة", "أتمتة ذكية"], me: 0 },
  { en: ["Learn by building", "Learn by reading", "Learn with a team"], ar: ["أتعلم بالتطبيق", "أتعلم بالقراءة", "أتعلم مع فريق"], me: 0 },
  { en: ["A practical solution", "A bold experiment", "A simple conversation"], ar: ["حل عملي", "تجربة جريئة", "حديث بسيط"], me: 0 },
  { en: ["Make systems reliable", "Make products beautiful", "Make work effortless"], ar: ["أجعل الأنظمة موثوقة", "أجعل المنتجات جميلة", "أجعل العمل أسهل"], me: 0 },
];

const compliments = [
  { ar: ["أنت", "مبدع", "وقدّها"], en: ["You're", "creative", "and capable"] },
  { ar: ["وجودك", "يترك", "أثر حلو"], en: ["Your presence", "leaves", "a good mark"] },
  { ar: ["أفكارك", "تستاهل", "تطلع للنور"], en: ["Your ideas", "deserve", "to be seen"] },
  { ar: ["كل خطوة", "بتعملها", "بتقرّبك"], en: ["Every step", "you take", "moves you forward"] },
  { ar: ["عندك", "إصرار", "بيلفت النظر"], en: ["Your", "determination", "stands out"] },
  { ar: ["شغلك", "فيه روح", "وشخصية"], en: ["Your work", "has heart", "and character"] },
  { ar: ["أنت", "أشطر مما", "بتتخيّل"], en: ["You're", "better than", "you think"] },
  { ar: ["طموحك", "كبير", "وبيليق فيك"], en: ["Your ambition", "is big", "and suits you"] },
  { ar: ["اليوم", "فرصة جديدة", "إلك"], en: ["Today is", "a new chance", "for you"] },
  { ar: ["أنت", "بتستاهل", "كل خير"], en: ["You", "deserve", "good things"] },
];

export function AboutExperience({ lang, betweenChallengeAndChoice, betweenChoiceAndHire }: { lang: Locale; betweenChallengeAndChoice?: ReactNode; betweenChoiceAndHire?: ReactNode }) {
  const ar = lang === "ar";
  const [questionIndex, setQuestionIndex] = useState<number | null>(null);
  const [wheelRotation, setWheelRotation] = useState(-90);
  const [questionReady, setQuestionReady] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [answeredWith, setAnsweredWith] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [answersGiven, setAnswersGiven] = useState<number[]>([]);
  const [result, setResult] = useState(false);
  const [hireSpinning, setHireSpinning] = useState(false);
  const [hireResult, setHireResult] = useState(false);
  const [hireSpinCount, setHireSpinCount] = useState(0);
  const [complimentIndex, setComplimentIndex] = useState(9);
  const [complimentRolling, setComplimentRolling] = useState(false);
  const [leverPulled, setLeverPulled] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [trackingReady, setTrackingReady] = useState(false);
  const [visitorName, setVisitorName] = useState("");
  const rollInterval = useRef<number | null>(null);
  const rollTimeout = useRef<number | null>(null);
  const initialized = useRef(false);
  const questions = useMemo(() => facts.flatMap((fact, i) => fact.en.map((prompt, j) => ({ prompt: ar ? fact.ar[j] : prompt, correct: fact.answer[j], id: i * 5 + j }))), [ar]);
  useEffect(() => () => {
    if (rollInterval.current !== null) window.clearInterval(rollInterval.current);
    if (rollTimeout.current !== null) window.clearTimeout(rollTimeout.current);
  }, []);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    try {
      const completed = window.localStorage.getItem("about-welcome-v1") === "done";
      const savedName = window.localStorage.getItem("about-visitor-name") || "";
      setVisitorName(savedName);
      if (completed) {
        setTrackingReady(true);
        void trackAbout("page_enter", {}, savedName);
      } else setWelcomeOpen(true);
    } catch { setWelcomeOpen(true); }
  }, []);
  const question = questionIndex === null ? null : questions[questionIndex];
  const pickQuestion = () => {
    if (spinning) return;
    const nextQuestion = Math.floor(Math.random() * questions.length);
    const target = nextQuestion * (360 / questions.length) - 90;
    setQuestionIndex(nextQuestion);
    setWheelRotation(current => current + 1440 + ((target - current % 360 + 360) % 360));
    setQuestionReady(false);
    setAnsweredWith(null);
    setSpinning(true);
    window.setTimeout(() => { setQuestionReady(true); setSpinning(false); }, 2100);
  };
  const options = useMemo(() => question ? [question.correct, ...answers.filter(answer => answer !== question.correct).slice((questionIndex ?? 0) % 6, (questionIndex ?? 0) % 6 + 2)].sort(() => Math.random() - 0.5) : [], [question, questionIndex]);
  const progress = answersGiven.length;

  function answerQuestion(value: string) {
    if (!question || !questionReady || answeredWith !== null) return;
    setAnsweredWith(value);
    void trackAbout("question_answer", { questionId: question.id, question: question.prompt, selected: value, correct: question.correct, isCorrect: value === question.correct });
  }

  function submitChoice() {
    if (selected === null) return;
    const currentChoice = choices[progress];
    const chosen = currentChoice[ar ? "ar" : "en"][selected];
    const myChoice = currentChoice[ar ? "ar" : "en"][currentChoice.me];
    const nextAnswers = [...answersGiven, selected];
    setAnswersGiven(nextAnswers); setSelected(null);
    void trackAbout("match_answer", { questionId: progress, chosen, myChoice, matched: selected === currentChoice.me });
    if (nextAnswers.length === 5) {
      const score = Math.round(nextAnswers.reduce((sum, value, i) => sum + (value === choices[i].me ? 1 : 0), 0) * 100 / nextAnswers.length);
      setResult(true);
      void trackAbout("similarity", { score });
    }
  }
  function spinHireWheel() {
    if (hireSpinning) return;
    void trackAbout("hire_click");
    setHireResult(false);
    setHireSpinning(true);
    setHireSpinCount(count => count + 1);
    window.setTimeout(() => { setHireSpinning(false); setHireResult(true); }, 3200);
  }
  function pullComplimentLever() {
    if (complimentRolling) return;
    void trackAbout("compliment_click");
    setComplimentRolling(true);
    setLeverPulled(true);
    window.setTimeout(() => setLeverPulled(false), 1920);
    rollInterval.current = window.setInterval(() => setComplimentIndex(index => (index + 1 + Math.floor(Math.random() * 3)) % compliments.length), 105);
    rollTimeout.current = window.setTimeout(() => {
      if (rollInterval.current !== null) window.clearInterval(rollInterval.current);
      setComplimentIndex(Math.floor(Math.random() * compliments.length));
      setComplimentRolling(false);
    }, 1900);
  }
  function trackAbout(action: string, details: Record<string, unknown> = {}, name = visitorName) {
    if (!trackingReady && action !== "page_enter") return Promise.resolve();
    return fetch("/api/about-session", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, details, locale: lang, name: name || null }), keepalive: true,
    }).then(() => undefined).catch(() => undefined);
  }
  function beginAboutVisit(name: string) {
    const cleanName = name.trim().slice(0, 80);
    setVisitorName(cleanName);
    try {
      window.localStorage.setItem("about-welcome-v1", "done");
      if (cleanName) window.localStorage.setItem("about-visitor-name", cleanName);
      else window.localStorage.removeItem("about-visitor-name");
    } catch { /* continue anonymously if browser storage is unavailable */ }
    setWelcomeOpen(false);
    setTrackingReady(true);
    void trackAbout("page_enter", {}, cleanName);
  }
  const similarity = answersGiven.length ? Math.round(answersGiven.reduce((sum, value, i) => sum + (value === choices[i].me ? 1 : 0), 0) * 100 / answersGiven.length) : 0;
  const gaugeAngle = result ? (similarity - 50) * 1.8 : 0;

  return <>
    {welcomeOpen && <div className="about-welcome-backdrop"><form className="about-welcome-dialog" onSubmit={event => { event.preventDefault(); beginAboutVisit(visitorName); }}><p className="section-label">{ar ? "أهلًا في صفحة النبذة" : "WELCOME TO MY ABOUT PAGE"}</p><h2>{ar ? "شو اسمك؟" : "What should I call you?"}</h2><p>{ar ? "إذا بتحب، اكتب اسمك عشان يظهر مع تفاعلك في لوحة الإدارة. بتقدر تكمل بدون اسم." : "Add your name if you like. It will appear with your activity in my admin dashboard, or you can continue anonymously."}</p><label htmlFor="about-visitor-name">{ar ? "اسمك (اختياري)" : "Your name (optional)"}</label><input id="about-visitor-name" value={visitorName} onChange={event => setVisitorName(event.target.value)} maxLength={80} autoComplete="given-name" placeholder={ar ? "اكتب اسمك" : "Enter your name"}/><div className="about-welcome-actions"><button className="button button-gold" type="submit">{ar ? "كمّل" : "Continue"}<ArrowUpRight size={16}/></button><button className="about-welcome-skip" type="button" onClick={() => beginAboutVisit("")}>{ar ? "كمّل كمجهول" : "Continue anonymously"}</button></div><small>{ar ? "الاسم اختياري، والتفاعلات تُحفظ في لوحة الإدارة." : "Your name is optional. Your answers and page activity are saved in the admin dashboard."}</small></form></div>}
    <section className="section about-games" id="games"><div className="container"><div className="section-heading"><div><p className="section-label">{ar ? "تحدّي المعرفة" : "THE KNOW ME CHALLENGE"}</p><h2>{ar ? "قديش بتعرفني؟" : "How well do you know me?"}</h2></div><p>{ar ? "لفّ العجلة واختبر معلوماتك عني. معك ثلاث محاولات لكل سؤال." : "Spin the wheel and see what you know about me. You get three tries per question."}</p></div>
      <div className="about-game-card question-game-card"><div className={`about-wheel ${spinning ? "is-spinning" : ""}`} aria-label={ar ? "عجلة الأسئلة الخمسين" : "Wheel with 50 questions"}>
        <div className="about-wheel-questions" aria-hidden="true">{questions.map((item, index) => <span key={item.id} style={{ transform: `rotate(${index * (360 / questions.length)}deg) translateY(calc(-1 * var(--question-radius))) rotate(${-index * (360 / questions.length)}deg)` }}>?</span>)}</div>
        <span className="about-wheel-needle" style={{ transform: `rotate(${wheelRotation}deg)` }} aria-hidden="true"><i/></span><span className="about-wheel-hub" aria-hidden="true"/>
      </div><div className="about-quiz"><span className="about-game-kicker">{ar ? "٥٠ سؤالًا · محاولة واحدة" : "50 QUESTIONS · 1 TRY EACH"}</span><h3>{spinning ? (ar ? "العجلة تلف…" : "The wheel is spinning…") : question && questionReady ? question.prompt : (ar ? "جاهز تختبر معلوماتك؟" : "Ready to test your knowledge?")}</h3>
        {question && questionReady && <><div className="about-answer-options">{options.map(option => <button key={`${question.id}-${option}`} className={`about-answer-button ${answeredWith !== null && option === question.correct ? "is-correct" : ""} ${answeredWith === option && option !== question.correct ? "is-wrong" : ""}`} onClick={() => answerQuestion(option)} disabled={answeredWith !== null}>{option}<ArrowUpRight size={15}/></button>)}</div><p className={`about-game-feedback ${answeredWith === null ? "" : answeredWith === question.correct ? "is-correct" : "is-wrong"}`} aria-live="polite">{answeredWith === null ? (ar ? "اختر إجابة واحدة — معك محاولة واحدة." : "Choose one answer — you get one try.") : answeredWith === question.correct ? (ar ? "إجابة صحيحة! ممتاز" : "Correct! Nice one") : (ar ? `الجواب الصحيح: ${question.correct}` : `Correct answer: ${question.correct}`)}</p></>}
        <button className="button button-gold" onClick={pickQuestion} disabled={spinning}><RotateCw size={17}/>{spinning ? (ar ? "تدور…" : "Spinning…") : ar ? "لف العجلة" : "Spin the wheel"}</button>
      </div></div>
    </div></section>
    {betweenChallengeAndChoice}
    <section className="section about-games about-choice-section"><div className="container"><div className="section-heading"><div><p className="section-label">{ar ? "لو خيروك" : "WOULD YOU RATHER?"}</p><h2>{ar ? "اكتشف مدى التقارب بيننا" : "See how alike we are"}</h2></div><p>{ar ? "اختر جوابك في خمس جولات، وشوف نسبة التقارب بيننا." : "Make your pick in five rounds and see how closely we match."}</p></div>
      <div className="about-game-card choice-card"><div className="choice-gauge" role="img" aria-label={result ? (ar ? `مؤشر التقارب ${similarity}%` : `Similarity gauge ${similarity}%`) : (ar ? "عداد التقارب" : "Similarity gauge")}>
        <svg viewBox="0 0 300 180" aria-hidden="true"><path className="choice-gauge-arc" d="M 28 154 A 122 122 0 0 1 272 154"/><path className="choice-gauge-inner" d="M 48 154 A 102 102 0 0 1 252 154"/><g className="choice-gauge-needle" style={{ transform: `rotate(${gaugeAngle}deg)` }}><path d="M 150 154 L 146 61 L 150 48 L 154 61 L 150 154 Z"/></g><circle className="choice-gauge-hub" cx="150" cy="154" r="9"/></svg>
        <div className="choice-gauge-labels"><span>{ar ? "غير متشابه" : "NOT ALIKE"}</span><span>{ar ? "متوسط" : "MEDIUM"}</span><span>{ar ? "متشابه جدًا" : "VERY ALIKE"}</span></div>
      </div><div className="about-quiz"><span className="about-game-kicker">{progress}/5 {ar ? "أسئلة" : "QUESTIONS"}</span><h3>{result ? (ar ? `نسبة التقارب: ${similarity}%` : `Your similarity: ${similarity}%`) : (ar ? "لو خيّروك، أي خيار بتختار؟" : "If you had to choose, what would you pick?")}</h3>
        {!result && progress < 5 && <><div className="about-answer-options">{choices[progress][ar ? "ar" : "en"].map((option, i) => <button key={option} className={`about-answer-button ${selected === i ? "is-selected" : ""}`} onClick={() => setSelected(i)}>{option}<ArrowUpRight size={15}/></button>)}</div><button className="button button-gold" onClick={submitChoice} disabled={selected === null}><ArrowUpRight size={17}/>{ar ? "اعتمد اختياري" : "Lock in my pick"}</button></>}
        {result && <><p className="about-game-feedback">{ar ? "النسبة للمرح فقط، مش مقياس علمي!" : "Just for fun, not a scientific measure!"}</p><button className="button button-gold" onClick={() => { setResult(false); setAnswersGiven([]); }}><RotateCw size={17}/>{ar ? "العب مرة ثانية" : "Play again"}</button></>}
      </div></div>
    </div></section>
    {betweenChoiceAndHire}
    <section className="section about-games hire-wheel-section"><div className="container"><div className="section-heading"><div><p className="section-label">{ar ? "قرار مصيري جدًا" : "A VERY SERIOUS DECISION"}</p><h2>{ar ? "بتشغّلني ولا لأ؟" : "Would you hire me?"}</h2></div><p>{ar ? "لفّ العجلة وخلي الجاذبية تقرر… بس غالبًا عارفين وين رح توقف." : "Spin the wheel and let gravity decide… though we both know where it will land."}</p></div>
      <div className="about-game-card hire-game-card"><div key={hireSpinCount} className={`hire-wheel ${hireSpinning ? "is-swinging" : hireResult ? "has-landed" : ""}`} aria-label={ar ? "عجلة قرار التوظيف" : "Would you hire me wheel"}>
        <span className="hire-half hire-half-top">{ar ? "ما تشغّلني" : "DON'T HIRE"}</span><span className="hire-half hire-half-bottom">{ar ? "شغّلني" : "HIRE ME"}</span>
        <span className="hire-needle" aria-hidden="true"/><span className="hire-hub" aria-hidden="true"/>
      </div><div className="about-quiz"><span className="about-game-kicker">{ar ? "لفّة واحدة… وقرار محسوم" : "ONE SPIN · FINAL DECISION"}</span><h3>{hireSpinning ? (ar ? "استنى نشوف وين رح توقف…" : "Let's see where it lands…") : hireResult ? (ar ? "الجاذبية اختارت: شغّلني!" : "Gravity says: hire me!") : (ar ? "جاهز تحسمها؟" : "Ready to make the call?")}</h3><p className="about-game-feedback">{hireResult ? (ar ? "كانت مزحة… بس أنا جاهز أبلّش" : "Just kidding… but I am ready to get started") : (ar ? "العصا رح تتأرجح، وبعدين الجاذبية بتعرف الصح." : "The stick will swing, then gravity will do the right thing.")}</p><button className="button button-gold" onClick={spinHireWheel} disabled={hireSpinning}><RotateCw size={17}/>{hireSpinning ? (ar ? "بتلف…" : "Spinning…") : hireResult ? (ar ? "لفّها كمان مرة" : "Spin again") : (ar ? "لف العجلة" : "Spin the wheel")}</button></div></div>
    </div></section>
    <section className="section about-games compliment-section"><div className="container"><div className="section-heading"><div><p className="section-label">{ar ? "كلمة من القلب" : "A LITTLE KINDNESS"}</p><h2>{ar ? "إنت بتستحق كلمة حلوة اليوم" : "You deserve a kind word today"}</h2></div><p>{ar ? "اسحب المقبض لتحت وخلي ماكينة الحظ تختارلك مدحة." : "Pull the handle and let the compliment machine pick a little boost for you."}</p></div>
      <div className="about-game-card compliment-card"><div className={`compliment-machine ${complimentRolling ? "is-rolling" : ""}`}>
        <div className="compliment-slots" dir={ar ? "rtl" : "ltr"}>{compliments[complimentIndex][ar ? "ar" : "en"].map((word, index) => <div className={`compliment-slot compliment-slot-${index + 1}`} key={index}><span>{word}</span></div>)}</div>
        <div className={`compliment-switch ${leverPulled ? "is-on" : ""}`}><button type="button" className="compliment-switch-button" onClick={pullComplimentLever} disabled={complimentRolling} aria-pressed={leverPulled} aria-label={ar ? "شغّل ماكينة الكلمات الحلوة" : "Turn on the compliment machine"}><span className="compliment-switch-label">{ar ? "تشغيل" : "ON"}</span><span className="compliment-switch-track"><i/></span><span className="compliment-switch-label">{ar ? "إيقاف" : "OFF"}</span></button></div>
      </div><div className="about-quiz"><span className="about-game-kicker">{complimentRolling ? (ar ? "لحظة… عم ندوّرلك على كلمة حلوة" : "One moment… finding the right words") : (ar ? "اسحب المقبض لتحت" : "PULL THE HANDLE DOWN")}</span><h3 aria-live="polite">{complimentRolling ? (ar ? "يا ترى شو رح تطلع؟" : "What will it say?") : compliments[complimentIndex][ar ? "ar" : "en"].join(" ")}</h3><p className="about-game-feedback">{complimentRolling ? (ar ? "الكلمات عم تلف…" : "The words are rolling…") : (ar ? "هاي الكلمة إلك اليوم. خذها معك" : "This one is for you today. Keep it with you")}</p><button type="button" className="button button-gold" onClick={pullComplimentLever} disabled={complimentRolling}><RotateCw size={17}/>{complimentRolling ? (ar ? "عم تلف…" : "Rolling…") : ar ? "اسحب المقبض" : "Pull the handle"}</button></div></div>
    </div></section>
  </>;
}
