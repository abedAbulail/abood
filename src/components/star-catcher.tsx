"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import type { Locale } from "@/lib/content";

export function StarCatcher({ lang }: { lang: Locale }) {
  const ar = lang === "ar";
  const [playing, setPlaying] = useState(false);
  const [seconds, setSeconds] = useState(20);
  const [score, setScore] = useState(0);
  const [position, setPosition] = useState({ x: 50, y: 50 });

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setSeconds(value => {
      if (value <= 1) { window.clearInterval(timer); setPlaying(false); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [playing]);

  function start() { setScore(0); setSeconds(20); setPlaying(true); moveStar(); }
  function moveStar() { setPosition({ x: 8 + Math.random() * 84, y: 15 + Math.random() * 70 }); }

  return <section className="section star-game-section" aria-labelledby="star-game-title">
    <div className="container"><div className="star-game-heading"><div><p className="section-label">{ar ? "استراحة صغيرة" : "A LITTLE BREAK"}</p><h2 id="star-game-title">{ar ? "اجمع النجوم" : "Catch the stars"}<br/><em>{ar ? "قبل أن تختفي!" : "before time runs out."}</em></h2><p>{ar ? "اضغط على أكبر عدد من النجوم خلال ٢٠ ثانية." : "Tap as many stars as you can in 20 seconds."}</p></div><Sparkles size={30} strokeWidth={1.2}/></div>
      <div className="star-game-board" dir="ltr">
        <div className="star-game-hud"><span>{ar ? "النقاط" : "SCORE"}<strong>{score}</strong></span><span>{ar ? "الوقت" : "TIME"}<strong>{seconds}s</strong></span></div>
        {playing && <button className="star-game-target" style={{ left: `${position.x}%`, top: `${position.y}%` }} onClick={() => { setScore(value => value + 1); moveStar(); }} aria-label={ar ? "التقط النجمة" : "Catch star"}>✦</button>}
        {!playing && <div className="star-game-overlay"><p>{seconds === 0 ? (ar ? `نتيجتك: ${score} نجمة!` : `You caught ${score} stars!`) : (ar ? "جاهز للتحدي؟" : "Ready for a quick challenge?")}</p><button className="button button-gold" onClick={start}>{seconds === 0 ? (ar ? "العب مجدداً" : "Play again") : (ar ? "ابدأ اللعب" : "Start game")}</button></div>}
      </div>
    </div>
  </section>;
}
