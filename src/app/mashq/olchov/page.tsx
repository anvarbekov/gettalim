"use client";

import { useEffect, useMemo, useState } from "react";
import { Box3D, Stage3D } from "@/components/practice/fx/Scene3D";
import { PracticeShell, ResultPanel, celebrate } from "@/components/practice/fx/PracticeShell";
import { BYTES, STEPS, UNITS, fmt, makePair, toBytes, type Pair, type Unit } from "@/lib/practice/olchov";
import { readRecord, saveRecord } from "@/lib/practice/record";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";

/**
 * Bit va baytlar — o'lchov birliklari zinapoyasi va «Qaysi katta?» o'yini.
 */

const COLOR = "#d2402f";

type Tab = "zina" | "bit" | "oyin";
const TABS = [
  ["zina", "🪜", "Zinapoya"],
  ["bit", "💡", "8 bit = 1 bayt"],
  ["oyin", "⚡", "Qaysi katta?"],
] as const;

export default function OlchovPage() {
  const [tab, setTab] = useState<Tab>("zina");
  return (
    <PracticeShell
      emoji="📦"
      title="Bit va baytlar"
      intro="Fayl, rasm, film — hammasi bitlardan iborat. Har pog'ona oldingisidan 1024 marta katta. Zinapoyani bosib chiqing!"
      color={COLOR}
      slug="olchov"
      packId="mashq-olchov"
      tabs={TABS}
      tab={tab}
      onTab={setTab}
    >
      {tab === "zina" ? <Stairs /> : tab === "bit" ? <BitLab /> : <BiggerGame />}
    </PracticeShell>
  );
}

/* ------------------------------------------------------------------ */
/*  Zinapoya                                                           */
/* ------------------------------------------------------------------ */

function Stairs() {
  const [sel, setSel] = useState(1);
  const step = STEPS[sel];

  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <div className="surface overflow-hidden bg-gradient-to-b from-rose-50 to-white">
        <Stage3D
          width={620}
          height={300}
          tiltX={60}
          tiltZ={-38}
          stageHeight={420}
          lift={42}
          overlay={STEPS.map((s, i) => ({
            key: s.unit,
            x: 70 + i * 96,
            y: 230 - i * 32,
            z: 14 + i * 22 + (i === sel ? 10 : 0),
            node: (
              <button
                type="button"
                onClick={() => setSel(i)}
                className={cn("mb-1 block text-3xl transition", i === sel ? "fx-bob scale-125" : "opacity-70 hover:opacity-100")}
                aria-label={s.nomi}
              >
                {s.emoji}
              </button>
            ),
          }))}
        >
          <div className="absolute inset-0 rounded-[30px] bg-gradient-to-br from-slate-100 to-slate-200" />
          {STEPS.map((s, i) => {
            const x = 70 + i * 96;
            const y = 230 - i * 32;
            const h = 14 + i * 22;
            const on = i === sel;
            return (
              <Box3D
                key={s.unit}
                x={x}
                y={y}
                w={78}
                d={64}
                h={on ? h + 10 : h}
                color={s.rang}
                glow={on}
                top={<span className="font-display text-lg font-extrabold text-white drop-shadow">{s.unit}</span>}
              />
            );
          })}
        </Stage3D>
        <div className="flex flex-wrap justify-center gap-1.5 px-4 pb-4">
          {STEPS.map((s, i) => (
            <button
              key={s.unit}
              type="button"
              onClick={() => {
                setSel(i);
                sfx.key();
              }}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-extrabold transition",
                i === sel ? "text-white shadow-card" : "bg-white text-ink-soft ring-1 ring-paper-line hover:bg-paper",
              )}
              style={i === sel ? { background: s.rang } : undefined}
            >
              {s.unit}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div key={sel} className="surface fx-flip-in p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-2xl text-3xl text-white shadow-card" style={{ background: step.rang }}>
              {step.emoji}
            </span>
            <div>
              <h2 className="text-2xl font-extrabold text-ink">{step.nomi}</h2>
              <p className="font-mono font-bold" style={{ color: step.rang }}>
                1 {step.unit} {step.teng}
              </p>
            </div>
          </div>
          <p className="mt-3 leading-relaxed text-ink-soft">{step.misol}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={sel === 0} onClick={() => setSel(sel - 1)} className="flex-1 rounded-xl border-2 border-paper-line bg-white py-2 font-extrabold text-ink disabled:opacity-40">
              ↓ Pastga
            </button>
            <button
              type="button"
              disabled={sel === STEPS.length - 1}
              onClick={() => setSel(sel + 1)}
              className="flex-1 rounded-xl py-2 font-extrabold text-white disabled:opacity-40"
              style={{ background: COLOR }}
            >
              Yuqoriga ↑
            </button>
          </div>
        </div>
        <Converter />
      </div>
    </div>
  );
}

function Converter() {
  const [n, setN] = useState("1");
  const [u, setU] = useState<Unit>("GB");
  const bytes = toBytes(Number(n.replace(",", ".")) || 0, u);
  return (
    <div className="surface p-5">
      <h3 className="eyebrow mb-2">O'tkazgich</h3>
      <div className="flex gap-2">
        <input
          value={n}
          onChange={(e) => setN(e.target.value)}
          inputMode="decimal"
          className="h-11 w-full rounded-xl border-2 border-paper-line bg-white px-3 font-mono text-lg text-ink outline-none focus:border-rose-400"
        />
        <select value={u} onChange={(e) => setU(e.target.value as Unit)} className="h-11 rounded-xl border-2 border-paper-line bg-white px-2 font-bold text-ink">
          {UNITS.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <ul className="mt-3 space-y-1 font-mono text-sm">
        {UNITS.map((x) => (
          <li key={x} className={cn("flex justify-between rounded-lg px-2 py-1", x === u ? "bg-rose-50 font-bold text-ink" : "text-ink-soft")}>
            <span>{fmt(bytes / BYTES[x])}</span>
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  8 bit = 1 bayt                                                     */
/* ------------------------------------------------------------------ */

function BitLab() {
  const [bits, setBits] = useState([0, 1, 0, 0, 0, 0, 0, 1]); // «A»
  const value = bits.reduce((acc, b) => acc * 2 + b, 0);
  const ch = value >= 32 && value <= 126 ? String.fromCharCode(value) : null;

  const toggle = (i: number) => {
    sfx.key();
    setBits((b) => b.map((v, k) => (k === i ? 1 - v : v)));
  };

  const setChar = (c: string) => {
    const code = c.charCodeAt(0);
    setBits(Array.from({ length: 8 }, (_, k) => (code >> (7 - k)) & 1));
  };

  return (
    <div className="space-y-4">
      <div className="surface p-5 sm:p-6">
        <p className="text-center text-ink-soft">
          Har bir chiroq — <b>1 bit</b>. 8 tasi birga — <b>1 bayt</b>. Chiroqlarni bosing!
        </p>
        <div className="mt-5 grid grid-cols-8 gap-1.5 sm:gap-3 [perspective:700px]">
          {bits.map((b, i) => (
            <button key={i} type="button" onClick={() => toggle(i)} className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "grid aspect-square w-full max-w-[64px] place-items-center rounded-full text-xl transition-all duration-300 [transform-style:preserve-3d] sm:text-2xl",
                  b
                    ? "bg-[radial-gradient(circle_at_40%_35%,#fff7cc,#fbbf24_55%,#d97706)] shadow-[0_0_24px_6px_rgba(251,191,36,.55)] [transform:rotateY(360deg)]"
                    : "bg-[radial-gradient(circle_at_40%_35%,#f1f5f9,#94a3b8_60%,#64748b)]",
                )}
              >
                💡
              </span>
              <span className="font-mono text-lg font-bold text-ink">{b}</span>
              <span className="font-mono text-[10px] text-ink-mute">{2 ** (7 - i)}</span>
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl2 bg-paper p-3 text-center">
            <p className="eyebrow">Ikkilik</p>
            <p className="font-mono text-xl font-bold text-ink">{bits.join("")}</p>
          </div>
          <div className="rounded-xl2 bg-paper p-3 text-center">
            <p className="eyebrow">O'nlik son</p>
            <p key={value} className="fx-pop font-mono text-xl font-bold text-ink">
              {value}
            </p>
          </div>
          <div className="rounded-xl2 p-3 text-center text-white" style={{ background: COLOR }}>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-white/80">Harf (ASCII)</p>
            <p key={ch ?? "-"} className="fx-pop font-mono text-2xl font-bold">
              {ch ?? "—"}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          <span className="text-sm font-bold text-ink-mute">Harfni tanlang:</span>
          {"ABCGTZ!?".split("").map((c) => (
            <button key={c} type="button" onClick={() => setChar(c)} className="h-9 w-9 rounded-lg border-2 border-paper-line bg-white font-mono font-bold text-ink hover:border-rose-400">
              {c}
            </button>
          ))}
        </div>
      </div>
      <p className="rounded-xl2 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <b>💡 Shuning uchun:</b> 8 bit bilan 2⁸ = <b>256</b> xil holat yoziladi — 0 dan 255 gacha. «Salom» so'zi 5 harf = 5 bayt = 40 bit.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Qaysi katta?                                                       */
/* ------------------------------------------------------------------ */

const ROUNDS = 12;
const SECONDS = 10;
const RECORD_ID = "olchov-oyin";

function BiggerGame() {
  const [phase, setPhase] = useState<"start" | "play" | "end">("start");
  const [round, setRound] = useState(0);
  const [pair, setPair] = useState<Pair | null>(null);
  const [time, setTime] = useState(SECONDS);
  const [picked, setPicked] = useState<Pair["answer"] | "timeout" | null>(null);
  const [right, setRight] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [record, setRecord] = useState(false);

  useEffect(() => setBest(readRecord(RECORD_ID)), []);

  useEffect(() => {
    if (phase !== "play" || picked) return;
    if (time <= 0) {
      setPicked("timeout");
      setStreak(0);
      sfx.wrong();
      return;
    }
    const t = setTimeout(() => setTime((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, time, picked]);

  const start = () => {
    setRound(0);
    setRight(0);
    setStreak(0);
    setPair(makePair());
    setTime(SECONDS);
    setPicked(null);
    setRecord(false);
    setPhase("play");
  };

  const choose = (a: Pair["answer"]) => {
    if (!pair || picked) return;
    setPicked(a);
    if (a === pair.answer) {
      sfx.correct();
      setRight((r) => r + 1);
      setStreak((s) => {
        if ((s + 1) % 3 === 0) sfx.streak(Math.min(5, (s + 1) / 3 + 1));
        return s + 1;
      });
    } else {
      sfx.wrong();
      setStreak(0);
    }
  };

  const next = () => {
    if (round + 1 >= ROUNDS) {
      const pct = Math.round((right / ROUNDS) * 100);
      const rec = saveRecord(RECORD_ID, pct);
      setRecord(rec);
      setBest(readRecord(RECORD_ID));
      if (rec) celebrate([COLOR, "#fbbf24"]);
      setPhase("end");
      return;
    }
    setRound((r) => r + 1);
    setPair(makePair());
    setTime(SECONDS);
    setPicked(null);
  };

  const explain = useMemo(() => {
    if (!pair) return "";
    const lb = toBytes(pair.left.n, pair.left.u);
    const rb = toBytes(pair.right.n, pair.right.u);
    const unit = BYTES[pair.left.u] < BYTES[pair.right.u] ? pair.left.u : pair.right.u;
    return `${pair.left.n} ${pair.left.u} = ${fmt(lb / BYTES[unit])} ${unit},  ${pair.right.n} ${pair.right.u} = ${fmt(rb / BYTES[unit])} ${unit}`;
  }, [pair]);

  if (phase === "start") {
    return (
      <div className="surface mx-auto max-w-xl p-6 text-center">
        <div className="fx-float text-6xl">⚖️</div>
        <h2 className="mt-2 text-2xl font-extrabold text-ink">Qaysi biri katta?</h2>
        <p className="mt-2 text-ink-soft">
          {ROUNDS} ta savol, har biriga {SECONDS} soniya. Ehtiyot bo'ling: <b>1 KB = 1024 bayt</b>, 1000 emas!
        </p>
        {best ? <p className="mt-3 text-sm font-bold text-ink-mute">Rekord: {best}%</p> : null}
        <button type="button" onClick={start} className="mt-5 rounded-xl px-8 py-3.5 text-lg font-extrabold text-white shadow-lift" style={{ background: COLOR }}>
          ▶ Boshlash
        </button>
      </div>
    );
  }

  if (phase === "end" || !pair) {
    return (
      <ResultPanel
        score={Math.round((right / ROUNDS) * 100)}
        best={best}
        isRecord={record}
        color={COLOR}
        title="O'yin tugadi"
        lines={[`To'g'ri: ${right} / ${ROUNDS}`]}
        onRestart={start}
      />
    );
  }

  const card = (side: "left" | "right") => {
    const s = pair[side];
    const reveal = !!picked;
    const win = pair.answer === side || pair.answer === "teng";
    return (
      <button
        type="button"
        onClick={() => choose(side)}
        disabled={reveal}
        className={cn(
          "fx-flip-in rounded-xl2 border-2 bg-white px-4 py-8 text-center shadow-card transition",
          !reveal && "hover:-translate-y-1 hover:border-rose-400 hover:shadow-lift",
          reveal && win && "border-emerald-400 bg-emerald-50",
          reveal && !win && "border-paper-line opacity-70",
          reveal && picked === side && pair.answer !== side && "fx-shake border-rose-300 bg-rose-50",
        )}
        style={{ animationDelay: side === "right" ? "0.08s" : "0s" }}
      >
        <span className="block font-mono text-4xl font-bold text-ink sm:text-5xl">{fmt(s.n)}</span>
        <span className="mt-1 block text-xl font-extrabold" style={{ color: STEPS[UNITS.indexOf(s.u)].rang }}>
          {s.u}
        </span>
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between text-sm font-bold text-ink-mute">
        <span>
          {round + 1} / {ROUNDS}
        </span>
        <span>
          To'g'ri: <b className="text-ink">{right}</b>
          {streak >= 3 ? <span className="ml-2 rounded-full bg-amber-400 px-2 py-0.5 text-ink">🔥 {streak}</span> : null}
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper-line">
        <div
          className="h-full rounded-full transition-[width] duration-1000 ease-linear"
          style={{ width: `${(time / SECONDS) * 100}%`, background: time <= 3 ? "#ef4444" : COLOR }}
        />
      </div>

      <div key={round} className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 [perspective:900px]">
        {card("left")}
        <button
          type="button"
          onClick={() => choose("teng")}
          disabled={!!picked}
          className={cn(
            "grid h-14 w-14 place-items-center rounded-full border-2 font-display text-2xl font-extrabold transition sm:h-16 sm:w-16",
            picked && pair.answer === "teng" ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-paper-line bg-white text-ink hover:border-rose-400",
          )}
          title="Teng"
        >
          =
        </button>
        {card("right")}
      </div>
      <p className="mt-2 text-center text-xs font-bold text-ink-mute">Katta tomonni bosing yoki teng bo'lsa «=» ni</p>

      {picked ? (
        <div className="fx-enter mt-5 rounded-xl2 bg-paper p-4 text-center">
          <p className={cn("font-extrabold", picked === pair.answer ? "text-emerald-700" : "text-rose-600")}>
            {picked === "timeout" ? "⏰ Vaqt tugadi" : picked === pair.answer ? "To'g'ri! ✅" : "Xato ❌"}
            {pair.answer === "teng" ? " — ular teng!" : ""}
          </p>
          <p className="mt-1 font-mono text-sm text-ink-soft">{explain}</p>
          <button type="button" onClick={next} className="mt-3 rounded-xl px-6 py-2.5 font-extrabold text-white" style={{ background: COLOR }}>
            {round + 1 >= ROUNDS ? "Natija" : "Keyingisi →"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
