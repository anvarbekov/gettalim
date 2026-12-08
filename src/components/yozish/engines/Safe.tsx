"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { TouchInput, useTyping } from "@/components/yozish/useTyping";
import { accuracyOf, wpmOf } from "@/lib/yozish/stages";
import { sfx } from "@/lib/sound";
import type { EngineProps } from "@/components/yozish/engines/types";

const TREASURE = ["💎", "🪙", "👑", "📜", "🏆", "💰", "🔮", "⭐"];

/**
 * «Seyf ochish»: raqamli kodni yozing — tutqich aylanadi, eshik 3D
 * ochiladi. Xato raqam — kod boshidan.
 */
export function SafeEngine({ units, onDone, onNext }: EngineProps) {
  const [k, setK] = useState(0);
  const [typed, setTyped] = useState("");
  const [opening, setOpening] = useState(false);
  const door = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const safe = useRef<HTMLDivElement>(null);
  const stats = useRef({ correct: 0, mistakes: 0, start: performance.now() });
  const code = units[k] ?? "";

  useEffect(() => {
    onNext(opening ? null : (code[typed.length] ?? null));
  }, [code, typed, opening, onNext]);

  // Yangi seyf kirib keladi
  useEffect(() => {
    if (!safe.current || !door.current) return;
    gsap.set(door.current, { rotateY: 0 });
    gsap.fromTo(safe.current, { x: 140, opacity: 0, rotateY: -25 }, { x: 0, opacity: 1, rotateY: 0, duration: 0.5, ease: "back.out(1.4)" });
  }, [k]);

  const onChar = (ch: string) => {
    if (opening || !code) return;
    const s = stats.current;
    if (ch === code[typed.length]) {
      s.correct += 1;
      sfx.key();
      const t = typed + ch;
      setTyped(t);
      if (dial.current) gsap.to(dial.current, { rotation: "+=36", duration: 0.2, ease: "back.out(2)" });
      if (t === code) {
        setOpening(true);
        sfx.correct();
        const tl = gsap.timeline({
          onComplete: () => {
            if (k + 1 >= units.length) {
              const ms = performance.now() - s.start;
              onNext(null);
              onDone({
                passed: true,
                accuracy: accuracyOf(s.correct, s.mistakes),
                wpm: wpmOf(s.correct, ms),
                correct: s.correct,
                mistakes: s.mistakes,
                ms,
                note: `${units.length} ta seyf ochildi`,
              });
              return;
            }
            setK((v) => v + 1);
            setTyped("");
            setOpening(false);
          },
        });
        tl.to(dial.current, { rotation: "+=360", duration: 0.45, ease: "power2.inOut" })
          .to(door.current, { rotateY: -112, duration: 0.6, ease: "power3.out" })
          .to({}, { duration: 0.55 })
          .to(safe.current, { x: -160, opacity: 0, duration: 0.35, ease: "power2.in" });
      }
    } else {
      s.mistakes += 1;
      sfx.wrong();
      setTyped("");
      if (safe.current) gsap.fromTo(safe.current, { x: -10 }, { x: 0, duration: 0.45, ease: "elastic.out(1, 0.3)" });
    }
  };

  useTyping(onChar, true);

  return (
    <div className="rounded-xl2 bg-gradient-to-b from-slate-800 to-slate-950 p-5 shadow-card">
      <div className="mb-4 flex items-center justify-between text-sm font-extrabold text-white/70">
        <span>
          Seyf {k + 1} / {units.length}
        </span>
        <span>{TREASURE.slice(0, k).join(" ")}</span>
      </div>

      <div className="flex justify-center [perspective:1000px]">
        <div ref={safe} className="relative h-[250px] w-[250px] [transform-style:preserve-3d]">
          {/* ichi */}
          <div className="absolute inset-0 grid place-items-center rounded-2xl bg-gradient-to-br from-amber-200 to-amber-500 shadow-inner">
            <span className="text-7xl">{TREASURE[k % TREASURE.length]}</span>
          </div>
          {/* eshik */}
          <div
            ref={door}
            className="absolute inset-0 origin-left rounded-2xl border-4 border-slate-500 bg-gradient-to-br from-slate-300 via-slate-400 to-slate-600 shadow-[0_20px_40px_-10px_rgba(0,0,0,.8)] [backface-visibility:hidden]"
          >
            <div className="absolute left-3 top-1/2 h-14 w-2 -translate-y-1/2 rounded bg-slate-700" />
            <div className="absolute inset-x-6 top-5 flex justify-center gap-1.5">
              {code.split("").map((d, i) => (
                <span
                  key={i}
                  className={`grid h-10 w-8 place-items-center rounded-md font-mono text-xl font-bold ${i < typed.length ? "bg-emerald-500 text-white" : i === typed.length ? "bg-white text-ink ring-2 ring-amber-400" : "bg-slate-800 text-slate-300"}`}
                >
                  {i < typed.length ? "✓" : d}
                </span>
              ))}
            </div>
            <div
              ref={dial}
              className="absolute bottom-7 left-1/2 grid h-24 w-24 -translate-x-1/2 place-items-center rounded-full border-4 border-slate-700 bg-[conic-gradient(from_0deg,#cbd5e1,#64748b,#cbd5e1,#64748b,#cbd5e1)] shadow-lg"
            >
              <span className="absolute top-1 h-3 w-1 rounded bg-rose-500" />
              <span className="h-10 w-10 rounded-full bg-slate-700 shadow-inner" />
            </div>
          </div>
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-white/70">Kodni klaviaturaning yuqori raqamlar qatoridan yozing</p>
      <TouchInput onChar={onChar} enabled />
    </div>
  );
}
