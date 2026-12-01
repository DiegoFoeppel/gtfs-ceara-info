/**
 * Schema do site (`transit`), derivado do GTFS por um script de importação.
 * As tabelas GTFS de origem (`gtfs_fortaleza`) são só leitura e não entram aqui:
 * o drizzle-kit gerencia apenas o que está neste arquivo.
 * Regras de derivação: `.ai/SPEC.md`, seção 4.
 */
import {
  date,
  index,
  integer,
  pgSchema,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

export const transit = pgSchema("transit");

/** `outbound` = ida (shape `-I`), `inbound` = volta (shape `-V`). */
export const directionEnum = transit.enum("direction", ["outbound", "inbound"]);

export const dayTypeEnum = transit.enum("day_type", [
  "weekday",
  "saturday",
  "sunday",
]);

const id = () => integer("id").primaryKey().generatedAlwaysAsIdentity();

export const agencies = transit.table("agencies", {
  /** Identificador curto e estável, ex.: `etufor`. */
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  /** Vigência declarada no calendário GTFS, exibida nas páginas. */
  validFrom: date("valid_from").notNull(),
  validUntil: date("valid_until").notNull(),
  importedAt: timestamp("imported_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

const agencyId = () =>
  text("agency_id")
    .notNull()
    .references(() => agencies.id, { onDelete: "cascade" });

export const routes = transit.table(
  "routes",
  {
    id: id(),
    agencyId: agencyId(),
    gtfsId: text("gtfs_id").notNull(),
    /** Número da linha como o passageiro conhece, com zeros à esquerda: `042`. */
    code: text("code").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
  },
  (t) => [
    unique("routes_agency_gtfs_unique").on(t.agencyId, t.gtfsId),
    index("routes_code_idx").on(t.code),
  ],
);

/** Logradouro extraído do nome das paradas. */
export const streets = transit.table("streets", {
  id: id(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
});

/** Terminal de integração; agrupa várias paradas. */
export const terminals = transit.table("terminals", {
  id: id(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
});

export const stops = transit.table(
  "stops",
  {
    id: id(),
    agencyId: agencyId(),
    gtfsId: text("gtfs_id").notNull(),
    name: text("name").notNull(),
    streetId: integer("street_id").references(() => streets.id, {
      onDelete: "set null",
    }),
    terminalId: integer("terminal_id").references(() => terminals.id, {
      onDelete: "set null",
    }),
  },
  (t) => [
    unique("stops_agency_gtfs_unique").on(t.agencyId, t.gtfsId),
    index("stops_street_idx").on(t.streetId),
    index("stops_terminal_idx").on(t.terminalId),
  ],
);

export const routeDirections = transit.table(
  "route_directions",
  {
    id: id(),
    routeId: integer("route_id")
      .notNull()
      .references(() => routes.id, { onDelete: "cascade" }),
    direction: directionEnum("direction").notNull(),
    originName: text("origin_name").notNull(),
    destinationName: text("destination_name").notNull(),
  },
  (t) => [
    unique("route_directions_route_direction_unique").on(
      t.routeId,
      t.direction,
    ),
  ],
);

/** Itinerário principal do sentido (a sequência de paradas mais frequente). */
export const directionStops = transit.table(
  "direction_stops",
  {
    directionId: integer("direction_id")
      .notNull()
      .references(() => routeDirections.id, { onDelete: "cascade" }),
    position: smallint("position").notNull(),
    stopId: integer("stop_id")
      .notNull()
      .references(() => stops.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.directionId, t.position] })],
);

/** Horários de saída, cada um com a parada onde a viagem começa. */
export const departures = transit.table(
  "departures",
  {
    directionId: integer("direction_id")
      .notNull()
      .references(() => routeDirections.id, { onDelete: "cascade" }),
    dayType: dayTypeEnum("day_type").notNull(),
    /**
     * Primeira parada da viagem. Um sentido pode ter vários pontos de saída
     * (ex.: linhas circulares), então os quadros são separados por ele.
     */
    originStopId: integer("origin_stop_id")
      .notNull()
      .references(() => stops.id, { onDelete: "cascade" }),
    /** Minutos desde 00:00 do dia de operação; passa de 1440 após a meia-noite. */
    minutes: smallint("minutes").notNull(),
  },
  (t) => [
    primaryKey({
      columns: [t.directionId, t.dayType, t.originStopId, t.minutes],
    }),
  ],
);

/** Linhas com parada na via, considerando todas as variações de trajeto. */
export const streetRoutes = transit.table(
  "street_routes",
  {
    streetId: integer("street_id")
      .notNull()
      .references(() => streets.id, { onDelete: "cascade" }),
    routeId: integer("route_id")
      .notNull()
      .references(() => routes.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.streetId, t.routeId] }),
    index("street_routes_route_idx").on(t.routeId),
  ],
);

export const terminalRoutes = transit.table(
  "terminal_routes",
  {
    terminalId: integer("terminal_id")
      .notNull()
      .references(() => terminals.id, { onDelete: "cascade" }),
    routeId: integer("route_id")
      .notNull()
      .references(() => routes.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.terminalId, t.routeId] }),
    index("terminal_routes_route_idx").on(t.routeId),
  ],
);

/** Datas em que vale o quadro de outro tipo de dia (feriados). */
export const holidays = transit.table(
  "holidays",
  {
    agencyId: agencyId(),
    date: date("date").notNull(),
    dayType: dayTypeEnum("day_type").notNull(),
  },
  (t) => [primaryKey({ columns: [t.agencyId, t.date] })],
);
