import type { Metadata } from "next";
import { RouteLink } from "@/components/line/route-link";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { listRoutes } from "@/db/queries/routes";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Todas as linhas de ônibus de Fortaleza",
  description:
    "Lista das linhas de ônibus de Fortaleza por número, com origem, destino e horários de cada uma.",
  alternates: { canonical: "/linhas" },
};

const pad = (value: number) => String(value).padStart(3, "0");

/** Faixas de cem em cem: 001–099, 100–199... */
function groupByRange<T extends { code: string }>(items: T[]) {
  const groups = new Map<number, T[]>();
  for (const item of items) {
    const hundred = Math.floor(Number(item.code) / 100);
    groups.set(hundred, [...(groups.get(hundred) ?? []), item]);
  }
  return [...groups].map(([hundred, routes]) => {
    const start = Math.max(hundred * 100, 1);
    const end = hundred * 100 + 99;
    return { id: `faixa-${pad(start)}`, label: `${pad(start)}–${pad(end)}`, routes };
  });
}

export default async function RoutesPage() {
  const routes = await listRoutes();
  const groups = groupByRange(routes);

  return (
    <>
      <PageBreadcrumbs trail={[{ label: "Início", href: "/" }]} current="Linhas" />
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">
        Linhas de ônibus de Fortaleza
      </h1>
      <p className="mt-2 text-muted-foreground">
        {routes.length} linhas. Escolha uma para ver horários e paradas.
      </p>

      <nav aria-label="Faixas de numeração" className="mt-4 flex flex-wrap gap-2 text-sm">
        {groups.map((group) => (
          <a key={group.id} href={`#${group.id}`} className="rounded-md border px-2 py-1 hover:bg-muted">
            {group.label}
          </a>
        ))}
      </nav>

      {groups.map((group) => (
        <section key={group.id} id={group.id} className="mt-6 scroll-mt-4">
          <h2 className="text-lg font-semibold">Linhas {group.label}</h2>
          <ul className="divide-y">
            {group.routes.map((route) => (
              <li key={route.slug}>
                <RouteLink
                  slug={route.slug}
                  code={route.code}
                  name={route.name}
                  detail={`${route.originName} → ${route.destinationName}`}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
