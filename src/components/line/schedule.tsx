import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { buildBoards, DAY_TYPES, type DepartureRow } from "@/lib/transit/schedule";

/** Os três quadros de um sentido, todos no HTML, com navegação por âncora. */
export function DirectionSchedule({ anchor, rows }: { anchor: string; rows: DepartureRow[] }) {
  return (
    <>
      <nav aria-label="Dias da semana" className="mt-2 flex gap-2 text-sm">
        {DAY_TYPES.map((day) => (
          <a key={day.id} href={`#${anchor}-${day.slug}`} className="rounded-md border px-3 py-1.5 hover:bg-muted">
            {day.label}
          </a>
        ))}
      </nav>

      {DAY_TYPES.map((day) => {
        const boards = buildBoards(rows, day.id);
        return (
          <div key={day.id} id={`${anchor}-${day.slug}`} className="mt-4 scroll-mt-4">
            <h3 className="font-semibold">{day.label}</h3>
            {boards.length === 0 && (
              <p className="mt-1 text-sm text-muted-foreground">Não opera neste dia.</p>
            )}
            {boards.map((board) => (
              <div key={board.place} className="mt-2">
                <h4 className="text-sm">
                  Saídas de <strong>{board.place}</strong>{" "}
                  <span className="text-muted-foreground">({board.total})</span>
                </h4>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-14">Hora</TableHead>
                      <TableHead>Saídas</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {board.hours.map((row) => (
                      <TableRow key={row.key}>
                        <TableHead scope="row" className="tabular-nums">
                          {row.times[0].hour}h
                        </TableHead>
                        <TableCell className="whitespace-normal">
                          <span className="flex flex-wrap gap-x-3 gap-y-1 tabular-nums">
                            {row.times.map((time) => (
                              <span key={time.label}>
                                {time.label}
                                {time.nextDay && <sup title="Dia seguinte">+1</sup>}
                              </span>
                            ))}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
}
