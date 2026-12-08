"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { Timer } from "lucide-react";
import { TouchInput, useTyping } from "@/components/yozish/useTyping";
import { LONG_TEXTS, pick } from "@/lib/yozish/content";
import { accuracyOf, wpmOf } from "@/lib/yozish/stages";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";
import type { EngineProps } from "@/components/yozish/engines/types";

/**
 * Matn yozish: jumla, maqol, kod yoki 60 soniyalik chempionat.
 * Xato belgida kursor to'xtaydi — to'g'risini yozmaguncha oldinga o'tmaydi.
 */
export function TextEngine({ stage, units, onDone, onNext }: EngineProps) {
  const code = stage.theme === "code";
  const [text, setText] = useState(() => units.join(code ? "\n" : " "));
  const [pos, setPos] = useState(0);
  const [wrongAt, setWrongAt] = useState<number | null>(null);
  const [left, setLeft] = useState(stage.timed ?? 0);
  const [started, setStarted] = useState(false);
  const caret = useRef<HTMLSpanElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const wpmEl = useRef<HTMLSpanElement>(null);
  const stats = useRef({ correct: 0, mistakes: 0, start: 0 });
  const done = useRef(false);

  const finish = (passed: boolean) => {
    if (done.current) return;
    done.current = true;
    onNext(null);
    const s = stats.current;
    const ms = stage.timed ? stage.timed * 1000 : performance.now() - s.start;
    onDone({
      passed,
      accuracy: accuracyOf(s.correct, s.mistakes),
      wpm: wpmOf(s.correct, ms),
      correct: s.correct,
      mistakes: s.mistakes,
      ms,
    });
  };

  // Chempionat taymeri — birinchi tugmadan boshlanadi
  useEffect(() => {
    if (!stage.timed || !started || done.current) return;
    if (left <= 0) {
      sfx.win();
      finish(true);
      return;
    }
    const t = setTimeout(() => {
      setLeft((v) => v - 1);
      if (left <= 6) sfx.tick();
    }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, started]);

  useEffect(() => {
    onNext((text[pos] === "\n" ? text[pos + 1] : text[pos]) ?? null);
    caret.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [pos, text, onNext]);

  const onChar = (ch: string) => {
    if (done.current) return;
    const s = stats.current;
    if (!started) {
      setStarted(true);
      s.start = performance.now();
    }
    let expect = text[pos];
    let p = pos;
    // Kod rejimida qator oxiri avtomatik o'tiladi (Enter shart emas)
    if (expect === "\n") {
      p += 1;
      expect = text[p];
    }
    if (ch === expect) {
      s.correct += 1;
      const np = p + 1;
      setPos(np);
      setWrongAt(null);
      if (wpmEl.current) wpmEl.current.textContent = String(wpmOf(s.correct, performance.now() - s.start));
      if (np >= text.length) {
        if (stage.timed) {
          setText((t) => t + " " + pick(LONG_TEXTS));
        } else {
          sfx.win();
          finish(true);
        }
      }
    } else {
      s.mistakes += 1;
      sfx.wrong();
      setWrongAt(p);
      if (box.current) gsap.fromTo(box.current, { x: -6 }, { x: 0, duration: 0.35, ease: "elastic.out(1, 0.35)" });
    }
  };

  useTyping(onChar, true);

  const chars = useMemo(() => text.split(""), [text]);
  const progress = stage.timed ? ((stage.timed - left) / stage.timed) * 100 : (pos / text.length) * 100;

  return (
    <div>
      <div className="mb-2 flex items-center gap-3 text-sm font-extrabold">
        {stage.timed ? (
          <span className={cn("flex items-center gap-1.5 font-mono text-xl", left <= 10 ? "text-rose-600" : "text-ink")}>
            <Timer className="h-5 w-5" /> {left}
          </span>
        ) : null}
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-paper-line">
          <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${progress}%`, background: stage.color }} />
        </div>
        <span className="text-ink-mute">
          <span ref={wpmEl} className="font-mono text-lg text-ink">
            0
          </span>{" "}
          WPM
        </span>
      </div>

      {!started ? (
        <p className="mb-2 text-center text-sm font-bold text-ink-mute">Birinchi harfni yozing — {stage.timed ? "vaqt" : "hisob"} boshlanadi</p>
      ) : null}

      <div
        ref={box}
        className={cn(
          "max-h-[260px] overflow-y-auto rounded-xl2 border-2 p-5 text-[1.45rem] leading-[2.1] shadow-card",
          code ? "border-slate-700 bg-slate-900 font-mono text-slate-500" : "border-paper-line bg-white font-mono text-ink-mute",
        )}
      >
        {chars.map((c, i) => {
          if (c === "\n") return <br key={i} />;
          const isPos = i === pos || (text[pos] === "\n" && i === pos + 1);
          return (
            <span
              key={i}
              ref={isPos ? caret : undefined}
              className={cn(
                "whitespace-pre-wrap",
                i < pos && (code ? "text-emerald-400" : "text-emerald-600"),
                isPos && (wrongAt !== null ? "rounded-sm bg-rose-500 text-white" : code ? "yz-caret rounded-sm bg-amber-400 text-slate-900" : "rounded-sm bg-ink text-white"),
              )}
            >
              {c}
            </span>
          );
        })}
      </div>
      <TouchInput onChar={onChar} enabled />
    </div>
  );
}
