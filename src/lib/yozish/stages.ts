import {
  CITIES,
  CODE_LINES,
  LONG_TEXTS,
  NAMES,
  PROVERBS,
  SENTENCES,
  UZ_SPECIAL,
  WORDS,
  digitCodes,
  letters,
  pick,
  shuffled,
  syllables,
  wordsFrom,
} from "@/lib/yozish/content";

/**
 * Yozish akademiyasi — 15 bosqich.
 *
 * Klassik o'n barmoq usuli tartibida: avval asosiy qator (F va J dan),
 * keyin yuqori va pastki qatorlar, o'zbek harflari, katta harf, raqamlar,
 * tinish belgilari, kod va oxirida tezlik chempionati. Har bosqich —
 * alohida o'yin, shuning uchun zerikarli emas.
 */

export type Engine = "mole" | "balloon" | "meteor" | "race" | "safe" | "text";

export interface Stage {
  n: number;
  nomi: string;
  shior: string;
  emoji: string;
  color: string;
  engine: Engine;
  /** Bu bosqichda yangi o'rganiladigan tugmalar. */
  newKeys: string[];
  /** Barmoq bo'yicha maslahat. */
  tip: string;
  /** Mashq birliklari (harf, bo'g'in, so'z, kod yoki matn qatorlari). */
  units: () => string[];
  /** Chempionat: soniyalarda. */
  timed?: number;
  /** Poyga: raqib tezligi (so'z/daqiqa). */
  botWpm?: number;
  /** Matn mavzusi. */
  theme?: "plain" | "code";
  /** Yulduz shartlari. */
  goal: { acc2: number; acc3: number; wpm2?: number; wpm3?: number };
}

const HOME = "asdfghjkl";
const TOP = "qwertyuiop";
const BOTTOM = "zxcvbnm";

export const ENGINE_INFO: Record<Engine, { nomi: string; emoji: string; qoida: string }> = {
  mole: {
    nomi: "Tugma ovi",
    emoji: "🔨",
    qoida: "Klaviaturada tugma yonib ko'tariladi — u tushib ketguncha bosing! Tugmaga qaramaslikka harakat qiling.",
  },
  balloon: {
    nomi: "Sharlar",
    emoji: "🎈",
    qoida: "Sharlar osmonga uchmoqda. Shardagi belgini yozing — shar yoriladi. Uchib ketgan shar — xato.",
  },
  meteor: {
    nomi: "Kosmik qalqon",
    emoji: "☄️",
    qoida: "Meteoritlar sayyoraga tushmoqda! Ustidagi yozuvni yozing — lazer uni yo'q qiladi. 3 ta jon bor.",
  },
  race: {
    nomi: "So'z poygasi",
    emoji: "🏎️",
    qoida: "Har to'g'ri harf mashinangizni oldinga suradi. Raqib robotdan oldin marraga yeting!",
  },
  safe: {
    nomi: "Seyf ochish",
    emoji: "🔐",
    qoida: "Kodni yozing — seyf ochiladi. Xato bo'lsa kod boshidan teriladi. Hammasini oching!",
  },
  text: {
    nomi: "Matn",
    emoji: "📜",
    qoida: "Matnni to'liq va xatosiz yozing. Yashil — to'g'ri, qizil — xato. Aniqlik tezlikdan muhim!",
  },
};

export const STAGES: Stage[] = [
  {
    n: 1,
    nomi: "F va J — tayanch",
    shior: "Barmoqlar uyini topamiz",
    emoji: "🏠",
    color: "#22c55e",
    engine: "mole",
    newKeys: ["f", "j"],
    tip: "F va J tugmalarida kichik bo'rtiq bor — ko'rsatkich barmoqlar ularni qaramasdan topadi. Chap ko'rsatkich — F, o'ng ko'rsatkich — J.",
    units: () => letters("fj", 20),
    goal: { acc2: 85, acc3: 95 },
  },
  {
    n: 2,
    nomi: "A S D",
    shior: "Chap qo'l o'z joyida",
    emoji: "🎈",
    color: "#10b981",
    engine: "balloon",
    newKeys: ["a", "s", "d"],
    tip: "Chap qo'l: jimjiloq — A, nomsiz — S, o'rta — D, ko'rsatkich — F. Barmoqlar doim shu qatorga qaytadi.",
    units: () => letters("asdfj", 24, "asd"),
    goal: { acc2: 85, acc3: 95 },
  },
  {
    n: 3,
    nomi: "K L ;",
    shior: "O'ng qo'l ham ishga tushadi",
    emoji: "☄️",
    color: "#14b8a6",
    engine: "meteor",
    newKeys: ["k", "l", ";"],
    tip: "O'ng qo'l: ko'rsatkich — J, o'rta — K, nomsiz — L, jimjiloq — ;. Bosh barmoqlar — probel ustida.",
    units: () => letters("asdfjkl;", 24, "kl;"),
    goal: { acc2: 85, acc3: 95 },
  },
  {
    n: 4,
    nomi: "G va H",
    shior: "Asosiy qator to'liq",
    emoji: "🔨",
    color: "#06b6d4",
    engine: "mole",
    newKeys: ["g", "h"],
    tip: "G — chap ko'rsatkich F dan o'ngga cho'ziladi, H — o'ng ko'rsatkich J dan chapga. Bosgach, joyiga qayting.",
    units: () => letters(HOME, 26, "gh"),
    goal: { acc2: 85, acc3: 95 },
  },
  {
    n: 5,
    nomi: "E va I",
    shior: "Yuqori qatorga birinchi qadam",
    emoji: "🎈",
    color: "#0ea5e9",
    engine: "balloon",
    newKeys: ["e", "i"],
    tip: "E — chap o'rta barmoq D dan yuqoriga, I — o'ng o'rta barmoq K dan yuqoriga. Qo'l joyida qoladi, faqat barmoq cho'ziladi.",
    units: () => [...letters(HOME + "ei", 12, "ei"), ...syllables(HOME + "ei", 10, "ei")],
    goal: { acc2: 85, acc3: 95 },
  },
  {
    n: 6,
    nomi: "R va U",
    shior: "Birinchi so'zlar poygasi",
    emoji: "🏎️",
    color: "#3b82f6",
    engine: "race",
    newKeys: ["r", "u"],
    tip: "R — chap ko'rsatkich F dan yuqoriga, U — o'ng ko'rsatkich J dan yuqoriga. So'zlar orasida bosh barmoq bilan probel.",
    units: () => wordsFrom(HOME + "eiru", 10),
    botWpm: 7,
    goal: { acc2: 88, acc3: 95 },
  },
  {
    n: 7,
    nomi: "Yuqori qator",
    shior: "Q W T Y O P",
    emoji: "☄️",
    color: "#6366f1",
    engine: "meteor",
    newKeys: ["q", "w", "t", "y", "o", "p"],
    tip: "Har barmoq o'z ustunida yuqoriga chiqadi: Q — jimjiloq, W — nomsiz, T va Y — ko'rsatkichlar, O — o'ng nomsiz, P — o'ng jimjiloq.",
    units: () => wordsFrom(HOME + TOP, 18),
    goal: { acc2: 88, acc3: 95 },
  },
  {
    n: 8,
    nomi: "Pastki qator",
    shior: "Z X C V B N M",
    emoji: "🔨",
    color: "#8b5cf6",
    engine: "mole",
    newKeys: ["z", "x", "c", "v", "b", "n", "m"],
    tip: "Barmoq pastga, ozgina ichkariga bukiladi: Z — jimjiloq, X — nomsiz, C — o'rta, V va B — chap ko'rsatkich, N va M — o'ng ko'rsatkich.",
    units: () => letters(HOME + TOP + BOTTOM, 30, BOTTOM),
    goal: { acc2: 85, acc3: 94 },
  },
  {
    n: 9,
    nomi: "O' G' SH CH NG",
    shior: "O'zbek harflari",
    emoji: "🎈",
    color: "#a855f7",
    engine: "balloon",
    newKeys: ["'"],
    tip: "O' va G' — harfdan keyin tutuq belgisi ' (o'ng jimjiloq, ; yonida). SH, CH, NG — ikki harf ketma-ket.",
    units: () => shuffled(UZ_SPECIAL).slice(0, 14),
    goal: { acc2: 88, acc3: 95 },
  },
  {
    n: 10,
    nomi: "Katta harflar",
    shior: "Shift bilan ishlash",
    emoji: "☄️",
    color: "#d946ef",
    engine: "meteor",
    newKeys: ["Shift"],
    tip: "Qarama-qarshi qo'ldagi Shift: chap qo'l harfi uchun o'ng Shift, o'ng qo'l harfi uchun chap Shift. Caps Lock ishlatmang!",
    units: () => shuffled([...CITIES, ...NAMES]).slice(0, 14),
    goal: { acc2: 88, acc3: 95 },
  },
  {
    n: 11,
    nomi: "Raqamlar",
    shior: "Seyf kodlari",
    emoji: "🔐",
    color: "#ec4899",
    engine: "safe",
    newKeys: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
    tip: "Raqamlar qatori — har barmoq o'z ustunidan ikki qator yuqoriga: 1 — chap jimjiloq … 0 — o'ng jimjiloq. 5 va 6 — ko'rsatkichlar.",
    units: () => digitCodes(8),
    goal: { acc2: 85, acc3: 95 },
  },
  {
    n: 12,
    nomi: "Tezlik poygasi",
    shior: "Raqibni quvib o'ting",
    emoji: "🏁",
    color: "#f43f5e",
    engine: "race",
    newKeys: [],
    tip: "Klaviaturaga qaramang — ekranga qarang. Ritm bilan, bir xil tezlikda yozing: tez-sekin emas, bir maromda.",
    units: () => shuffled(Array.from(new Set(WORDS))).filter((w) => w.length <= 8).slice(0, 14),
    botWpm: 16,
    goal: { acc2: 90, acc3: 96, wpm3: 18 },
  },
  {
    n: 13,
    nomi: "Jumla va maqollar",
    shior: ". , ! ? : -",
    emoji: "📜",
    color: "#f97316",
    engine: "text",
    newKeys: [".", ",", "!", "?", ":", "-"],
    tip: "Vergul — o'ng o'rta, nuqta — o'ng nomsiz barmoq. ! va ? — Shift bilan. Belgidan keyin probel qo'yishni unutmang.",
    units: () => [...shuffled(SENTENCES).slice(0, 2), ...shuffled(PROVERBS).slice(0, 2)],
    goal: { acc2: 92, acc3: 97, wpm2: 10, wpm3: 18 },
  },
  {
    n: 14,
    nomi: "Dasturchi klaviaturasi",
    shior: "< > ( ) { } = \"",
    emoji: "💻",
    color: "#eab308",
    engine: "text",
    theme: "code",
    newKeys: ["(", ")", "<", ">", "=", "\""],
    tip: "Dasturchilar qavslarni ko'p yozadi: ( ) — Shift + 9/0, < > — Shift + vergul/nuqta, { } — Shift + [ ].",
    units: () => shuffled(CODE_LINES).slice(0, 4),
    goal: { acc2: 90, acc3: 96, wpm2: 8, wpm3: 14 },
  },
  {
    n: 15,
    nomi: "Chempionat",
    shior: "60 soniyada nechta so'z?",
    emoji: "🏆",
    color: "#f59e0b",
    engine: "text",
    timed: 60,
    newKeys: [],
    tip: "Final! Barcha o'rganganlaringiz: o'n barmoq, qaramasdan, bir maromda. Natija — so'z/daqiqa (WPM).",
    units: () => [pick(LONG_TEXTS)],
    goal: { acc2: 90, acc3: 95, wpm2: 20, wpm3: 30 },
  },
];

export const stageByN = (n: number) => STAGES.find((s) => s.n === n);

export interface PlayResult {
  /** Bosqich oxiriga yetdimi (jon tugamadi, vaqt ichida). */
  passed: boolean;
  /** 0–100 */
  accuracy: number;
  /** so'z/daqiqa (5 belgi = 1 so'z) */
  wpm: number;
  correct: number;
  mistakes: number;
  ms: number;
  /** Poygada raqibdan yutdimi. */
  won?: boolean;
  note?: string;
}

/** 0–3 yulduz. */
export function starsFor(stage: Stage, r: PlayResult): number {
  if (!r.passed) return 0;
  if (stage.engine === "race" && !r.won) return 1;
  if (stage.timed && r.wpm < 10) return 0;
  const { acc2, acc3, wpm2, wpm3 } = stage.goal;
  let s = 1;
  if (r.accuracy >= acc2 && (!wpm2 || r.wpm >= wpm2)) s = 2;
  if (s === 2 && r.accuracy >= acc3 && (!wpm3 || r.wpm >= wpm3)) s = 3;
  return s;
}

export const wpmOf = (chars: number, ms: number) => (ms > 0 ? Math.round((chars / 5) / (ms / 60000)) : 0);
export const accuracyOf = (correct: number, mistakes: number) =>
  correct + mistakes ? Math.round((correct / (correct + mistakes)) * 100) : 100;
