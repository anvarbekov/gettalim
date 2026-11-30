/**
 * Mashqlar registri.
 *
 * Mashq — bu test emas: bola shu yerda **yangi narsa o'rganadi** yoki
 * ko'nikma mashq qiladi. Har biri 10–15 daqiqalik bo'lak qilib o'ylangan,
 * shuning uchun 90 daqiqalik darsning istalgan joyiga tushadi.
 */

export type PracticeId =
  | "algoritm"
  | "sanoq"
  | "fishing"
  | "qismlar"
  | "excel"
  | "klaviatura"
  | "internet"
  | "parol"
  | "fayllar"
  | "mantiq"
  | "olchov";

export type PracticeStatus = "ready" | "planned";

export interface PracticeDef {
  id: PracticeId;
  slug: string;
  nomi: string;
  shior: string;
  tavsif: string;
  ikonka: string;
  rang: string;
  /** Qaysi sinflarga mos. */
  grades: string;
  /** Taxminiy davomiylik (daqiqa). */
  minutes: string;
  status: PracticeStatus;
  /**
   * Brauzerda saqlanadigan rekord kaliti. Mashqlar ro'yxatida «Rekord 80%»
   * bo'lib ko'rinadi — bola o'z o'sishini ro'yxatdanoq ko'radi.
   */
  recordKey?: string;
  /** Ro'yxatda «Yangi» belgisi bilan ko'rinadi. */
  yangi?: boolean;
}

export const PRACTICES: PracticeDef[] = [
  {
    id: "internet",
    slug: "internet",
    recordKey: "gettalim.mashq.mashq-internet",
    nomi: "Internet sayohati",
    shior: "Sahifa sizgacha qanday yetib keladi",
    tavsif:
      "3D shaharchada paket yo'lga chiqadi: router, provayder, DNS, server va qaytish. Har qadam tushuntiriladi, keyin bosqichlarni tartiblaysiz.",
    ikonka: "🌐",
    rang: "#1f6fd0",
    grades: "5–11",
    minutes: "10–15",
    status: "ready",
    yangi: true,
  },
  {
    id: "parol",
    slug: "parol",
    recordKey: "gettalim.mashq.mashq-parol",
    nomi: "Parol qal'asi",
    shior: "Kuchli parol — baland qal'a",
    tavsif:
      "Parol yozing — 3D qal'a minoralari ko'tariladi va buzish vaqti ko'rinadi. Topshiriqlar va «Qaysi biri kuchliroq?» bellashuvi.",
    ikonka: "🏰",
    rang: "#7a3fd0",
    grades: "4–11",
    minutes: "10–15",
    status: "ready",
    yangi: true,
  },
  {
    id: "fayllar",
    slug: "fayllar",
    recordKey: "gettalim.mashq.mashq-fayllar",
    nomi: "Fayl saralash",
    shior: ".mp4, .pdf, .zip — qaysi papkaga?",
    tavsif:
      "Uchib kelayotgan fayllarni vaqt tugaguncha to'g'ri 3D papkaga tashlang. Ketma-ket to'g'ri javob — ochko ko'paytiruvchi.",
    ikonka: "🗂️",
    rang: "#e07a1f",
    grades: "3–9",
    minutes: "5–10",
    status: "ready",
    yangi: true,
  },
  {
    id: "mantiq",
    slug: "mantiq",
    recordKey: "gettalim.mashq.mashq-mantiq",
    nomi: "Mantiqiy elementlar",
    shior: "VA, YOKI, EMAS, XOR",
    tavsif:
      "3D kalitlarni bosing — simlar yonadi, chiroq yonadi. Haqiqat jadvali va hayotiy misollar, keyin 10 ta jumboq.",
    ikonka: "💡",
    rang: "#0f9b8e",
    grades: "7–11",
    minutes: "15–20",
    status: "ready",
    yangi: true,
  },
  {
    id: "olchov",
    slug: "olchov",
    recordKey: "gettalim.mashq.mashq-olchov",
    nomi: "Bit va baytlar",
    shior: "Bit → Bayt → KB → MB → GB → TB",
    tavsif:
      "Birliklar 3D zinapoyasi va kundalik misollar: harf, qo'shiq, film. Keyin «Qaysi biri katta?» tezkor o'yini.",
    ikonka: "📦",
    rang: "#d2402f",
    grades: "5–9",
    minutes: "10–15",
    status: "ready",
    yangi: true,
  },
  {
    id: "algoritm",
    slug: "algoritm",
    nomi: "Algoritm yig'ish",
    shior: "Qadamlarni to'g'ri tartibga sol",
    tavsif:
      "Aralashtirilgan qadamlardan to'g'ri algoritm tuziladi. 2-sinfda kundalik ishlar, yuqori sinflarda shart va takrorlanish bloklari.",
    ikonka: "🧩",
    rang: "#7a3fd0",
    grades: "2–11",
    minutes: "10–15",
    status: "ready",
  },
  {
    id: "sanoq",
    slug: "sanoq",
    nomi: "Sanoq sistemalari",
    shior: "Ikkilik, o'nlik, o'n oltilik",
    tavsif:
      "Lampochkalar yordamida ikkilik sanoq ko'rinadi. Nazariya va besh xil mashq rejimi — o'nlikdan ikkilikka va aksincha.",
    ikonka: "🔢",
    rang: "#0f9b8e",
    grades: "5–11",
    minutes: "10–20",
    status: "ready",
  },
  {
    id: "fishing",
    slug: "fishing",
    recordKey: "gettalim.mashq.mashq-fishing",
    nomi: "Firibgar xatni topish",
    shior: "Raqamli savodxonlik",
    tavsif: "Haqiqiy va soxta xabarlarni ajratish: manzil, havola, iltimos va bosim belgilarini topish.",
    ikonka: "🎣",
    rang: "#d2402f",
    grades: "5–11",
    minutes: "10–15",
    status: "ready",
  },
  {
    id: "qismlar",
    slug: "qismlar",
    recordKey: "gettalim.mashq.mashq-qismlar",
    nomi: "Kompyuter qismlari",
    shior: "Har bir qism o'z joyiga",
    tavsif: "Tizimli blok ichidagi qurilmalarni joyiga qo'yish va vazifasini eslab qolish.",
    ikonka: "🖥️",
    rang: "#1f6fd0",
    grades: "5–9",
    minutes: "10–15",
    status: "ready",
  },
  {
    id: "excel",
    slug: "excel",
    recordKey: "gettalim.mashq.mashq-excel",
    nomi: "Excel formulalari",
    shior: "SUM, AVERAGE, IF",
    tavsif: "Jadval bilan ishlash: formulani yozish, natijani ko'rish, xatoni topish.",
    ikonka: "📊",
    rang: "#1f9d63",
    grades: "7–11",
    minutes: "15–20",
    status: "ready",
  },
  {
    id: "klaviatura",
    slug: "klaviatura",
    nomi: "Klaviatura trenajyori",
    shior: "Tez va xatosiz yozish",
    tavsif: "Har dars boshida 3–5 daqiqa. So'z/daqiqa va aniqlik o'lchanadi, o'z rekordingizni yangilaysiz.",
    ikonka: "⌨️",
    rang: "#e0a92e",
    grades: "2–11",
    minutes: "3–5",
    status: "ready",
  },
];

export const getPractice = (id: PracticeId) => PRACTICES.find((p) => p.id === id)!;
