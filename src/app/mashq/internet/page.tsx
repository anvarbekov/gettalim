"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { Box3D, Stage3D, type OverlayItem } from "@/components/practice/fx/Scene3D";
import { PracticeShell, ResultPanel, celebrate } from "@/components/practice/fx/PracticeShell";
import { readRecord, saveRecord } from "@/lib/practice/record";
import { sfx } from "@/lib/sound";
import { cn, shuffle } from "@/lib/utils";

/**
 * Internet sayohati — sahifa sizgacha qanday yetib keladi.
 *
 * 1. «Sayohat»: 3D shaharchada paket qadam-baqadam yuradi, har qadam tushuntiriladi.
 * 2. «Tartiblash»: aralashgan bosqichlarni to'g'ri ketma-ketlikda bosish.
 */

const COLOR = "#1f6fd0";

type NodeId = "pc" | "router" | "isp" | "dns" | "server";

const NODES: Record<NodeId, { x: number; y: number; h: number; w: number; color: string; emoji: string; label: string }> = {
  pc: { x: 80, y: 250, h: 34, w: 64, color: "#1f6fd0", emoji: "💻", label: "Kompyuteringiz" },
  router: { x: 220, y: 150, h: 24, w: 52, color: "#0f9b8e", emoji: "📶", label: "Wi-Fi router" },
  isp: { x: 370, y: 245, h: 64, w: 70, color: "#7a3fd0", emoji: "🏢", label: "Provayder" },
  dns: { x: 400, y: 70, h: 48, w: 58, color: "#e0a92e", emoji: "📖", label: "DNS server" },
  server: { x: 570, y: 160, h: 92, w: 74, color: "#d2402f", emoji: "🗄️", label: "gettalim.uz serveri" },
};

const LINKS: [NodeId, NodeId][] = [
  ["pc", "router"],
  ["router", "isp"],
  ["isp", "dns"],
  ["isp", "server"],
];

interface Step {
  from: NodeId;
  to: NodeId;
  title: string;
  text: string;
  packet: string;
  fact: string;
}

const STEPS: Step[] = [
  {
    from: "pc",
    to: "pc",
    title: "Manzil yozildi",
    text: "Siz brauzerga gettalim.uz deb yozdingiz. Brauzer «shu sahifani ber» degan so'rov tayyorlaydi. Lekin kompyuter nomni emas, raqamli IP manzilni tushunadi.",
    packet: "gettalim.uz?",
    fact: "Internetda har bir qurilmaning o'z IP manzili bor — xuddi uy manzili kabi.",
  },
  {
    from: "pc",
    to: "router",
    title: "Wi-Fi orqali routerga",
    text: "So'rov kichik paketlarga bo'linadi. Har paketda «kimdan» va «kimga» yozuvi bor. Paket radioto'lqin (Wi-Fi) orqali routerga uchadi.",
    packet: "📦 paket",
    fact: "Uydagi barcha qurilmalar bitta router orqali internetga chiqadi.",
  },
  {
    from: "router",
    to: "isp",
    title: "Provayderga",
    text: "Router paketni kabel yoki optik tola orqali provayderga (ISP) jo'natadi. Provayder — sizni katta internetga ulaydigan kompaniya.",
    packet: "📦 paket",
    fact: "Optik tolada ma'lumot yorug'lik tezligida — sekundiga 200 000 km yuradi.",
  },
  {
    from: "isp",
    to: "dns",
    title: "DNS: bu sayt qayerda?",
    text: "Provayder DNS serverdan so'raydi: «gettalim.uz qaysi IP manzilda?». DNS — internetning telefon kitobi: nomni raqamga aylantiradi.",
    packet: "❓ gettalim.uz",
    fact: "DNS javobi keyingi safar uchun eslab qolinadi — shuning uchun tanish saytlar tezroq ochiladi.",
  },
  {
    from: "dns",
    to: "isp",
    title: "Manzil topildi",
    text: "DNS javob qaytaradi: gettalim.uz = 76.76.21.21. Endi paket qayerga borishni biladi.",
    packet: "76.76.21.21",
    fact: "IPv4 manzil 4 ta sondan iborat, har biri 0 dan 255 gacha.",
  },
  {
    from: "isp",
    to: "server",
    title: "Serverga",
    text: "Paket internet orqali serverga yo'l oladi. Yo'lda o'nlab routerlardan sakrab o'tadi — har biri keyingi eng qulay yo'lni tanlaydi. HTTPS bo'lsa paket shifrlangan 🔒.",
    packet: "🔒 GET /",
    fact: "Bitta sahifaning paketlari har xil yo'llardan ketib, manzilda qayta yig'ilishi mumkin.",
  },
  {
    from: "server",
    to: "isp",
    title: "Server javob berdi",
    text: "Server so'rovni o'qib, sahifa fayllarini — HTML, rasm, CSS — paketlarga bo'lib qaytaradi.",
    packet: "📄 HTML",
    fact: "Server — kechayu kunduz yoqiq turadigan kuchli kompyuter.",
  },
  {
    from: "isp",
    to: "router",
    title: "Qaytish yo'li",
    text: "Javob paketlari provayder orqali yana uyingizdagi routerga keladi. Router ularni aynan siz so'ragan qurilmaga yo'naltiradi.",
    packet: "📄 HTML",
    fact: "Router qaysi paket qaysi qurilmaniki ekanini manzil bo'yicha biladi.",
  },
  {
    from: "router",
    to: "pc",
    title: "Sahifa tayyor!",
    text: "Brauzer paketlarni yig'ib, HTML «retsept» bo'yicha sahifani ekranga chizadi. Butun sayohat odatda soniyaning o'ndan bir qismida tugaydi!",
    packet: "✅ sahifa",
    fact: "Bu yo'lni borib-kelish vaqti «ping» deyiladi va millisoniyalarda o'lchanadi.",
  },
];

type Tab = "sayohat" | "tartib";
const TABS = [
  ["sayohat", "🛰️", "Sayohat"],
  ["tartib", "🧩", "Tartiblash"],
] as const;

export default function InternetPage() {
  const [tab, setTab] = useState<Tab>("sayohat");
  return (
    <PracticeShell
      emoji="🌐"
      title="Internet sayohati"
      intro="Brauzerga manzil yozganingizda nima bo'ladi? Paket bilan birga 3D shaharcha bo'ylab sayohat qiling."
      color={COLOR}
      slug="internet"
      packId="mashq-internet"
      tabs={TABS}
      tab={tab}
      onTab={setTab}
    >
      {tab === "sayohat" ? <Journey /> : <Ordering />}
    </PracticeShell>
  );
}

/* ------------------------------------------------------------------ */
/*  Sayohat                                                            */
/* ------------------------------------------------------------------ */

function Journey() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(false);
  const step = STEPS[i];
  const target = NODES[step.to];

  useEffect(() => {
    if (!auto) return;
    if (i >= STEPS.length - 1) {
      setAuto(false);
      return;
    }
    const t = setTimeout(() => setI((v) => v + 1), 3600);
    return () => clearTimeout(t);
  }, [auto, i]);

  useEffect(() => {
    if (i > 0) sfx.key();
    if (i === STEPS.length - 1) sfx.win();
  }, [i]);

  const overlay: OverlayItem[] = [
    ...(Object.keys(NODES) as NodeId[]).map((id) => {
      const n = NODES[id];
      return {
        key: id,
        x: n.x,
        y: n.y,
        z: n.h,
        node: (
          <span
            className={cn(
              "mb-1.5 block whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-extrabold shadow-card transition",
              step.to === id ? "bg-ink text-white" : "bg-white/95 text-ink",
            )}
          >
            {n.label}
          </span>
        ),
      };
    }),
    {
      key: "packet",
      x: target.x,
      y: target.y,
      z: target.h,
      move: 1.1,
      node: (
        <div key={i} className="fx-pop mb-10">
          <div className="fx-float relative">
            <span className="fx-pulse-ring absolute inset-0 rounded-xl bg-amber-400/60" />
            <span className="relative block whitespace-nowrap rounded-xl bg-amber-400 px-2.5 py-1.5 font-mono text-xs font-bold text-ink shadow-lift ring-2 ring-white">
              {step.packet}
            </span>
          </div>
        </div>
      ),
    },
  ];

  const active = (a: NodeId, b: NodeId) =>
    (step.from === a && step.to === b) || (step.from === b && step.to === a);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
      <div className="surface overflow-hidden bg-gradient-to-b from-sky-50 to-white">
        <Stage3D width={660} height={330} stageHeight={420} lift={22} overlay={overlay}>
          {/* Yer */}
          <div className="absolute inset-0 rounded-[28px] bg-gradient-to-br from-emerald-100 via-lime-50 to-sky-100 shadow-[inset_0_0_0_2px_rgba(18,35,63,.06)]" />
          <div className="absolute inset-6 rounded-[22px] border-2 border-dashed border-emerald-300/60" />

          {/* Simlar */}
          <svg className="absolute inset-0 overflow-visible" width={660} height={330} aria-hidden>
            {LINKS.map(([a, b]) => {
              const on = active(a, b);
              return (
                <line
                  key={a + b}
                  x1={NODES[a].x}
                  y1={NODES[a].y}
                  x2={NODES[b].x}
                  y2={NODES[b].y}
                  stroke={on ? "#f59e0b" : "#94a3b8"}
                  strokeWidth={on ? 6 : 4}
                  strokeLinecap="round"
                  strokeDasharray={on ? "10 14" : "0"}
                  className={on ? "fx-dash" : undefined}
                />
              );
            })}
          </svg>

          {/* Binolar */}
          {(Object.keys(NODES) as NodeId[]).map((id) => {
            const n = NODES[id];
            const here = step.to === id;
            return (
              <Box3D
                key={id}
                x={n.x}
                y={n.y}
                w={n.w}
                d={n.w * 0.8}
                h={n.h}
                color={n.color}
                glow={here}
                top={<span className="text-2xl">{n.emoji}</span>}
              />
            );
          })}

        </Stage3D>
      </div>

      <div className="surface flex flex-col p-5">
        <div className="flex items-center gap-1.5">
          {STEPS.map((_, k) => (
            <button
              key={k}
              type="button"
              onClick={() => setI(k)}
              aria-label={`${k + 1}-qadam`}
              className={cn(
                "h-2 flex-1 rounded-full transition",
                k < i ? "bg-teamA/40" : k === i ? "bg-teamA" : "bg-paper-line",
              )}
            />
          ))}
        </div>
        <p className="eyebrow mt-4">
          {i + 1}-qadam / {STEPS.length}
        </p>
        <h2 key={`t${i}`} className="fx-enter mt-1 text-2xl font-extrabold text-ink">
          {step.title}
        </h2>
        <p key={`p${i}`} className="fx-enter mt-2 flex-1 leading-relaxed text-ink-soft">
          {step.text}
        </p>
        <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm text-amber-950">
          <b>💡 Bilasizmi?</b> {step.fact}
        </p>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setI((v) => Math.max(0, v - 1))}
            disabled={i === 0}
            className="grid h-11 w-11 place-items-center rounded-xl border-2 border-paper-line bg-white text-ink hover:bg-paper disabled:opacity-40"
            aria-label="Oldingi"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          {i < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setI((v) => v + 1)}
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-teamA font-extrabold text-white hover:bg-teamA-deep"
            >
              Keyingi qadam <ChevronRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setI(0);
                setAuto(false);
              }}
              className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 font-extrabold text-white hover:bg-emerald-700"
            >
              <RotateCcw className="h-4 w-4" /> Boshidan
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (i >= STEPS.length - 1) setI(0);
              setAuto((v) => !v);
            }}
            className="flex h-11 items-center gap-1.5 rounded-xl border-2 border-paper-line bg-white px-3 font-extrabold text-ink hover:bg-paper"
          >
            {auto ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {auto ? "To'xtat" : "Avto"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Tartiblash                                                         */
/* ------------------------------------------------------------------ */

const ORDER = [
  { id: "a", text: "Brauzerga manzil yoziladi", emoji: "⌨️" },
  { id: "b", text: "Paket Wi-Fi orqali routerga boradi", emoji: "📶" },
  { id: "c", text: "Router paketni provayderga yuboradi", emoji: "🏢" },
  { id: "d", text: "DNS nomni IP manzilga aylantiradi", emoji: "📖" },
  { id: "e", text: "So'rov serverga yetib boradi", emoji: "🗄️" },
  { id: "f", text: "Server HTML va rasmlarni qaytaradi", emoji: "📄" },
  { id: "g", text: "Brauzer sahifani ekranga chizadi", emoji: "🖥️" },
];

const RECORD_ID = "internet-tartib";

function Ordering() {
  const [cards, setCards] = useState(() => shuffle(ORDER));
  const [done, setDone] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [result, setResult] = useState<{ score: number; record: boolean } | null>(null);
  const [best, setBest] = useState(0);

  useEffect(() => setBest(readRecord(RECORD_ID)), []);

  const next = ORDER[done.length];

  const pick = (id: string) => {
    if (done.includes(id) || result) return;
    if (id === next.id) {
      sfx.correct();
      const list = [...done, id];
      setDone(list);
      if (list.length === ORDER.length) {
        const score = Math.max(0, 100 - mistakes * 12);
        const record = saveRecord(RECORD_ID, score);
        if (record) celebrate();
        setBest(readRecord(RECORD_ID));
        setTimeout(() => setResult({ score, record }), 500);
      }
    } else {
      sfx.wrong();
      setMistakes((m) => m + 1);
      setWrong(id);
      setTimeout(() => setWrong(null), 450);
    }
  };

  const restart = () => {
    setCards(shuffle(ORDER));
    setDone([]);
    setMistakes(0);
    setResult(null);
  };

  const left = useMemo(() => cards.filter((c) => !done.includes(c.id)), [cards, done]);

  if (result) {
    return (
      <ResultPanel
        score={result.score}
        best={best}
        isRecord={result.record}
        color={COLOR}
        title="Sayohat tartibi tiklandi!"
        lines={[`Xatolar: ${mistakes}`, "Har xato −12%. Testda bilimingizni mustahkamlang."]}
        onRestart={restart}
      />
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div>
        <p className="font-bold text-ink">
          Bosqichlarni <span className="text-teamA">to'g'ri tartibda</span> bosing:
        </p>
        <p className="text-sm text-ink-mute">
          Xatolar: <b className={mistakes ? "text-rose-600" : ""}>{mistakes}</b>
          {best ? <> · Rekord: {best}%</> : null}
        </p>
        <div className="mt-3 grid gap-2.5">
          {left.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => pick(c.id)}
              className={cn(
                "fx-flip-in flex items-center gap-3 rounded-xl2 border-2 border-paper-line bg-white px-4 py-3 text-left font-bold text-ink shadow-card transition hover:-translate-y-0.5 hover:border-teamA hover:shadow-lift",
                wrong === c.id && "fx-shake border-rose-400 bg-rose-50",
              )}
            >
              <span className="text-2xl">{c.emoji}</span>
              {c.text}
            </button>
          ))}
        </div>
      </div>

      <ol className="surface space-y-2 p-4 [perspective:900px]">
        {ORDER.map((c, k) => {
          const placed = done.includes(c.id);
          return (
            <li
              key={c.id}
              className={cn(
                "flex min-h-[52px] items-center gap-3 rounded-xl border-2 px-3 py-2 transition",
                placed ? "fx-flip-in border-emerald-200 bg-emerald-50" : "border-dashed border-paper-line",
              )}
            >
              <span
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-lg font-mono text-sm font-bold",
                  placed ? "bg-emerald-500 text-white" : "bg-paper text-ink-mute",
                )}
              >
                {k + 1}
              </span>
              {placed ? (
                <span className="font-bold text-ink">
                  {c.emoji} {c.text}
                </span>
              ) : (
                <span className="text-sm text-ink-mute">?</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
