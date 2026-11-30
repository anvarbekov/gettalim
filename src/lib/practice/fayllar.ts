/**
 * Fayl turlari va kengaytmalari — «Fayl saralash» o'yini uchun ma'lumot.
 */

export type FileCat = "rasm" | "video" | "audio" | "hujjat" | "arxiv" | "dastur";

export const CATS: { id: FileCat; nomi: string; emoji: string; rang: string; ochadi: string; maslahat: string }[] = [
  {
    id: "rasm",
    nomi: "Rasm",
    emoji: "🖼️",
    rang: "#e0a92e",
    ochadi: "Galereya, brauzer, Paint, Photoshop",
    maslahat: "JPG — fotolar uchun (kichik hajm), PNG — logo va shaffof fon, GIF — kichik animatsiya, SVG — sifatini yo'qotmay kattalashadi.",
  },
  {
    id: "video",
    nomi: "Video",
    emoji: "🎬",
    rang: "#d2402f",
    ochadi: "VLC, brauzer, telefon pleyeri",
    maslahat: "MP4 — hamma joyda ochiladi. Video eng ko'p joy oladi: 1 soat HD ≈ 1–2 GB.",
  },
  {
    id: "audio",
    nomi: "Audio",
    emoji: "🎵",
    rang: "#7a3fd0",
    ochadi: "Musiqa pleyeri, VLC, brauzer",
    maslahat: "MP3 — siqilgan, kichik. WAV va FLAC — sifatli, lekin katta hajm.",
  },
  {
    id: "hujjat",
    nomi: "Hujjat",
    emoji: "📄",
    rang: "#1f6fd0",
    ochadi: "Word, Excel, PowerPoint, brauzer (PDF)",
    maslahat: "DOCX — Word, XLSX — Excel jadvali, PPTX — taqdimot, PDF — hamma qurilmada bir xil ko'rinadi, TXT — oddiy matn.",
  },
  {
    id: "arxiv",
    nomi: "Arxiv",
    emoji: "🗜️",
    rang: "#78716c",
    ochadi: "WinRAR, 7-Zip, kompyuterning o'zi",
    maslahat: "Arxiv ko'p faylni bitta qilib, hajmini kichraytiradi. Ichida dastur bo'lishi mumkin — ehtiyot bo'ling!",
  },
  {
    id: "dastur",
    nomi: "Dastur",
    emoji: "⚙️",
    rang: "#0f9b8e",
    ochadi: "Ishga tushadi: EXE/MSI — Windows, DMG — Mac, APK — Android",
    maslahat: "Eng xavfli tur! Notanish odamdan kelgan dasturni hech qachon ochmang. «rasm.jpg.exe» — aslida dastur.",
  },
];

export const EXTS: { ext: string; cat: FileCat; level: 1 | 2 }[] = [
  { ext: "jpg", cat: "rasm", level: 1 },
  { ext: "png", cat: "rasm", level: 1 },
  { ext: "gif", cat: "rasm", level: 1 },
  { ext: "webp", cat: "rasm", level: 2 },
  { ext: "svg", cat: "rasm", level: 2 },
  { ext: "heic", cat: "rasm", level: 2 },
  { ext: "bmp", cat: "rasm", level: 2 },
  { ext: "mp4", cat: "video", level: 1 },
  { ext: "avi", cat: "video", level: 1 },
  { ext: "mov", cat: "video", level: 2 },
  { ext: "mkv", cat: "video", level: 2 },
  { ext: "webm", cat: "video", level: 2 },
  { ext: "mp3", cat: "audio", level: 1 },
  { ext: "wav", cat: "audio", level: 1 },
  { ext: "ogg", cat: "audio", level: 2 },
  { ext: "m4a", cat: "audio", level: 2 },
  { ext: "flac", cat: "audio", level: 2 },
  { ext: "docx", cat: "hujjat", level: 1 },
  { ext: "pdf", cat: "hujjat", level: 1 },
  { ext: "txt", cat: "hujjat", level: 1 },
  { ext: "xlsx", cat: "hujjat", level: 1 },
  { ext: "pptx", cat: "hujjat", level: 1 },
  { ext: "csv", cat: "hujjat", level: 2 },
  { ext: "odt", cat: "hujjat", level: 2 },
  { ext: "zip", cat: "arxiv", level: 1 },
  { ext: "rar", cat: "arxiv", level: 1 },
  { ext: "7z", cat: "arxiv", level: 2 },
  { ext: "tar", cat: "arxiv", level: 2 },
  { ext: "gz", cat: "arxiv", level: 2 },
  { ext: "exe", cat: "dastur", level: 1 },
  { ext: "apk", cat: "dastur", level: 1 },
  { ext: "msi", cat: "dastur", level: 2 },
  { ext: "dmg", cat: "dastur", level: 2 },
  { ext: "bat", cat: "dastur", level: 2 },
];

const NAMES = [
  "dars",
  "oila",
  "referat",
  "qo'shiq",
  "loyiha",
  "hisobot",
  "sayohat",
  "o'yin",
  "taqdimot",
  "baholar",
  "musiqa",
  "kitob",
  "darslik",
  "tug'ilgan_kun",
  "maktab",
  "uy_vazifa",
  "rasm_2025",
  "konsert",
  "sertifikat",
  "jadval",
];

export interface GameFile {
  name: string;
  ext: string;
  cat: FileCat;
}

/** Tasodifiy fayl. Qiyin darajada ba'zan «ikki kengaytmali» tuzoq chiqadi. */
export function randomFile(hard: boolean, prevExt?: string): GameFile {
  const pool = EXTS.filter((e) => (hard ? true : e.level === 1) && e.ext !== prevExt);
  const e = pool[Math.floor(Math.random() * pool.length)];
  const base = NAMES[Math.floor(Math.random() * NAMES.length)];
  if (hard && e.cat === "dastur" && Math.random() < 0.5) {
    const fake = ["jpg", "pdf", "mp4", "docx"][Math.floor(Math.random() * 4)];
    return { name: `${base}.${fake}.${e.ext}`, ext: e.ext, cat: e.cat };
  }
  return { name: `${base}.${e.ext}`, ext: e.ext, cat: e.cat };
}

export const catOf = (id: FileCat) => CATS.find((c) => c.id === id)!;
