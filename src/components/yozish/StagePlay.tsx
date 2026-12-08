"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Map as MapIcon, RotateCcw } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { FingerLegend, Keyboard3D } from "@/components/yozish/Keyboard3D";
import { MoleEngine } from "@/components/yozish/engines/Mole";
import { RaceEngine } from "@/components/yozish/engines/Race";
import { SafeEngine } from "@/components/yozish/engines/Safe";
import { TargetsEngine } from "@/components/yozish/engines/Targets";
import { TextEngine } from "@/components/yozish/engines/Text";
import { useTyping } from "@/components/yozish/useTyping";
import { awardXp } from "@/lib/gamification/api";
import { FINGER_COLORS, FINGER_NAMES, keyFor } from "@/lib/yozish/keyboard";
import { isUnlocked, readProgress, saveResult, type Progress } from "@/lib/yozish/progress";
import { ENGINE_INFO, STAGES, stageByN, starsFor, type PlayResult } from "@/lib/yozish/stages";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";

type Phase = "intro" | "count" | "play" | "result";
const KB_KEY = "gettalim.yozish.klaviatura";

export function StagePlay({ n }: { n: number }) {
  const stage = stageByN(n)!;
  const info = ENGINE_INFO[stage.engine];
  const [progress, setProgress] = useState<Progress | null>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [round, setRound] = useState(0);
  const [units, setUnits] = useState<string[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [showKb, setShowKb] = useState(true);
  const [result, setResult] = useState<{ r: PlayResult; stars: number; newStars: number; xp: number | null } | null>(null);

  useEffect(() => {
    setProgress(readProgress());
    try {
      setShowKb(localStorage.getItem(KB_KEY) !== "0");
    } catch {
      /* */
    }
  }, []);

  // Shu bosqichgacha o'rganilgan tugmalar (qolganlari xira ko'rinadi)
  const known = useMemo(() => {
    if (n >= 9) return undefined;
    const set = new Set<string>();
    STAGES.filter((s) => s.n <= n).forEach((s) => s.newKeys.forEach((k) => set.add(k)));
    return set;
  }, [n]);

  const start = useCallback(() => {
    setUnits(stage.units());
    setResult(null);
    setNext(null);
    setPhase("count");
    sfx.unlock();
  }, [stage]);

  // Kirish oynasida Enter / probel bilan boshlash
  useTyping(
    (ch) => {
      if (ch === " ") start();
    },
    phase === "intro" && !!progress && isUnlocked(progress, n),
  );
  useEffect(() => {
    if (phase !== "intro" && phase !== "result") return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Enter") start();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [phase, start]);

  const onDone = useCallback(
    (r: PlayResult) => {
      const stars = starsFor(stage, r);
      const newStars = saveResult(n, stars, r.wpm, r.accuracy);
      setProgress(readProgress());
      setResult({ r, stars, newStars, xp: null });
      setPhase("result");
      if (newStars > 0) {
        void awardXp(newStars * 10).then((res) => {
          if (res) setResult((cur) => (cur ? { ...cur, xp: newStars * 10 } : cur));
        });
      }
    },
    [n, stage],
  );

  const toggleKb = () => {
    setShowKb((v) => {
      try {
        localStorage.setItem(KB_KEY, v ? "0" : "1");
      } catch {
        /* */
      }
      return !v;
    });
  };

  if (!progress) return <div className="grid min-h-dvh place-items-center text-ink-mute">Yuklanmoqda…</div>;

  const locked = !isUnlocked(progress, n);
  const best = progress[n];

  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/yozish" className="link-quiet inline-flex items-center gap-1.5 text-sm font-bold">
            <ArrowLeft className="h-4 w-4" /> Xarita
          </Link>
          {phase === "play" && stage.engine !== "mole" ? (
            <button
              type="button"
              onClick={toggleKb}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-bold text-ink-mute hover:bg-white"
            >
              {showKb ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showKb ? "Klaviaturani yashirish" : "Klaviaturani ko'rsatish"}
            </button>
          ) : null}
        </div>

        <div className="mt-3 flex items-center gap-3">
          <span
            className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-3xl shadow-card"
            style={{ background: `linear-gradient(135deg, ${stage.color}, ${stage.color}aa)` }}
          >
            {stage.emoji}
          </span>
          <div className="min-w-0">
            <p className="eyebrow">
              {n}-bosqich / {STAGES.length} · {info.emoji} {info.nomi}
            </p>
            <h1 className="truncate text-2xl font-extrabold text-ink sm:text-3xl">{stage.nomi}</h1>
          </div>
          {best?.stars ? <Stars value={best.stars} className="ml-auto hidden sm:flex" small /> : null}
        </div>

        <div className="mt-5">
          {locked ? (
            <div className="surface mx-auto max-w-lg p-8 text-center">
              <Lock className="mx-auto h-10 w-10 text-ink-mute" />
              <h2 className="mt-3 text-xl font-extrabold text-ink">Bu bosqich hali yopiq</h2>
              <p className="mt-1 text-ink-mute">Avval {n - 1}-bosqichdan kamida 1 yulduz oling.</p>
              <Link
                href={`/yozish/${n - 1}`}
                className="mt-4 inline-block rounded-xl px-5 py-3 font-extrabold text-white"
                style={{ background: stage.color }}
              >
                {n - 1}-bosqichga o'tish
              </Link>
            </div>
          ) : phase === "intro" ? (
            <Intro stage={stage} known={known} onStart={start} />
          ) : phase === "count" ? (
            <Countdown color={stage.color} onEnd={() => setPhase("play")} />
          ) : phase === "play" ? (
            <div key={round}>
              {stage.engine === "mole" ? (
                <MoleEngine stage={stage} units={units} onDone={onDone} onNext={setNext} />
              ) : stage.engine === "balloon" || stage.engine === "meteor" ? (
                <TargetsEngine stage={stage} units={units} onDone={onDone} onNext={setNext} mode={stage.engine} />
              ) : stage.engine === "race" ? (
                <RaceEngine stage={stage} units={units} onDone={onDone} onNext={setNext} />
              ) : stage.engine === "safe" ? (
                <SafeEngine stage={stage} units={units} onDone={onDone} onNext={setNext} />
              ) : (
                <TextEngine stage={stage} units={units} onDone={onDone} onNext={setNext} />
              )}
              {stage.engine !== "mole" && showKb ? <Keyboard3D next={next} known={known} className="mt-6" /> : null}
            </div>
          ) : result ? (
            <Result
              n={n}
              stage={stage}
              data={result}
              onRetry={() => {
                setRound((r) => r + 1);
                start();
              }}
            />
          ) : null}
        </div>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Intro({
  stage,
  known,
  onStart,
}: {
  stage: NonNullable<ReturnType<typeof stageByN>>;
  known?: Set<string>;
  onStart: () => void;
}) {
  const info = ENGINE_INFO[stage.engine];
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!card.current) return;
    const keys = card.current.querySelectorAll("[data-keycap]");
    const tl = gsap.timeline();
    tl.from(card.current, { y: 24, opacity: 0, duration: 0.45, ease: "power3.out" }).from(
      keys,
      { y: -30, rotateX: 90, opacity: 0, stagger: 0.07, duration: 0.45, ease: "back.out(2)" },
      "-=0.15",
    );
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div ref={card} className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="surface p-5">
          <p className="text-lg font-extrabold text-ink">{stage.shior}</p>
          {stage.newKeys.length ? (
            <div className="mt-4 flex flex-wrap gap-2 [perspective:600px]">
              {stage.newKeys.map((k) => {
                const f = k === "Shift" ? null : keyFor(k);
                const color = f ? FINGER_COLORS[f.finger] : "#64748b";
                return (
                  <div key={k} data-keycap className="flex flex-col items-center gap-1">
                    <span
                      className="grid h-14 min-w-[3.5rem] place-items-center rounded-xl border-2 border-white px-2 font-mono text-2xl font-bold uppercase text-white shadow-[0_6px_0_rgba(15,23,42,.35)]"
                      style={{ background: color }}
                    >
                      {k}
                    </span>
                    <span className="text-[10px] font-bold text-ink-mute">{f ? FINGER_NAMES[f.finger] : "ikki qo'l"}</span>
                  </div>
                );
              })}
            </div>
          ) : null}
          <p className="mt-4 rounded-xl bg-sky-50 px-3.5 py-3 text-sm leading-relaxed text-sky-950">
            <b>✋ Barmoqlar:</b> {stage.tip}
          </p>
        </div>
        <div className="surface flex flex-col p-5">
          <p className="text-3xl">{info.emoji}</p>
          <h2 className="mt-1 text-xl font-extrabold text-ink">{info.nomi}</h2>
          <p className="mt-1 flex-1 text-sm leading-relaxed text-ink-soft">{info.qoida}</p>
          <ul className="mt-3 space-y-1 text-xs font-bold text-ink-mute">
            <li>⭐ Bosqichni tugating</li>
            <li>
              ⭐⭐ Aniqlik {stage.goal.acc2}%{stage.goal.wpm2 ? `, ${stage.goal.wpm2}+ WPM` : ""}
              {stage.engine === "race" ? ", robotni yuting" : ""}
            </li>
            <li>
              ⭐⭐⭐ Aniqlik {stage.goal.acc3}%{stage.goal.wpm3 ? `, ${stage.goal.wpm3}+ WPM` : ""}
            </li>
          </ul>
          <button
            type="button"
            onClick={onStart}
            className="mt-4 rounded-xl py-3.5 text-lg font-extrabold text-white shadow-lift transition hover:-translate-y-0.5"
            style={{ background: stage.color }}
          >
            ▶ Boshlash <span className="text-sm font-bold opacity-80">(probel)</span>
          </button>
        </div>
      </div>
      <Keyboard3D marks={stage.newKeys} known={known} />
      <FingerLegend />
    </div>
  );
}

function Countdown({ color, onEnd }: { color: string; onEnd: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(3);
  const end = useRef(onEnd);
  end.current = onEnd;

  useEffect(() => {
    if (v === 0) {
      end.current();
      return;
    }
    sfx.tick();
    if (el.current) gsap.fromTo(el.current, { scale: 2.2, opacity: 0, rotateX: -60 }, { scale: 1, opacity: 1, rotateX: 0, duration: 0.45, ease: "back.out(1.8)" });
    const t = setTimeout(() => setV((x) => x - 1), 750);
    return () => clearTimeout(t);
  }, [v]);

  return (
    <div className="grid h-[380px] place-items-center [perspective:800px]">
      <div className="text-center">
        <div ref={el} className="font-display text-[9rem] font-extrabold leading-none" style={{ color }}>
          {v || "🚀"}
        </div>
        <p className="mt-3 font-bold text-ink-mute">Barmoqlar asosiy qatorda: F va J</p>
      </div>
    </div>
  );
}

export function Stars({ value, small, className }: { value: number; small?: boolean; className?: string }) {
  return (
    <span className={cn("flex gap-0.5", className)}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={cn(small ? "text-lg" : "text-2xl", i <= value ? "" : "opacity-20 grayscale")}>
          ⭐
        </span>
      ))}
    </span>
  );
}

function Result({
  n,
  stage,
  data,
  onRetry,
}: {
  n: number;
  stage: NonNullable<ReturnType<typeof stageByN>>;
  data: { r: PlayResult; stars: number; newStars: number; xp: number | null };
  onRetry: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const { r, stars } = data;

  useEffect(() => {
    if (!box.current) return;
    const s = box.current.querySelectorAll("[data-star]");
    const tl = gsap.timeline();
    tl.from(box.current, { y: 30, opacity: 0, duration: 0.4, ease: "power3.out" });
    s.forEach((el, i) => {
      const on = i < stars;
      tl.fromTo(
        el,
        { scale: 0, rotate: -180, opacity: 0 },
        {
          scale: on ? 1 : 0.8,
          rotate: 0,
          opacity: on ? 1 : 0.25,
          duration: 0.5,
          ease: "back.out(2.2)",
          onStart: () => {
            if (on) sfx.streak(i + 1);
          },
        },
        i === 0 ? "+=0.05" : "-=0.2",
      );
    });
    tl.from(box.current.querySelectorAll("[data-stat]"), { y: 16, opacity: 0, stagger: 0.06, duration: 0.3 }, "-=0.2");
    if (stars === 3 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void import("canvas-confetti").then(({ default: confetti }) =>
        confetti({ particleCount: 140, spread: 80, origin: { y: 0.55 }, colors: [stage.color, "#fbbf24", "#ffffff"] }),
      );
    }
    return () => {
      tl.kill();
    };
  }, [stars, stage.color]);

  const title = !r.passed ? "Bu safar chiqmadi" : stars === 3 ? "Mukammal!" : stars === 2 ? "Juda yaxshi!" : "Bosqich o'tildi!";
  const hasNext = n < STAGES.length;

  return (
    <div ref={box} className="surface mx-auto max-w-xl p-6 text-center">
      <div className="flex justify-center gap-3">
        {[0, 1, 2].map((i) => (
          <span key={i} data-star className={cn("text-6xl", i >= stars && "grayscale")}>
            ⭐
          </span>
        ))}
      </div>
      <h2 className="mt-3 text-3xl font-extrabold text-ink">{title}</h2>
      {r.note ? <p className="mt-1 text-ink-soft">{r.note}</p> : null}
      {!r.passed ? <p className="mt-1 text-sm font-bold text-rose-600">Shoshilmang — aniqlik tezlikdan muhim. Yana urinib ko'ring!</p> : null}

      <div className="mt-5 grid grid-cols-3 gap-2">
        {[
          ["Aniqlik", `${r.accuracy}%`],
          ["Tezlik", `${r.wpm} WPM`],
          ["Xatolar", String(r.mistakes)],
        ].map(([label, value]) => (
          <div key={label} data-stat className="rounded-xl2 bg-paper px-2 py-3">
            <div className="font-mono text-2xl font-bold text-ink">{value}</div>
            <div className="text-[11px] font-extrabold uppercase tracking-wide text-ink-mute">{label}</div>
          </div>
        ))}
      </div>

      {data.newStars > 0 ? (
        <p data-stat className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-sm font-extrabold text-amber-900">
          +{data.newStars} yangi yulduz{data.xp ? ` · +${data.xp} XP` : ""}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={onRetry}
          className="flex items-center gap-1.5 rounded-xl border-2 border-paper-line bg-white px-4 py-3 font-extrabold text-ink hover:bg-paper"
        >
          <RotateCcw className="h-4 w-4" /> Qayta <span className="text-xs font-bold text-ink-mute">(Enter)</span>
        </button>
        <Link
          href="/yozish"
          className="flex items-center gap-1.5 rounded-xl border-2 border-paper-line bg-white px-4 py-3 font-extrabold text-ink hover:bg-paper"
        >
          <MapIcon className="h-4 w-4" /> Xarita
        </Link>
        {hasNext && stars > 0 ? (
          <Link
            href={`/yozish/${n + 1}`}
            className="flex items-center gap-1.5 rounded-xl px-5 py-3 font-extrabold text-white shadow-lift"
            style={{ background: stage.color }}
          >
            Keyingi bosqich <ArrowRight className="h-4 w-4" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
