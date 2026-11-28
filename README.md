# tiny-time-series-gap-filler

Detects missing intervals in a sorted sequence of timestamps and reports the gaps at a given resolution.

```js
import { findGaps, fillGaps } from './src/index.js';

const timestamps = [0, 10, 30, 40, 100];
const resolution = 10;

findGaps(timestamps, resolution);
// [ { start: 20, end: 30 }, { start: 50, end: 100 } ]

fillGaps(timestamps, resolution);
// [ 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100 ]
```

The input is assumed to be sorted ascending.  A gap is a half-open interval `[start, end)` where `start` is the first missing tick and `end` is the timestamp immediately after the last missing tick.  The resolution is the expected spacing between samples; it must be a positive finite number.

## Why this exists

When you have a time series sampled at a known rate, a missing sample shows up as a jump larger than the sampling interval.  You often need both the gap ranges (for reporting or backfilling) and the filled series (for downstream analysis).  This library does both from the same core loop, so the two views cannot disagree.

The trade-off is that it does not try to be clever about irregular sampling or multiple resolutions.  It assumes one resolution for the whole series and that the series is already sorted.  If your data is not sorted, you must sort it first; the library throws rather than silently reordering.

## The awkward edge

Floating-point timestamps can make the last inserted tick land slightly before `end` due to accumulated addition error.  The library does not round, so if you need exact integer ticks, pass integers.  The gap detection itself uses subtraction, which is exact for the same reason.
