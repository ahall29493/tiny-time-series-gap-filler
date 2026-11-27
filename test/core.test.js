import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findGaps, fillGaps } from '../src/index.js';

test('findGaps returns empty for empty input', () => {
  assert.deepEqual(findGaps([], 10), []);
});

test('findGaps returns empty for single timestamp', () => {
  assert.deepEqual(findGaps([100], 10), []);
});

test('findGaps returns empty when spacing equals resolution', () => {
  assert.deepEqual(findGaps([0, 10, 20], 10), []);
});

test('findGaps returns empty when spacing is smaller than resolution', () => {
  assert.deepEqual(findGaps([0, 5, 10], 10), []);
});

test('findGaps detects a single missing tick', () => {
  assert.deepEqual(findGaps([0, 20], 10), [{ start: 10, end: 20 }]);
});

test('findGaps detects multiple gaps', () => {
  assert.deepEqual(
    findGaps([0, 10, 30, 40, 100], 10),
    [
      { start: 20, end: 30 },
      { start: 50, end: 100 },
    ]
  );
});

test('findGaps handles non-integer resolution', () => {
  assert.deepEqual(findGaps([0, 1.5], 0.5), [{ start: 0.5, end: 1.5 }]);
});

test('findGaps rejects unsorted input', () => {
  assert.throws(() => findGaps([10, 0], 5), /sorted ascending/);
});

test('findGaps rejects non-positive resolution', () => {
  assert.throws(() => findGaps([0, 10], 0), /positive/);
  assert.throws(() => findGaps([0, 10], -1), /positive/);
});

test('findGaps rejects non-finite resolution', () => {
  assert.throws(() => findGaps([0, 10], Infinity), /finite/);
  assert.throws(() => findGaps([0, 10], NaN), /finite/);
});

test('findGaps rejects non-array timestamps', () => {
  assert.throws(() => findGaps('nope', 10), /array/);
});

test('fillGaps inserts missing ticks', () => {
  assert.deepEqual(fillGaps([0, 10, 30], 10), [0, 10, 20, 30]);
});

test('fillGaps preserves duplicates', () => {
  assert.deepEqual(fillGaps([0, 0, 10], 10), [0, 0, 10]);
});

test('fillGaps returns a new array', () => {
  const input = [0, 10];
  const output = fillGaps(input, 10);
  assert.notEqual(output, input);
  assert.deepEqual(output, [0, 10]);
});

test('fillGaps handles empty and single inputs', () => {
  assert.deepEqual(fillGaps([], 10), []);
  assert.deepEqual(fillGaps([5], 10), [5]);
});

test('fillGaps rejects unsorted input', () => {
  assert.throws(() => fillGaps([10, 0], 5), /sorted ascending/);
});

test('fillGaps rejects bad resolution', () => {
  assert.throws(() => fillGaps([0, 10], 0), /positive/);
  assert.throws(() => fillGaps([0, 10], Infinity), /finite/);
});
