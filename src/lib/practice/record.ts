/**
 * Mashq rekordlari — brauzerda saqlanadi (`gettalim.mashq.<kalit>`).
 * Mashqlar ro'yxatidagi «Rekord 80%» belgisi ham shu kalitlardan o'qiladi.
 */

export const recordKey = (id: string) => `gettalim.mashq.${id}`;

export function readRecord(id: string): number {
  try {
    const n = Number(localStorage.getItem(recordKey(id)));
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

/** Yangi rekord bo'lsa saqlaydi va `true` qaytaradi. */
export function saveRecord(id: string, value: number): boolean {
  const v = Math.round(value);
  if (v <= readRecord(id)) return false;
  try {
    localStorage.setItem(recordKey(id), String(v));
  } catch {
    /* xotira yopiq — e'tiborsiz */
  }
  return true;
}
