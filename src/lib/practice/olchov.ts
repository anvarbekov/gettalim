/**
 * Axborot o'lchov birliklari (informatikada 1 KB = 1024 bayt).
 */

export type Unit = "bit" | "bayt" | "KB" | "MB" | "GB" | "TB";

export const UNITS: Unit[] = ["bit", "bayt", "KB", "MB", "GB", "TB"];

/** Har birlik necha baytga teng. */
export const BYTES: Record<Unit, number> = {
  bit: 1 / 8,
  bayt: 1,
  KB: 1024,
  MB: 1024 ** 2,
  GB: 1024 ** 3,
  TB: 1024 ** 4,
};

export const STEPS: { unit: Unit; nomi: string; teng: string; misol: string; emoji: string; rang: string }[] = [
  { unit: "bit", nomi: "Bit", teng: "0 yoki 1", misol: "Bitta chiroq: yoqiq yoki o'chiq. Eng kichik axborot.", emoji: "💡", rang: "#94a3b8" },
  { unit: "bayt", nomi: "Bayt", teng: "= 8 bit", misol: "Bitta harf yoki belgi, masalan «A» = 01000001.", emoji: "🔤", rang: "#0f9b8e" },
  { unit: "KB", nomi: "Kilobayt", teng: "= 1024 bayt", misol: "Yarim sahifa matn yoki qisqa SMS'lar to'plami.", emoji: "📝", rang: "#1f6fd0" },
  { unit: "MB", nomi: "Megabayt", teng: "= 1024 KB", misol: "Bitta telefon fotosi (2–5 MB) yoki 1 daqiqalik MP3.", emoji: "🎵", rang: "#7a3fd0" },
  { unit: "GB", nomi: "Gigabayt", teng: "= 1024 MB", misol: "1 soatlik HD film yoki ~250 ta qo'shiq.", emoji: "🎬", rang: "#e07a1f" },
  { unit: "TB", nomi: "Terabayt", teng: "= 1024 GB", misol: "Kompyuterning butun qattiq diski: ~500 ta film.", emoji: "🗄️", rang: "#d2402f" },
];

export const toBytes = (n: number, u: Unit) => n * BYTES[u];

/** Qulay ko'rinish: 1536 → «1 536», 0,5 → «0,5». */
export function fmt(n: number): string {
  if (n === 0) return "0";
  if (Math.abs(n) >= 1e15 || Math.abs(n) < 1e-6) return n.toExponential(2).replace(".", ",");
  const r = Math.abs(n) >= 100 ? Math.round(n) : Math.round(n * 1000) / 1000;
  return r.toLocaleString("ru-RU").replace(/ /g, " ");
}

export interface Size {
  n: number;
  u: Unit;
}

export interface Pair {
  left: Size;
  right: Size;
  /** "left" | "right" | "teng" */
  answer: "left" | "right" | "teng";
}

/**
 * «Qaysi katta?» savoli. Qo'shni birliklar taqqoslanadi, tuzoqlar bilan:
 *  - teng (1 MB = 1024 KB),
 *  - «1000 tuzog'i» (2 MB va 2000 KB — MB kattaroq!),
 *  - ozgina ko'p, yoki yaqqol kam.
 */
export function makePair(): Pair {
  const i = 1 + Math.floor(Math.random() * 5); // bayt..TB
  const big = UNITS[i];
  const small = UNITS[i - 1];
  const factor = i === 1 ? 8 : 1024;
  const a = 1 + Math.floor(Math.random() * 8);
  const equiv = a * factor;

  const kind = Math.floor(Math.random() * 4);
  let b: number;
  if (kind === 0) b = equiv;
  else if (kind === 1) b = i === 1 ? a * 10 : a * 1000;
  else if (kind === 2) b = equiv + (i === 1 ? 2 : 50 + Math.floor(Math.random() * 400));
  else b = Math.max(1, Math.round(equiv * (0.3 + Math.random() * 0.4)));

  let left: Size = { n: a, u: big };
  let right: Size = { n: b, u: small };
  if (Math.random() < 0.5) [left, right] = [right, left];

  const lb = toBytes(left.n, left.u);
  const rb = toBytes(right.n, right.u);
  const answer = lb === rb ? "teng" : lb > rb ? "left" : "right";
  return { left, right, answer };
}
