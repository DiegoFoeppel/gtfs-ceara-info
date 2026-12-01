"use client";

import { SearchIcon } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { RouteLink } from "@/components/line/route-link";
import { Input } from "@/components/ui/input";
import { groupByRange, searchRoutes, type SearchableRoute } from "@/lib/transit/search";

type Route = SearchableRoute & { slug: string };

function RouteList({ routes }: { routes: Route[] }) {
  return (
    <ul className="divide-y">
      {routes.map((route) => (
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
  );
}

/**
 * Busca e lista de linhas. A lista completa sai no HTML do servidor; o filtro é
 * feito no navegador.
 */
export function RouteDirectory({ routes }: { routes: Route[] }) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const searching = deferredQuery.trim() !== "";
  const results = searching ? searchRoutes(routes, deferredQuery) : routes;

  return (
    <>
      <search className="sticky top-0 z-10 block bg-background py-3">
        <div className="relative">
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nome ou número da linha"
            aria-label="Buscar linha por nome ou número"
            autoComplete="off"
            enterKeyHint="search"
            className="h-11 pl-9"
          />
        </div>
        <p role="status" className="mt-1 text-sm text-muted-foreground">
          {searching
            ? `${results.length} ${results.length === 1 ? "linha encontrada" : "linhas encontradas"}`
            : `${routes.length} linhas`}
        </p>
      </search>

      {searching ? (
        results.length > 0 ? (
          <RouteList routes={results} />
        ) : (
          <p className="py-6 text-center text-muted-foreground">
            Nenhuma linha com esse nome ou número.
          </p>
        )
      ) : (
        <RouteGroups routes={routes} />
      )}
    </>
  );
}

function RouteGroups({ routes }: { routes: Route[] }) {
  const groups = groupByRange(routes);

  return (
    <>
      <nav aria-label="Faixas de numeração" className="flex flex-wrap gap-2 text-sm">
        {groups.map((group) => (
          <a
            key={group.id}
            href={`#${group.id}`}
            className="rounded-md border px-2 py-1 hover:bg-muted"
          >
            {group.label}
          </a>
        ))}
      </nav>
      {groups.map((group) => (
        // O espaço no topo evita que o título fique sob a busca fixa.
        <section key={group.id} id={group.id} className="mt-6 scroll-mt-24">
          <h2 className="text-lg font-semibold">Linhas {group.label}</h2>
          <RouteList routes={group.routes} />
        </section>
      ))}
    </>
  );
}
