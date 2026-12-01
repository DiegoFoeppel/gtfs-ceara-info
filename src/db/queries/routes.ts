import "server-only";
import { cache } from "react";
import { and, asc, count, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  agencies,
  departures,
  directionStops,
  routeDirections,
  routes,
  stops,
  terminalRoutes,
  terminals,
} from "@/db/schema";

const AGENCY_ID = "etufor";

/** Vigência declarada nos dados importados. */
export const getDataValidity = cache(async () => {
  const [agency] = await db
    .select({ validFrom: agencies.validFrom, validUntil: agencies.validUntil })
    .from(agencies)
    .where(eq(agencies.id, AGENCY_ID));
  return agency ?? null;
});

export async function listRouteSlugs() {
  return db
    .select({ slug: routes.slug })
    .from(routes)
    .where(eq(routes.agencyId, AGENCY_ID))
    .orderBy(asc(routes.code));
}

/** Todas as linhas, com origem e destino da ida (ou do único sentido). */
export async function listRoutes() {
  const rows = await db
    .select({
      slug: routes.slug,
      code: routes.code,
      name: routes.name,
      direction: routeDirections.direction,
      originName: routeDirections.originName,
      destinationName: routeDirections.destinationName,
    })
    .from(routes)
    .innerJoin(routeDirections, eq(routeDirections.routeId, routes.id))
    .where(eq(routes.agencyId, AGENCY_ID))
    // A ordem do enum põe a ida antes da volta.
    .orderBy(sql`${routes.code}::int`, asc(routeDirections.direction));

  return rows
    .filter((row, i) => row.slug !== rows[i - 1]?.slug)
    .map(({ slug, code, name, originName, destinationName }) => ({
      slug,
      code,
      name,
      originName,
      destinationName,
    }));
}

export const getRouteByCode = cache(async (code: string) => {
  const [route] = await db
    .select({ id: routes.id, code: routes.code, name: routes.name, slug: routes.slug })
    .from(routes)
    .where(and(eq(routes.agencyId, AGENCY_ID), eq(routes.code, code)));
  return route ?? null;
});

export async function listDirections(routeId: number) {
  return db
    .select({
      id: routeDirections.id,
      direction: routeDirections.direction,
      originName: routeDirections.originName,
      destinationName: routeDirections.destinationName,
    })
    .from(routeDirections)
    .where(eq(routeDirections.routeId, routeId))
    .orderBy(asc(routeDirections.direction));
}

export async function listDepartures(directionIds: number[]) {
  return db
    .select({
      directionId: departures.directionId,
      dayType: departures.dayType,
      place: sql<string>`coalesce(${terminals.name}, ${stops.name})`,
      minutes: departures.minutes,
    })
    .from(departures)
    .innerJoin(stops, eq(stops.id, departures.originStopId))
    .leftJoin(terminals, eq(terminals.id, stops.terminalId))
    .where(inArray(departures.directionId, directionIds))
    .orderBy(asc(departures.minutes));
}

export async function listItineraries(directionIds: number[]) {
  return db
    .select({
      directionId: directionStops.directionId,
      position: directionStops.position,
      stopName: stops.name,
    })
    .from(directionStops)
    .innerJoin(stops, eq(stops.id, directionStops.stopId))
    .where(inArray(directionStops.directionId, directionIds))
    .orderBy(asc(directionStops.directionId), asc(directionStops.position));
}

export async function listRouteTerminals(routeId: number) {
  return db
    .select({ id: terminals.id, name: terminals.name })
    .from(terminalRoutes)
    .innerJoin(terminals, eq(terminals.id, terminalRoutes.terminalId))
    .where(eq(terminalRoutes.routeId, routeId))
    .orderBy(asc(terminals.name));
}

/** Linhas que mais compartilham terminais com a linha informada. */
export async function listRelatedRoutes(routeId: number, terminalIds: number[], limit = 12) {
  if (terminalIds.length === 0) return [];
  return db
    .select({ slug: routes.slug, code: routes.code, name: routes.name })
    .from(terminalRoutes)
    .innerJoin(routes, eq(routes.id, terminalRoutes.routeId))
    .where(and(inArray(terminalRoutes.terminalId, terminalIds), ne(routes.id, routeId)))
    .groupBy(routes.id)
    .orderBy(desc(count()), sql`${routes.code}::int`)
    .limit(limit);
}
