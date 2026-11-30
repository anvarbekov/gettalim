"use client";

import { PracticeQuiz } from "@/components/practice/PracticeQuiz";
import { INTERNET_ITEMS } from "@/lib/practice/quiz/internet";

export default function Test() {
  return (
    <PracticeQuiz
      title="Internet sayohati — test"
      emoji="🌐"
      color="#1f6fd0"
      intro="Internet, DNS, router, server va xavfsiz ulanish haqidagi bilimingizni sinang."
      packId="mashq-internet"
      items={INTERNET_ITEMS}
    />
  );
}
