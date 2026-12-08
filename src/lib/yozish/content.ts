/**
 * Yozish akademiyasi uchun matn manbalari va generatorlar.
 * Hammasi lotin yozuvida, tutuq belgisi — oddiy ' (klaviaturada bor).
 */

export const WORDS = [
  // asosiy va yuqori qator harflaridan
  "dala", "sala", "lola", "salat", "kasal", "jasur", "hafta", "faol", "sariq", "tosh",
  "daraxt", "qalam", "daftar", "kitob", "ota", "ona", "aka", "opa", "uka", "singil",
  "olma", "anor", "uzum", "shaftoli", "o'rik", "gilos", "qovun", "tarvuz", "non", "suv",
  "choy", "osh", "palov", "sut", "qatiq", "tuz", "shakar", "asal", "yog'", "go'sht",
  "uy", "eshik", "deraza", "stol", "stul", "doska", "sinf", "maktab", "darslik", "ustoz",
  "o'quvchi", "o'qituvchi", "talaba", "kutubxona", "bog'", "hovli", "ko'cha", "shahar", "qishloq", "tog'",
  "daryo", "dengiz", "ko'l", "o'rmon", "dala", "osmon", "quyosh", "oy", "yulduz", "bulut",
  "yomg'ir", "qor", "shamol", "bahor", "yoz", "kuz", "qish", "erta", "kech", "tong",
  "kun", "tun", "hafta", "oy", "yil", "soat", "daqiqa", "vaqt", "bugun", "ertaga",
  "kompyuter", "klaviatura", "sichqoncha", "monitor", "printer", "internet", "sayt", "fayl", "papka", "dastur",
  "parol", "xabar", "rasm", "video", "musiqa", "o'yin", "ilova", "telefon", "planshet", "ekran",
  "yaxshi", "chiroyli", "katta", "kichik", "tez", "sekin", "issiq", "sovuq", "yangi", "eski",
  "qizil", "sariq", "yashil", "ko'k", "oq", "qora", "pushti", "jigarrang", "kulrang", "binafsha",
  "yugur", "yoz", "o'qi", "sana", "o'yna", "kul", "ayt", "ber", "ol", "qara",
  "do'st", "oila", "vatan", "bilim", "odob", "mehnat", "baxt", "tinchlik", "g'alaba", "orzu",
  "sher", "bo'ri", "tulki", "quyon", "ayiq", "ot", "it", "mushuk", "qush", "baliq",
  "chumoli", "asalari", "kapalak", "tovuq", "xo'roz", "echki", "qo'y", "sigir", "tuya", "fil",
  "ish", "ishla", "fikr", "sabr", "rahmat", "salom", "xayr", "marhamat", "kechirasiz", "iltimos",
  "jadal", "hasad", "safar", "sadaf", "kalla", "sadr", "farq", "haq", "fil", "lak",
  "saqla", "dasta", "fakt", "kadr", "rasa", "haftalik", "shakl", "jilo", "kafil",
];

/** O'zbek alifbosining maxsus harflari bor so'zlar. */
export const UZ_SPECIAL = [
  "o'qituvchi", "o'quvchi", "g'alaba", "g'isht", "o'rik", "bog'", "tog'", "yog'och", "o'rmon", "ko'cha",
  "shahar", "shamol", "choy", "chumoli", "sharq", "chiroq", "shaftoli", "ishchi", "tong", "ming",
  "yangi", "keng", "rang", "sing'il", "o'g'il", "g'oz", "qo'ng'iroq", "bo'g'irsoq", "cho'pon", "ko'ngil",
  "o'zbek", "g'uncha", "sho'rva", "cho'ntak", "o'ng", "so'ng", "to'g'ri", "chang", "shoshma", "g'ildirak",
];

export const CITIES = [
  "Toshkent", "Andijon", "Samarqand", "Buxoro", "Xiva", "Namangan", "Farg'ona", "Qarshi",
  "Termiz", "Navoiy", "Jizzax", "Guliston", "Nukus", "Urganch", "Xo'jaobod", "Qo'qon",
  "Marg'ilon", "Chirchiq", "Olmaliq", "Shahrisabz",
];

export const NAMES = [
  "Ali", "Vali", "Zarina", "Dilnoza", "Jasur", "Malika", "Sardor", "Nodira", "Bobur", "Kamola",
  "Amir", "Laylo", "Otabek", "Sevara", "Temur", "Muslima",
];

export const SENTENCES = [
  "Salom, do'stim! Bugun qanday kayfiyatdasan?",
  "Men kompyuterda tez va xatosiz yozaman.",
  "Kitob o'qish: aqlni charxlaydi, so'zni boyitadi.",
  "Diqqat! Dars soat 9:00 da boshlanadi.",
  "Sen qaysi fanni yaxshi ko'rasan? Men informatikani.",
  "Parolingizni hech kimga aytmang, hatto do'stingizga ham!",
  "Internet - bilim manbai, lekin ehtiyot bo'ling.",
  "Ertaga havo issiq, quyoshli va shamolsiz bo'ladi.",
];

export const PROVERBS = [
  "Bilim baxt keltirar, bilimsizlik - taxt ketkizar.",
  "Ilm olish - igna bilan quduq qazish.",
  "Mehnat qilsang, rohat ko'rasan.",
  "Kitob - bilim bulog'i.",
  "Shoshgan qiz erga yolchimas.",
  "Sabr tagi - sariq oltin.",
  "Ko'p o'qigan ko'p biladi.",
  "Bir yigitga yetmish hunar oz.",
  "Do'st boshga, dushman oyoqqa qaraydi.",
  "Til - aql o'lchovi.",
  "Yaxshi so'z - jon ozig'i.",
  "O'qigan o'zar, o'qimagan to'zar.",
];

export const CODE_LINES = [
  "<h1>Salom, dunyo!</h1>",
  "print(\"Assalomu alaykum\")",
  "x = 5 + 3 * 2",
  "if (ball >= 90) { baho = 5; }",
  "<a href=\"index.html\">Bosh sahifa</a>",
  "for i in range(10):",
  "body { color: #333; }",
  "let ism = \"Jasur\";",
  "console.log(2 + 2);",
  "<img src=\"rasm.png\" alt=\"rasm\">",
  "def salom(ism): return ism",
  "a = [1, 2, 3]",
];

/** Chempionat uchun uzun, ravon matnlar. */
export const LONG_TEXTS = [
  "Kompyuter bizning eng yaxshi yordamchimiz. U bilan rasm chizamiz, kitob o'qiymiz, dars tayyorlaymiz va do'stlarimizga xat yozamiz. Tez yozishni o'rgangan bola vaqtini tejaydi va fikrini oson ifoda etadi.",
  "Bahor keldi. Bog'larda o'rik va olma gulladi, qushlar sayradi. Bolalar hovlida o'ynab, kattalar dalada mehnat qilmoqda. Hamma yangi kunni quvonch bilan kutib oladi.",
  "Har kuni ozgina mashq qilish katta natija beradi. Barmoqlaringizni asosiy qatorda saqlang, klaviaturaga qaramang va shoshilmang. Avval aniqlik, keyin tezlik keladi.",
  "Internet butun dunyoni bog'laydi. Unda foydali ma'lumot ham, yolg'on xabar ham bor. Shuning uchun har bir xabarni tekshiring va shaxsiy ma'lumotingizni hech kimga bermang.",
];

/* ------------------------------------------------------------------ */
/*  Generatorlar                                                       */
/* ------------------------------------------------------------------ */

export function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

export function shuffled<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Harflar to'plamidan tasodifiy birliklar (bir harf ketma-ket 3 marta chiqmaydi). */
export function letters(pool: string, count: number, focus = ""): string[] {
  const out: string[] = [];
  const chars = pool.split("");
  for (let i = 0; i < count; i++) {
    let c: string;
    do {
      // Yangi harflar ko'proq chiqsin
      c = focus && Math.random() < 0.5 ? pick(focus.split("")) : pick(chars);
    } while (out.length >= 2 && out[out.length - 1] === c && out[out.length - 2] === c);
    out.push(c);
  }
  return out;
}

const isVowel = (c: string) => "aeiou".includes(c);

/** 2–3 harfli bo'g'inlar: undosh + unli aralashmasi. */
export function syllables(pool: string, count: number, focus = ""): string[] {
  const vowels = pool.split("").filter(isVowel);
  const cons = pool.split("").filter((c) => /[a-z]/.test(c) && !isVowel(c));
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const f = focus ? pick(focus.split("")) : pick(cons.length ? cons : vowels);
    const v = vowels.length ? pick(vowels) : f;
    const c = cons.length ? pick(cons) : f;
    const c2 = cons.length ? pick(cons) : f;
    const forms = isVowel(f) ? [c + f, f + c, c + f + c2] : [f + v, v + f, f + v + c];
    out.push(pick(forms));
  }
  return out;
}

/** Faqat ruxsat etilgan harflardan iborat so'zlar. */
export function wordsFrom(allowed: string, count: number, list: readonly string[] = WORDS): string[] {
  const set = new Set(allowed.split(""));
  const ok = Array.from(new Set(list)).filter((w) => w.split("").every((c) => set.has(c)));
  if (ok.length < 6) return syllables(allowed, count);
  const out: string[] = [];
  let bag = shuffled(ok);
  while (out.length < count) {
    if (!bag.length) bag = shuffled(ok);
    out.push(bag.pop()!);
  }
  return out;
}

/** Raqamli kodlar: uzunligi asta-sekin oshadi. */
export function digitCodes(count: number): string[] {
  return Array.from({ length: count }, (_, i) => {
    const len = 3 + Math.min(3, Math.floor(i / 2));
    let s = "";
    for (let k = 0; k < len; k++) s += String(Math.floor(Math.random() * 10));
    return s;
  });
}
