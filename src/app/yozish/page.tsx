"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Stars } from "@/components/yozish/StagePlay";
import type { IslandInfo } from "@/components/yozish/WorldMap3D";
import { currentStage, isUnlocked, readProgress, totalStars, type Progress } from "@/lib/yozish/progress";
import { ENGINE_INFO, STAGES } from "@/lib/yozish/stages";
import { cn } from "@/lib/utils";

/** Three.js faqat shu sahifada va sahifa ochilgandan keyin yuklanadi. */
const WorldMap3D = dynamic(() => import("@/components/yozish/WorldMap3D"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center text-sm font-bold text-sky-900/60">3D xarita yuklanmoqda…</div>,
});

export default function YozishPage() {
  const router = useRouter();
  const [progress, setProgress] = useState<Progress>({});
  const [loaded, setLoaded] = useState(false);
  const [selected, setSelected] = useState(1);
  const [no3d, setNo3d] = useState(false);

  useEffect(() => {
    const p = readProgress();
    setProgress(p);
    setSelected(currentStage(p, STAGES.length));
    setLoaded(true);
  }, []);

  const islands: IslandInfo[] = useMemo(
    () =>
      STAGES.map((s) => ({
        n: s.n,
        color: s.color,
        emoji: s.emoji,
        stars: progress[s.n]?.stars ?? 0,
        unlocked: isUnlocked(progress, s.n),
      })),
    [progress],
  );
  const current = useMemo(() => currentStage(progress, STAGES.length), [progress]);

  const stage = STAGES[selected - 1];
  const open = isUnlocked(progress, selected);
  const best = progress[selected];
  const stars = totalStars(progress);
  const done = STAGES.filter((s) => (progress[s.n]?.stars ?? 0) > 0).length;
  const bestWpm = Math.max(0, ...Object.values(progress).map((b) => b?.wpm ?? 0));

  const go = useCallback((d: number) => setSelected((v) => Math.min(STAGES.length, Math.max(1, v + d))), []);

  // Klaviatura: ← → tanlash, Enter — boshlash
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "Enter" && open) router.push(`/yozish/${selected}`);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [go, open, router, selected]);

  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">⌨️ O'n barmoq usuli · 15 bosqich</p>
            <h1 className="mt-1 text-3xl font-extrabold text-ink sm:text-4xl">Yozish akademiyasi</h1>
            <p className="mt-1 max-w-2xl text-pretty text-ink-mute">
              Klaviaturaga qaramasdan, tez va xatosiz yozishni o'yin orqali o'rganing: sharlar, meteoritlar, poyga, seyflar va
              chempionat.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              [`${stars}/45`, "Yulduz"],
              [`${done}/15`, "Bosqich"],
              [`${bestWpm}`, "Eng yaxshi WPM"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl2 border-2 border-paper-line bg-white px-3 py-2">
                <div className="font-mono text-xl font-bold text-ink">{loaded ? v : "—"}</div>
                <div className="text-[10px] font-extrabold uppercase tracking-wide text-ink-mute">{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 3D xarita */}
        <section className="relative mt-5 h-[440px] overflow-hidden rounded-[28px] bg-gradient-to-b from-sky-300 via-sky-100 to-blue-100 shadow-card sm:h-[500px]">
          {loaded && !no3d ? (
            <WorldMap3D islands={islands} current={current} selected={selected} onSelect={setSelected} onFail={() => setNo3d(true)} />
          ) : null}
          {no3d ? (
            <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm font-bold text-sky-900/70">
              Bu qurilmada 3D xarita ishlamaydi — pastdagi ro'yxatdan foydalaning.
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => go(-1)}
            disabled={selected === 1}
            className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-card hover:bg-white disabled:opacity-30"
            aria-label="Oldingi bosqich"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={selected === STAGES.length}
            className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-card hover:bg-white disabled:opacity-30"
            aria-label="Keyingi bosqich"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Tanlangan bosqich */}
          <div key={selected} className="fx-enter absolute inset-x-3 bottom-3 sm:inset-x-auto sm:left-4 sm:w-[360px]">
            <div className="rounded-2xl bg-white/95 p-4 shadow-lift ring-1 ring-black/5">
              <div className="flex items-center gap-3">
                <span
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-2xl"
                  style={{ background: open ? `${stage.color}22` : "#e2e8f0" }}
                >
                  {open ? stage.emoji : "🔒"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-wide" style={{ color: stage.color }}>
                    {selected}-bosqich · {ENGINE_INFO[stage.engine].emoji} {ENGINE_INFO[stage.engine].nomi}
                  </p>
                  <p className="truncate text-lg font-extrabold text-ink">{stage.nomi}</p>
                  <p className="truncate text-xs text-ink-mute">{stage.shior}</p>
                </div>
                <Stars value={best?.stars ?? 0} small />
              </div>
              {best ? (
                <p className="mt-2 text-xs font-bold text-ink-mute">
                  Eng yaxshi: {best.wpm} WPM · {best.accuracy}% aniqlik · {best.plays} marta o'ynalgan
                </p>
              ) : null}
              {open ? (
                <Link
                  href={`/yozish/${selected}`}
                  className="mt-3 flex h-11 items-center justify-center rounded-xl font-extrabold text-white shadow-card transition hover:-translate-y-0.5"
                  style={{ background: stage.color }}
                >
                  {best?.stars ? "Qayta o'ynash" : "Boshlash"} <span className="ml-1.5 text-xs opacity-80">(Enter)</span>
                </Link>
              ) : (
                <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-paper px-3 py-2.5 text-sm font-bold text-ink-mute">
                  <Lock className="h-4 w-4" /> {selected - 1}-bosqichdan yulduz oling
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Ro'yxat */}
        <h2 className="eyebrow mb-3 mt-8">Barcha bosqichlar</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {STAGES.map((s) => {
            const ok = isUnlocked(progress, s.n);
            const st = progress[s.n]?.stars ?? 0;
            const card = (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-ink-mute">{s.n}</span>
                  <span className="text-2xl">{ok ? s.emoji : "🔒"}</span>
                </div>
                <p className="mt-2 line-clamp-1 font-extrabold text-ink">{s.nomi}</p>
                <p className="line-clamp-1 text-xs text-ink-mute">{ENGINE_INFO[s.engine].nomi}</p>
                <Stars value={st} small className="mt-1.5" />
              </>
            );
            return ok ? (
              <Link
                key={s.n}
                href={`/yozish/${s.n}`}
                onMouseEnter={() => setSelected(s.n)}
                className={cn(
                  "rounded-xl2 border-2 bg-white p-3 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift",
                  s.n === current ? "border-transparent ring-2" : "border-paper-line",
                )}
                style={s.n === current ? ({ "--tw-ring-color": s.color } as CSSProperties) : undefined}
              >
                {card}
              </Link>
            ) : (
              <div key={s.n} className="rounded-xl2 border-2 border-dashed border-paper-line bg-paper/60 p-3 opacity-70">
                {card}
              </div>
            );
          })}
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            ["🏠", "Barmoqlar uyi", "Ko'rsatkich barmoqlar doim F va J ustida turadi — ulardagi bo'rtiqni qaramasdan topasiz."],
            ["👀", "Ekranga qarang", "Klaviaturaga qaramaslik — eng muhim odat. Ekrandagi rangli klaviatura qaysi barmoqni ko'rsatadi."],
            ["🎯", "Avval aniqlik", "Tezlik o'z-o'zidan keladi. 95% aniqlikka erishmaguncha tezlashmang."],
          ].map(([e, t, d]) => (
            <div key={t} className="surface p-4">
              <p className="text-2xl">{e}</p>
              <p className="mt-1 font-extrabold text-ink">{t}</p>
              <p className="mt-0.5 text-sm text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
