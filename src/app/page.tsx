import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">{site.name}</h1>
      <p className="mt-2 text-muted-foreground">{site.description}</p>
      <p className="mt-4">
        <Link href="/linhas" className="font-medium underline underline-offset-4">
          Ver todas as linhas e horários
        </Link>
      </p>
    </>
  );
}
