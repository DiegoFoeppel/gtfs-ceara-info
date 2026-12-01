/**
 * Importa o GTFS de origem (`gtfs_fortaleza`, somente leitura) para o schema
 * `transit`. Roda em uma transação e pode ser repetido: substitui os dados da
 * agência. Regras em `.ai/SPEC.md`, seção 4. Uso: `npm run db:import`.
 */
import "dotenv/config";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { z } from "zod";
import * as t from "../src/db/schema";
import {
  routeCode,
  routeSlug,
  stopDisplayName,
  streetFromStopName,
  terminalFromStopName,
  type NamedPlace,
} from "../src/lib/transit/names";
import { parseGtfsTime } from "../src/lib/transit/time";

const AGENCY = { id: "etufor", name: "ETUFOR" } as const;
const source = sql.raw("gtfs_fortaleza");
const BATCH = 5000;

type Direction = (typeof t.directionEnum.enumValues)[number];
type DayType = (typeof t.dayTypeEnum.enumValues)[number];

const env = z.object({ DATABASE_URL: z.string().min(1) }).parse(process.env);
const db = drizzle(env.DATABASE_URL);
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

function required<K, V>(map: Map<K, V>, key: K, what: string): V {
  const value = map.get(key);
  if (value === undefined) throw new Error(`${what} não encontrado: ${String(key)}`);
  return value;
}

function chunks<T>(rows: T[]): T[][] {
  return Array.from({ length: Math.ceil(rows.length / BATCH) }, (_, i) =>
    rows.slice(i * BATCH, (i + 1) * BATCH),
  );
}

function directionOf(shapeId: string): Direction {
  if (shapeId.endsWith("-I")) return "outbound";
  if (shapeId.endsWith("-V")) return "inbound";
  throw new Error(`shape_id sem sufixo de sentido: "${shapeId}"`);
}

async function readSource(tx: Tx) {
  await tx.execute(sql`
    create temporary table trip_summary on commit drop as
    select t.trip_id, t.route_id, t.shape_id, t.service_id,
           array_agg(st.stop_id::text order by st.stop_sequence) as stop_ids,
           (array_agg(st.departure_time order by st.stop_sequence))[1] as departure
    from ${source}.trips t
    join ${source}.stop_times st on st.trip_id = t.trip_id
    group by t.trip_id, t.route_id, t.shape_id, t.service_id
  `);

  const routes = await tx.execute<{ id: string; shortName: string; name: string }>(sql`
    select route_id as "id", route_short_name as "shortName", route_long_name as "name"
    from ${source}.routes r
    where exists (select 1 from trip_summary s where s.route_id = r.route_id)
    order by route_id
  `);
  const stops = await tx.execute<{ id: string; name: string }>(sql`
    select stop_id as "id", coalesce(stop_name, '') as "name"
    from ${source}.stops order by stop_id
  `);
  const calendar = await tx.execute<{
    serviceId: string;
    weekday: boolean;
    saturday: boolean;
    sunday: boolean;
    start: string;
    end: string;
  }>(sql`
    select service_id as "serviceId",
           (monday + tuesday + wednesday + thursday + friday) > 0 as "weekday",
           saturday = 1 as "saturday", sunday = 1 as "sunday",
           start_date::text as "start", end_date::text as "end"
    from ${source}.calendar
  `);
  const exceptions = await tx.execute<{ date: string; serviceId: string }>(sql`
    select date::text as "date", service_id as "serviceId"
    from ${source}.calendar_dates
    where exception_type = 1
    order by date, service_id
  `);
  const patterns = await tx.execute<{
    routeId: string;
    shapeId: string;
    stopIds: string[];
    trips: number;
  }>(sql`
    select route_id as "routeId", shape_id as "shapeId",
           stop_ids as "stopIds", count(*)::int as "trips"
    from trip_summary
    group by route_id, shape_id, stop_ids
  `);
  const departures = await tx.execute<{
    routeId: string;
    shapeId: string;
    serviceId: string;
    originId: string;
    time: string;
  }>(sql`
    select distinct route_id as "routeId", shape_id as "shapeId",
           service_id as "serviceId", stop_ids[1] as "originId",
           departure as "time"
    from trip_summary
  `);

  return {
    routes: routes.rows,
    stops: stops.rows,
    calendar: calendar.rows,
    exceptions: exceptions.rows,
    patterns: patterns.rows,
    departures: departures.rows,
  };
}

/** Une as grafias de cada rua: vale o apelido ou, sem ele, a mais frequente. */
function collectStreets(stopNames: string[]): NamedPlace[] {
  const bySlug = new Map<string, { alias?: string; spellings: Map<string, number> }>();
  for (const stopName of stopNames) {
    const street = streetFromStopName(stopName);
    if (!street) continue;
    const entry = bySlug.get(street.slug) ?? { spellings: new Map<string, number>() };
    if (street.fromAlias) entry.alias = street.name;
    entry.spellings.set(street.name, (entry.spellings.get(street.name) ?? 0) + 1);
    bySlug.set(street.slug, entry);
  }
  return [...bySlug].map(([slug, { alias, spellings }]) => {
    const [mostCommon] = [...spellings].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"),
    );
    return { slug, name: alias ?? mostCommon[0] };
  });
}

async function importAgency(tx: Tx) {
  const data = await readSource(tx);
  if (data.routes.length === 0 || data.calendar.length === 0) {
    throw new Error("A origem não tem linhas ou calendário; nada foi alterado.");
  }

  // Substitui os dados da agência (o restante sai em cascata).
  await tx.delete(t.agencies).where(eq(t.agencies.id, AGENCY.id));
  await tx.execute(sql`delete from ${t.streets} s where not exists (select 1 from ${t.stops} p where p.street_id = s.id)`);
  await tx.execute(sql`delete from ${t.terminals} s where not exists (select 1 from ${t.stops} p where p.terminal_id = s.id)`);

  await tx.insert(t.agencies).values({
    ...AGENCY,
    validFrom: data.calendar.map((c) => c.start).sort()[0],
    validUntil: data.calendar.map((c) => c.end).sort().at(-1)!,
  });

  // Ruas e terminais
  const streetRows = collectStreets(data.stops.map((s) => s.name));
  for (const batch of chunks(streetRows)) {
    await tx.insert(t.streets).values(batch).onConflictDoNothing();
  }
  const terminalRows = new Map<string, NamedPlace>();
  for (const stop of data.stops) {
    const terminal = terminalFromStopName(stop.name);
    if (terminal) terminalRows.set(terminal.slug, terminal);
  }
  await tx.insert(t.terminals).values([...terminalRows.values()]).onConflictDoNothing();

  const streetIds = new Map(
    (await tx.select().from(t.streets)).map((s) => [s.slug, s.id]),
  );
  const terminals = await tx.select().from(t.terminals);
  const terminalIds = new Map(terminals.map((s) => [s.slug, s.id]));

  // Paradas
  const stopRows = data.stops.map((stop) => {
    const street = streetFromStopName(stop.name);
    const terminal = terminalFromStopName(stop.name);
    return {
      agencyId: AGENCY.id,
      gtfsId: stop.id,
      // Algumas paradas vêm sem logradouro (", 100").
      name: stop.name.split(",")[0].trim() ? stopDisplayName(stop.name) : `Parada ${stop.id}`,
      streetId: street ? required(streetIds, street.slug, "Rua") : null,
      terminalId: terminal ? required(terminalIds, terminal.slug, "Terminal") : null,
    };
  });
  const stopsByGtfsId = new Map<
    string,
    { id: number; place: string; streetId: number | null; terminalId: number | null }
  >();
  const terminalNames = new Map(terminals.map((s) => [s.id, s.name]));
  for (const batch of chunks(stopRows)) {
    const inserted = await tx.insert(t.stops).values(batch).returning();
    for (const stop of inserted) {
      stopsByGtfsId.set(stop.gtfsId, {
        id: stop.id,
        // Nome do ponto: o terminal ou, fora deles, a própria parada.
        place: stop.terminalId ? required(terminalNames, stop.terminalId, "Terminal") : stop.name,
        streetId: stop.streetId,
        terminalId: stop.terminalId,
      });
    }
  }

  // Linhas
  const routeRows = data.routes.map((route) => {
    const code = routeCode(route.shortName);
    return {
      agencyId: AGENCY.id,
      gtfsId: route.id,
      code,
      name: route.name.trim(),
      slug: routeSlug(code, route.name),
    };
  });
  const insertedRoutes = await tx.insert(t.routes).values(routeRows).returning();
  const routeIds = new Map(insertedRoutes.map((r) => [r.gtfsId, r.id]));

  // Sentidos: o itinerário principal é o de mais viagens (empate: o mais longo).
  const mainPatterns = new Map<string, (typeof data.patterns)[number]>();
  const sorted = [...data.patterns].sort(
    (a, b) =>
      b.trips - a.trips ||
      b.stopIds.length - a.stopIds.length ||
      a.stopIds.join().localeCompare(b.stopIds.join()),
  );
  for (const pattern of sorted) {
    const key = `${pattern.routeId}|${directionOf(pattern.shapeId)}`;
    if (!mainPatterns.has(key)) mainPatterns.set(key, pattern);
  }

  const directionIds = new Map<string, number>();
  const directionStopRows: (typeof t.directionStops.$inferInsert)[] = [];
  for (const [key, pattern] of [...mainPatterns].sort(([a], [b]) => a.localeCompare(b))) {
    const stops = pattern.stopIds.map((id) => required(stopsByGtfsId, id, "Parada"));
    const [direction] = await tx
      .insert(t.routeDirections)
      .values({
        routeId: required(routeIds, pattern.routeId, "Linha"),
        direction: directionOf(pattern.shapeId),
        originName: stops[0].place,
        destinationName: stops[stops.length - 1].place,
      })
      .returning({ id: t.routeDirections.id });
    directionIds.set(key, direction.id);
    stops.forEach((stop, i) =>
      directionStopRows.push({ directionId: direction.id, position: i + 1, stopId: stop.id }),
    );
  }

  // Horários
  const dayTypes = new Map<string, DayType[]>(
    data.calendar.map((c) => [
      c.serviceId,
      t.dayTypeEnum.enumValues.filter((day) => c[day]),
    ]),
  );
  const departureRows = new Map<string, typeof t.departures.$inferInsert>();
  for (const departure of data.departures) {
    const directionId = required(
      directionIds,
      `${departure.routeId}|${directionOf(departure.shapeId)}`,
      "Sentido",
    );
    const originStopId = required(stopsByGtfsId, departure.originId, "Parada").id;
    const minutes = parseGtfsTime(departure.time);
    for (const dayType of required(dayTypes, departure.serviceId, "Serviço")) {
      departureRows.set(`${directionId}|${dayType}|${originStopId}|${minutes}`, {
        directionId,
        dayType,
        originStopId,
        minutes,
      });
    }
  }

  // Linhas por rua e por terminal, considerando todas as variações de trajeto.
  const streetRouteRows = new Map<string, typeof t.streetRoutes.$inferInsert>();
  const terminalRouteRows = new Map<string, typeof t.terminalRoutes.$inferInsert>();
  for (const pattern of data.patterns) {
    const routeId = required(routeIds, pattern.routeId, "Linha");
    for (const id of pattern.stopIds) {
      const { streetId, terminalId } = required(stopsByGtfsId, id, "Parada");
      if (streetId) streetRouteRows.set(`${streetId}|${routeId}`, { streetId, routeId });
      if (terminalId) terminalRouteRows.set(`${terminalId}|${routeId}`, { terminalId, routeId });
    }
  }

  // Feriados: uma data vale um quadro só.
  const holidayRows = new Map<string, typeof t.holidays.$inferInsert>();
  for (const { date, serviceId } of data.exceptions) {
    const [dayType] = required(dayTypes, serviceId, "Serviço");
    if (dayType) holidayRows.set(date, { agencyId: AGENCY.id, date, dayType });
  }

  for (const batch of chunks(directionStopRows)) await tx.insert(t.directionStops).values(batch);
  for (const batch of chunks([...departureRows.values()])) await tx.insert(t.departures).values(batch);
  for (const batch of chunks([...streetRouteRows.values()])) await tx.insert(t.streetRoutes).values(batch);
  for (const batch of chunks([...terminalRouteRows.values()])) await tx.insert(t.terminalRoutes).values(batch);
  if (holidayRows.size > 0) await tx.insert(t.holidays).values([...holidayRows.values()]);

  // Ruas sem parada (ex.: apelidos que mudaram) não ficam sobrando.
  await tx.execute(sql`delete from ${t.streets} s where not exists (select 1 from ${t.stops} p where p.street_id = s.id)`);

  return {
    linhas: insertedRoutes.length,
    sentidos: directionIds.size,
    paradas: stopsByGtfsId.size,
    itinerários: directionStopRows.length,
    horários: departureRows.size,
    ruas: streetIds.size,
    terminais: terminalIds.size,
    "linhas por rua": streetRouteRows.size,
    "linhas por terminal": terminalRouteRows.size,
    feriados: holidayRows.size,
  };
}

async function main() {
  const startedAt = Date.now();
  try {
    console.table(await db.transaction(importAgency));
    console.log(`Importação concluída em ${((Date.now() - startedAt) / 1000).toFixed(1)}s.`);
  } finally {
    await db.$client.end();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  const cause = error instanceof Error ? error.cause : undefined;
  if (cause instanceof Error) console.error(cause.message);
  process.exitCode = 1;
});
