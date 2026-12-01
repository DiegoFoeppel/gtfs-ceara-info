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

export type PlaceBoard = { place: string; total: number; times: ClockTime[] };

/**
 * Um quadro por ponto de saída, em ordem de horário. Paradas do mesmo ponto são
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
    .map(([place, set]) => ({
      place,
      total: set.size,
      times: [...set].sort((a, b) => a - b).map(toClockTime),
    }))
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
