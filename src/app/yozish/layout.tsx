import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Yozish akademiyasi — Gettalim",
  description: "O'n barmoq usulida tez va xatosiz yozish: 15 bosqich, 3D o'yinlar.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
