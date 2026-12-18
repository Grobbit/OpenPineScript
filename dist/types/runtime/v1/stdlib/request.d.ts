/**
 * Non-price data requests — `request.financial`, `.dividends`, `.splits`,
 * `.earnings`, `.quandl`. v5.
 *
 * `request.security` is NOT here: it is v5's spelling of `security()`, aliased
 * to the same implementation in ./renames5.ts, because the two are one function
 * under two names.
 *
 * ── Where the data comes from ───────────────────────────────────────────────
 *
 * Nowhere this engine can reach. Every function below asks TradingView for a
 * series it does not compute — a company's quarterly revenue, a dividend
 * record, a Nasdaq Data Link table — and there is no such source here.
 *
 * So the HOST supplies it, exactly as it supplies higher-timeframe candles for
 * `security()`: `Context.provideRequestData(kind, key, samples)`. An
 * unsupplied request is REFUSED rather than answered with `na`.
 *
 * That refusal is the whole point of this file. These names were absent
 * before, and `request` is a namespace that DOES exist (it has `security` in
 * it), so `request.financial(…)` read as `undefined` and the script ran to
 * completion with a silently empty series. The emitter's namespace check
 * deliberately does not assert registry completeness — failing an incomplete
 * stdlib as a user error would be worse — so nothing else could catch it.
 *
 * ── Why the values are sparse ───────────────────────────────────────────────
 *
 * None of these is a per-bar series. A dividend happens on one day and the
 * value stands until the next one; a quarterly figure is published once and
 * stands for the quarter. So a request is stored as timestamped SAMPLES and
 * read as a step function: the most recent sample at or before the current bar,
 * and `na` before the first one.
 */
import { Context } from "../context";
/**
 * The key a request is stored under.
 *
 * Built from every argument that selects a different SERIES, so two requests
 * that differ in any of them cannot read each other's data.
 */
export declare function requestKey(parts: readonly any[]): string;
/**
 * `request.financial(symbol, financial_id, period, gaps)`.
 * @returns {series float} The reported figure, held until the next report.
 */
export declare const request: {
    financial: (ctx: Context, symbol: any, financial_id: any, period: any, gaps?: any, ignore_invalid_symbol?: any, currency?: any) => number;
    /** `request.dividends(ticker, field, …)` — field defaults to gross dividends. */
    dividends: (ctx: Context, ticker: any, field?: any, ..._rest: any[]) => number;
    splits: (ctx: Context, ticker: any, field?: any, ..._rest: any[]) => number;
    earnings: (ctx: Context, ticker: any, field?: any, ..._rest: any[]) => number;
    /**
     * `request.security_lower_tf(symbol, timeframe, expression,
     * ignore_invalid_symbol, currency, ignore_invalid_timeframe,
     * calc_bars_count)` — Sept 2023.
     *
     * Evaluates `expression` on EVERY intrabar of the chart bar and returns them
     * all, as an array — or, when the expression is a tuple, as a tuple of arrays.
     * That is what makes it different from `request.security`, which returns one
     * value: a chart bar contains many lower-timeframe bars, and this hands back
     * all of them so a script can sum, count or measure within the bar.
     *
     * The intrabars of a chart bar are the lower-timeframe bars that open
     * inside it, from its open to its close. The expression is evaluated on
     * every lower-timeframe bar in order, in one sub-context per call site, so
     * a `ta.*` call inside it warms up on the lower timeframe's own history.
     *
     * ── With no intrabar data, the answer is EMPTY, not approximate ─────────────
     *
     * This engine is fed one series of OHLCV bars. It has no finer data and cannot
     * fetch any, so unless a host supplies the lower timeframe there are no
     * intrabars to report — and an empty array says exactly that. The alternative,
     * returning the chart bar as its own single intrabar, would make
     * `array.size(...)` report 1 where TradingView reports 12, and every average
     * computed from it would be quietly wrong rather than visibly absent.
     *
     * `security` answers `na` in the same situation for the same reason, and asks
     * the session layer for the data the same way.
     *
     * ── The three arguments ─────────────────────────────────────────────────────
     *
     * ignore_invalid_timeframe: "Determines the behavior of the function when
     *   the chart's timeframe is smaller than the timeframe used in the function
     *   call. If false, the script will halt and throw a runtime error. If true,
     *   the function will return na and execution will continue."
     *
     * ignore_invalid_symbol: "If false, the script will halt and throw a runtime
     *   error [when the symbol is not found]. If true, the function will return
     *   na and execution will continue." This engine cannot tell a symbol that
     *   does not exist from data the host has not supplied, and the second is
     *   not an error: the request is recorded for the host and the answer is the
     *   empty one above, whichever way the argument is set. It is accepted so it
     *   is not reported as dropped.
     *
     * calc_bars_count: accepted, with no observable effect: TradingView's log
     *   (conformance/v5/parity/harness_security_cbc) shows a call with
     *   calc_bars_count = 200 equal to the call without it on every bar.
     */
    security_lower_tf: (ctx: Context, symbol: any, timeframe: any, expression: () => any, ignore_invalid_symbol?: any, currency?: any, ignore_invalid_timeframe?: any, calc_bars_count?: any) => any;
    /**
     * `request.quandl(ticker, gaps, index)` — Nasdaq Data Link.
     *
     * TradingView removed this in 2023 and it remains in the v5 reference as
     * deprecated. Kept so a published script still compiles, and refused at run
     * time like the rest unless the host supplies the table.
     */
    quandl: (ctx: Context, ticker: any, _gaps: any, index?: any) => number;
    /**
     * `request.currency_rate(from, to)` — the daily conversion rate.
     *
     * "Provides a daily rate that can be used to convert a value expressed in
     *  the `from` currency to another in the `to` currency."
     *
     * Identical currencies convert at 1 without needing any data, which is not
     * a special case so much as the definition — and it is the common one, since
     * `request.currency_rate(syminfo.currency, strategy.account_currency)` is
     * how a strategy asks whether conversion is needed at all.
     *
     * Anything else is host-supplied like the rest of this namespace: an
     * exchange rate is a fact about the world on a date, and guessing one would
     * misstate every position size computed from it.
     */
    currency_rate: (ctx: Context, from: any, to: any) => number;
    /**
     * `request.economic(country_code, field, gaps)` — a macroeconomic series.
     *
     * "GDPQQ", "UNRATE", "CPIYY" and the rest, keyed by country. Host-supplied
     * like every other member of this namespace: there is no data here to fetch
     * it from, and inventing a plausible unemployment rate would be worse than
     * refusing to.
     */
    economic: (ctx: Context, country_code: any, field: any, _gaps?: any) => number;
    /**
     * `request.seed(source, symbol, expression, …)` — September 2023.
     *
     * "Requests data from a user-maintained GitHub repository and returns it as
     *  a series."
     *
     * The repository is `source` and the file is `symbol`. Nothing about it is
     * reachable from here, so it resolves through the same host-supplied table
     * as the rest — which is the honest shape for a function whose entire job
     * is to fetch something this engine cannot reach.
     */
    seed: (ctx: Context, source: any, symbol: any, _expression?: any, ..._rest: any[]) => number;
};
/** Which dividend figure `request.dividends` returns. */
export declare const dividends: {
    gross: string;
    net: string;
    /**
     * The NEXT dividend: "na if the data is not available". This engine has
     * no corporate calendar, so it always is.
     * @getter
     */
    future_amount: (_ctx: Context) => number;
    /** @getter */
    future_ex_date: (_ctx: Context) => number;
    /** @getter */
    future_pay_date: (_ctx: Context) => number;
};
/** Which half of the split ratio `request.splits` returns. */
export declare const splits: {
    numerator: string;
    denominator: string;
};
/** Which earnings figure `request.earnings` returns. */
export declare const earnings: {
    actual: string;
    estimate: string;
    standardized: string;
    /** The NEXT report, `na` without a corporate calendar. @getter */
    future_time: (_ctx: Context) => number;
    /** @getter */
    future_eps: (_ctx: Context) => number;
    /** @getter */
    future_revenue: (_ctx: Context) => number;
    /** @getter */
    future_period_end_time: (_ctx: Context) => number;
};
/**
 * Whether a futures ticker id's history is back-adjusted, and whether its
 * daily close is the settlement price — `ticker.new` / `ticker.modify`
 * arguments (v5, 2024). Carried like `adjustment`: one price series runs here.
 */
export declare const backadjustment: {
    inherit: string;
    on: string;
    off: string;
};
export declare const settlement_as_close: {
    inherit: string;
    on: string;
    off: string;
};
/**
 * Which corporate actions a ticker id's prices are adjusted for.
 *
 * Passed to `ticker.new` / `ticker.modify`. This engine runs one price series —
 * the bars it was handed — so the adjustment cannot change any number here; it
 * is carried so that a script naming it compiles and runs, and so a host that
 * does keep adjusted and unadjusted feeds can read it off the ticker id.
 */
export declare const adjustment: {
    none: string;
    splits: string;
    dividends: string;
};
