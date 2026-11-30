"use client";

import { PracticeQuiz } from "@/components/practice/PracticeQuiz";
import { MANTIQ_ITEMS } from "@/lib/practice/quiz/mantiq";

export default function Test() {
  return (
    <PracticeQuiz
      title="Mantiqiy elementlar — test"
      emoji="💡"
      color="#0f9b8e"
      intro="VA, YOKI, EMAS, XOR va murakkab ifodalarni hisoblang."
      packId="mashq-mantiq"
      items={MANTIQ_ITEMS}
    />
  );
}
