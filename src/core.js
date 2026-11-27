/**
 * Time series gap filler.
 *
 * The input is a sequence of timestamps (numbers, milliseconds since epoch) that is
 * assumed to be sorted ascending.  Gaps are the spans between consecutive timestamps
 * where the difference is larger than the requested resolution.  A gap is reported
 * as a half-open interval [start, end) where start is the first missing tick and
 * end is the timestamp immediately after the last missing tick.
 *
 * The resolution is the expected spacing between samples.  It must be a positive
 * finite number.  Timestamps may be integers or floats; the library does not round
 * them, so the caller controls the domain.
 */

/**
 * Return the gap ranges in `timestamps` at the given `resolution`.
 *
 * @param {number[]} timestamps - sorted ascending sequence of times
 * @param {number} resolution - expected spacing between consecutive samples
 * @returns {{start: number, end: number}[]} array of half-open gap intervals
 * @throws {TypeError} if timestamps is not an array or resolution is not a number
 * @throws {RangeError} if resolution is not positive and finite
 */
export function findGaps(timestamps, resolution) {
  if (!Array.isArray(timestamps)) {
    throw new TypeError('timestamps must be an array');
  }
  if (typeof resolution !== 'number' || !Number.isFinite(resolution)) {
    throw new TypeError('resolution must be a finite number');
  }
  if (resolution <= 0) {
    throw new RangeError('resolution must be positive');
  }

  const gaps = [];
  if (timestamps.length < 2) {
    return gaps;
  }

  for (let i = 1; i < timestamps.length; i++) {
    const prev = timestamps[i - 1];
    const curr = timestamps[i];
    if (curr < prev) {
      throw new Error('timestamps must be sorted ascending');
    }
    const delta = curr - prev;
    if (delta > resolution) {
      // The first missing tick is prev + resolution.  The last missing tick is
      // curr - resolution (because curr itself is present).  The half-open end
      // is curr, so the interval is [prev + resolution, curr).
      gaps.push({ start: prev + resolution, end: curr });
    }
  }

  return gaps;
}

/**
 * Return a new array of timestamps with the gaps filled by inserting ticks at
 * multiples of `resolution` between existing samples.
 *
 * This is a convenience wrapper over `findGaps`.  It preserves the original
 * timestamps and appends the missing ticks in order.  Duplicate timestamps are
 * kept as-is.
 *
 * @param {number[]} timestamps - sorted ascending sequence of times
 * @param {number} resolution - expected spacing between consecutive samples
 * @returns {number[]} new array with gaps filled
 * @throws {TypeError} if timestamps is not an array or resolution is not a number
 * @throws {RangeError} if resolution is not positive and finite
 */
export function fillGaps(timestamps, resolution) {
  if (!Array.isArray(timestamps)) {
    throw new TypeError('timestamps must be an array');
  }
  if (typeof resolution !== 'number' || !Number.isFinite(resolution)) {
    throw new TypeError('resolution must be a finite number');
  }
  if (resolution <= 0) {
    throw new RangeError('resolution must be positive');
  }

  if (timestamps.length < 2) {
    return timestamps.slice();
  }

  const result = [timestamps[0]];
  for (let i = 1; i < timestamps.length; i++) {
    const prev = timestamps[i - 1];
    const curr = timestamps[i];
    if (curr < prev) {
      throw new Error('timestamps must be sorted ascending');
    }
    const delta = curr - prev;
    if (delta > resolution) {
      for (let t = prev + resolution; t < curr; t += resolution) {
        result.push(t);
      }
    }
    result.push(curr);
  }

  return result;
}
