"use client";

import { PracticeQuiz } from "@/components/practice/PracticeQuiz";
import { PAROL_ITEMS } from "@/lib/practice/quiz/parol";

export default function Test() {
  return (
    <PracticeQuiz
      title="Parol xavfsizligi — test"
      emoji="🏰"
      color="#7a3fd0"
      intro="Kuchli parol, 2FA va firibgarlardan himoyalanish bo'yicha savollar."
      packId="mashq-parol"
      items={PAROL_ITEMS}
    />
  );
}
