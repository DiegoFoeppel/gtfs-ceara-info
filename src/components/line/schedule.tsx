import { RadioTabs } from "@/components/radio-tabs";
import { buildBoards, DAY_TYPES, type DepartureRow } from "@/lib/transit/schedule";

/** Horários de um sentido: uma aba por tipo de dia, com as saídas em grade. */
export function DirectionSchedule({ id, rows }: { id: string; rows: DepartureRow[] }) {
  const days = DAY_TYPES.map((day) => ({ ...day, boards: buildBoards(rows, day.id) }));

  return (
    <RadioTabs
      name={`dia-${id}`}
      label="Dia da semana"
      // Abre no primeiro dia em que a linha opera.
      defaultIndex={Math.max(0, days.findIndex((day) => day.boards.length > 0))}
      tabs={days.map((day) => ({
        id: day.id,
        label: day.label,
        content: (
          <>
            <h3 className="sr-only">{day.label}</h3>
            {day.boards.length === 0 && (
              <p className="text-sm text-muted-foreground">Não opera neste dia.</p>
            )}
            {day.boards.map((board) => (
              <div key={board.place} className="mb-5">
                <h4 className="mb-2 text-sm">
                  Saídas de <strong>{board.place}</strong>{" "}
                  <span className="text-muted-foreground">({board.total})</span>
                </h4>
                <ol className="grid grid-cols-5 gap-1.5 sm:grid-cols-8">
                  {board.times.map((time) => (
                    <li
                      key={`${time.label}${time.nextDay}`}
                      className="rounded-md border py-1.5 text-center text-sm tabular-nums"
                    >
                      {time.label}
                      {time.nextDay && <sup title="Dia seguinte">+1</sup>}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </>
        ),
      }))}
    />
  );
}
