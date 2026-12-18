import type { PineVersion } from "../../transpiler/common/version";
import type { Context as Ctx, ScriptMeta, SecurityCandle, Drawing, LogEntry, AlertEntry, AlertConditionDecl, Position, EquityPoint } from "./context";
export declare const PROTOCOL_VERSION = 1;
export declare const ENGINE_VERSION: "v2";
export interface EngineError {
    phase: "parse" | "transpile" | "runtime";
    /**
     * The Pine source line and column, 1-based line and 0-based column as the
     * compile errors report them. For a runtime error, where the call that
     * raised it is; absent when the error was raised outside any call.
     */
    line?: number;
    col?: number;
    /**
     * Set when a runtime error was raised inside an imported library: its
     * alias, and the library's own line and column. `line` and `col` then
     * name the call in the user's script that led there.
     */
    library?: {
        alias: string;
        line: number;
        col: number;
    };
    message: string;
    /** For a runtime error from `runHistory`: the bar (0-based index) it was raised on. */
    bar?: number;
    /** The parser's own text, when `message` was rewritten to say what is wrong. */
    detail?: string;
    /**
     * `script` when the error is the script's own `runtime.error(...)`: the
     * script working as written and refusing to go on, not a fault in it or
     * in the engine. A host can show it as the script's message.
     */
    kind?: "script";
    severity: "error" | "warning";
}
export interface InputView {
    id: string;
    title: string;
    type: string;
    default: any;
    current: any;
    overridden: boolean;
    /**
     * The rest of what `input()` was told, so a host can build the control the
     * script asked for rather than guessing one from the type.
     *
     * `input.int(14, "Length", minval = 2, maxval = 50)` is a bounded spinner;
     * `input.string(s, options = [...])` is a dropdown and nothing else will
     * do. The engine has always recorded these — it clamps `minval` and falls
     * back outside `options` — and simply did not pass them on, so every host
     * rendered a bare text box and learnt the bounds by having its value
     * silently changed underneath it.
     */
    minval?: number;
    maxval?: number;
    step?: number;
    options?: any[];
    tooltip?: string;
    /** `group` and `inline` lay the dialog out; they carry no value. */
    group?: string;
    inline?: string;
    confirm?: boolean;
}
/** A `strategy()` / `indicator()` argument a host may override. */
export interface PropertyView {
    key: string;
    title: string;
    type: "float" | "integer" | "string";
    current: number | string;
    declared: number | string;
    /** The only values a string property accepts, for a dropdown. */
    options?: string[];
    /** A unit to show beside the control — "%", "ticks", "contracts". */
    unit?: string;
    minval?: number;
    /** Which block of TradingView's properties tab the row belongs to. */
    group?: string;
}
export interface Compiled {
    protocolVersion: number;
    engineVersion: typeof ENGINE_VERSION;
    meta: ScriptMeta | null;
    inputs: InputView[];
    /** Declaration arguments a host may override; empty for a study. */
    properties: PropertyView[];
    errors: EngineError[];
}
type SeriesType = "line" | "candle" | "marker" | "arrow" | "bgcolor" | "barcolor";
/**
 * One drawable point. `color` is present only where the script set a DIFFERENT
 * colour on that bar than the series default — `plot(close, color = close >
 * open ? green : red)` is ordinary Pine, and a per-series colour cannot express
 * it. A host that ignores the field still draws the right shape in the series
 * colour; one that reads it draws what TradingView draws.
 */
export type RenderPoint = {
    value: number;
    color?: string;
} | {
    open: number;
    high: number;
    low: number;
    close: number;
    color?: string;
} | {
    color: string;
} | null;
export interface RenderSeries {
    id: string;
    title: string;
    type: SeriesType;
    pane: "main" | "sub";
    timeframe?: string;
    color?: string;
    style?: string | number;
    linewidth?: number;
    /**
     * Where a marker sits: `abovebar`, `belowbar`, `top`, `bottom` or
     * `absolute` — `plotshape`'s own `location` argument. Absent for every
     * other series type. Without it a host cannot place a shape, because the
     * `value` of `plotshape(close > open)` is 1, not a price.
     */
    location?: string;
    /** `plotshape`/`plotchar` text, and its size, when the script set them. */
    text?: string;
    size?: string;
    /**
     * Colour of a marker's text. `plotshape`/`plotchar` `textcolor`, or
     * TradingView's default `color.blue` in the script's own palette when the
     * script gave none (TradingView drew plotshape text with no textcolor in
     * #2962FF on v5; OpenChartingView e2e/tradingview-drawings/page3.png).
     * Present on marker series only.
     */
    textcolor?: string;
    /**
     * The `offset` the script gave `plot`/`plotshape`/`plotchar`, in bars
     * (negative = left). Present only when it is non-zero.
     *
     * INFORMATIONAL: `data` is already shifted. The value computed on bar `n`
     * sits at index `n + offset`, so a negative offset leaves the last
     * |offset| entries null and a positive one extends `data` past the last
     * bar. A host draws `data[i]` at bar `i` and must not shift it again.
     */
    offset?: number;
    data: RenderPoint[];
}
export interface SimResult {
    protocolVersion: number;
    engineVersion: typeof ENGINE_VERSION;
    meta: ScriptMeta | null;
    barsProcessed: number;
    series: RenderSeries[];
    fills: Array<{
        plotId1: string;
        plotId2: string;
        color: string;
        title: string;
        /**
         * The fill's colour BAR BY BAR, present only when the script gave it
         * more than one.
         *
         * `fill(a, b, color = spanA > spanB ? green : red)` is how every
         * Ichimoku cloud is written, and a fill carrying one colour cannot
         * express it — the model reported whichever colour happened to come
         * first and the cloud drew in that one colour for the whole chart.
         * `null` at a bar means the fill is not drawn there.
         */
        colors?: Array<string | null>;
        /**
         * `fill(show_last = N)`: the fill covers only the last N bars. Already
         * applied to `colors`, where every earlier bar is `null`; present for
         * a host that wants the number.
         */
        showLast?: number;
        /**
         * The gradient overload, `fill(a, b, top_value, bottom_value, top_color,
         * bottom_color)`: a vertical gradient between the two plots, `top_color`
         * at the price `top_value` and `bottom_color` at `bottom_value`, each
         * bar's own. The arrays are per bar, `null` where the fill is not
         * drawn. `color` means nothing on a gradient fill.
         */
        gradient?: true;
        topValues?: Array<number | null>;
        bottomValues?: Array<number | null>;
        topColors?: Array<string | null>;
        bottomColors?: Array<string | null>;
    }>;
    trades: any[];
    /**
     * The position still OPEN at the last bar, which `trades` by definition
     * does not contain — it holds closed trades only. A strategy that is in
     * the market when the data ends has an entry a host should still draw.
     * `size` is 0 while flat.
     */
    position: Position;
    summary: {
        netProfit: number;
        closedTrades: number;
        winRate: number;
    } | null;
    /**
     * The full performance report, split all / long / short — the rows of
     * TradingView's performance summary tab. Null for a study.
     */
    performance: Performance | null;
    /**
     * Account value at every bar's close, which is what the overview tab
     * plots. Empty for a study.
     */
    equity: EquityPoint[];
    /**
     * Every `line`, `box`, `label`, `table`, `polyline` and `linefill` the
     * script created, in creation order, with the bar each was created on.
     *
     * A host draws these itself — they are objects with coordinates, not a
     * series with one value per bar, so they cannot be expressed as a
     * `RenderSeries`. `props` carries the drawing's own fields verbatim
     * (`x1`/`y1`/`x2`/`y2` for a line, `text`/`style`/`color` for a label).
     */
    drawings: Drawing[];
    /**
     * Everything the script wrote with `log.info` / `log.warning` /
     * `log.error`, each tagged with the bar and timestamp it was emitted on so
     * a host can align it to the chart.
     */
    logs: LogEntry[];
    /**
     * The `alert()` calls fired on realtime bars and the `alertcondition()`
     * calls whose condition was true (any bar; a host filters to the realtime
     * bar), in chart bar indices like `logs`. See `Session.currentAlerts` for the live read.
     */
    alerts: AlertEntry[];
    /** Every `alertcondition()` the script declares, fired or not, in source order, one per title. */
    alertConditions: AlertConditionDecl[];
    errors: EngineError[];
    /**
     * Arguments the script passed that this engine does not implement, and so
     * ignored, as `"function(parameter)"` -- `"fill(display)"`. Empty when the
     * run honoured everything it was given. A host can say so beside a result
     * that differs from TradingView's.
     */
    droppedArguments: string[];
    /**
     * `request.security` contexts this run built from the chart's own bars (`symbol@timeframe`), for want of
     * supplied candles. They start at the chart's first bar, so a script reading their history near it sees
     * `na` where supplied data would have values. Empty when every request had its data.
     */
    derivedRequests?: string[];
    /**
     * Things the host got wrong or left unsaid that change what the script
     * computed, in words a person can act on. Empty when there are none.
     * Today: the chart's timeframe and symbol were never set (`Session.setChart`),
     * and a `request.security` / `security_lower_tf` for data the host never
     * supplied (`Session.provideData`), one note per symbol and timeframe.
     */
    warnings: string[];
}
export interface RenderDelta {
    barIndex: number;
    time: number;
    provisional: true;
    series: Array<{
        id: string;
        value?: number;
        ohlc?: [number, number, number, number];
        color?: string;
    }>;
    /**
     * Alerts the latest execution of the forming bar fired (this tick only; a
     * tick re-runs the bar, so earlier ticks' alerts are not repeated), in chart
     * bar indices. `alert()` fires here only on a realtime tick.
     */
    alerts: AlertEntry[];
}
export interface Candle {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}
/** Options for `Session.runHistory`. */
export interface RunOptions {
    /**
     * Called as the run advances: `done` bars of `total` have been processed.
     * Roughly every 1% of the bars, and once more at the end. A callback that
     * throws is ignored: a host's progress display cannot fail the run. With
     * no callback the run does nothing extra.
     */
    onProgress?: (done: number, total: number) => void;
    /**
     * A realtime bar follows the candles given, as on a chart that has just loaded:
     * they all run as confirmed history and the last one is NOT `barstate.islast`.
     * The live bar is then run with `Session.tick(candle)`, where it is `islast`,
     * `isrealtime` and `isnew` on its first tick, and closed with `commit()`.
     *
     * `last_bar_index` is the live bar's index (the history length) from the first
     * bar on, and `last_bar_time` its open time. Pass that time as `{ time }` when
     * the live candle is known; otherwise it is the last candle's time plus the
     * spacing of the last two. Without this option the last candle is the last bar.
     */
    realtimeFollows?: boolean | {
        time?: number;
    };
}
/**
 * One column of TradingView's performance summary, which reports every figure
 * three times: over all trades, over the long ones and over the short ones.
 *
 * Where TradingView publishes a definition this follows it:
 *
 *   Profit factor   gross profit / gross loss
 *   Max drawdown    the largest peak-to-trough decline
 *   % profitable    winning trades / total closed trades
 *   Sharpe          (MR - RFR) / SD, MR the mean return over a monthly
 *                   trading period and RFR the `risk_free_rate` argument,
 *                   2% a year by default
 *
 * Sortino is the same ratio against downside deviation alone, which is the
 * only part of it TradingView states. A column's run-up and drawdown are
 * measured on the cumulative P&L of that column's trades, so the long column
 * answers "how deep did the long side go" rather than restating the whole
 * account's worst moment three times.
 */
export interface PerformanceStats {
    netProfit: number;
    netProfitPercent: number;
    grossProfit: number;
    grossLoss: number;
    maxRunup: number;
    maxDrawdown: number;
    maxRunupPercent: number;
    maxDrawdownPercent: number;
    profitFactor: number;
    commissionPaid: number;
    closedTrades: number;
    winningTrades: number;
    losingTrades: number;
    evenTrades: number;
    percentProfitable: number;
    avgTrade: number;
    avgWinningTrade: number;
    avgLosingTrade: number;
    ratioAvgWinAvgLoss: number;
    largestWinningTrade: number;
    largestLosingTrade: number;
    avgBarsInTrades: number;
    avgBarsInWinningTrades: number;
    avgBarsInLosingTrades: number;
}
export interface Performance {
    all: PerformanceStats;
    long: PerformanceStats;
    short: PerformanceStats;
    /** Figures that belong to the account rather than to a side of it. */
    initialCapital: number;
    openPL: number;
    openTrades: number;
    maxContractsHeld: number;
    buyHoldReturn: number;
    buyHoldReturnPercent: number;
    sharpeRatio: number;
    sortinoRatio: number;
}
/**
 * Sharpe and Sortino over the equity curve.
 *
 * TradingView states the ratio as `(MR - RFR) / SD` with MR "the average
 * return for a monthly trading period", so the curve is reduced to one
 * return per calendar month before anything is averaged. `risk_free_rate` is
 * an ANNUAL percentage — 2 by default — so a month's share of it is
 * `rate / 100 / 12`.
 *
 * Sortino replaces SD with the DOWNSIDE deviation — the same sum of squares,
 * but counting only the shortfall below zero, and still divided by every
 * month rather than by the losing ones. Fewer than two months of data leaves
 * both undefined rather than zero: a single return has no deviation to
 * divide by, and reporting 0 there would read as "no risk".
 *
 * Exported for its own tests. Reaching it through a strategy means finding a
 * fixture whose months are a mix of winners and losers, and the two divisors
 * agree exactly when they are not — so a test driven that way can pass with
 * either formula in place.
 */
export declare function riskRatios(curve: EquityPoint[], annualRatePercent: number): {
    sharpeRatio: number;
    sortinoRatio: number;
};
export declare function buildPerformance(ctx: Ctx): Performance | null;
export declare function buildRenderModel(ctx: Ctx, pad?: number): Omit<SimResult, "protocolVersion" | "engineVersion" | "errors" | "warnings">;
/**
 * What the host knows about the chart the script is running on, and the engine
 * cannot learn from OHLCV bars: its timeframe and the symbol's facts.
 *
 * `timeframe` is Pine's own spelling — "1", "5", "60", "240", "D", "W", "M",
 * "12M", "1S" — NOT a charting library's ("5m", "1H"). Everything else is
 * optional and falls back to the engine's defaults (see Context.provideSymbolInfo).
 */
export interface ChartSettings {
    symbol: string;
    timeframe: string;
    mintick?: number;
    type?: string;
    currency?: string;
    basecurrency?: string;
    description?: string;
    /** The exchange's IANA zone; `time(tf, session)` evaluates sessions in it. */
    timezone?: string;
    pointvalue?: number;
    session?: string;
    mincontract?: number;
    root?: string;
}
/** Message carried by `SimResult.warnings` when the host never called `setChart`. */
export declare const CHART_NOT_SET_WARNING = "chart not set: timeframe defaults to D and symbol to SYMBOL \u2014 call Session.setChart";
export declare class Session {
    private js;
    private meta;
    private inputValues;
    private propertyValues;
    private securities;
    private ctx;
    private exec;
    private profile;
    /** Pine Script version detected in the last compile(). */
    pineVersion: PineVersion;
    private chart;
    /**
     * Tell the engine which chart it is running on: the timeframe and the
     * symbol's facts. A host MUST call this — none of it can be derived from
     * bars, and scripts branch on it (`timeframe.period`, `syminfo.type`,
     * session windows in the exchange's `timezone`). It applies to the compile
     * dry run and every `runHistory`; call it again to change the chart.
     * Throws on a timeframe that is not in Pine's format.
     */
    setChart(chart: ChartSettings): void;
    /**
     * Transpile + validate; a 1-bar dry run on a throwaway context discovers inputs + metadata.
     *
     * `opts.libraries`: sources for the libraries the script imports, keyed by
     * `user/name/version` (see `requiredLibraries` for finding which). An
     * import with no source is a compile error naming the library.
     */
    compile(source: string, opts?: {
        libraries?: Readonly<Record<string, string>>;
    }): Compiled;
    setInputs(values: Record<string, any>): void;
    /**
     * Override `strategy()` declaration arguments — starting capital,
     * pyramiding — the way TradingView's properties panel does.
     *
     * Unlike `setInputs`, this cannot be applied to a run already in progress:
     * `cash` moves with the first fill, so it is seeded when the script
     * declares itself and never afterwards. The next `runHistory` picks it up.
     */
    /**
     * The chart's visible range, in bar open times (ms): what
     * `chart.left_visible_bar_time` and `chart.right_visible_bar_time` return.
     * Kept for every later `runHistory` and `tick`; `clearVisibleRange()` removes it.
     * Without one the first and last bar times answer, as before.
     */
    setVisibleRange(leftTimeMs: number, rightTimeMs: number): void;
    clearVisibleRange(): void;
    private visibleRange;
    setProperties(values: Record<string, any>): void;
    private currencyRates;
    /**
     * Supplies the daily conversion rate from one currency to another (what
     * `request.currency_rate(from, to)` answers), as `{ time, value }` samples
     * where `time` is the start of the day in ms. A strategy whose
     * `strategy(currency = to)` differs from `syminfo.currency` (= `from`)
     * books its closed trades at the rate in effect at the exit bar.
     */
    provideCurrencyRate(from: string, to: string, samples: Array<{
        time: number;
        value: number;
    }>): void;
    provideData(symbol: string, resolution: string, candles: SecurityCandle[]): void;
    /**
     * Full historical pass; returns the render model. Builds a FRESH context so
     * the sandbox's series references always match (ctx.reset() would re-create
     * the base series and orphan the sandbox bindings).
     */
    runHistory(candles: Candle[], opts?: RunOptions): SimResult;
    /**
     * The requests' `calc_bars_count` limits per data set, learned by a pass that found a request
     * changing the depth another had read; the next pass starts with them (see `Context.securityFirstBar`).
     */
    private seriesLimitSeed;
    /** One pass of `runHistory`; null when it must start over (see there). */
    private runHistoryOnce;
    /** Bars the last history run skipped (`calc_bars_count`): live output is offset by them. */
    private barOffset;
    /**
     * The result as it stands now, live bars included, in chart bar indices like
     * `runHistory`'s. Run errors are not carried: they were reported by the run.
     */
    render(): SimResult;
    /** The forming bar's latest tick, replayed by `commit()` when no final candle is given. */
    private lastTick;
    /**
     * Live tick on the forming bar (P3). Honors calc_on_every_tick.
     *
     * `loadPass: true` makes this the LOAD PASS, which TradingView runs when a chart loads with an
     * unconfirmed last bar: the forming bar is computed once as part of the history, with
     * `barstate.isrealtime` false, `isconfirmed` false, `isnew` true, `request.security` seeing only
     * the requested bars that have closed (not the forming one) and `barstate.islast` false inside
     * it. Ticks after it are the usual realtime executions (`isnew` false, forming bar, islast true).
     * Use it for the FIRST tick after `runHistory(bars, { realtimeFollows })`, to reproduce a frame
     * TradingView captured at load; it throws on any later tick. Default behaviour is unchanged.
     */
    tick(candle: Candle, opts?: {
        loadPass?: boolean;
    }): RenderDelta;
    /**
     * Close the forming bar. TradingView runs the script one more time as the bar
     * closes: a rollback re-execution on the bar's FINAL candle with
     * `barstate.isconfirmed` true and `isnew` false (rt-confirmed-v6/v5 probes).
     * `finalCandle` is that final OHLCV; without it the last tick's values are used
     * (a bar that never ticked gets no closing execution). A strategy with
     * calc_on_every_tick off executes only here, so this is its first execution
     * (`isnew` true) as well as its confirmed one.
     */
    commit(finalCandle?: Candle): {
        barIndex: number;
        alerts: AlertEntry[];
    };
    /**
     * How a host reads the alerts of the CURRENT realtime execution: the value
     * `tick()` returns as `delta.alerts` and `commit()` as `alerts` (the bar's
     * closing execution), or this call right after either. Chart bar indices,
     * `{bar, time, title, message, freq?}`. Only the latest execution of the
     * forming bar is listed; `render().alerts` holds every alert of the run.
     */
    currentAlerts(): AlertEntry[];
    private deltaForFormingBar;
}
/**
 * `let` declarations in the emitted JS as `var`, and nothing else.
 *
 * A scanner, not a regex: string literals, comments and template literals
 * (including code inside `${…}`) are tracked, and only a whole identifier
 * `let` in code is rewritten -- not `$let`, not `x.let`, not the "let it be"
 * in a script's or an inlined library's string.
 */
export declare function letToVar(js: string): string;
/** One-shot convenience: compile + runHistory. */
export declare function runScript(source: string, opts?: {
    candles: Candle[];
    inputs?: Record<string, any>;
    properties?: Record<string, any>;
    securities?: Array<{
        symbol: string;
        resolution: string;
        candles: SecurityCandle[];
    }>;
    /** Library sources by import path, as for `Session.compile`. */
    libraries?: Readonly<Record<string, string>>;
    /** The chart, as for `Session.setChart`. Without it the result carries a warning. */
    chart?: ChartSettings;
}): SimResult;
export {};
