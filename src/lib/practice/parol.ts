/**
 * Parol kuchini baholash (o'quv maqsadida, soddalashtirilgan).
 *
 * Entropiya = uzunlik × log2(belgilar to'plami). Mashhur parollar,
 * takrorlar va ketma-ketliklar uchun jarima. Buzish vaqti — soniyasiga
 * 10 milliard urinish qiladigan kompyuter uchun (o'rtacha holat: yarmi).
 */

export const COMMON = [
  "123456",
  "12345678",
  "123456789",
  "1234567890",
  "password",
  "parol",
  "qwerty",
  "111111",
  "000000",
  "admin",
  "iloveyou",
  "abc123",
  "1q2w3e",
  "uzbekistan",
  "toshkent",
  "football",
  "dragon",
  "monkey",
  "letmein",
  "samsung",
];

const SEQUENCES = ["abc", "bcd", "123", "234", "345", "456", "567", "678", "789", "qwe", "wer", "asd", "zxc", "987", "321"];

export interface Analysis {
  length: number;
  lower: boolean;
  upper: boolean;
  digit: boolean;
  symbol: boolean;
  common: boolean;
  pattern: boolean;
  bits: number;
  seconds: number;
  /** 0 (juda zaif) … 5 (qal'a) */
  level: number;
}

export const LEVEL_NAMES = ["Juda zaif", "Zaif", "O'rtacha", "Yaxshi", "Kuchli", "Qal'a!"];
export const LEVEL_COLORS = ["#dc2626", "#ea580c", "#d97706", "#65a30d", "#16a34a", "#7a3fd0"];

export function analyze(pw: string): Analysis {
  const length = [...pw].length;
  const lower = /[a-z]/.test(pw);
  const upper = /[A-Z]/.test(pw);
  const digit = /\d/.test(pw);
  const symbol = /[^A-Za-z0-9]/.test(pw);
  const pool = (lower ? 26 : 0) + (upper ? 26 : 0) + (digit ? 10 : 0) + (symbol ? 33 : 0);

  let bits = length && pool ? length * Math.log2(pool) : 0;
  const low = pw.toLowerCase();

  const exactCommon = COMMON.includes(low);
  const common = exactCommon || COMMON.some((c) => c.length >= 5 && low.includes(c));
  if (exactCommon) bits = Math.min(bits, 4);
  else if (common) bits *= 0.5;

  const pattern = /(.)\1{2,}/.test(pw) || SEQUENCES.some((s) => low.includes(s));
  if (pattern) bits *= 0.8;

  // Faqat raqamlar (sana, telefon) — taxmin qilish oson
  if (/^\d+$/.test(pw)) bits = Math.min(bits, length * 2.4);

  const seconds = Math.pow(2, bits) / 1e10 / 2;
  const level = bits < 28 ? 0 : bits < 36 ? 1 : bits < 50 ? 2 : bits < 64 ? 3 : bits < 80 ? 4 : 5;

  return { length, lower, upper, digit, symbol, common, pattern, bits, seconds, level: length ? level : 0 };
}

/** «3 kun», «12 ming yil», «bir zumda». */
export function crackTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds > 3.15e16) return "milliard yildan ko'p";
  if (seconds < 1) return "bir zumda";
  const units: [number, string][] = [
    [31_536_000 * 1e6, "million yil"],
    [31_536_000 * 1e3, "ming yil"],
    [31_536_000, "yil"],
    [86_400, "kun"],
    [3_600, "soat"],
    [60, "daqiqa"],
    [1, "soniya"],
  ];
  for (const [size, name] of units) {
    if (seconds >= size) {
      const n = seconds / size;
      return `${n >= 100 ? Math.round(n).toLocaleString("ru-RU") : Math.round(n * 10) / 10} ${name}`;
    }
  }
  return "bir zumda";
}

/** Bellashuv uchun namunalar — har xil kuchdagi parollar. */
export const DUEL_POOL = [
  "123456",
  "qwerty",
  "ali2010",
  "Parol123",
  "toshkent",
  "dilnoza",
  "12.05.2011",
  "football1",
  "Kitob2024",
  "S@mo",
  "aaaaaa111",
  "Qalam!7",
  "MenMaktabdaO'qiyman",
  "olma-daryo-bulut",
  "Tog'!Olma7-Daryo",
  "x7#Lp9!qZ",
  "Velosiped_Yashil_42",
  "KunbotarQush#2025",
  "R9v!kT2#mW8s",
  "Archa.Qor.Shamol.9",
];
