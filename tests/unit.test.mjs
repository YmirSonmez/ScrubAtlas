import test from "node:test";
import assert from "node:assert/strict";
import { initial, validate, normalize, streak } from "../src/lib/progress.ts";
import { task, evaluate } from "../src/lib/simulator.ts";
test("Turkish aliases normalize", () => {
  assert.equal(normalize("PORTegÜ / Kirschner Teli"), "portegu kirschner teli");
});
test("progress restore deduplicates and rejects malformed nested values", () => {
  assert.deepEqual(
    validate({ ...initial(), favorites: ["x", "x"] }).favorites,
    ["x"],
  );
  assert.throws(() =>
    validate({ ...initial(), cards: { x: { box: 2, due: "yesterday" } } }),
  );
  assert.throws(() =>
    validate({ ...initial(), answers: { x: { correct: 2, total: 1 } } }),
  );
});
test("streak uses Istanbul days with a one-day grace", () => {
  const now = Date.parse("2026-12-01T22:00:00Z");
  assert.equal(streak(["2026-12-01", "2026-11-30"], now), 2);
});
test("simulation grades multiple accepted tray configurations", () => {
  const selection = task(3);
  const placement = new Map(
    selection.map((item) => [item.id, item.allowed[0]]),
  );
  assert.equal(evaluate(selection, placement).score, 100);
  placement.set("mayo-scissors", "back");
  assert.equal(evaluate(selection, placement).score, 100);
  placement.set("micro-forceps", "back");
  assert.equal(evaluate(selection, placement).mixed, true);
  assert.ok(evaluate(selection, placement).score < 90);
});
