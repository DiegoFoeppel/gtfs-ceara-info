import type { Metadata } from "next";
import { notFound } from "next/navigation";

/** Área temporária de conferência: só existe em desenvolvimento. */
export const metadata: Metadata = {
  title: "Teste",
  robots: { index: false, follow: false },
};

export default function TestLayout({ children }: LayoutProps<"/teste">) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
