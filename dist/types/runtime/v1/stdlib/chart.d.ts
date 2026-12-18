/**
 * Chart metadata — the v1–v3 spellings.
 *
 * These are the identifiers a pre-v4 script uses to ask what it is running on.
 * v4 moved them into namespaces (`timeframe.period`, `syminfo.tickerid`), which
 * is why they are unprefixed globals here and not under one.
 *
 * All read from Context, so a host that runs 5-minute bars gets "5" rather than
 * a hard-coded guess. Scripts branch on these to pick pivot windows and session
 * boundaries, so getting them wrong changes the numbers, not just a label.
 */
import { Context } from "../context";
/**
 * The chart's timeframe as a string: "1", "5", "60", "D", "W", "M".
 * v4 renamed this to `timeframe.period`.
 * @getter
 * @returns {string} The resolution string.
 */
export declare function period(ctx: Context): string;
/**
 * The chart's timeframe as a NUMBER of minutes, or 0 for non-intraday.
 * Pine reports "D"/"W"/"M" as 0 here, which is why `period` exists alongside it.
 * @getter
 * @returns {integer} Minutes per bar, 0 for daily and above.
 */
export declare function interval(ctx: Context): number;
/**
 * Is the chart's timeframe intraday (minutes/seconds rather than days or more)?
 * @getter
 * @returns {bool}
 */
export declare function isintraday(ctx: Context): boolean;
/**
 * Is the chart's timeframe daily?
 * @getter
 * @returns {bool}
 */
export declare function isdaily(ctx: Context): boolean;
/**
 * Is the chart's timeframe weekly?
 * @getter
 * @returns {bool}
 */
export declare function isweekly(ctx: Context): boolean;
/**
 * Is the chart's timeframe monthly?
 * @getter
 * @returns {bool}
 */
export declare function ismonthly(ctx: Context): boolean;
/**
 * The chart's symbol WITHOUT its exchange prefix — "BTCUSD", not
 * "BITSTAMP:BTCUSD". v4 renamed this to `syminfo.ticker`.
 *
 * Published strategies branch on it to pick per-symbol constants, so it changes
 * results rather than just labelling them.
 * @getter
 * @returns {string}
 */
export declare function ticker(ctx: Context): string;
export declare const timeframe: {
    /**
     * `timeframe.in_seconds(timeframe)` — May 2024.
     *
     * "The typical number of seconds in the chart's timeframe."
     *
     * The argument defaults to the chart's own timeframe, which is how nearly
     * every published use spells it: `timeframe.in_seconds()` compared against
     * `timeframe.in_seconds(higherTimeframe)` is the standard guard against
     * requesting data finer than the chart.
     *
     * @getter
     * @returns {simple int} Seconds per bar.
     */
    in_seconds: (ctx: Context, timeframe?: any) => number;
    /**
     * `timeframe.from_seconds(seconds)` — September 2023.
     *
     * "Converts a specified number of `seconds` into a valid timeframe string
     *  based on our timeframe specification format."
     *
     * The inverse of `in_seconds`, and not a total one: 90 seconds is not a whole
     * number of minutes, so the largest unit that divides evenly is chosen and
     * the remainder stays in the smaller one. Under a minute the answer is
     * seconds; a value that is not a positive number has no timeframe and gives
     * `na` rather than a plausible "1".
     */
    from_seconds: (seconds: any) => string;
    /**
     * `timeframe.change(timeframe)` — June 2022.
     *
     * "Returns `true` on the first bar of a new `timeframe`, `false` otherwise."
     *
     * Answered by comparing which PERIOD the current bar's timestamp falls into
     * against the previous bar's, so it fires exactly once per period however
     * many chart bars that period contains — and is false on the very first bar
     * of the script, which begins no period the script has seen end.
     */
    change: (ctx: Context, timeframe: any) => boolean;
    /**
     * `timeframe.isseconds` — is the chart's timeframe measured in seconds?
     *
     * The sixth member of the `is*` family, and the only one with no v1–v3 flat
     * spelling, because seconds-based timeframes postdate them.
     *
     * @getter
     * @returns {bool}
     */
    isseconds: (ctx: Context) => boolean;
    /**
     * `timeframe.isminutes` — is the chart's timeframe measured in minutes?
     * A bare number is minutes in the timeframe format ("1", "60", "240").
     * @getter
     * @returns {bool}
     */
    isminutes: (ctx: Context) => boolean;
    /**
     * `timeframe.isdwm` — is it days, weeks or months?
     * @getter
     * @returns {bool}
     */
    isdwm: (ctx: Context) => boolean;
    /**
     * `timeframe.isticks` — is the chart's timeframe measured in ticks ("1T")?
     * False on every time-based timeframe, which is every one a host charts
     * today.
     * @getter
     * @returns {bool}
     */
    isticks: (ctx: Context) => boolean;
};
/** @returns {integer} */
export declare const sunday = 1;
/** @returns {integer} */
export declare const monday = 2;
/** @returns {integer} */
export declare const tuesday = 3;
/** @returns {integer} */
export declare const wednesday = 4;
/** @returns {integer} */
export declare const thursday = 5;
/** @returns {integer} */
export declare const friday = 6;
/** @returns {integer} */
export declare const saturday = 7;
/**
 * `timenow` — the current UNIX time in milliseconds.
 *
 * Distinct from `time`, which is the timestamp of the bar being evaluated.
 * Scripts use it to age-out signals ("only alert if the bar is recent").
 *
 * Reads from Context rather than calling Date.now() directly so a replay or a
 * backtest can pin it; an unpinned wall clock would make runs irreproducible.
 * @getter
 * @returns {integer} UNIX timestamp in milliseconds.
 */
export declare function timenow(ctx: Context): number;
/**
 * `heikinashi(symbol)` — a symbol whose bars are Heikin-Ashi transformed.
 *
 * Pine models this as a TICKER TRANSFORM, not a series function: the result is
 * passed to security(), which then evaluates its expression against smoothed
 * candles.
 *
 *     ha = heikinashi(tickerid)
 *     haClose = security(ha, period, close)
 *
 * Returning a marked symbol keeps that shape intact — Context.getSecurityData()
 * recognises the marker and applies the transform when the candles are read, so
 * the whole HTF machinery (alignment, no-lookahead, per-call-site state) is
 * reused rather than duplicated.
 *
 * @returns {string} The symbol, marked for Heikin-Ashi transformation.
 */
export declare function heikinashi(symbol: any): string;
/**
 * `heikenashi(symbol)` — the older spelling of `heikinashi()`, the same function.
 * TradingView compiles and runs it in a script with no `//@version` line (v1):
 * captures of two "[RS]ZigZag PA Strategy" scripts calling `heikenashi(tickerid)`.
 * Removed from v4's vocabulary with the other v1–v3 flat names (V4_REMOVED).
 *
 * @returns {string} The symbol, marked for Heikin-Ashi transformation.
 */
export declare function heikenashi(symbol: any): string;
/** Marker understood by Context.getSecurityData(). */
export declare const HEIKINASHI_PREFIX = "heikinashi:";
/** @returns {string} Never returns — Renko bricks cannot be rebuilt here. */
export declare function renko(_symbol: any, _style?: any, _param?: any): string;
/** @returns {string} Never returns — Line Break bars cannot be rebuilt here. */
export declare function linebreak(_symbol: any, _lines?: any): string;
/** @returns {string} Never returns — Kagi lines cannot be rebuilt here. */
export declare function kagi(_symbol: any, _reversal?: any): string;
/** @returns {string} Never returns — P&F columns cannot be rebuilt here. */
export declare function pointfigure(_symbol: any, _source?: any, _style?: any, _param?: any, _reversal?: any): string;
/** One coordinate on the chart. */
interface ChartPoint {
    index: number;
    time: number;
    price: number;
}
export declare const chart: {
    /**
     * `chart.point` — v5's coordinate object.
     *
     * Written INLINE rather than as a `const` referenced by shorthand: the
     * registry generator walks object literals with ts-morph and does not
     * evaluate the file, so `point,` pointing at a declaration elsewhere produced
     * no `chart.point.*` keys at all. Same rule, and the same reason, as the
     * "written out literally" note at the top of ./drawings.ts.
     */
    point: {
        /** `chart.point.new(time, index, price)` — every field given. */
        new: (time: any, index: any, price: any) => ChartPoint;
        /**
         * `chart.point.now(price)` — the CURRENT bar's index and time.
         *
         * The only constructor that needs the Context, and that is the whole point
         * of it: "now" is a fact about the run, not about the arguments.
         */
        now: (ctx: Context, price: any) => ChartPoint;
        /** `chart.point.from_index(index, price)` — time left `na`. */
        from_index: (index: any, price: any) => ChartPoint;
        /** `chart.point.from_time(time, price)` — index left `na`. */
        from_time: (time: any, price: any) => ChartPoint;
        /** `chart.point.copy(point)` — a new point with the same three fields. */
        copy: (p: any) => ChartPoint;
    };
    /**
     * The chart's background colour.
     *
     * "chart.bg_color returns the color of the chart's background from the
     *  'Chart settings/Appearance/Background' field."
     *
     * Host-supplied via `Context.provideChartBackground`; see the note there for
     * the default and why it is a choice rather than a fact.
     * @getter
     */
    bg_color: (ctx: Context) => string;
    /**
     * A colour that contrasts well with the background.
     *
     * "chart.fg_color returns a color providing optimal contrast with
     *  chart.bg_color."
     *
     * Black on a light background, white on a dark one, chosen by relative
     * luminance. TradingView does not publish the exact rule, so this is the
     * standard one rather than a reproduction of theirs — the two agree on which
     * END of the scale to pick, which is what the promise is about, and may
     * differ on a mid-grey background.
     * @getter
     */
    fg_color: (ctx: Context) => string;
    /**
     * Is the chart type standard?
     * @getter
     */
    is_standard: (_ctx: Context) => boolean;
    /**
     * The non-standard chart types. This engine draws standard candles only,
     * so each is false — the same fact `is_standard` states from the other side.
     * @getter
     */
    is_heikinashi: (_ctx: Context) => boolean;
    /** @getter */
    is_kagi: (_ctx: Context) => boolean;
    /** @getter */
    is_linebreak: (_ctx: Context) => boolean;
    /** @getter */
    is_pnf: (_ctx: Context) => boolean;
    /** @getter */
    is_range: (_ctx: Context) => boolean;
    /** @getter */
    is_renko: (_ctx: Context) => boolean;
    /**
     * Opening time of the leftmost VISIBLE bar.
     *
     * "chart.left_visible_bar_time returns the time of the leftmost bar
     *  currently visible on the chart."
     *
     * There is no viewport here, so this is the first bar of the run unless the
     * host declares one — see `Context.provideVisibleRange`, which also explains
     * why that is a divergence worth stating.
     * @getter
     */
    left_visible_bar_time: (ctx: Context) => number;
    /**
     * Opening time of the rightmost VISIBLE bar. See `left_visible_bar_time`.
     * @getter
     */
    right_visible_bar_time: (ctx: Context) => number;
};
export {};
