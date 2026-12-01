import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseGtfsTime, toClockTime } from "./time";

describe("horários", () => {
  it("converte para minutos, inclusive depois de 24h", () => {
    assert.equal(parseGtfsTime("04:30:00"), 270);
    assert.equal(parseGtfsTime("29:05:00"), 1745);
    assert.throws(() => parseGtfsTime(""));
  });

  it("volta ao relógio marcando o dia seguinte", () => {
    assert.deepEqual(toClockTime(270), { label: "04:30", hour: "04", minute: "30", nextDay: false });
    assert.deepEqual(toClockTime(1455), { label: "00:15", hour: "00", minute: "15", nextDay: true });
  });
});
