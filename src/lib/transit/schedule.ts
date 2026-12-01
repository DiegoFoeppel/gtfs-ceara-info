import { toClockTime, type ClockTime } from "./time";

export const DAY_TYPES = [
  { id: "weekday", slug: "dias-uteis", label: "Dias úteis" },
  { id: "saturday", slug: "sabado", label: "Sábado" },
  { id: "sunday", slug: "domingo", label: "Domingo" },
] as const;

export type DayType = (typeof DAY_TYPES)[number]["id"];

export type DepartureRow = {
  dayType: DayType;
  /** Terminal ou parada onde a viagem começa. */
  place: string;
  minutes: number;
};

export type HourRow = { key: string; times: ClockTime[] };
export type PlaceBoard = { place: string; total: number; hours: HourRow[] };

/**
 * Um quadro por ponto de saída, em linhas por hora. Paradas do mesmo ponto são
 * unidas sem repetir horários. O ponto com mais saídas vem primeiro.
 */
export function buildBoards(rows: DepartureRow[], dayType: DayType): PlaceBoard[] {
  const byPlace = new Map<string, Set<number>>();
  for (const row of rows) {
    if (row.dayType !== dayType) continue;
    const set = byPlace.get(row.place) ?? new Set<number>();
    byPlace.set(row.place, set.add(row.minutes));
  }

  return [...byPlace]
    .map(([place, set]) => {
      const hours = new Map<number, ClockTime[]>();
      for (const minutes of [...set].sort((a, b) => a - b)) {
        const hour = Math.floor(minutes / 60);
        hours.set(hour, [...(hours.get(hour) ?? []), toClockTime(minutes)]);
      }
      return {
        place,
        total: set.size,
        hours: [...hours].map(([hour, times]) => ({ key: String(hour), times })),
      };
    })
    .sort((a, b) => b.total - a.total || a.place.localeCompare(b.place, "pt-BR"));
}

/** Primeira e última saída do primeiro tipo de dia em que há operação. */
export function serviceSpan(rows: DepartureRow[]) {
  for (const day of DAY_TYPES) {
    const minutes = rows.filter((r) => r.dayType === day.id).map((r) => r.minutes);
    if (minutes.length === 0) continue;
    return {
      day,
      first: toClockTime(Math.min(...minutes)),
      last: toClockTime(Math.max(...minutes)),
    };
  }
  return null;
}
