import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StagePlay } from "@/components/yozish/StagePlay";
import { STAGES, stageByN } from "@/lib/yozish/stages";

export const dynamicParams = false;

export function generateStaticParams() {
  return STAGES.map((s) => ({ n: String(s.n) }));
}

export function generateMetadata({ params }: { params: { n: string } }): Metadata {
  const s = stageByN(Number(params.n));
  return { title: s ? `${s.n}. ${s.nomi} — Yozish akademiyasi` : "Yozish akademiyasi" };
}

export default function StagePage({ params }: { params: { n: string } }) {
  const n = Number(params.n);
  if (!stageByN(n)) notFound();
  return <StagePlay n={n} />;
}
