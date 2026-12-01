import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildBoards, serviceSpan, type DepartureRow } from "./schedule";

const rows: DepartureRow[] = [
  { dayType: "weekday", place: "Terminal B", minutes: 300 },
  { dayType: "weekday", place: "Terminal A", minutes: 1455 },
  { dayType: "weekday", place: "Terminal A", minutes: 270 },
  { dayType: "weekday", place: "Terminal A", minutes: 285 },
  { dayType: "weekday", place: "Terminal A", minutes: 285 },
  { dayType: "sunday", place: "Terminal A", minutes: 360 },
];

describe("quadros de horário", () => {
  it("separa por ponto de saída, sem repetir, com o maior primeiro", () => {
    const boards = buildBoards(rows, "weekday");
    assert.deepEqual(boards.map((b) => [b.place, b.total]), [["Terminal A", 3], ["Terminal B", 1]]);
    assert.deepEqual(
      boards[0].hours.map((h) => h.times.map((t) => t.label)),
      [["04:30", "04:45"], ["00:15"]],
    );
    assert.equal(boards[0].hours[1].times[0].nextDay, true);
  });

  it("fica vazio no dia sem operação", () => {
    assert.deepEqual(buildBoards(rows, "saturday"), []);
  });

  it("calcula a primeira e a última saída", () => {
    const span = serviceSpan(rows);
    assert.equal(span?.day.id, "weekday");
    assert.equal(span?.first.label, "04:30");
    assert.equal(span?.last.label, "00:15");
    assert.equal(serviceSpan([]), null);
  });
});
