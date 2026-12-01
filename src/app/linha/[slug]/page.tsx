import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { DataValidityNotice } from "@/components/data-validity-notice";
import { RouteLink } from "@/components/line/route-link";
import { DirectionSchedule } from "@/components/line/schedule";
import { PageBreadcrumbs } from "@/components/page-breadcrumbs";
import { RadioTabs } from "@/components/radio-tabs";
import {
  getDataValidity,
  getRouteByCode,
  listDepartures,
  listDirections,
  listItineraries,
  listRelatedRoutes,
  listRouteSlugs,
  listRouteTerminals,
} from "@/db/queries/routes";
import { routeCode } from "@/lib/transit/names";
import { serviceSpan, type DepartureRow } from "@/lib/transit/schedule";

export const revalidate = 86400;

const DIRECTIONS = {
  outbound: { anchor: "ida", label: "Ida" },
  inbound: { anchor: "volta", label: "Volta" },
} as const;

type DirectionPanelProps = {
  anchor: string;
  label: string;
  originName: string;
  destinationName: string;
  departures: DepartureRow[];
};

function DirectionPanel(props: DirectionPanelProps) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">
        {props.label}: {props.originName} → {props.destinationName}
      </h2>
      <DirectionSchedule id={props.anchor} rows={props.departures} />
    </section>
  );
}

export async function generateStaticParams() {
  return listRouteSlugs();
}

/** Acha a linha pelo número no começo do slug; o nome pode estar desatualizado. */
async function findRoute(slug: string) {
  const code = /^(\d{1,4})(?:-|$)/.exec(slug)?.[1];
  return code ? getRouteByCode(routeCode(code)) : null;
}

export async function generateMetadata({ params }: PageProps<"/linha/[slug]">): Promise<Metadata> {
  const route = await findRoute((await params).slug);
  if (!route) return {};
  return {
    title: `Linha ${route.code} ${route.name}: horários`,
    description: `Horários de saída e paradas da linha de ônibus ${route.code} (${route.name}) de Fortaleza em dias úteis, sábado e domingo.`,
    alternates: { canonical: `/linha/${route.slug}` },
  };
}

const list = new Intl.ListFormat("pt-BR", { type: "conjunction" });

export default async function RoutePage({ params }: PageProps<"/linha/[slug]">) {
  const { slug } = await params;
  const route = await findRoute(slug);
  if (!route) notFound();
  if (route.slug !== slug) permanentRedirect(`/linha/${route.slug}`);

  const directions = await listDirections(route.id);
  const directionIds = directions.map((d) => d.id);
  const [departures, itineraries, terminals, validity] = await Promise.all([
    listDepartures(directionIds),
    listItineraries(directionIds),
    listRouteTerminals(route.id),
    getDataValidity(),
  ]);
  const related = await listRelatedRoutes(route.id, terminals.map((t) => t.id));

  const sections = directions.map((direction) => ({
    ...direction,
    ...DIRECTIONS[direction.direction],
    departures: departures.filter((d) => d.directionId === direction.id),
    stops: itineraries.filter((s) => s.directionId === direction.id),
  }));
  const main = sections[0];
  const span = serviceSpan(departures);
  const manyOrigins = sections.some((s) => new Set(s.departures.map((d) => d.place)).size > 1);

  return (
    <>
      <PageBreadcrumbs
        trail={[
          { label: "Início", href: "/" },
          { label: "Linhas", href: "/linhas" },
        ]}
        current={route.code}
      />
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">
        Linha {route.code} {route.name}
      </h1>

      <p className="mt-2">
        {main &&
          (main.originName === main.destinationName
            ? `A linha ${route.code} de ônibus de Fortaleza é circular, com início e fim em ${main.originName}. `
            : `A linha ${route.code} de ônibus de Fortaleza vai de ${main.originName} a ${main.destinationName}. `)}
        {sections
          .map((s) => `${s.stops.length} paradas na ${s.label.toLowerCase()}`)
          .join(" e ")}
        .{" "}
        {span &&
          `Em ${span.day.label.toLowerCase()}, a primeira saída é às ${span.first.label} e a última às ${span.last.label}${span.last.nextDay ? " do dia seguinte" : ""}. `}
        {terminals.length > 0 && `Atende ${list.format(terminals.map((t) => t.name))}.`}
      </p>
      {manyOrigins && (
        <p className="mt-2 text-sm">
          Nesta linha há viagens que começam em pontos diferentes. Confira o ponto de saída de cada
          quadro.
        </p>
      )}

      {validity && (
        <div className="mt-3">
          <DataValidityNotice {...validity} />
        </div>
      )}

      <p className="mt-4 text-sm">
        <a href="#itinerario" className="underline underline-offset-4">
          Ver paradas
        </a>
      </p>

      <div className="mt-4">
        {sections.length > 1 ? (
          <RadioTabs
            name="sentido"
            label="Sentido"
            tabs={sections.map((s) => ({
              id: s.anchor,
              label: s.label,
              content: <DirectionPanel {...s} />,
            }))}
          />
        ) : (
          main && <DirectionPanel {...main} />
        )}
      </div>

      <section id="itinerario" className="mt-8 scroll-mt-4">
        <h2 className="text-lg font-semibold">Itinerário</h2>
        {sections.map((s) => (
          <details key={s.id} className="mt-2 rounded-md border p-3">
            <summary className="cursor-pointer font-medium">
              Paradas da {s.label.toLowerCase()} ({s.stops.length})
            </summary>
            <ol className="mt-2 list-decimal space-y-1 pl-8 text-sm">
              {s.stops.map((stop) => (
                <li key={stop.position}>{stop.stopName}</li>
              ))}
            </ol>
          </details>
        ))}
      </section>

      {related.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold">Linhas nos mesmos terminais</h2>
          <ul className="divide-y">
            {related.map((item) => (
              <li key={item.slug}>
                <RouteLink {...item} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
