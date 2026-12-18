import { Context } from "../context";
/**
 * Simple Moving Average
 * @returns series float
 */
export declare function sma(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * Exponential Moving Average
 * @returns series float
 */
export declare function ema(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * Rolling Moving Average (Used in RSI)
 * @returns series float
 */
export declare function rma(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * Weighted Moving Average
 * @returns series float
 */
export declare function wma(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * Volume Weighted Moving Average
 * @returns series float
 */
export declare function vwma(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * Symmetrically Weighted Moving Average
 * @returns series float
 */
export declare function swma(ctx: Context, sourceInput: any): number;
/**
 * TRIX Oscillator
 * @returns series float
 */
export declare function trix(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * Relative Strength Index
 * @returns series float
 */
export declare function rsi(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * Calculates MACD
 * @returns [series float, series float, series float]
 */
export declare function macd(ctx: Context, sourceInput: any, fastLenInput: any, slowLenInput: any, sigLenInput: any): [number, number, number];
/**
 * Momentum
 * @returns series float
 */
export declare function mom(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * Bollinger Bands
 * @returns [series float, series float, series float]
 */
export declare function bb(ctx: Context, sourceInput: any, lengthInput: any, multInput: any): [number, number, number];
/**
 * Commodity Channel Index
 * @returns series float
 */
export declare function cci(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * Cross
 * @returns bool
 */
export declare function cross(ctx: Context, xInput: any, yInput: any): boolean;
/**
 * Crossover
 * @returns bool
 */
export declare function crossover(ctx: Context, xInput: any, yInput: any): boolean;
/**
 * Crossunder
 * @returns bool
 */
export declare function crossunder(ctx: Context, xInput: any, yInput: any): boolean;
/**
 * Highest value in window.
 *
 * Pine has TWO forms: `highest(source, length)` and `highest(length)`, where the
 * one-argument form defaults its source to `high`. The short form is the one
 * published breakout strategies actually use (`highest(enter_fast)`), and
 * without it `length` arrived undefined and every bar was NaN.
 *
 * @returns series float
 */
export declare function highest(ctx: Context, source: any, length?: any): number;
/**
 * Lowest value in window.
 *
 * As with highest(), the one-argument form `lowest(length)` defaults its source
 * to `low`.
 *
 * @returns series float
 */
export declare function lowest(ctx: Context, source: any, length?: any): number;
/**
 * Offset to highest value
 * @returns series int
 */
export declare function highestbars(ctx: Context, source: any, length?: any): number;
/**
 * Offset to lowest value
 * @returns series int
 */
export declare function lowestbars(ctx: Context, source: any, length?: any): number;
/**
 * Stochastic
 * @returns series float
 */
export declare function stoch(ctx: Context, sourceInput: any, highInput: any, lowInput: any, lengthInput: any): number;
/**
 * valuewhen: Returns the value of 'source' when 'condition' was true on the nth occurrence.
 * @returns series float
 */
export declare function valuewhen(ctx: Context, conditionInput: any, sourceInput: any, occurrenceInput: any): number;
/**
 * barssince: Returns the number of bars since the condition last evaluated to true.
 * @returns series int
 */
export declare function barssince(ctx: Context, conditionInput: any): number;
/**
 * atr: Average True Range (requires contextual high/low/close data)
 * @returns series float
 */
export declare function atr(ctx: Context, lengthInput: any): number;
/**
 * `ta.vwap(source)` — Volume Weighted Average Price.
 *
 * The accumulation restarts at the beginning of every SESSION; it is not
 * cumulative over the chart. That is the whole character of the indicator, and
 * getting it wrong is invisible on a short export and badly wrong on a long
 * one — the old sessionless version drifted further from TradingView the more
 * history it was given.
 *
 * On a daily or higher timeframe every bar is its own session, so this returns
 * `source` unchanged. That is not a degenerate case to work around: TradingView
 * does the same, exactly, on all 2,475 daily bars of
 * conformance/v5/golden/harness_state.BTCUSDT.1D.log. VWAP is an intraday
 * indicator, and on a daily chart there is nothing for it to average.
 *
 * ../sessions.ts owns the boundary, shared with `session.isfirstbar`.
 *
 * Also the bare variable `vwap` / `ta.vwap` (hlc3 as the source): a getter, as `ta.tr` is both.
 *
 * @getter
 * @returns series float
 */
export declare function vwap(ctx: Context, sourceInput: any, anchor?: any, stdev_mult?: any): number | number[];
/**
 * linreg: Linear Regression Curve
 * @returns series float
 */
export declare function linreg(ctx: Context, sourceInput: any, lengthInput: any, offsetInput?: any): number;
/**
 * `ta.sar(start, inc, max)` — Parabolic SAR.
 *
 * This follows the `pine_sar` reference implementation published alongside
 * `ta.sar` in TradingView's Pine Script reference manual, step for step. It is
 * not the textbook Wilder algorithm, and the differences are not cosmetic —
 * each of the four below moved the output on real data, and all four together
 * reproduce TradingView's own values on 2,475 BTCUSDT daily bars to 1e-6 with
 * no exceptions (conformance/v5/golden/harness_state.BTCUSDT.1D.log):
 *
 *   - It returns `na` on bar 0 and SEEDS on bar 1, using `close > close[1]` to
 *     pick the initial direction. A bar-0 seed puts every later value one bar
 *     early for the whole chart.
 *   - The parabola advances BEFORE the stop is tested, so the reversal test
 *     sees this bar's advanced stop rather than the previous bar's.
 *   - On reversal the new stop is `max(high, maxMin)` (or `min(low, maxMin)`),
 *     which can pick the CURRENT bar's extreme rather than the trend's.
 *   - The acceleration factor and extreme point are frozen on the bar a trend
 *     begins — `isFirstTrendBar` — so a reversal bar never also bumps `af`.
 *
 * The closing clamp keeps the stop out of the previous two bars' range. Note
 * it is `low[1]`/`low[2]`, NOT Wilder's `low`/`low[1]`: clamping against the
 * current bar suppresses reversals TradingView takes (it first diverged at bar
 * 263 of that export).
 *
 * @returns series float
 */
export declare function sar(ctx: Context, startInput: any, incInput: any, maxInput: any): number;
/**
 * cum: Cumulative sum of source over all bars.
 * @returns series float
 */
export declare function cum(ctx: Context, sourceInput: any): number;
/**
 * roc: Rate of Change. 100 * (source - source[length]) / source[length]
 * @returns series float
 */
export declare function roc(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * change: Difference between current value and value N bars ago.
 * @returns series float
 */
export declare function change(ctx: Context, sourceInput: any, lengthInput?: any): number;
/**
 * falling: True if source has been falling (decreasing) for `length` consecutive bars.
 * @returns series bool
 */
export declare function falling(ctx: Context, sourceInput: any, lengthInput: any): boolean;
/**
 * rising: True if source has been rising (increasing) for `length` consecutive bars.
 * @returns series bool
 */
export declare function rising(ctx: Context, sourceInput: any, lengthInput: any): boolean;
/**
 * dev: Deviation. Mean absolute deviation of source over length bars.
 * @returns series float
 */
export declare function dev(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * variance: Variance of source over length bars.
 * @returns series float
 */
export declare function variance(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * stdev: Standard Deviation of source over length bars.
 * @returns series float
 */
export declare function stdev(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * correlation: Pearson correlation coefficient between two series over length bars.
 * @returns series float
 */
export declare function correlation(ctx: Context, source1Input: any, source2Input: any, lengthInput: any): number;
/**
 * percentrank: Percent rank. Percentage of past `length` values that are <= current value.
 * @returns series float
 */
export declare function percentrank(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * wpr: Williams %R
 * @returns series float
 */
export declare function wpr(ctx: Context, lengthInput: any): number;
/**
 * mfi: Money Flow Index
 * @returns series float
 */
export declare function mfi(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * alma: Arnaud Legoux Moving Average
 * @returns series float
 */
export declare function alma(ctx: Context, sourceInput: any, lengthInput: any, offsetInput?: any, sigmaInput?: any): number;
/**
 * cog: Center of Gravity oscillator
 * @returns series float
 */
export declare function cog(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * tsi: True Strength Index
 * @returns series float
 */
export declare function tsi(ctx: Context, sourceInput: any, longLenInput: any, shortLenInput: any): number;
/**
 * pivothigh: Pivot High. Returns the value of the pivot high point, NaN otherwise.
 * Looks for a high that is higher than `leftbars` bars to the left and `rightbars` bars to the right.
 * @returns series float
 */
export declare function pivothigh(ctx: Context, sourceInput: any, leftbarsInput: any, rightbarsInput: any): number;
/**
 * pivotlow: Pivot Low. Returns the value of the pivot low point, NaN otherwise.
 * @returns series float
 */
export declare function pivotlow(ctx: Context, sourceInput: any, leftbarsInput: any, rightbarsInput: any): number;
/**
 * `tr` / `ta.tr` — True Range, as a VARIABLE.
 *
 * A getter, because a script reads it by name:
 *
 *     trBalance := trBalance + sign(tr - tr[_i])
 *
 * is TradingView's own `v4-debugging-11`, and `tr` there is a series, not a
 * function. Registered without `@getter` it emitted the FUNCTION OBJECT, so
 * `tr - tr[5]` was arithmetic on a function and every bar of the plot was na —
 * with no diagnostic, because a built-in that exists is not an undeclared read.
 *
 * The one-argument call form `ta.tr(handle_na)` is a separate question. Nothing
 * in the manual or the release notes states what `handle_na` does, and no
 * script in the corpus passes it, so no parameter is offered rather than one
 * that guesses.
 *
 * @getter
 * @returns {series float} The bar's true range.
 */
export declare function tr(ctx: Context, handle_na?: any): number;
/**
 * `accdist` / `ta.accdist` — Accumulation/Distribution.
 * @getter
 * @returns {series float} cum(close == high and close == low or high == low ? 0 : ((2 * close - low - high) / (high - low)) * volume)
 */
export declare function accdist(ctx: Context): number;
/**
 * `iii` / `ta.iii` — Intraday Intensity Index. Not cumulative, and na on a bar with no range.
 * @getter
 * @returns {series float} (2 * close - high - low) / (high - low) * volume
 */
export declare function iii(ctx: Context): number;
/**
 * `nvi` / `ta.nvi` — Negative Volume Index. Starts at 1.
 * @getter
 * @returns {series float} The index, moved by the close's percentage change on bars whose volume fell.
 */
export declare function nvi(ctx: Context): number;
/**
 * `obv` / `ta.obv` — On Balance Volume.
 * @getter
 * @returns {series float} cum(sign(change(close)) * volume)
 */
export declare function obv(ctx: Context): number;
/**
 * `pvi` / `ta.pvi` — Positive Volume Index. Starts at 1.
 * @getter
 * @returns {series float} The index, moved by the close's percentage change on bars whose volume rose.
 */
export declare function pvi(ctx: Context): number;
/**
 * `pvt` / `ta.pvt` — Price-Volume Trend.
 * @getter
 * @returns {series float} cum(change(close) / close[1] * volume)
 */
export declare function pvt(ctx: Context): number;
/**
 * `wad` / `ta.wad` — Williams Accumulation/Distribution.
 * @getter
 * @returns {series float} cum of close - min(low, close[1]) on up bars, close - max(high, close[1]) on down bars
 */
export declare function wad(ctx: Context): number;
/**
 * `wvad` / `ta.wvad` — Williams Variable Accumulation/Distribution. Not cumulative.
 * @getter
 * @returns {series float} (close - open) / (high - low) * volume
 */
export declare function wvad(ctx: Context): number;
/**
 * sum: Rolling sum of source over length bars. (Equivalent to sma * length.)
 * @returns series float
 */
export declare function sum(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * fixnan: Replaces NaN with the last non-NaN value (per call site).
 * @returns series float
 */
export declare function fixnan(ctx: Context, xInput: any): number;
/**
 * percentile_nearest_rank: the value at `percentage` percentile of the last
 * `length` values, using the nearest-rank method (no interpolation).
 *
 * Nearest rank is `ceil(P/100 * N)` over the ASCENDING sample, so the result is
 * always one of the observed values — which is what distinguishes it from
 * percentile_linear_interpolation.
 *
 * @returns series float
 */
export declare function percentile_nearest_rank(ctx: Context, sourceInput: any, lengthInput: any, percentageInput: any): number;
/**
 * percentile_linear_interpolation: the value at `percentage` percentile of the
 * last `length` values, interpolating between the two straddling samples
 * (rank p/100 * n - 0.5, 0-based over the sorted window, clamped to it).
 *
 * @returns series float
 */
export declare function percentile_linear_interpolation(ctx: Context, sourceInput: any, lengthInput: any, percentageInput: any): number;
/**
 * bbw: Bollinger Bands Width — the bands' span as a fraction of the basis.
 *
 *   (basis + mult*stdev - (basis - mult*stdev)) / basis  =  2*mult*stdev / sma
 *
 * @returns series float
 */
export declare function bbw(ctx: Context, sourceInput: any, lengthInput: any, multInput: any): number;
/**
 * kc: Keltner Channels — [basis, upper, lower].
 *
 * The basis is an EMA of the source; the band width is an EMA of the bar's
 * range. `useTrueRange` chooses which range: the true range (the default, and
 * what makes the channel gap-aware) or the plain high-low span.
 *
 * @returns [float, float, float]
 */
export declare function kc(ctx: Context, sourceInput: any, lengthInput: any, multInput: any, useTrueRangeInput?: any): [number, number, number];
/**
 * kcw: Keltner Channels Width — the channel span over its basis.
 * @returns series float
 */
export declare function kcw(ctx: Context, sourceInput: any, lengthInput: any, multInput: any, useTrueRangeInput?: any): number;
/**
 * hma: Hull Moving Average.
 *
 *   wma(2 * wma(src, len/2) - wma(src, len), floor(sqrt(len)))
 *
 * The published definition says round(sqrt(len)); TradingView's own hma floors it
 * (v4, v5 and v6, lengths 8 and 21: floor exact, round off by 1e-2).
 *
 * The doubled short WMA minus the long one is what removes the lag; the final
 * smoothing over sqrt(len) is what removes the noise that leaves behind.
 *
 * @returns series float
 */
export declare function hma(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * cmo: Chande Momentum Oscillator.
 *
 *   100 * (sum(gains) - sum(losses)) / (sum(gains) + sum(losses))
 *
 * Unlike RSI, the sums are plain rolling sums rather than Wilder-smoothed, so
 * the result reacts faster and swings the full -100..100.
 *
 * @returns series float
 */
export declare function cmo(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * dmi: Directional Movement Index — [+DI, -DI, ADX].
 *
 * Transcribed from the reference implementation in TradingView's v5 manual
 * rather than from a textbook: the +DM/-DM tie-breaks ("strictly greater than
 * the other AND positive") and the zero-sum guard in ADX are exactly where
 * published variants disagree with each other.
 *
 * @returns [float, float, float]
 */
export declare function dmi(ctx: Context, diLengthInput: any, adxSmoothingInput: any): [number, number, number];
/**
 * supertrend: [supertrend, direction].
 *
 * `direction` is -1 while the trend is up (the line sits below price) and 1
 * while it is down. That sign convention is TradingView's and reads backwards
 * to most people, so it is worth stating: a script testing `direction < 0` is
 * testing for an UPTREND.
 *
 * The bands RATCHET — each one may only tighten toward price until price
 * crosses it — which is the whole behaviour of the indicator and the reason it
 * cannot be composed from the smoothers alone.
 *
 * @returns [float, float]
 */
export declare function supertrend(ctx: Context, factorInput: any, atrPeriodInput: any): [number, number];
/**
 * range: the span of `source` over `length` bars — highest minus lowest.
 * @returns series float
 */
export declare function range(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * median: the middle value of the last `length` samples.
 *
 * `na` until the window is full, matching every other windowed function here —
 * a median over three of the twenty bars requested is not a median over twenty.
 *
 * @returns series float
 */
export declare function median(ctx: Context, sourceInput: any, lengthInput: any): number;
/**
 * mode: the most frequent value of the last `length` samples.
 *
 * Ties go to the SMALLEST value, which is what TradingView documents. Without
 * that rule the answer would depend on iteration order, and two runs of the
 * same script could differ.
 *
 * @returns series float
 */
export declare function mode(ctx: Context, sourceInput: any, lengthInput: any): number;
