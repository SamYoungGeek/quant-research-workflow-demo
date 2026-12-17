import { pathToFileURL } from 'node:url';

export function makeSyntheticSeries() {
  return Array.from({ length: 20 }, (_, index) => ({
    day: new Date(Date.UTC(2024, 0, index + 1)).toISOString().slice(0, 10),
    value: 40 + (index % 5) + Math.floor(index / 5)
  }));
}

export function validateAndSort(rows) {
  if (!Array.isArray(rows) || rows.length < 2) {
    throw new TypeError('Expected at least two observations');
  }
  const seen = new Set();
  return rows.map((row) => {
    if (row === null || typeof row !== 'object') {
      throw new TypeError('Expected an observation object');
    }
    const { day, value } = row;
    const parsed = typeof day === 'string' ? Date.parse(day) : NaN;
    if (!Number.isFinite(parsed) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
        new Date(parsed).toISOString().slice(0, 10) !== day) {
      throw new TypeError('Invalid day; expected YYYY-MM-DD');
    }
    if (seen.has(day)) throw new Error('Duplicate observation day');
    if (!Number.isFinite(value)) throw new TypeError('Nonfinite measurement');
    seen.add(day);
    return { day, value };
  }).sort((a, b) => a.day.localeCompare(b.day));
}

export function evaluate(rows, trainCount) {
  const sorted = validateAndSort(rows);
  if (!Number.isInteger(trainCount) || trainCount < 1 || trainCount >= sorted.length) {
    throw new RangeError('Both the training and holdout sets must be nonempty');
  }
  const training = sorted.slice(0, trainCount);
  const holdout = sorted.slice(trainCount);
  const mean = training.reduce((sum, item) => sum + item.value, 0) / training.length;
  const mae = holdout.reduce((sum, item) => sum + Math.abs(item.value - mean), 0) / holdout.length;
  return {
    data: 'synthetic lab measurements',
    training: { count: training.length, firstDay: training[0].day, lastDay: training.at(-1).day },
    holdout: { count: holdout.length, firstDay: holdout[0].day, lastDay: holdout.at(-1).day },
    benchmark: { method: 'training mean', value: mean },
    meanAbsoluteError: mae
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(evaluate(makeSyntheticSeries(), 15), null, 2));
}

