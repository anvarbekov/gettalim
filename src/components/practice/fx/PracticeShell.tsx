"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ClipboardCheck, Swords } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { cn } from "@/lib/utils";

/**
 * Yangi mashqlar uchun umumiy ramka: sarlavha, bo'limlar (tablar),
 * test va sinf musobaqasi havolalari.
 */
export function PracticeShell<T extends string>({
  emoji,
  title,
  intro,
  color,
  slug,
  packId,
  tabs,
  tab,
  onTab,
  children,
}: {
  emoji: string;
  title: string;
  intro: string;
  color: string;
  /** /mashq/<slug>/test sahifasi uchun. */
  slug: string;
  /** Sinf musobaqasi uchun savol paketi. */
  packId: string;
  tabs: readonly (readonly [T, string, string])[];
  tab: T;
  onTab: (t: T) => void;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Link href="/mashq" className="link-quiet mb-4 inline-flex items-center gap-1.5 text-sm font-bold">
          <ArrowLeft className="h-4 w-4" /> Mashqlar
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">
              <span className="fx-bob inline-block" aria-hidden>
                {emoji}
              </span>{" "}
              {title}
            </h1>
            <p className="mt-1 max-w-2xl text-pretty text-ink-mute">{intro}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/mashq/${slug}/test`}
              className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-extrabold text-white shadow-card hover:opacity-95"
              style={{ background: color }}
            >
              <ClipboardCheck className="h-4 w-4" /> Test
            </Link>
            <Link
              href={`/yomgir?pack=${packId}`}
              className="flex items-center gap-1.5 rounded-xl border-2 border-paper-line bg-white px-3.5 py-2 text-sm font-extrabold text-ink hover:bg-paper"
              title="Butun sinf bilan musobaqa"
            >
              <Swords className="h-4 w-4" /> Musobaqa
            </Link>
          </div>
        </div>

        <div
          className="mt-5 grid gap-2 rounded-xl2 bg-paper p-1.5"
          style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
        >
          {tabs.map(([id, icon, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => onTab(id)}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl px-2 py-2.5 text-sm font-extrabold transition",
                tab === id ? "bg-white text-ink shadow-card" : "text-ink-mute hover:text-ink",
              )}
            >
              <span aria-hidden>{icon}</span> {label}
            </button>
          ))}
        </div>

        <div key={tab} className="fx-enter mt-5">
          {children}
        </div>
      </main>
    </div>
  );
}

/** Natija oynasi: foiz, rekord, qayta boshlash. */
export function ResultPanel({
  score,
  best,
  isRecord,
  color,
  title,
  lines,
  onRestart,
  extra,
}: {
  score: number;
  best: number;
  isRecord: boolean;
  color: string;
  title: string;
  lines?: string[];
  onRestart: () => void;
  extra?: ReactNode;
}) {
  const medal = score >= 90 ? "🏆" : score >= 70 ? "🥈" : score >= 40 ? "🥉" : "💪";
  return (
    <div className="surface fx-enter mx-auto max-w-xl p-6 text-center">
      <div className="fx-medal mx-auto text-6xl" aria-hidden>
        {medal}
      </div>
      <h2 className="mt-2 text-2xl font-extrabold text-ink">{title}</h2>
      <div className="mt-3 font-mono text-5xl font-bold tabular-nums" style={{ color }}>
        {score}%
      </div>
      {isRecord ? (
        <p className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-sm font-extrabold text-amber-900">
          ⭐ Yangi rekord!
        </p>
      ) : best ? (
        <p className="mt-2 text-sm font-bold text-ink-mute">Rekord: {best}%</p>
      ) : null}
      {lines?.length ? (
        <ul className="mt-4 space-y-1 text-sm text-ink-soft">
          {lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      ) : null}
      {extra}
      <button
        type="button"
        onClick={onRestart}
        className="mt-5 rounded-xl px-5 py-3 font-extrabold text-white shadow-card hover:opacity-95"
        style={{ background: color }}
      >
        Qaytadan o'ynash
      </button>
    </div>
  );
}

/** Yangi rekordda konfetti — kutubxona faqat kerak bo'lganda yuklanadi. */
export function celebrate(colors?: string[]) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  void import("canvas-confetti").then(({ default: confetti }) =>
    confetti({ particleCount: 110, spread: 75, origin: { y: 0.6 }, colors }),
  );
}
