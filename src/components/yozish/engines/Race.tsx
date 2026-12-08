"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { TouchInput, useTyping } from "@/components/yozish/useTyping";
import { accuracyOf, wpmOf } from "@/lib/yozish/stages";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { EngineProps } from "@/components/yozish/engines/types";

/**
 * «So'z poygasi»: har to'g'ri harf mashinani suradi, raqib robot esa
 * belgilangan tezlikda yuradi. Yo'l — CSS 3D, harakat — GSAP.
 */
export function RaceEngine({ stage, units, onDone, onNext }: EngineProps) {
  const text = useMemo(() => units.join(" "), [units]);
  const [pos, setPos] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [botDone, setBotDone] = useState(false);
  const me = useRef<HTMLDivElement>(null);
  const bot = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stats = useRef({ correct: 0, mistakes: 0, start: performance.now(), botFinish: 0 });
  const done = useRef(false);
  const cps = ((stage.botWpm ?? 10) * 5) / 60; // belgi/soniya

  // Raqib — GSAP ticker bilan
  useEffect(() => {
    const tick = () => {
      if (!bot.current || !track.current) return;
      const t = (performance.now() - stats.current.start) / 1000;
      const p = Math.min(1, (t * cps) / text.length);
      gsap.set(bot.current, { x: p * (track.current.clientWidth - 64) });
      if (p >= 1 && !stats.current.botFinish) {
        stats.current.botFinish = performance.now();
        setBotDone(true);
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [cps, text.length]);

  useEffect(() => {
    onNext(text[pos] ?? null);
    if (me.current && track.current) {
      gsap.to(me.current, { x: (pos / text.length) * (track.current.clientWidth - 64), duration: 0.25, ease: "power2.out" });
    }
  }, [pos, text, onNext]);

  const onChar = (ch: string) => {
    if (done.current) return;
    const s = stats.current;
    if (ch === text[pos]) {
      s.correct += 1;
      const np = pos + 1;
      setPos(np);
      if (text[pos] === " ") sfx.key();
      if (np >= text.length) {
        done.current = true;
        const now = performance.now();
        const won = !s.botFinish || s.botFinish > now;
        if (won) sfx.win();
        onNext(null);
        const ms = now - s.start;
        setTimeout(
          () =>
            onDone({
              passed: true,
              won,
              accuracy: accuracyOf(s.correct, s.mistakes),
              wpm: wpmOf(s.correct, ms),
              correct: s.correct,
              mistakes: s.mistakes,
              ms,
              note: won ? "Siz robotni yutdingiz! 🏆" : `Robot ${stage.botWpm} so'z/daqiqa tezlikda oldinroq keldi`,
            }),
          700,
        );
      }
    } else {
      s.mistakes += 1;
      sfx.wrong();
      setWrong(true);
      setTimeout(() => setWrong(false), 200);
    }
  };

  useTyping(onChar, true);

  // So'zlar ko'rinishi
  const words = useMemo(() => {
    const out: { word: string; start: number }[] = [];
    let i = 0;
    units.forEach((w) => {
      out.push({ word: w, start: i });
      i += w.length + 1;
    });
    return out;
  }, [units]);

  return (
    <div>
      {/* Trassa */}
      <div className="overflow-hidden rounded-xl2 bg-gradient-to-b from-sky-200 to-emerald-200 p-4 shadow-card [perspective:900px]">
        <div ref={track} className="relative mx-2 [transform:rotateX(28deg)] [transform-style:preserve-3d]">
          {[
            { ref: bot, label: `Robot · ${stage.botWpm} WPM`, car: "🚙", lane: "bg-slate-600" },
            { ref: me, label: "Siz", car: "🏎️", lane: "bg-slate-700" },
          ].map((l, k) => (
            <div key={k} className={cn("relative mb-2 h-16 rounded-xl", l.lane)}>
              <div className="yz-road absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,#fde047_0_30px,transparent_30px_60px)] opacity-70" />
              <div className="absolute right-2 top-0 h-full w-3 bg-[repeating-linear-gradient(0deg,#fff_0_8px,#111_8px_16px)]" />
              <div ref={l.ref} className="absolute left-0 top-1/2 -translate-y-1/2 will-change-transform">
                <div className="flex flex-col items-center">
                  <span className="whitespace-nowrap rounded bg-black/40 px-1.5 text-[10px] font-bold text-white">{l.label}</span>
                  <span className="-scale-x-100 text-4xl leading-none">{l.car}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        {botDone && !done.current ? (
          <p className="mt-1 text-center text-sm font-extrabold text-rose-700">Robot marraga yetdi — siz ham oxirigacha yozing!</p>
        ) : null}
      </div>

      {/* Matn */}
      <div className={cn("mt-4 rounded-xl2 border-2 bg-white p-4 font-mono text-2xl leading-relaxed shadow-card transition", wrong ? "border-rose-400" : "border-paper-line")}>
        {words.map(({ word, start }) => {
          const end = start + word.length;
          const state = pos >= end ? "done" : pos >= start ? "now" : "todo";
          return (
            <span key={start} className={cn("mr-3 inline-block rounded px-1", state === "now" && "bg-amber-100")}>
              {word.split("").map((c, j) => {
                const idx = start + j;
                return (
                  <span
                    key={j}
                    className={cn(
                      idx < pos ? "text-emerald-600" : "text-ink-mute",
                      idx === pos && "rounded-sm bg-ink text-white",
                      idx === pos && wrong && "bg-rose-500",
                    )}
                  >
                    {c}
                  </span>
                );
              })}
              {text[end] === " " && pos === end ? <span className="yz-caret rounded-sm bg-ink px-1 text-white">␣</span> : null}
            </span>
          );
        })}
      </div>
      <TouchInput onChar={onChar} enabled />
    </div>
  );
}
