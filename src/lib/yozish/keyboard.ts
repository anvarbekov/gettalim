/**
 * Klaviatura tartibi (QWERTY) va qaysi tugmani qaysi barmoq bosadi.
 * O'n barmoq usuli: har barmoqning o'z «ustuni» bor.
 */

export type Finger = "L5" | "L4" | "L3" | "L2" | "R2" | "R3" | "R4" | "R5" | "T";

export const FINGER_NAMES: Record<Finger, string> = {
  L5: "chap jimjiloq",
  L4: "chap nomsiz",
  L3: "chap o'rta",
  L2: "chap ko'rsatkich",
  R2: "o'ng ko'rsatkich",
  R3: "o'ng o'rta",
  R4: "o'ng nomsiz",
  R5: "o'ng jimjiloq",
  T: "bosh barmoq",
};

export const FINGER_COLORS: Record<Finger, string> = {
  L5: "#f472b6",
  L4: "#a78bfa",
  L3: "#60a5fa",
  L2: "#34d399",
  R2: "#fbbf24",
  R3: "#60a5fa",
  R4: "#a78bfa",
  R5: "#f472b6",
  T: "#94a3b8",
};

export const ROWS: string[][] = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="],
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'"],
  ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"],
];

const COLUMN: Finger[] = ["L5", "L4", "L3", "L2", "L2", "R2", "R2", "R3", "R4", "R5", "R5", "R5"];

/** Qatordagi siljish (haqiqiy klaviaturadagi kabi). */
export const ROW_OFFSET = [0, 0.5, 0.75, 1.25];

const FINGER_OF = new Map<string, Finger>();
ROWS.forEach((row) => row.forEach((k, i) => FINGER_OF.set(k, COLUMN[i])));
FINGER_OF.set(" ", "T");

/** Shift bilan yoziladigan belgilar → asosiy tugma. */
const SHIFTED: Record<string, string> = {
  "!": "1",
  "@": "2",
  "#": "3",
  $: "4",
  "%": "5",
  "^": "6",
  "&": "7",
  "*": "8",
  "(": "9",
  ")": "0",
  _: "-",
  "+": "=",
  "{": "[",
  "}": "]",
  ":": ";",
  '"': "'",
  "<": ",",
  ">": ".",
  "?": "/",
};

/** Belgi uchun: qaysi tugma, Shift kerakmi, qaysi barmoq. */
export function keyFor(ch: string): { key: string; shift: boolean; finger: Finger } | null {
  if (ch === " ") return { key: " ", shift: false, finger: "T" };
  let key = ch;
  let shift = false;
  if (SHIFTED[ch]) {
    key = SHIFTED[ch];
    shift = true;
  } else if (ch !== ch.toLowerCase()) {
    key = ch.toLowerCase();
    shift = true;
  }
  // O'zbek tutuq belgisining boshqa ko'rinishlari
  if (key === "ʻ" || key === "ʼ" || key === "‘" || key === "’") key = "'";
  const finger = FINGER_OF.get(key);
  return finger ? { key, shift, finger } : null;
}

/** Shift qaysi tomonda bosiladi: harf chap qo'lda bo'lsa — o'ng Shift. */
export function shiftSide(finger: Finger): "left" | "right" {
  return finger.startsWith("L") ? "right" : "left";
}

/** Matndagi tutuq belgilarini oddiy ' ga keltiradi (o‘ → o'). */
export function normalize(text: string): string {
  return text.replace(/[ʻʼ‘’`]/g, "'");
}
