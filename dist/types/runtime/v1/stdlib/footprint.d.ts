/**
 * `request.footprint()` and the `footprint` / `volume_row` types — v6,
 * January 2026.
 *
 * Signature and semantics, from the user manual ("Other timeframes and data",
 * request.footprint()):
 *
 *   request.footprint(ticks_per_row, va_percent, imbalance_percent) → series footprint
 *
 *   ticks_per_row      "simple int": row size as a multiple of syminfo.mintick
 *   va_percent         "simple float", default 70: share of total volume in the
 *                      Value Area
 *   imbalance_percent  "simple float", default 300: the buy/sell difference
 *                      against an adjacent row that makes an imbalance
 *
 * "Returns a footprint ID, or na if no footprint is available for the bar."
 * "Scripts can make only one request.footprint() call. Multiple calls cause a
 * runtime error."
 *
 * ── Where the data comes from ──────────────────────────────────────────────
 *
 * Volume at price is not in an OHLCV bar, so the host supplies it, the way it
 * supplies higher-timeframe candles: Context.provideFootprints, as volume per
 * price LEVEL. This module groups levels into rows of `ticks_per_row` ticks and
 * derives everything else — POC, Value Area, imbalances — from them.
 *
 * A script that requests footprints from a host that supplied none is refused,
 * with the call that would fix it, which is the rule every other `request.*`
 * here follows (./request.ts). A bar the host has no footprint for is `na`, as
 * documented.
 *
 * ── Not documented, so chosen and stated ───────────────────────────────────
 *
 *   Row bounds     [k·size, (k+1)·size) — `down_price` is the row's floor and
 *                  `up_price` its ceiling.
 *   POC tie        the LOWER row, when two rows share the highest volume.
 *   Value Area     grown one row at a time from the POC, taking whichever
 *                  neighbour has more volume (the upper on a tie), until it
 *                  holds `va_percent` of the bar's volume.
 *   Imbalance      "exceeds ... by the given percentage" is read as a RATIO:
 *                  300 means at least three times the other row's volume, and
 *                  a row with no volume on the relevant side is no imbalance.
 *
 * These want a TradingView-captured fixture before they are trusted for
 * numbers.
 */
import { Context } from "../context";
import { type Row } from "../footprint";
export declare const request: {
    /** See the header for the signature and for what is documented. */
    footprint: (ctx: Context, ticks_per_row: any, va_percent?: any, imbalance_percent?: any) => any;
};
export declare const footprint: {
    total_volume: (id: any) => number;
    buy_volume: (id: any) => number;
    sell_volume: (id: any) => number;
    delta: (id: any) => number;
    /** The row with the highest total volume — the Point of Control. */
    poc: (id: any) => Row;
    /** The Value Area High row. */
    vah: (id: any) => Row;
    /** The Value Area Low row. */
    val: (id: any) => Row;
    /** "Every row, sorted by ascending price." A copy, so a script cannot reorder the footprint. */
    rows: (id: any) => Row[];
};
export declare const volume_row: {
    up_price: (id: any) => number;
    down_price: (id: any) => number;
    buy_volume: (id: any) => number;
    sell_volume: (id: any) => number;
    total_volume: (id: any) => number;
    delta: (id: any) => number;
    has_buy_imbalance: (id: any) => boolean;
    has_sell_imbalance: (id: any) => boolean;
};
