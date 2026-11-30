"use client";

import { useEffect, useMemo, useState } from "react";
import { PracticeShell, ResultPanel, celebrate } from "@/components/practice/fx/PracticeShell";
import { readRecord, saveRecord } from "@/lib/practice/record";
import { sfx } from "@/lib/sound";
import { cn } from "@/lib/utils";

/**
 * Mantiqiy elementlar — VA, YOKI, EMAS, XOR.
 * 3D kalitlar, yonadigan simlar va chiroq; haqiqat jadvali; jumboqlar.
 */

const COLOR = "#0f9b8e";

type Gate = "VA" | "YOKI" | "EMAS" | "XOR";

const GATES: Record<Gate, { en: string; fn: (a: number, b: number) => number; rule: string; life: string; emoji: string }> = {
  VA: {
    en: "AND",
    fn: (a, b) => a & b,
    rule: "Ikkala kirish ham 1 bo'lsagina natija 1.",
    life: "Seyf kalit VA maxfiy kod to'g'ri bo'lsagina ochiladi.",
    emoji: "🔐",
  },
  YOKI: {
    en: "OR",
    fn: (a, b) => a | b,
    rule: "Kamida bitta kirish 1 bo'lsa — natija 1.",
    life: "Qo'ng'iroq oldingi YOKI orqa eshik tugmasi bosilsa jiringlaydi.",
    emoji: "🔔",
  },
  EMAS: {
    en: "NOT",
    fn: (a) => (a ? 0 : 1),
    rule: "Kirishning teskarisini beradi: 1 → 0, 0 → 1.",
    life: "Ko'cha chirog'i: tashqari yorug' EMAS bo'lsa yonadi.",
    emoji: "🌙",
  },
  XOR: {
    en: "XOR",
    fn: (a, b) => a ^ b,
    rule: "Kirishlar har xil bo'lsa — 1, bir xil bo'lsa — 0.",
    life: "Zinapoya chirog'i: pastki yoki yuqori kalitdan birini bossangiz holati o'zgaradi.",
    emoji: "🪜",
  },
};

type Tab = "lab" | "jumboq";
const TABS = [
  ["lab", "🔬", "Laboratoriya"],
  ["jumboq", "🧠", "Jumboqlar"],
] as const;

export default function MantiqPage() {
  const [tab, setTab] = useState<Tab>("lab");
  return (
    <PracticeShell
      emoji="💡"
      title="Mantiqiy elementlar"
      intro="Kompyuter ichida milliardlab kichik «kalitlar» bor. Ular faqat 0 va 1 bilan VA, YOKI, EMAS amallarini bajaradi — barcha hisob-kitob shundan boshlanadi."
      color={COLOR}
      slug="mantiq"
      packId="mashq-mantiq"
      tabs={TABS}
      tab={tab}
      onTab={setTab}
    >
      {tab === "lab" ? <Lab /> : <Puzzles />}
    </PracticeShell>
  );
}

/* ------------------------------------------------------------------ */
/*  Sxema                                                              */
/* ------------------------------------------------------------------ */

function Switch3D({ label, on, onClick, disabled }: { label: string; on: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group flex flex-col items-center gap-1 disabled:opacity-40"
      aria-label={`${label} = ${on ? 1 : 0}`}
    >
      <span className="relative h-20 w-14 rounded-xl bg-gradient-to-b from-slate-200 to-slate-300 shadow-[inset_0_-4px_0_rgba(0,0,0,.15),0_6px_14px_-6px_rgba(0,0,0,.5)] [perspective:300px]">
        <span
          className={cn(
            "absolute inset-x-2 top-2 h-8 origin-bottom rounded-lg shadow-[0_4px_0_rgba(0,0,0,.25)] transition-transform duration-300",
            on ? "bg-gradient-to-b from-emerald-400 to-emerald-600 [transform:rotateX(0deg)]" : "bg-gradient-to-b from-slate-500 to-slate-700 [transform:translateY(32px)_rotateX(180deg)]",
          )}
        />
      </span>
      <span className="rounded-md bg-slate-950/60 px-1.5 font-mono text-sm font-bold text-white">
        {label} = <span className={on ? "text-emerald-300" : "text-slate-400"}>{on ? 1 : 0}</span>
      </span>
    </button>
  );
}

function Lamp({ on }: { on: boolean }) {
  return (
    <div className="relative grid place-items-center">
      {on ? <span className="fx-pulse-ring absolute h-20 w-20 rounded-full bg-amber-300/60" /> : null}
      <span
        className={cn(
          "relative grid h-20 w-20 place-items-center rounded-full text-4xl transition-all duration-300",
          on
            ? "bg-[radial-gradient(circle_at_40%_35%,#fff7cc,#fbbf24_55%,#d97706)] shadow-[0_0_40px_14px_rgba(251,191,36,.65)]"
            : "bg-[radial-gradient(circle_at_40%_35%,#f1f5f9,#94a3b8_60%,#64748b)] shadow-inner",
        )}
      >
        💡
      </span>
      <span className="mt-1 rounded-md bg-slate-950/60 px-1.5 font-mono text-sm font-bold text-white">
        Natija = <span className={on ? "text-amber-300" : "text-slate-400"}>{on ? 1 : 0}</span>
      </span>
    </div>
  );
}

function Wire({ d, on }: { d: string; on: boolean }) {
  return (
    <>
      <path d={d} fill="none" stroke={on ? "#fbbf24" : "#cbd5e1"} strokeWidth={7} strokeLinecap="round" />
      {on ? <path d={d} fill="none" stroke="#fff7cc" strokeWidth={3} strokeLinecap="round" strokeDasharray="6 18" className="fx-dash" /> : null}
    </>
  );
}

function Circuit({
  gate,
  a,
  b,
  setA,
  setB,
}: {
  gate: Gate;
  a: number;
  b: number;
  setA: (v: number) => void;
  setB: (v: number) => void;
}) {
  const single = gate === "EMAS";
  const out = GATES[gate].fn(a, b);
  return (
    <div className="[perspective:1000px]">
      <div className="relative mx-auto aspect-[2/1] w-full max-w-[560px] rounded-xl2 bg-gradient-to-br from-slate-800 to-slate-900 p-4 shadow-lift [transform:rotateX(14deg)]">
        {/* plata naqshi */}
        <div className="absolute inset-0 rounded-xl2 opacity-20 [background-image:radial-gradient(#5eead4_1px,transparent_1px)] [background-size:18px_18px]" />
        <svg viewBox="0 0 560 280" className="absolute inset-0 h-full w-full" aria-hidden>
          <Wire d={single ? "M95 140 H250" : "M95 80 H180 Q200 80 200 100 V118 H250"} on={!!a} />
          {!single ? <Wire d="M95 200 H180 Q200 200 200 180 V162 H250" on={!!b} /> : null}
          <Wire d="M350 140 H440" on={!!out} />
        </svg>

        <div className={cn("absolute left-[3%]", single ? "top-1/2 -translate-y-1/2" : "top-[4%]")}>
          <Switch3D label="A" on={!!a} onClick={() => setA(a ? 0 : 1)} />
        </div>
        {!single ? (
          <div className="absolute bottom-[4%] left-[3%]">
            <Switch3D label="B" on={!!b} onClick={() => setB(b ? 0 : 1)} />
          </div>
        ) : null}

        {/* element mikrosxemasi */}
        <div className="absolute left-[44.6%] top-1/2 w-[18%] -translate-x-1/2 -translate-y-1/2">
          <div
            key={gate}
            className="fx-pop relative rounded-xl bg-gradient-to-b from-slate-600 to-slate-700 px-2 py-4 text-center shadow-[0_8px_0_#1e293b,0_14px_24px_-8px_rgba(0,0,0,.7)]"
          >
            <span className="absolute -left-1.5 top-2 h-1.5 w-1.5 rounded-full bg-slate-400" />
            <span className="block font-display text-xl font-extrabold text-white sm:text-2xl">{gate}</span>
            <span className="block font-mono text-[10px] text-teal-300">{GATES[gate].en}</span>
          </div>
        </div>

        <div className="absolute right-[3%] top-1/2 -translate-y-1/2">
          <Lamp on={!!out} />
        </div>
      </div>
    </div>
  );
}

function TruthTable({ gate, a, b, onPick }: { gate: Gate; a: number; b: number; onPick?: (a: number, b: number) => void }) {
  const rows = gate === "EMAS" ? [[0, 0], [1, 0]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
  return (
    <table className="w-full text-center font-mono text-lg">
      <thead className="text-xs font-extrabold uppercase tracking-wide text-ink-mute">
        <tr>
          <th className="py-1.5">A</th>
          {gate !== "EMAS" ? <th>B</th> : null}
          <th>Natija</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([x, y]) => {
          const cur = x === a && (gate === "EMAS" || y === b);
          const r = GATES[gate].fn(x, y);
          return (
            <tr
              key={`${x}${y}`}
              onClick={() => onPick?.(x, y)}
              className={cn("cursor-pointer transition", cur ? "bg-teal-50 font-bold text-ink" : "text-ink-soft hover:bg-paper")}
            >
              <td className="py-1.5">{x}</td>
              {gate !== "EMAS" ? <td>{y}</td> : null}
              <td className={r ? "text-amber-600" : ""}>{r}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/* ------------------------------------------------------------------ */
/*  Laboratoriya                                                       */
/* ------------------------------------------------------------------ */

function Lab() {
  const [gate, setGate] = useState<Gate>("VA");
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const out = GATES[gate].fn(a, b);

  useEffect(() => {
    if (out) sfx.correct();
    else sfx.key();
  }, [out, a, b, gate]);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(GATES) as Gate[]).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGate(g)}
            className={cn(
              "rounded-xl px-4 py-2 font-extrabold transition",
              gate === g ? "bg-[#0f9b8e] text-white shadow-card" : "border-2 border-paper-line bg-white text-ink hover:border-[#0f9b8e]",
            )}
          >
            {GATES[g].emoji} {g} <span className="font-mono text-xs opacity-70">{GATES[g].en}</span>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="surface p-4 sm:p-6">
          <Circuit gate={gate} a={a} b={b} setA={setA} setB={setB} />
          <p className="mt-4 text-center text-sm text-ink-mute">Kalitlarni bosing yoki jadval qatorini tanlang.</p>
        </div>
        <div className="space-y-4">
          <div className="surface p-4">
            <h3 className="eyebrow mb-2">Haqiqat jadvali</h3>
            <TruthTable
              gate={gate}
              a={a}
              b={b}
              onPick={(x, y) => {
                setA(x);
                setB(y);
              }}
            />
          </div>
          <div key={gate} className="surface fx-enter p-4">
            <p className="font-extrabold text-ink">{GATES[gate].rule}</p>
            <p className="mt-2 rounded-xl bg-teal-50 px-3 py-2 text-sm text-teal-950">
              <b>{GATES[gate].emoji} Hayotda:</b> {GATES[gate].life}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Jumboqlar                                                          */
/* ------------------------------------------------------------------ */

type Puzzle =
  | { kind: "inputs"; gate: Gate; need: 0 | 1; text: string; why: string }
  | { kind: "which"; outputs: [number, number, number, number]; answer: Gate; text: string; why: string }
  | { kind: "pick"; text: string; options: string[]; answer: string; why: string };

const PUZZLES: Puzzle[] = [
  { kind: "inputs", gate: "VA", need: 1, text: "Chiroqni yoqing!", why: "VA uchun ikkala kalit ham 1 bo'lishi kerak." },
  { kind: "inputs", gate: "YOKI", need: 0, text: "Chiroqni o'chiring!", why: "YOKI faqat ikkala kirish 0 bo'lganda 0 beradi." },
  { kind: "which", outputs: [0, 0, 0, 1], answer: "VA", text: "Bu jadval qaysi elementniki?", why: "Faqat 1 va 1 da natija 1 — bu VA." },
  { kind: "pick", text: "1 YOKI 0 = ?", options: ["0", "1"], answer: "1", why: "YOKI uchun bitta 1 yetarli." },
  { kind: "inputs", gate: "XOR", need: 1, text: "XOR bilan chiroqni yoqing!", why: "XOR kirishlar har xil bo'lganda 1 beradi: 0 va 1 yoki 1 va 0." },
  {
    kind: "pick",
    text: "«Seyf kalit HAM, kod HAM to'g'ri bo'lsa ochiladi». Bu qaysi element?",
    options: ["VA", "YOKI", "EMAS", "XOR"],
    answer: "VA",
    why: "Ikkala shart birdaniga kerak — VA.",
  },
  { kind: "which", outputs: [0, 1, 1, 1], answer: "YOKI", text: "Bu jadval qaysi elementniki?", why: "Faqat 0 va 0 da natija 0 — bu YOKI." },
  { kind: "pick", text: "EMAS (1 VA 0) = ?", options: ["0", "1"], answer: "1", why: "1 VA 0 = 0, EMAS 0 = 1." },
  { kind: "which", outputs: [0, 1, 1, 0], answer: "XOR", text: "Bu jadval qaysi elementniki?", why: "Har xil kirishlarda 1, bir xilda 0 — XOR." },
  { kind: "inputs", gate: "EMAS", need: 1, text: "EMAS bilan chiroqni yoqing!", why: "EMAS teskarisini beradi: 0 kirsa, 1 chiqadi." },
  { kind: "pick", text: "(1 XOR 1) YOKI 0 = ?", options: ["0", "1"], answer: "0", why: "1 XOR 1 = 0, keyin 0 YOKI 0 = 0." },
  {
    kind: "pick",
    text: "«Yomg'ir yog'masa, sayrga chiqaman». Bu qaysi element?",
    options: ["EMAS", "VA", "YOKI", "XOR"],
    answer: "EMAS",
    why: "Shartning teskarisi — EMAS: yomg'ir = 0 bo'lsa, sayr = 1.",
  },
];

const RECORD_ID = "mantiq-jumboq";

function Puzzles() {
  const [k, setK] = useState(0);
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [tries, setTries] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [best, setBest] = useState(0);
  const [result, setResult] = useState<{ pct: number; record: boolean } | null>(null);

  useEffect(() => setBest(readRecord(RECORD_ID)), []);

  const p = PUZZLES[k];

  const reset = () => {
    setA(0);
    setB(0);
    setTries(0);
    setSolved(false);
    setWrong(false);
  };

  const answer = (ok: boolean) => {
    if (solved) return;
    if (ok) {
      sfx.correct();
      setSolved(true);
      if (tries === 0) setFirstTry((n) => n + 1);
    } else {
      sfx.wrong();
      setTries((t) => t + 1);
      setWrong(true);
      setTimeout(() => setWrong(false), 450);
    }
  };

  const next = () => {
    if (k + 1 >= PUZZLES.length) {
      const pct = Math.round((firstTry / PUZZLES.length) * 100);
      const record = saveRecord(RECORD_ID, pct);
      if (record) celebrate([COLOR, "#fbbf24"]);
      setBest(readRecord(RECORD_ID));
      setResult({ pct, record });
      return;
    }
    setK((v) => v + 1);
    reset();
  };

  const tableRows = useMemo(() => [[0, 0], [0, 1], [1, 0], [1, 1]], []);

  if (result) {
    return (
      <ResultPanel
        score={result.pct}
        best={best}
        isRecord={result.record}
        color={COLOR}
        title="Jumboqlar yechildi!"
        lines={[`Birinchi urinishda: ${firstTry} / ${PUZZLES.length}`]}
        onRestart={() => {
          setK(0);
          setFirstTry(0);
          setResult(null);
          reset();
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center gap-2">
        {PUZZLES.map((_, i) => (
          <span key={i} className={cn("h-2 flex-1 rounded-full", i < k ? "bg-[#0f9b8e]/50" : i === k ? "bg-[#0f9b8e]" : "bg-paper-line")} />
        ))}
      </div>
      <p className="eyebrow mt-3">
        Jumboq {k + 1} / {PUZZLES.length}
        {best ? ` · Rekord ${best}%` : ""}
      </p>

      <div key={k} className={cn("surface fx-flip-in mt-2 p-5", wrong && "fx-shake")}>
        <h2 className="text-2xl font-extrabold text-ink">{p.text}</h2>

        {p.kind === "inputs" ? (
          <>
            <p className="mt-1 text-sm text-ink-mute">Kalitlarni sozlang, so'ng «Tekshirish»ni bosing.</p>
            <div className="mt-4">
              <Circuit gate={p.gate} a={a} b={b} setA={setA} setB={setB} />
            </div>
            {!solved ? (
              <button
                type="button"
                onClick={() => answer(GATES[p.gate].fn(a, b) === p.need)}
                className="mt-5 h-12 w-full rounded-xl font-extrabold text-white"
                style={{ background: COLOR }}
              >
                Tekshirish
              </button>
            ) : null}
          </>
        ) : null}

        {p.kind === "which" ? (
          <>
            <table className="mx-auto mt-4 w-64 text-center font-mono text-lg">
              <thead className="text-xs font-extrabold uppercase text-ink-mute">
                <tr>
                  <th>A</th>
                  <th>B</th>
                  <th>?</th>
                </tr>
              </thead>
              <tbody>
                {tableRows.map(([x, y], i) => (
                  <tr key={i} className="border-t border-paper-line">
                    <td className="py-1">{x}</td>
                    <td>{y}</td>
                    <td className={cn("font-bold", p.outputs[i] ? "text-amber-600" : "text-ink-soft")}>{p.outputs[i]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {(["VA", "YOKI", "XOR"] as Gate[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  disabled={solved}
                  onClick={() => answer(g === p.answer)}
                  className={cn(
                    "rounded-xl border-2 py-3 font-extrabold transition",
                    solved && g === p.answer ? "border-emerald-400 bg-emerald-50 text-emerald-800" : "border-paper-line bg-white text-ink hover:border-[#0f9b8e]",
                  )}
                >
                  {GATES[g].emoji} {g}
                </button>
              ))}
            </div>
          </>
        ) : null}

        {p.kind === "pick" ? (
          <div className={cn("mt-4 grid gap-2", p.options.length > 2 ? "grid-cols-2" : "grid-cols-2")}>
            {p.options.map((o) => (
              <button
                key={o}
                type="button"
                disabled={solved}
                onClick={() => answer(o === p.answer)}
                className={cn(
                  "rounded-xl border-2 py-4 font-mono text-2xl font-bold transition",
                  solved && o === p.answer ? "border-emerald-400 bg-emerald-50 text-emerald-800" : "border-paper-line bg-white text-ink hover:border-[#0f9b8e]",
                )}
              >
                {o}
              </button>
            ))}
          </div>
        ) : null}

        {solved ? (
          <div className="fx-enter mt-5 rounded-xl bg-emerald-50 p-4">
            <p className="font-extrabold text-emerald-800">{tries === 0 ? "Zo'r! Birinchi urinishda 🎉" : "To'g'ri!"}</p>
            <p className="mt-1 text-sm text-emerald-950">{p.why}</p>
            <button type="button" onClick={next} className="mt-3 rounded-xl px-5 py-2.5 font-extrabold text-white" style={{ background: COLOR }}>
              {k + 1 >= PUZZLES.length ? "Natija" : "Keyingi jumboq →"}
            </button>
          </div>
        ) : tries > 0 ? (
          <p className="mt-3 text-sm font-bold text-rose-600">Yana urinib ko'ring. Maslahat: {p.why.split(".")[0]}.</p>
        ) : null}
      </div>
    </div>
  );
}
