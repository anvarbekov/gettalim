import type { PracticeItem } from "@/lib/practice/quiz/types";

/** «Internet sayohati» — internet qanday ishlashi haqida test. */
export const INTERNET_ITEMS: PracticeItem[] = [
  {
    id: "i1",
    prompt: "DNS server nima ish qiladi?",
    options: [
      "Sayt nomini (gettalim.uz) IP manzilga aylantiradi",
      "Saytdagi rasmlarni saqlaydi",
      "Wi-Fi parolini tekshiradi",
      "Kompyuterni viruslardan himoya qiladi",
    ],
    answer: "Sayt nomini (gettalim.uz) IP manzilga aylantiradi",
    explanation:
      "DNS — internetning telefon kitobi. Odamlar nomni eslaydi (gettalim.uz), kompyuterlar esa raqamni (76.76.21.21). DNS nomni raqamga o'giradi.",
    level: 1,
  },
  {
    id: "i2",
    prompt: "Internetda ma'lumot qanday ko'rinishda yuboriladi?",
    options: ["Kichik paketlarga bo'lib", "Bitta katta fayl qilib", "Faqat rasm ko'rinishida", "Ovoz to'lqini bo'lib"],
    answer: "Kichik paketlarga bo'lib",
    explanation:
      "Har qanday ma'lumot kichik paketlarga bo'linadi. Har paketda «kimdan» va «kimga» manzil bor. Manzilga yetgach paketlar qayta yig'iladi.",
    level: 1,
  },
  {
    id: "i3",
    prompt: "Uydagi Wi-Fi router nima qiladi?",
    options: [
      "Uydagi qurilmalarni bir tarmoqqa ulab, internetga chiqaradi",
      "Saytlarni yaratadi",
      "Internetni o'zi ishlab chiqaradi",
      "Faqat telefonni zaryadlaydi",
    ],
    answer: "Uydagi qurilmalarni bir tarmoqqa ulab, internetga chiqaradi",
    explanation:
      "Router — uy tarmog'ining darvozasi. Telefon, noutbuk, televizor unga ulanadi, u esa hammasini provayder orqali internetga chiqaradi.",
    level: 1,
  },
  {
    id: "i4",
    prompt: "Provayder (ISP) kim?",
    options: [
      "Internetga ulanish xizmatini beruvchi kompaniya",
      "Saytning dizayneri",
      "Kompyuter ishlab chiqaruvchi zavod",
      "Brauzer turi",
    ],
    answer: "Internetga ulanish xizmatini beruvchi kompaniya",
    explanation: "ISP — Internet Service Provider. Masalan, Uztelecom yoki mobil operatorlar. Ular uyingizni internetga ulaydi.",
    level: 1,
  },
  {
    id: "i5",
    prompt: "Qaysi biri IP manzilga o'xshaydi?",
    options: ["192.168.1.10", "gettalim.uz", "ali@mail.uz", "https://"],
    answer: "192.168.1.10",
    explanation: "IPv4 manzil — nuqta bilan ajratilgan 4 ta son (har biri 0–255). Bu qurilmaning tarmoqdagi «uy manzili».",
    level: 1,
  },
  {
    id: "i6",
    prompt: "Manzil satrida 🔒 va «https» bo'lsa, bu nimani bildiradi?",
    options: [
      "Ma'lumot shifrlangan holda yuboriladi",
      "Sayt albatta xavfsiz va firibgar emas",
      "Internet tezroq ishlaydi",
      "Sayt pullik",
    ],
    answer: "Ma'lumot shifrlangan holda yuboriladi",
    explanation:
      "HTTPS — siz va server orasidagi yo'l shifrlangan, yo'lda hech kim o'qiy olmaydi. Lekin firibgar sayt ham HTTPS ishlatishi mumkin — manzilni baribir tekshiring!",
    level: 2,
  },
  {
    id: "i7",
    prompt: "Brauzerga manzil yozilgandan keyin birinchi bo'lib nima sodir bo'ladi?",
    options: [
      "Nom DNS orqali IP manzilga aylantiriladi",
      "Server sahifani yuboradi",
      "Sahifa ekranda chiziladi",
      "Rasmlar yuklanadi",
    ],
    answer: "Nom DNS orqali IP manzilga aylantiriladi",
    explanation: "Qayerga borishni bilmasdan yo'lga chiqib bo'lmaydi. Avval DNS manzilni topadi, keyin so'rov serverga ketadi.",
    level: 2,
  },
  {
    id: "i8",
    prompt: "Veb-server nima?",
    options: [
      "Sayt fayllari saqlanadigan va so'rovga javob beradigan kompyuter",
      "Internet kabeli",
      "Brauzerdagi tugma",
      "Wi-Fi signal kuchaytirgichi",
    ],
    answer: "Sayt fayllari saqlanadigan va so'rovga javob beradigan kompyuter",
    explanation: "Server — kechayu kunduz yoqiq turadigan kompyuter. U so'rovni olib, HTML, rasm va boshqa fayllarni qaytaradi.",
    level: 1,
  },
  {
    id: "i9",
    prompt: "Paket serverga borguncha yo'lda nima qiladi?",
    options: [
      "Ko'plab routerlar orqali sakrab o'tadi",
      "To'g'ridan-to'g'ri, bitta kabel orqali boradi",
      "Sun'iy yo'ldoshda saqlanib turadi",
      "Har doim bir xil yo'ldan boradi",
    ],
    answer: "Ko'plab routerlar orqali sakrab o'tadi",
    explanation: "Internet — tarmoqlar tarmog'i. Paket o'nlab routerdan o'tadi, har biri keyingi eng qulay yo'lni tanlaydi. Paketlar har xil yo'ldan ketishi ham mumkin.",
    level: 2,
  },
  {
    id: "i10",
    prompt: "HTML nima?",
    options: [
      "Veb-sahifaning tuzilishini yozadigan til",
      "Internet provayderi",
      "Rasm formati",
      "Kompyuter virusi",
    ],
    answer: "Veb-sahifaning tuzilishini yozadigan til",
    explanation: "Server brauzerga HTML yuboradi: sarlavha qayerda, matn, rasm, tugma. Brauzer shu «retsept» bo'yicha sahifani chizadi.",
    level: 2,
  },
  {
    id: "i11",
    prompt: "«Ping 25 ms» nimani bildiradi?",
    options: [
      "Paket serverga borib-kelishi 25 millisoniya oldi",
      "Internet tezligi 25 Mbit/s",
      "Saytda 25 ta sahifa bor",
      "25 ta qurilma ulangan",
    ],
    answer: "Paket serverga borib-kelishi 25 millisoniya oldi",
    explanation: "Ping — kechikish: paket borib-kelish vaqti. Qancha kichik bo'lsa, o'yin va videoqo'ng'iroq shuncha silliq.",
    level: 3,
  },
  {
    id: "i12",
    prompt: "URL manzilning qaysi qismi domen nomi? https://gettalim.uz/mashq",
    options: ["gettalim.uz", "https", "/mashq", "://"],
    answer: "gettalim.uz",
    explanation: "https — protokol (qanday gaplashish), gettalim.uz — domen (qaysi sayt), /mashq — sayt ichidagi sahifa yo'li.",
    level: 2,
  },
];
