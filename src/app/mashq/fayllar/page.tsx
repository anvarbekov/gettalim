"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Timer, Zap } from "lucide-react";
import { PracticeShell, ResultPanel, celebrate } from "@/components/practice/fx/PracticeShell";
import { CATS, EXTS, catOf, randomFile, type FileCat, type GameFile } from "@/lib/practice/fayllar";
import { readRecord, saveRecord } from "@/lib/practice/record";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";

/**
 * Fayl saralash — uchib kelgan faylni to'g'ri 3D papkaga tashlash.
 */

const COLOR = "#e07a1f";
const GAME_SECONDS = 60;
const RECORD_ID = "fayllar-ochko";

type Tab = "oyin" | "tushuntirish";
const TABS = [
  ["oyin", "🎮", "O'yin"],
  ["tushuntirish", "📚", "Tushuntirish"],
] as const;

export default function FayllarPage() {
  const [tab, setTab] = useState<Tab>("oyin");
  return (
    <PracticeShell
      emoji="🗂️"
      title="Fayl saralash"
      intro="Fayl nomining oxiridagi kengaytma uning turini aytadi. Fayllarni vaqt tugaguncha to'g'ri papkaga tashlang!"
      color={COLOR}
      slug="fayllar"
      packId="mashq-fayllar"
      tabs={TABS}
      tab={tab}
      onTab={setTab}
    >
      {tab === "oyin" ? <Game /> : <Explain />}
    </PracticeShell>
  );
}

/* ------------------------------------------------------------------ */
/*  3D papka                                                           */
/* ------------------------------------------------------------------ */

function Folder({
  cat,
  index,
  state,
  onClick,
  innerRef,
}: {
  cat: (typeof CATS)[number];
  index: number;
  state: "idle" | "ok" | "bad";
  onClick: () => void;
  innerRef: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <button
      ref={innerRef}
      type="button"
      onClick={onClick}
      className="group relative h-28 [perspective:600px] focus:outline-none sm:h-32"
      aria-label={`${cat.nomi} papkasi`}
    >
      {/* orqa devor */}
      <span
        className="absolute inset-x-2 bottom-3 top-1 rounded-xl rounded-tl-none shadow-card"
        style={{ background: cat.rang, filter: "brightness(.8)" }}
      />
      <span className="absolute left-2 top-0 h-3 w-12 rounded-t-lg" style={{ background: cat.rang, filter: "brightness(.8)" }} />
      {/* qog'ozlar */}
      <span className="absolute inset-x-5 bottom-6 top-3 rounded-md bg-white shadow transition-transform duration-300 group-hover:-translate-y-2" />
      {/* old qopqoq — ochilib-yopiladi */}
      <span
        className={cn(
          "absolute inset-x-2 bottom-3 top-6 flex origin-bottom flex-col items-center justify-center rounded-xl text-white shadow-lift transition-transform duration-300 [transform:rotateX(-14deg)] group-hover:[transform:rotateX(-34deg)]",
          state === "ok" && "fx-pop",
          state === "bad" && "fx-shake",
        )}
        style={{
          background: `linear-gradient(160deg, ${cat.rang}, ${cat.rang}dd)`,
          boxShadow: state === "ok" ? `0 0 0 4px #22c55e, 0 0 28px #22c55e` : state === "bad" ? `0 0 0 4px #ef4444` : undefined,
        }}
      >
        <span className="text-3xl drop-shadow">{cat.emoji}</span>
        <span className="text-sm font-extrabold">{cat.nomi}</span>
      </span>
      <span className="absolute right-3 top-7 hidden h-5 w-5 place-items-center rounded-md bg-white/90 font-mono text-[11px] font-bold text-ink sm:grid">
        {index + 1}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  O'yin                                                              */
/* ------------------------------------------------------------------ */

interface Miss {
  file: GameFile;
  chose: FileCat;
}

function Game() {
  const [phase, setPhase] = useState<"start" | "play" | "end">("start");
  const [hard, setHard] = useState(false);
  const [file, setFile] = useState<GameFile | null>(null);
  const [count, setCount] = useState(0);
  const [time, setTime] = useState(GAME_SECONDS);
  const [points, setPoints] = useState(0);
  const [combo, setCombo] = useState(0);
  const [right, setRight] = useState(0);
  const [misses, setMisses] = useState<Miss[]>([]);
  const [flash, setFlash] = useState<{ cat: FileCat; ok: boolean } | null>(null);
  const [pop, setPop] = useState<{ id: number; text: string } | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [best, setBest] = useState(0);
  const [isRecord, setIsRecord] = useState(false);

  const card = useRef<HTMLDivElement>(null);
  const folders = useRef<Record<string, HTMLButtonElement | null>>({});
  const busy = useRef(false);

  useEffect(() => setBest(readRecord(RECORD_ID)), []);

  const start = () => {
    setPoints(0);
    setCombo(0);
    setRight(0);
    setMisses([]);
    setTime(GAME_SECONDS);
    setFile(randomFile(hard));
    setCount(0);
    setHint(null);
    setIsRecord(false);
    setPhase("play");
    busy.current = false;
    sfx.unlock();
  };

  // Taymer
  useEffect(() => {
    if (phase !== "play") return;
    if (time <= 0) {
      setPhase("end");
      return;
    }
    const t = setTimeout(() => {
      setTime((v) => v - 1);
      if (time <= 6) sfx.tick();
    }, 1000);
    return () => clearTimeout(t);
  }, [phase, time]);

  // O'yin tugadi — rekord
  useEffect(() => {
    if (phase !== "end") return;
    const rec = saveRecord(RECORD_ID, points);
    setIsRecord(rec);
    setBest(readRecord(RECORD_ID));
    if (rec && points > 0) celebrate([COLOR, "#22c55e", "#1f6fd0"]);
    else sfx.win();
  }, [phase, points]);

  const nextFile = useCallback(() => {
    setFile((f) => randomFile(hard, f?.ext));
    setCount((c) => c + 1);
    busy.current = false;
  }, [hard]);

  const drop = useCallback(
    (cat: FileCat) => {
      if (phase !== "play" || !file || busy.current) return;
      busy.current = true;
      const ok = file.cat === cat;
      setFlash({ cat, ok });
      setTimeout(() => setFlash(null), 450);

      if (ok) {
        const mult = Math.min(5, 1 + Math.floor(combo / 3));
        const gain = 10 * mult;
        sfx.correct();
        if ((combo + 1) % 3 === 0) sfx.streak(Math.min(5, mult + 1));
        setPoints((p) => p + gain);
        setCombo((c) => c + 1);
        setRight((r) => r + 1);
        setPop({ id: Date.now(), text: `+${gain}` });
        setHint(null);

        // Fayl papkaga uchadi
        const from = card.current?.getBoundingClientRect();
        const to = folders.current[cat]?.getBoundingClientRect();
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (card.current && from && to && !calm) {
          const dx = to.left + to.width / 2 - (from.left + from.width / 2);
          const dy = to.top + to.height / 2 - (from.top + from.height / 2);
          const anim = card.current.animate(
            [
              { transform: "translate(0,0) scale(1) rotateX(0)", opacity: 1 },
              { transform: `translate(${dx * 0.5}px, ${dy * 0.4 - 40}px) scale(.7) rotateX(25deg) rotateZ(-8deg)`, opacity: 1, offset: 0.5 },
              { transform: `translate(${dx}px, ${dy}px) scale(.15) rotateX(70deg)`, opacity: 0 },
            ],
            { duration: 420, easing: "cubic-bezier(.4,0,.6,1)" },
          );
          anim.onfinish = nextFile;
        } else {
          setTimeout(nextFile, 150);
        }
      } else {
        sfx.wrong();
        setCombo(0);
        setMisses((m) => [...m, { file, chose: cat }]);
        setHint(`.${file.ext} — ${catOf(file.cat).nomi.toLowerCase()} fayli`);
        setTimeout(nextFile, 650);
      }
    },
    [phase, file, combo, nextFile],
  );

  // Klaviatura: 1–6
  useEffect(() => {
    if (phase !== "play") return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= CATS.length) drop(CATS[n - 1].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, drop]);

  if (phase === "start") {
    return (
      <div className="surface mx-auto max-w-xl p-6 text-center">
        <div className="fx-float text-6xl">🗂️</div>
        <h2 className="mt-2 text-2xl font-extrabold text-ink">{GAME_SECONDS} soniya. Nechta faylni saralaysiz?</h2>
        <p className="mt-2 text-ink-soft">
          Papkani bosing yoki klaviaturada <b>1–6</b> raqamini bosing. Ketma-ket 3 ta to'g'ri — ochko ko'paytiruvchi oshadi (×5 gacha).
        </p>
        <div className="mx-auto mt-4 grid max-w-xs grid-cols-2 gap-2 rounded-xl2 bg-paper p-1.5 text-sm font-extrabold">
          {[
            [false, "Oson"],
            [true, "Qiyin"],
          ].map(([v, label]) => (
            <button
              key={String(v)}
              type="button"
              onClick={() => setHard(v as boolean)}
              className={cn("rounded-xl py-2", hard === v ? "bg-white text-ink shadow-card" : "text-ink-mute")}
            >
              {String(label)}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-mute">
          {hard ? "Qiyin: webp, mkv, flac, 7z, dmg va «rasm.jpg.exe» tuzoqlari" : "Oson: eng ko'p uchraydigan kengaytmalar"}
        </p>
        {best ? <p className="mt-3 text-sm font-bold text-ink-mute">Rekord: {best} ochko</p> : null}
        <button type="button" onClick={start} className="mt-5 rounded-xl px-8 py-3.5 text-lg font-extrabold text-white shadow-lift" style={{ background: COLOR }}>
          ▶ Boshlash
        </button>
      </div>
    );
  }

  if (phase === "end") {
    const total = right + misses.length;
    const acc = total ? Math.round((right / total) * 100) : 0;
    return (
      <ResultPanel
        score={acc}
        best={0}
        isRecord={isRecord}
        color={COLOR}
        title={`${points} ochko!`}
        lines={[
          `To'g'ri: ${right} · Xato: ${misses.length} · Aniqlik: ${acc}%`,
          best ? `Eng yaxshi natija: ${best} ochko` : "",
        ].filter(Boolean)}
        onRestart={() => setPhase("start")}
        extra={
          misses.length ? (
            <div className="mt-4 rounded-xl bg-rose-50 p-3 text-left text-sm">
              <p className="font-extrabold text-rose-900">Xatolar ustida ishlaymiz:</p>
              <ul className="mt-1.5 space-y-1 text-ink-soft">
                {misses.slice(0, 8).map((m, k) => (
                  <li key={k}>
                    <b className="font-mono text-ink">{m.file.name}</b> → {catOf(m.file.cat).emoji} {catOf(m.file.cat).nomi}
                    <span className="text-ink-mute"> (siz: {catOf(m.chose).nomi})</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null
        }
      />
    );
  }

  const mult = Math.min(5, 1 + Math.floor(combo / 3));

  return (
    <div className="mx-auto max-w-3xl">
      {/* Holat paneli */}
      <div className="flex items-center gap-3">
        <span className={cn("flex items-center gap-1.5 font-mono text-xl font-bold tabular-nums", time <= 10 ? "text-rose-600" : "text-ink")}>
          <Timer className="h-5 w-5" /> {time}
        </span>
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-paper-line">
          <div
            className="h-full rounded-full transition-[width] duration-1000 ease-linear"
            style={{ width: `${(time / GAME_SECONDS) * 100}%`, background: time <= 10 ? "#ef4444" : COLOR }}
          />
        </div>
        <span className="relative font-mono text-xl font-bold tabular-nums text-ink">
          {points}
          {pop ? (
            <span key={pop.id} className="fx-rise pointer-events-none absolute -top-2 right-0 text-base text-emerald-600">
              {pop.text}
            </span>
          ) : null}
        </span>
        <span
          className={cn(
            "flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-extrabold transition",
            mult > 1 ? "bg-amber-400 text-ink" : "bg-paper text-ink-mute",
          )}
        >
          <Zap className="h-3.5 w-3.5" /> ×{mult}
        </span>
      </div>

      {/* Uchib kelgan fayl */}
      <div className="relative mt-6 flex h-36 items-center justify-center [perspective:800px]">
        {file ? (
          <div key={count} ref={card} className="fx-flip-in will-change-transform">
            <div className="fx-float flex items-center gap-3 rounded-xl2 border-2 border-paper-line bg-white px-6 py-4 shadow-lift">
              <span className="text-4xl">📎</span>
              <span className="font-mono text-2xl font-bold text-ink sm:text-3xl">
                {file.name.slice(0, file.name.lastIndexOf(".") + 1)}
                <span style={{ color: COLOR }}>{file.ext}</span>
              </span>
            </div>
          </div>
        ) : null}
        {hint ? (
          <p className="fx-pop absolute -bottom-1 rounded-full bg-rose-100 px-3 py-1 text-sm font-extrabold text-rose-800">❌ {hint}</p>
        ) : null}
      </div>

      {/* Papkalar */}
      <div className="mt-6 grid grid-cols-3 gap-3">
        {CATS.map((c, i) => (
          <Folder
            key={c.id}
            cat={c}
            index={i}
            state={flash?.cat === c.id ? (flash.ok ? "ok" : "bad") : "idle"}
            onClick={() => drop(c.id)}
            innerRef={(el) => {
              folders.current[c.id] = el;
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Tushuntirish                                                       */
/* ------------------------------------------------------------------ */

function Explain() {
  const [flipped, setFlipped] = useState<string | null>(null);
  return (
    <div>
      <div className="surface flex flex-wrap items-center gap-4 p-5">
        <div className="font-mono text-2xl font-bold text-ink sm:text-3xl">
          referat<span className="text-ink-mute">.</span>
          <span className="rounded-lg px-1.5 text-white" style={{ background: COLOR }}>
            docx
          </span>
        </div>
        <p className="min-w-0 flex-1 text-ink-soft">
          Nuqtadan keyingi qism — <b>kengaytma</b>. Kompyuter shunga qarab faylni qaysi dasturda ochishni biladi. Kartani
          bosing — orqasida ma'lumot bor.
        </p>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CATS.map((c) => {
          const open = flipped === c.id;
          const exts = EXTS.filter((e) => e.cat === c.id).map((e) => e.ext);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setFlipped(open ? null : c.id)}
              className={cn("fx-card h-52 text-left", open && "is-flipped")}
            >
              <div className="fx-card-inner h-full">
                <div
                  className="fx-card-face flex flex-col justify-between rounded-xl2 p-5 text-white shadow-lift"
                  style={{ background: `linear-gradient(150deg, ${c.rang}, ${c.rang}cc)` }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-4xl drop-shadow">{c.emoji}</span>
                    <span className="text-2xl font-extrabold">{c.nomi}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {exts.map((e) => (
                      <span key={e} className="rounded-md bg-white/25 px-2 py-0.5 font-mono text-sm font-bold">
                        .{e}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs font-bold text-white/80">Bosing ↻</span>
                </div>
                <div className="fx-card-face fx-card-back flex flex-col rounded-xl2 border-2 bg-white p-5 shadow-lift" style={{ borderColor: c.rang }}>
                  <span className="text-sm font-extrabold" style={{ color: c.rang }}>
                    {c.emoji} {c.nomi} — qanday ochiladi?
                  </span>
                  <span className="mt-1 text-sm font-bold text-ink">{c.ochadi}</span>
                  <span className="mt-2 text-sm leading-relaxed text-ink-soft">{c.maslahat}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl2 border-2 border-rose-200 bg-rose-50 p-5">
        <h3 className="font-extrabold text-rose-900">⚠️ Tuzoq: ikki kengaytmali fayl</h3>
        <p className="mt-1 text-sm text-rose-950">
          <span className="font-mono font-bold">sovg'a.jpg.exe</span> — bu rasm emas, <b>dastur</b>! Haqiqiy tur doim{" "}
          <b>eng oxirgi</b> kengaytma. Firibgarlar «.jpg» ni o'rtaga qo'yib aldaydi. Kompyuterda kengaytmalarni ko'rsatishni
          yoqib qo'ying.
        </p>
      </div>
    </div>
  );
}
