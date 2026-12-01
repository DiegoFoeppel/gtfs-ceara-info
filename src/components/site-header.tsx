import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-2">
        <Link href="/" className="font-semibold">
          {site.name}
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
