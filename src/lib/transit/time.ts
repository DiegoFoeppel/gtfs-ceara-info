/** Horários GTFS: podem passar de 24h (ex.: `25:10:00` é 01:10 do dia seguinte). */

const MINUTES_PER_DAY = 24 * 60;

export function parseGtfsTime(value: string): number {
  const match = /^(\d{1,2}):([0-5]\d)(?::[0-5]\d)?$/.exec(value.trim());
  if (!match) throw new Error(`Horário GTFS inválido: "${value}"`);
  return Number(match[1]) * 60 + Number(match[2]);
}

export type ClockTime = {
  /** `HH:MM` no relógio, entre 00:00 e 23:59. */
  label: string;
  hour: string;
  minute: string;
  nextDay: boolean;
};

export function toClockTime(minutes: number): ClockTime {
  const inDay = minutes % MINUTES_PER_DAY;
  const hour = String(Math.floor(inDay / 60)).padStart(2, "0");
  const minute = String(inDay % 60).padStart(2, "0");
  return {
    label: `${hour}:${minute}`,
    hour,
    minute,
    nextDay: minutes >= MINUTES_PER_DAY,
  };
}
