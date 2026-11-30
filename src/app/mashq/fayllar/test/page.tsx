"use client";

import { PracticeQuiz } from "@/components/practice/PracticeQuiz";
import { FAYL_ITEMS } from "@/lib/practice/quiz/fayllar";

export default function Test() {
  return (
    <PracticeQuiz
      title="Fayl turlari — test"
      emoji="🗂️"
      color="#e07a1f"
      intro="Kengaytmaga qarab fayl turini aniqlang va xavfli fayllarni taniy oling."
      packId="mashq-fayllar"
      items={FAYL_ITEMS}
    />
  );
}
