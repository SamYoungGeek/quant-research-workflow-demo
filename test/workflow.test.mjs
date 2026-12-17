import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, makeSyntheticSeries, validateAndSort } from '../src/workflow.mjs';

test('sorts observations without mutating input and isolates the last dates', () => {
  const rows = makeSyntheticSeries().reverse();
  const before = structuredClone(rows);
  const result = evaluate(rows, 15);
  assert.deepEqual(rows, before);
  assert.equal(result.training.count, 15);
  assert.equal(result.holdout.count, 5);
  assert.ok(result.training.lastDay < result.holdout.firstDay);
  assert.deepEqual(result, evaluate(makeSyntheticSeries(), 15));
});

test('rejects duplicate days, impossible dates, and nonfinite readings', () => {
  const rows = makeSyntheticSeries();
  assert.throws(() => validateAndSort([...rows, rows[0]]), /Duplicate/);
  assert.throws(() => validateAndSort([...rows, { day: '2024-02-30', value: 1 }]), /Invalid day/);
  assert.throws(() => validateAndSort([...rows, { day: '2024-01-21', value: Infinity }]), /Nonfinite/);
});

test('does not fit the benchmark on holdout observations', () => {
  const rows = makeSyntheticSeries();
  const original = evaluate(rows, 15);
  const changed = evaluate(rows.map((row, index) =>
    index < 15 ? row : { ...row, value: row.value + 100 }
  ), 15);
  assert.deepEqual(original.benchmark, changed.benchmark);
  assert.ok(changed.meanAbsoluteError > original.meanAbsoluteError);
  assert.throws(() => evaluate(rows, 20), /nonempty/);
});

