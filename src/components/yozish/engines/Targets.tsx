"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Heart } from "lucide-react";
import { accuracyOf, wpmOf } from "@/lib/yozish/stages";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";
import { TouchInput, useTyping } from "@/components/yozish/useTyping";
import type { EngineProps } from "@/components/yozish/engines/types";

/**
 * «Sharlar» (pastdan yuqoriga uchadi) va «Kosmik qalqon» (meteoritlar
 * tushadi) — bitta dvijok, ikki ko'rinish. Harakat GSAP bilan: faqat
 * transform, shuning uchun kuchsiz kompyuterda ham silliq.
 */

interface Target {
  id: number;
  text: string;
  typed: number;
  lane: number;
  color: string;
  dead: boolean;
}

const BALLOON_COLORS = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#14b8a6"];
const LANES = [10, 28, 46, 64, 82];
const HEIGHT = 380;

export function TargetsEngine({ units, onDone, onNext, mode }: EngineProps & { mode: "balloon" | "meteor" }) {
  const meteor = mode === "meteor";
  const box = useRef<HTMLDivElement>(null);
  const cannon = useRef<HTMLDivElement>(null);
  const laser = useRef<HTMLDivElement>(null);
  const list = useRef<Target[]>([]);
  const els = useRef(new Map<number, HTMLDivElement>());
  const tweens = useRef(new Map<number, gsap.core.Tween>());
  const active = useRef<number | null>(null);
  const spawned = useRef(0);
  const finished = useRef(false);
  const stats = useRef({ correct: 0, mistakes: 0, missed: 0, start: performance.now() });
  const livesRef = useRef(3);

  const [, setTick] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState(false);
  const rerender = () => setTick((t) => t + 1);

  const alive = () => list.current.filter((t) => !t.dead);

  const updateNext = useCallback(() => {
    const a = list.current.find((t) => t.id === active.current && !t.dead);
    const first = alive()[0];
    onNext(a ? a.text[a.typed] : first ? first.text[0] : null);
  }, [onNext]);

  const finish = useCallback(
    (passed: boolean) => {
      if (finished.current) return;
      finished.current = true;
      tweens.current.forEach((tw) => tw.kill());
      const s = stats.current;
      const ms = performance.now() - s.start;
      onNext(null);
      onDone({
        passed,
        accuracy: accuracyOf(s.correct, s.mistakes),
        wpm: wpmOf(s.correct, ms),
        correct: s.correct,
        mistakes: s.mistakes,
        ms,
        note: meteor ? undefined : s.missed ? `${s.missed} ta shar uchib ketdi` : "Birorta shar qochmadi!",
      });
    },
    [meteor, onDone, onNext],
  );

  const remove = useCallback(
    (id: number) => {
      list.current = list.current.filter((t) => t.id !== id);
      tweens.current.get(id)?.kill();
      tweens.current.delete(id);
      els.current.delete(id);
      if (active.current === id) active.current = null;
      rerender();
      updateNext();
      if (spawned.current >= units.length && !alive().length) setTimeout(() => finish(livesRef.current > 0), 350);
    },
    [finish, units.length, updateNext],
  );

  /** Belgi oxirigacha uchdi (shar qochdi / meteorit urildi). */
  const escape = useCallback(
    (id: number) => {
      const t = list.current.find((x) => x.id === id);
      if (!t || t.dead) return;
      t.dead = true;
      if (meteor) {
        livesRef.current -= 1;
        setLives(livesRef.current);
        sfx.wrong();
        if (box.current) gsap.fromTo(box.current, { x: -10 }, { x: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" });
        const el = els.current.get(id);
        if (el) gsap.to(el, { scale: 1.8, opacity: 0, duration: 0.3 });
        if (livesRef.current <= 0) {
          setTimeout(() => finish(false), 400);
          return;
        }
      } else {
        stats.current.missed += 1;
        stats.current.mistakes += 1;
      }
      setTimeout(() => remove(id), meteor ? 300 : 0);
    },
    [finish, meteor, remove],
  );

  /** Yangi nishon chiqarish. */
  useEffect(() => {
    const maxAlive = meteor ? 3 : 4;
    const spawn = () => {
      if (finished.current || spawned.current >= units.length) return;
      if (alive().length >= maxAlive) return;
      const used = new Set(alive().slice(-3).map((t) => t.lane));
      const free = LANES.map((_, i) => i).filter((i) => !used.has(i));
      const lane = free[Math.floor(Math.random() * free.length)] ?? 0;
      const i = spawned.current;
      list.current.push({
        id: i + 1,
        text: units[i],
        typed: 0,
        lane,
        color: BALLOON_COLORS[i % BALLOON_COLORS.length],
        dead: false,
      });
      spawned.current += 1;
      rerender();
      updateNext();
    };
    spawn();
    const gap = units[0]?.length > 2 ? 2300 : 1500;
    const id = setInterval(spawn, gap);
    return () => clearInterval(id);
  }, [meteor, units, updateNext]);

  // Hamma animatsiyalarni tozalash
  useEffect(() => {
    const tw = tweens.current;
    return () => tw.forEach((t) => t.kill());
  }, []);

  /** Element paydo bo'lganda uning harakatini boshlash. */
  const register = (t: Target, el: HTMLDivElement | null) => {
    if (!el || els.current.has(t.id)) return;
    els.current.set(t.id, el);
    const idx = t.id - 1;
    const len = t.text.length;
    const speedUp = 1 - Math.min(meteor ? 0.38 : 0.3, idx * (meteor ? 0.016 : 0.012));
    const dur = (len === 1 ? (meteor ? 7.5 : 7) : (meteor ? 6.5 : 6) + len * 0.75) * speedUp;
    const tween = meteor
      ? gsap.fromTo(el, { y: -80 }, { y: HEIGHT - 120, duration: dur, ease: "power1.in", onComplete: () => escape(t.id) })
      : gsap.fromTo(el, { y: HEIGHT }, { y: -150, duration: dur, ease: "none", onComplete: () => escape(t.id) });
    tweens.current.set(t.id, tween);
  };

  /** Nishon yo'q qilindi. */
  const destroy = (t: Target) => {
    t.dead = true;
    tweens.current.get(t.id)?.kill();
    active.current = null;
    setScore((s) => s + 10 * t.text.length);
    sfx.correct();
    const el = els.current.get(t.id);
    if (meteor && el && box.current && cannon.current && laser.current) {
      const b = box.current.getBoundingClientRect();
      const c = cannon.current.getBoundingClientRect();
      const e = el.getBoundingClientRect();
      const x1 = c.left + c.width / 2 - b.left;
      const y1 = c.top - b.top;
      const x2 = e.left + e.width / 2 - b.left;
      const y2 = e.top + e.height / 2 - b.top;
      const len = Math.hypot(x2 - x1, y2 - y1);
      const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      gsap.set(cannon.current, { rotation: ang + 90 });
      gsap.fromTo(
        laser.current,
        { x: x1, y: y1, width: len, rotation: ang, opacity: 1, scaleY: 1 },
        { opacity: 0, scaleY: 0.2, duration: 0.28, ease: "power2.out" },
      );
    }
    if (el) {
      gsap.to(el, {
        scale: meteor ? 2 : 1.45,
        opacity: 0,
        duration: meteor ? 0.32 : 0.22,
        ease: "power2.out",
        onComplete: () => remove(t.id),
      });
    } else remove(t.id);
  };

  const onChar = (ch: string) => {
    if (finished.current) return;
    const s = stats.current;
    let t = list.current.find((x) => x.id === active.current && !x.dead);
    if (!t) {
      t = alive().find((x) => x.text[0] === ch);
      if (t) active.current = t.id;
    }
    if (t && t.text[t.typed] === ch) {
      t.typed += 1;
      s.correct += 1;
      if (t.typed >= t.text.length) destroy(t);
    } else {
      s.mistakes += 1;
      sfx.wrong();
      setFlash(true);
      setTimeout(() => setFlash(false), 180);
    }
    rerender();
    updateNext();
  };

  useTyping(onChar, true);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm font-extrabold">
        <span className="text-ink-mute">
          {Math.min(spawned.current, units.length)} / {units.length}
        </span>
        <span className="font-mono text-lg text-ink">{score}</span>
        {meteor ? (
          <span className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <Heart key={i} className={cn("h-5 w-5 transition", i < lives ? "fill-rose-500 text-rose-500" : "text-slate-300")} />
            ))}
          </span>
        ) : (
          <span className="text-ink-mute">🎈 qochdi: {stats.current.missed}</span>
        )}
      </div>

      <div
        ref={box}
        className={cn(
          "relative overflow-hidden rounded-xl2 shadow-card",
          meteor ? "bg-[radial-gradient(ellipse_at_top,#1e1b4b,#020617_70%)]" : "bg-gradient-to-b from-sky-300 via-sky-200 to-emerald-100",
          flash && "ring-4 ring-rose-400",
        )}
        style={{ height: HEIGHT }}
      >
        {/* Fon */}
        {meteor ? (
          <>
            {Array.from({ length: 40 }, (_, i) => (
              <span
                key={i}
                className="yz-twinkle absolute h-[2px] w-[2px] rounded-full bg-white"
                style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 80}%`, animationDelay: `${(i % 7) * 0.3}s` }}
              />
            ))}
            <div className="absolute -bottom-[260px] left-1/2 h-[340px] w-[140%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_top,#4ade80,#15803d_45%,#14532d)] shadow-[0_-10px_40px_rgba(74,222,128,.35)]" />
            <div
              ref={cannon}
              className="absolute bottom-[58px] left-1/2 h-12 w-5 origin-bottom -translate-x-1/2 rounded-t-full bg-gradient-to-b from-slate-200 to-slate-500 shadow-lg"
            />
            <div className="absolute bottom-[48px] left-1/2 h-8 w-16 -translate-x-1/2 rounded-t-full bg-gradient-to-b from-slate-300 to-slate-600" />
            <div
              ref={laser}
              className="pointer-events-none absolute left-0 top-0 h-1.5 origin-left rounded-full bg-gradient-to-r from-cyan-200 via-white to-fuchsia-300 opacity-0 shadow-[0_0_14px_4px_rgba(125,211,252,.9)]"
            />
          </>
        ) : (
          <>
            {[18, 54, 92].map((top, i) => (
              <span
                key={i}
                className="yz-cloud absolute inset-x-0"
                style={{ top, animationDuration: `${28 + i * 10}s`, animationDelay: `${-i * 11}s` }}
              >
                <span className="block h-10 w-28 rounded-full bg-white/80 shadow-[30px_-10px_0_-4px_rgba(255,255,255,.8)]" />
              </span>
            ))}
            <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-emerald-300 to-transparent" />
          </>
        )}

        {/* Nishonlar */}
        {list.current.map((t) => {
          const isActive = active.current === t.id;
          return (
            <div
              key={t.id}
              ref={(el) => register(t, el)}
              className="absolute top-0 will-change-transform"
              style={{ left: `${LANES[t.lane]}%`, zIndex: isActive ? 5 : 1 }}
            >
              <div className="-translate-x-1/2">
                {meteor ? <Meteor t={t} active={isActive} /> : <Balloon t={t} active={isActive} />}
              </div>
            </div>
          );
        })}
      </div>
      <TouchInput onChar={onChar} enabled />
    </div>
  );
}

function Label({ t, dark }: { t: Target; dark?: boolean }) {
  return (
    <span className="whitespace-pre font-mono text-xl font-bold">
      <span className={dark ? "text-emerald-300" : "text-white/60 line-through decoration-2"}>{t.text.slice(0, t.typed)}</span>
      <span className={dark ? "text-white" : "text-white"}>{t.text.slice(t.typed)}</span>
    </span>
  );
}

function Balloon({ t, active }: { t: Target; active: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={cn(
          "grid min-h-[78px] min-w-[70px] place-items-center rounded-[50%_50%_46%_46%] px-4 shadow-[inset_-8px_-10px_0_rgba(0,0,0,.12)] transition-transform",
          active && "scale-110 ring-4 ring-white",
        )}
        style={{ background: `radial-gradient(circle at 32% 28%, #ffffffaa, ${t.color} 42%)` }}
      >
        <Label t={t} />
      </div>
      <span className="-mt-1 h-2 w-3 rounded-b" style={{ background: t.color }} />
      <svg width="16" height="46" className="-mt-0.5" aria-hidden>
        <path d="M8 0 Q 2 12 8 22 T 8 46" stroke="#475569" strokeWidth="1.5" fill="none" />
      </svg>
    </div>
  );
}

function Meteor({ t, active }: { t: Target; active: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <span className="absolute -top-14 left-1/2 h-16 w-8 -translate-x-1/2 rounded-full bg-gradient-to-t from-orange-400 via-amber-300/70 to-transparent blur-[2px]" />
        <span
          className="relative block h-12 w-12 rounded-[45%_55%_50%_50%] shadow-[inset_-6px_-6px_0_rgba(0,0,0,.35),0_0_18px_rgba(251,146,60,.8)]"
          style={{ background: "radial-gradient(circle at 35% 30%, #a8a29e, #57534e 60%, #292524)" }}
        />
      </div>
      <span
        className={cn(
          "mt-1 rounded-lg bg-slate-900/85 px-2 py-0.5 ring-1 ring-white/20",
          active && "bg-fuchsia-600 ring-2 ring-white",
        )}
      >
        <Label t={t} dark />
      </span>
    </div>
  );
}
