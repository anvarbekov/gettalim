"use client";

import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, Eye, EyeOff, X } from "lucide-react";
import { Box3D, Stage3D } from "@/components/practice/fx/Scene3D";
import { PracticeShell, ResultPanel, celebrate } from "@/components/practice/fx/PracticeShell";
import { DUEL_POOL, LEVEL_COLORS, LEVEL_NAMES, analyze, crackTime, type Analysis } from "@/lib/practice/parol";
import { readRecord, saveRecord } from "@/lib/practice/record";
import { sfx } from "@/lib/sound";
import { cn, shuffle } from "@/lib/utils";

/**
 * Parol qal'asi — parol qanchalik kuchli bo'lsa, qal'a shunchalik baland.
 */

const COLOR = "#7a3fd0";

type Tab = "qala" | "topshiriq" | "duel";
const TABS = [
  ["qala", "🏰", "Qal'a"],
  ["topshiriq", "🎯", "Topshiriqlar"],
  ["duel", "⚔️", "Bellashuv"],
] as const;

export default function ParolPage() {
  const [tab, setTab] = useState<Tab>("qala");
  return (
    <PracticeShell
      emoji="🏰"
      title="Parol qal'asi"
      intro="Parol — hisobingiz qal'asining devori. Yozing va qal'a qanday ko'tarilishini kuzating. Haqiqiy parolingizni yozmang!"
      color={COLOR}
      slug="parol"
      packId="mashq-parol"
      tabs={TABS}
      tab={tab}
      onTab={setTab}
    >
      {tab === "qala" ? <CastleLab /> : tab === "topshiriq" ? <Challenges /> : <Duel />}
    </PracticeShell>
  );
}

/* ------------------------------------------------------------------ */
/*  3D qal'a                                                           */
/* ------------------------------------------------------------------ */

function Castle({ level, typing }: { level: number; typing: boolean }) {
  const stone = "#a8a29e";
  const wallH = 8 + level * 9;
  const towerH = 16 + level * 16;
  const color = LEVEL_COLORS[level];
  const W = 420;
  const D = 300;
  const cx = W / 2;
  const cy = D / 2;
  const s = 120; // qal'a yarim o'lchami

  return (
    <Stage3D
      width={W}
      height={D}
      tiltX={58}
      tiltZ={-32}
      stageHeight={390}
      lift={40}
      overlay={[
        ...(level === 5 ? [{ key: "flag", x: cx, y: cy, z: towerH + 26, node: <span className="fx-pop block text-4xl">🚩</span> }] : []),
        {
          key: "robot",
          x: cx - s - 30,
          y: cy + s + 20,
          node: (
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "mb-1 whitespace-nowrap rounded-xl bg-white px-2 py-1 text-[11px] font-extrabold shadow-card",
                  level <= 1 ? "text-rose-600" : level >= 4 ? "text-emerald-700" : "text-ink",
                )}
              >
                {!typing ? "Parol kutyapman…" : level <= 1 ? "Oson! Buzdim 😈" : level <= 3 ? "Hmm… vaqt kerak" : "Iloji yo'q 😵"}
              </span>
              <span className={cn("text-4xl", level <= 1 && typing ? "fx-bob" : "")}>🤖</span>
            </div>
          ),
        },
      ]}
    >
      <div className="absolute inset-0 rounded-[40px] bg-gradient-to-br from-lime-200 via-emerald-100 to-lime-100" />
      {/* xandaq */}
      <div
        className="absolute rounded-[26px] border-[10px] transition-colors duration-500"
        style={{ left: cx - s - 26, top: cy - s - 26, width: (s + 26) * 2, height: (s + 26) * 2, borderColor: level >= 3 ? "#38bdf8" : "#cbd5e1" }}
      />

      {/* devorlar */}
      <Box3D x={cx} y={cy - s} w={s * 2} d={14} h={wallH} color={stone} />
      <Box3D x={cx} y={cy + s} w={s * 2} d={14} h={wallH} color={stone} />
      <Box3D x={cx - s} y={cy} w={14} d={s * 2} h={wallH} color={stone} />
      <Box3D x={cx + s} y={cy} w={14} d={s * 2} h={wallH} color={stone} />

      {/* minoralar */}
      {[
        [cx - s, cy - s],
        [cx + s, cy - s],
        [cx - s, cy + s],
        [cx + s, cy + s],
      ].map(([x, y]) => (
        <Box3D key={`${x}-${y}`} x={x} y={y} w={34} d={34} h={towerH} color={shade2(stone, level)} />
      ))}

      {/* markaziy minora — 3-darajadan */}
      <Box3D
        x={cx}
        y={cy}
        w={60}
        d={60}
        h={level >= 3 ? towerH + 26 : 2}
        color={color}
        glow={level === 5}
        style={{ opacity: level >= 3 ? 1 : 0, transition: "opacity .5s" }}
      />
    </Stage3D>
  );
}

function shade2(stone: string, level: number) {
  return level >= 4 ? "#8b8580" : stone;
}

function Meter({ a }: { a: Analysis }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm font-extrabold">
        <span style={{ color: LEVEL_COLORS[a.level] }}>{a.length ? LEVEL_NAMES[a.level] : "—"}</span>
        <span className="font-mono text-ink-mute">{Math.round(a.bits)} bit</span>
      </div>
      <div className="mt-1.5 grid grid-cols-6 gap-1">
        {LEVEL_NAMES.map((_, k) => (
          <span
            key={k}
            className="h-2.5 rounded-full transition-colors duration-300"
            style={{ background: a.length && k <= a.level ? LEVEL_COLORS[a.level] : "#e2e8f0" }}
          />
        ))}
      </div>
    </div>
  );
}

function Rule({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <li className={cn("flex items-center gap-2 text-sm font-bold transition", ok ? "text-emerald-700" : "text-ink-mute")}>
      <span
        className={cn(
          "grid h-5 w-5 shrink-0 place-items-center rounded-full transition",
          ok ? "fx-pop bg-emerald-500 text-white" : "bg-paper text-ink-mute",
        )}
      >
        {ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3 w-3" />}
      </span>
      {children}
    </li>
  );
}

function PasswordInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [show, setShow] = useState(true);
  return (
    <div className="relative">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type={show ? "text" : "password"}
        autoComplete="off"
        spellCheck={false}
        maxLength={64}
        placeholder={placeholder ?? "Parol yozing…"}
        className="h-14 w-full rounded-xl2 border-2 border-paper-line bg-white px-4 pr-12 font-mono text-xl text-ink outline-none focus:border-[#7a3fd0] focus:ring-4 focus:ring-[#7a3fd0]/15"
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-ink-mute hover:bg-paper"
        aria-label={show ? "Yashirish" : "Ko'rsatish"}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function CastleLab() {
  const [pw, setPw] = useState("");
  const a = useMemo(() => analyze(pw), [pw]);
  const [prevLevel, setPrevLevel] = useState(0);

  useEffect(() => {
    if (a.level > prevLevel && pw) sfx.streak(a.level);
    setPrevLevel(a.level);
    // faqat daraja o'zgarganda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a.level]);

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
      <div className="surface space-y-4 p-5">
        <PasswordInput value={pw} onChange={setPw} />
        <Meter a={a} />
        <div className="rounded-xl2 p-4 text-center text-white transition-colors duration-500" style={{ background: pw ? LEVEL_COLORS[a.level] : "#94a3b8" }}>
          <p className="text-xs font-extrabold uppercase tracking-widest text-white/80">Kompyuter buzishi uchun</p>
          <p key={crackTime(a.seconds)} className="fx-pop mt-0.5 text-2xl font-extrabold">
            {pw ? crackTime(a.seconds) : "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-white/80">soniyasiga 10 milliard urinish</p>
        </div>
        <ul className="grid gap-1.5 sm:grid-cols-2">
          <Rule ok={a.length >= 12}>12 va undan ko'p belgi</Rule>
          <Rule ok={a.lower && a.upper}>Katta va kichik harf</Rule>
          <Rule ok={a.digit}>Raqam</Rule>
          <Rule ok={a.symbol}>Belgi: ! # - _ .</Rule>
          <Rule ok={!!pw && !a.common}>Mashhur parol emas</Rule>
          <Rule ok={!!pw && !a.pattern}>123, aaa, qwe yo'q</Rule>
        </ul>
        <div className="rounded-xl bg-violet-50 px-3.5 py-3 text-sm text-violet-950">
          <b>💡 Sir:</b> eng yaxshi parol — <b>parol-ibora</b>: 3–4 ta tasodifiy so'z. Masalan{" "}
          <button type="button" onClick={() => setPw("Olma!Daryo7-Kitob")} className="font-mono font-bold underline decoration-dotted">
            Olma!Daryo7-Kitob
          </button>
          . Eslab qolish oson, buzish — ming yillar.
        </div>
      </div>

      <div className="surface overflow-hidden bg-gradient-to-b from-sky-100 to-white">
        <Castle level={pw ? a.level : 0} typing={!!pw} />
        <p className="px-5 pb-4 text-center text-sm text-ink-mute">
          Har bir qo'shimcha belgi buzish vaqtini o'nlab marta oshiradi — <b className="text-ink">uzunlik eng muhim!</b>
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Topshiriqlar                                                       */
/* ------------------------------------------------------------------ */

const TASKS: { title: string; hint: string; check: (pw: string, a: Analysis) => boolean }[] = [
  { title: "Kamida 8 ta belgi", hint: "Uzunlik — qal'aning poydevori.", check: (_, a) => a.length >= 8 },
  { title: "Katta va kichik harf bo'lsin", hint: "Masalan: Kitob", check: (_, a) => a.length >= 8 && a.lower && a.upper },
  { title: "Raqam ham qo'shing", hint: "Masalan: Kitob42…", check: (_, a) => a.length >= 8 && a.lower && a.upper && a.digit },
  { title: "Belgi ham qo'shing (! # - _ .)", hint: "Masalan: Kitob42!", check: (_, a) => a.lower && a.upper && a.digit && a.symbol && a.length >= 8 },
  {
    title: "12+ belgi va «Kuchli» daraja",
    hint: "Mashhur so'z va 123 ishlatmang.",
    check: (_, a) => a.length >= 12 && a.level >= 4 && !a.common,
  },
  {
    title: "Parol-ibora: 3 ta so'z, chiziqcha bilan, 16+ belgi",
    hint: "Masalan: Bulut-Archa-Velosiped",
    check: (pw) => pw.length >= 16 && pw.split(/[-_. ]/).filter((w) => /[A-Za-z']{3,}/.test(w)).length >= 3,
  },
];

const TASK_RECORD = "parol-topshiriq";

function Challenges() {
  const [k, setK] = useState(0);
  const [pw, setPw] = useState("");
  const [best, setBest] = useState(0);
  const a = useMemo(() => analyze(pw), [pw]);
  const task = TASKS[k];
  const ok = task ? task.check(pw, a) : false;

  useEffect(() => setBest(readRecord(TASK_RECORD)), []);
  useEffect(() => {
    if (ok) sfx.correct();
  }, [ok]);

  const next = () => {
    const done = k + 1;
    const pct = Math.round((done / TASKS.length) * 100);
    if (saveRecord(TASK_RECORD, pct) && done === TASKS.length) celebrate();
    setBest(readRecord(TASK_RECORD));
    setK(done);
    setPw("");
  };

  if (!task) {
    return (
      <ResultPanel
        score={100}
        best={best}
        isRecord={false}
        color={COLOR}
        title="Hamma topshiriq bajarildi!"
        lines={["Siz endi kuchli parol yaratishni bilasiz.", "Muhim hisoblarda ikki bosqichli tasdiqlashni (2FA) ham yoqing."]}
        onRestart={() => {
          setK(0);
          setPw("");
        }}
      />
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
      <ol className="surface space-y-1.5 p-3">
        {TASKS.map((t, i) => (
          <li
            key={t.title}
            className={cn(
              "flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-sm font-bold",
              i === k ? "bg-violet-50 text-ink" : i < k ? "text-emerald-700" : "text-ink-mute",
            )}
          >
            <span
              className={cn(
                "grid h-6 w-6 shrink-0 place-items-center rounded-lg text-xs",
                i < k ? "bg-emerald-500 text-white" : i === k ? "bg-[#7a3fd0] text-white" : "bg-paper",
              )}
            >
              {i < k ? "✓" : i + 1}
            </span>
            {t.title}
          </li>
        ))}
      </ol>

      <div className="surface p-5">
        <p className="eyebrow">
          {k + 1}-topshiriq / {TASKS.length}
          {best ? ` · Rekord: ${best}%` : ""}
        </p>
        <h2 key={k} className="fx-enter mt-1 text-2xl font-extrabold text-ink">
          {task.title}
        </h2>
        <p className="mt-1 text-sm text-ink-mute">{task.hint}</p>
        <div className="mt-4">
          <PasswordInput value={pw} onChange={setPw} />
        </div>
        <div className="mt-3">
          <Meter a={a} />
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          Buzish vaqti: <b>{pw ? crackTime(a.seconds) : "—"}</b>
        </p>
        <button
          type="button"
          disabled={!ok}
          onClick={next}
          className={cn(
            "mt-4 h-12 w-full rounded-xl font-extrabold text-white transition",
            ok ? "fx-pop bg-emerald-600 hover:bg-emerald-700" : "bg-slate-300",
          )}
        >
          {ok ? "✓ Bajarildi — keyingisi" : "Shartni bajaring"}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Bellashuv: qaysi biri kuchliroq?                                   */
/* ------------------------------------------------------------------ */

const ROUNDS = 10;
const DUEL_RECORD = "parol-duel";

function makePairs(): [string, string][] {
  const scored = DUEL_POOL.map((p) => ({ p, bits: analyze(p).bits }));
  const out: [string, string][] = [];
  let guard = 0;
  while (out.length < ROUNDS && guard < 500) {
    guard += 1;
    const [x, y] = shuffle(scored).slice(0, 2);
    if (Math.abs(x.bits - y.bits) < 12) continue;
    if (out.some(([a, b]) => (a === x.p && b === y.p) || (a === y.p && b === x.p))) continue;
    out.push([x.p, y.p]);
  }
  return out;
}

function Duel() {
  const [pairs, setPairs] = useState<[string, string][]>([]);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<{ pct: number; record: boolean } | null>(null);
  const [best, setBest] = useState(0);

  useEffect(() => {
    setPairs(makePairs());
    setBest(readRecord(DUEL_RECORD));
  }, []);

  const pair = pairs[round];
  if (!pair && !result) return <p className="py-10 text-center text-ink-mute">Tayyorlanmoqda…</p>;

  const strong = pair ? (analyze(pair[0]).bits >= analyze(pair[1]).bits ? pair[0] : pair[1]) : "";

  const choose = (p: string) => {
    if (picked) return;
    setPicked(p);
    const right = p === strong;
    if (right) {
      sfx.correct();
      setScore((s) => s + 1);
    } else sfx.wrong();
  };

  const next = () => {
    if (round + 1 >= pairs.length) {
      const pct = Math.round((score / pairs.length) * 100);
      const record = saveRecord(DUEL_RECORD, pct);
      if (record) celebrate();
      setBest(readRecord(DUEL_RECORD));
      setResult({ pct, record });
      return;
    }
    setRound((r) => r + 1);
    setPicked(null);
  };

  if (result) {
    return (
      <ResultPanel
        score={result.pct}
        best={best}
        isRecord={result.record}
        color={COLOR}
        title="Bellashuv tugadi"
        lines={[`To'g'ri: ${score} / ${pairs.length}`]}
        onRestart={() => {
          setPairs(makePairs());
          setRound(0);
          setScore(0);
          setPicked(null);
          setResult(null);
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between text-sm font-bold text-ink-mute">
        <span>
          Raund {round + 1} / {pairs.length}
        </span>
        <span>
          Ochko: <b className="text-ink">{score}</b>
          {best ? ` · Rekord ${best}%` : ""}
        </span>
      </div>
      <h2 className="mt-2 text-center text-2xl font-extrabold text-ink">Qaysi parol kuchliroq?</h2>
      <div key={round} className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        {pair.map((p, idx) => {
          const a = analyze(p);
          const reveal = !!picked;
          const win = p === strong;
          return (
            <Fragment key={p}>
              {idx === 1 ? (
                <span className="text-center font-display text-3xl font-extrabold text-ink-mute">
                  VS
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => choose(p)}
                disabled={reveal}
                className={cn(
                  "fx-flip-in group rounded-xl2 border-2 bg-white p-5 text-center shadow-card transition [transform-style:preserve-3d]",
                  !reveal && "hover:-translate-y-1 hover:border-[#7a3fd0] hover:shadow-lift",
                  reveal && win && "border-emerald-400 bg-emerald-50",
                  reveal && !win && "border-rose-200 bg-rose-50/60 opacity-80",
                  reveal && picked === p && !win && "fx-shake",
                )}
                style={{ animationDelay: `${idx * 0.08}s` }}
              >
                <span className="block break-all font-mono text-xl font-bold text-ink">{p}</span>
                {reveal ? (
                  <span className="fx-enter mt-2 block text-sm">
                    <b style={{ color: LEVEL_COLORS[a.level] }}>{LEVEL_NAMES[a.level]}</b>
                    <span className="block text-ink-mute">buzish: {crackTime(a.seconds)}</span>
                  </span>
                ) : (
                  <span className="mt-2 block text-xs font-bold text-ink-mute">Tanlash uchun bosing</span>
                )}
              </button>
            </Fragment>
          );
        })}
      </div>
      {picked ? (
        <div className="fx-enter mt-5 text-center">
          <p className={cn("font-extrabold", picked === strong ? "text-emerald-700" : "text-rose-600")}>
            {picked === strong ? "To'g'ri! 🎉" : "Afsus — ikkinchisi kuchliroq edi."}
          </p>
          <button type="button" onClick={next} className="mt-3 rounded-xl bg-[#7a3fd0] px-6 py-3 font-extrabold text-white hover:opacity-95">
            {round + 1 >= pairs.length ? "Natijani ko'rish" : "Keyingi raund →"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
