"use client";

import { PracticeQuiz } from "@/components/practice/PracticeQuiz";
import { OLCHOV_ITEMS } from "@/lib/practice/quiz/olchov";

export default function Test() {
  return (
    <PracticeQuiz
      title="Bit va baytlar — test"
      emoji="📦"
      color="#d2402f"
      intro="O'lchov birliklarini taqqoslang va bir-biriga o'tkazing."
      packId="mashq-olchov"
      items={OLCHOV_ITEMS}
    />
  );
}
