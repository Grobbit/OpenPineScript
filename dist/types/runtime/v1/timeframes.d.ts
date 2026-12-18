/**
 * Timeframe arithmetic: which PERIOD a timestamp belongs to, and how to build
 * higher-timeframe candles out of lower-timeframe ones.
 *
 * ── Why this is not in stdlib/ ──────────────────────────────────────────────
 *
 * Everything under runtime/v1/stdlib/ is scanned by
 * scripts/common/generate-metadata.ts and every exported name there becomes a
 * Pine BUILT-IN. `periodIndex` is not a Pine name and must not become one, so
 * it lives one level up, where the generator does not look. `stdlib/chart.ts`
 * and `context.ts` both import it.
 *
 * ── The specification format ────────────────────────────────────────────────
 *
 * From the manual: a timeframe string is a count and a unit — "S" seconds, no
 * suffix minutes, "D" days, "W" weeks, "M" months — so "1", "60", "240", "D",
 * "3D", "W", "12M" are all valid, and a bare unit means one of it.
 */
/** Seconds in one period of `spec`, or NaN. "The typical number of seconds". */
export declare function specSeconds(spec: string): number;
/**
 * One spelling for each timeframe: "1D" is "D", "1W" is "W", "d" is "D". A
 * minute count keeps its number ("1", "60"), and what is not a timeframe is
 * returned as it came.
 */
export declare function canonicalTimeframe(spec: string): string;
/**
 * The end of the bar's timeframe, given its opening time.
 *
 * Here rather than in stdlib/time.ts, which uses it, because
 * stdlib/mtf.ts needs it too and every export under stdlib/ is a Pine
 * built-in.
 *
 * Pine reports a bar's CLOSING time as the instant the next bar of the same
 * timeframe opens, so this is calendar arithmetic rather than a fixed offset:
 * a month is not 30 days and a week is not always 7 × 24 h across a DST
 * boundary. Days/weeks/months are advanced on the UTC calendar for the same
 * reason every other accessor in this file reads UTC — see the header.
 *
 * Resolution strings follow TradingView's spelling: "1"/"5"/"60" are minutes,
 * "30S" is seconds, and "D"/"W"/"M" carry an optional multiplier ("2W").
 */
export declare function periodEnd(openTime: number, resolution: string): number;
/**
 * Which period of `spec` the instant `t` falls in.
 *
 * Two bars share a period index exactly when they belong to the same bar of
 * that timeframe. That is all a caller needs, so the origin does not matter as
 * long as it is stable — except for weeks and months, where it decides which
 * DAY a bar starts on and is therefore visible.
 *
 * Seconds, minutes and days divide the epoch evenly and are grouped modularly.
 * Weeks are grouped from a Monday. Months are grouped by the CALENDAR, because
 * they are not a fixed length: "1M" is 28 to 31 days, and a nominal 30-day
 * window drifts a whole month out of step inside two years.
 *
 * Returns NaN for a spec that is not a timeframe, which no bar can match.
 */
export declare function periodIndex(t: number, spec: string): number;
/** One OHLCV bar — the same shape `SecurityCandle` has in context.ts. */
export interface Candle {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
    /** Set on a DERIVED candle whose last chart bar is known: when it ends. See `DerivedSeries`. */
    closeTime?: number;
}
/**
 * Fold consecutive bars into the bars of a HIGHER timeframe.
 *
 * A higher-timeframe bar IS the aggregate of the lower-timeframe bars inside
 * it: it opens where the first one opened, closes where the last one closed,
 * spans their extremes, and carries their total volume. Nothing here is an
 * approximation — this is the relationship between the two series.
 *
 * `bars` must be in ascending time order and must contain ONLY bars the script
 * has already seen. Aggregating the whole dataset would hand a script the
 * future: the last group would close before its final bar had arrived.
 */
export declare function aggregate(bars: readonly Candle[], spec: string): Candle[];
/**
 * A higher-timeframe series that grows one chart bar at a time, giving what
 * `aggregate` gives over the same bars without folding them all again.
 *
 * Only the LAST chart bar can change between two calls (a live re-tick
 * overwrites it), so the fold is undone for that bar and redone from it:
 * `before` is the last candle as it stood before that bar was folded in, or
 * null when that bar opened the candle.
 */
export declare class DerivedSeries {
    private readonly spec;
    private readonly chartMs?;
    readonly candles: Candle[];
    /** How many chart bars are folded in. */
    upto: number;
    private before;
    private valid;
    /** The bar before the last one folded: if it is not there now, `bars` is another run's. */
    private anchor;
    /** Where the current session began, once a gap has shown there is one; null until then. */
    private session;
    private prevT;
    private curKey;
    /** The three of them as they stood before the last bar was folded, to undo it. */
    private saved;
    private readonly spanMs;
    private readonly intraday;
    /**
     * `chartMs` is the chart's own bar length. With it, an intraday spec (minutes,
     * hours) is anchored at the first bar of each SESSION, which the engine
     * infers: a gap between consecutive chart bars longer than both one chart
     * interval and the requested span starts a new one. A stock's hourly bars then
     * open at 09:30, 10:30, ... as TradingView's do
     * (conformance/v5/parity/harness_security_session.AAPL.5.csv), where clock
     * buckets would open at 09:00. A 24/7 series has no such gap, so its buckets
     * stay on the clock; so does the first session of the series, whose start is
     * not known. Days, weeks and months are calendar buckets either way.
     */
    /** An nD spec's span (n > 1), and the UTC day its first folded bar opened in. */
    private readonly multiDayMs;
    private dayAnchor;
    constructor(spec: string, chartMs?: number);
    /** The bucket of a bar at `t`; moves the session state on. */
    private keyOf;
    /** The bucket a bar at `t` WOULD be in, leaving the state alone. */
    private peekKey;
    /**
     * Folds `bars[0 .. seen)`, of which those before `upto - 1` are as they were.
     *
     * `nextTime` is the open of the chart bar after the last one folded, when the
     * caller knows it (a history run: the dataset is in hand). The last candle is
     * then complete if that bar falls in another bucket (or after a session gap),
     * and ends with its own last bar, which `closeTime` records: 15:55 + 5 minutes
     * for a session's last hourly or daily bar, instead of a clock end that comes
     * later. Where it is not known (the live bar), `closeTime` stays unset and the
     * calendar end applies.
     */
    extend(bars: readonly Candle[], seen: number, nextTime?: number): void;
}
