/**
 * Yozish akademiyasi natijalari — brauzerda saqlanadi.
 * Keyingi bosqich kamida 1 yulduz olgandan keyin ochiladi.
 */

const KEY = "gettalim.yozish.v1";

export interface StageBest {
  stars: number;
  wpm: number;
  accuracy: number;
  plays: number;
}

export type Progress = Record<number, StageBest>;

export function readProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Progress) : {};
  } catch {
    return {};
  }
}

/** Natijani saqlaydi. Qaytaradi: yangi qo'lga kiritilgan yulduzlar soni. */
export function saveResult(n: number, stars: number, wpm: number, accuracy: number): number {
  const all = readProgress();
  const prev = all[n] ?? { stars: 0, wpm: 0, accuracy: 0, plays: 0 };
  all[n] = {
    stars: Math.max(prev.stars, stars),
    wpm: Math.max(prev.wpm, wpm),
    accuracy: Math.max(prev.accuracy, accuracy),
    plays: prev.plays + 1,
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* xotira yopiq */
  }
  return Math.max(0, stars - prev.stars);
}

/** Bosqich ochiqmi: 1-bosqich doim, qolganlari — oldingisida yulduz bo'lsa. */
export const isUnlocked = (p: Progress, n: number) => n === 1 || (p[n - 1]?.stars ?? 0) > 0;

export const totalStars = (p: Progress) => Object.values(p).reduce((s, b) => s + (b?.stars ?? 0), 0);

/** Birinchi ochiq, lekin yulduzsiz bosqich (xaritada «siz shu yerdasiz»). */
export function currentStage(p: Progress, count: number): number {
  for (let n = 1; n <= count; n++) {
    if (!(p[n]?.stars ?? 0)) return n;
  }
  return count;
}
