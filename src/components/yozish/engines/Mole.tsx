"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Keyboard3D } from "@/components/yozish/Keyboard3D";
import { TouchInput, useTyping } from "@/components/yozish/useTyping";
import { accuracyOf, wpmOf } from "@/lib/yozish/stages";
import { sfx } from "@/lib/sound";
import type { EngineProps } from "@/components/yozish/engines/types";

/**
 * «Tugma ovi»: klaviaturaning o'zida tugmadan hamster chiqadi —
 * vaqt tugaguncha shu tugmani bosing. Tugma joyini eslab qolishning
 * eng qiziqarli usuli.
 */
export function MoleEngine({ units, onDone, onNext }: EngineProps) {
  const [i, setI] = useState(0);
  const [hits, setHits] = useState(0);
  const [combo, setCombo] = useState(0);
  const [msg, setMsg] = useState<{ id: number; text: string; good: boolean } | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const stats = useRef({ correct: 0, mistakes: 0, missed: 0, start: performance.now() });
  const done = useRef(false);
  const current = units[i];

  // Har tugma uchun vaqt: asta-sekin qisqaradi
  const ttl = Math.max(1.3, 3 - i * 0.06);

  useEffect(() => {
    if (done.current) return;
    onNext(current ?? null);
    if (!current || !bar.current) return;
    const tw = gsap.fromTo(
      bar.current,
      { scaleX: 1, backgroundColor: "#22c55e" },
      {
        scaleX: 0,
        backgroundColor: "#ef4444",
        duration: ttl,
        ease: "none",
        onComplete: () => {
          stats.current.missed += 1;
          stats.current.mistakes += 1;
          setCombo(0);
          setMsg({ id: Date.now(), text: "Qochib ketdi!", good: false });
          advance();
        },
      },
    );
    return () => {
      tw.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  const advance = () => {
    if (i + 1 >= units.length) {
      done.current = true;
      onNext(null);
      const s = stats.current;
      const ms = performance.now() - s.start;
      setTimeout(
        () =>
          onDone({
            passed: true,
            accuracy: accuracyOf(s.correct, s.mistakes),
            wpm: wpmOf(s.correct, ms),
            correct: s.correct,
            mistakes: s.mistakes,
            ms,
            note: s.missed ? `${s.missed} ta hamster qochdi` : "Birorta hamster qochmadi!",
          }),
        300,
      );
    }
    setI((v) => v + 1);
  };

  const onChar = (ch: string) => {
    if (done.current || !current) return;
    if (ch.toLowerCase() === current) {
      stats.current.correct += 1;
      setHits((h) => h + 1);
      setCombo((c) => {
        if ((c + 1) % 5 === 0) sfx.streak(Math.min(5, (c + 1) / 5 + 1));
        return c + 1;
      });
      sfx.correct();
      setMsg({ id: Date.now(), text: combo >= 4 ? `Zo'r! ×${combo + 1}` : "Bonk! 🔨", good: true });
      advance();
    } else {
      stats.current.mistakes += 1;
      setCombo(0);
      sfx.wrong();
      setMsg({ id: Date.now(), text: `Bu «${ch === " " ? "probel" : ch}»`, good: false });
    }
  };

  useTyping(onChar, true);

  return (
    <div className="rounded-xl2 bg-gradient-to-b from-amber-50 to-orange-100 p-4 pb-6 shadow-card">
      <div className="mb-3 flex items-center justify-between text-sm font-extrabold">
        <span className="text-ink-mute">
          {Math.min(i + 1, units.length)} / {units.length}
        </span>
        <span className="text-ink">🔨 {hits}</span>
        <span className={combo >= 3 ? "text-orange-600" : "text-ink-mute"}>Kombo ×{combo}</span>
      </div>
      <div className="mx-auto mb-10 h-2.5 max-w-md overflow-hidden rounded-full bg-white/70">
        <div ref={bar} className="h-full origin-left rounded-full" />
      </div>
      <div className="relative">
        {msg ? (
          <span
            key={msg.id}
            className={`fx-rise pointer-events-none absolute -top-10 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-sm font-extrabold ${msg.good ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"}`}
          >
            {msg.text}
          </span>
        ) : null}
        <Keyboard3D mole={current} />
      </div>
      <TouchInput onChar={onChar} enabled />
    </div>
  );
}
