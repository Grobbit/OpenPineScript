import { Context } from "../context";
/**
 * `timestamp(...)` — a UNIX timestamp in milliseconds, in all three spellings.
 *
 * SOURCING. TradingView's `v5-concepts-time-20` demonstrates every one, and
 * annotates each with the zone it is read in:
 *
 *     timestamp("2021-01-01")                          // "in the UTC+0 time zone"
 *     timestamp(2021, 1, 1, 0, 0)                      // "in the exchange time zone"
 *     timestamp("America/New_York", 2021, 1, 1, 0, 0)  // in the named zone
 *     timestamp("UTC0", 2021, 1, 1, 0, 0)              // in "UTC0" (UTC+0)
 *
 * ── What this used to be ────────────────────────────────────────────────────
 *
 * Only the middle one, and always in UTC. The date-STRING form returned
 * `Date.UTC(Number("2021-01-01"), …)` — NaN — so `input.time(timestamp(
 * "2021-01-01"))` was `na` and every plot gated on it drew nothing. The
 * timezone form had no parameter to bind to, so the zone was dropped and the
 * answer came back in UTC, silently off by up to half a day.
 *
 * Declared at top level, not as a member of the `time` object: Pine spells this
 * as a global `timestamp(...)`, and the registry generator only hoists top-level
 * exports to unprefixed keys. As an object member it generated
 * "time.timestamp", which no Pine source can reach.
 *
 * The parameters are named for BOTH shapes, because the keyword form has to
 * bind: `timestamp(timezone = "UTC+4", year = 2021, …)` and
 * `timestamp(year = 2021, …)` are the same function. Which shape a positional
 * call is in is decided by whether the first argument is a string.
 *
 * @returns {number} UNIX timestamp in milliseconds, or na.
 */
export declare function timestamp(ctx: Context, timezone?: any, year?: any, month?: any, day?: any, hour?: any, minute?: any, second?: any, dateString?: any): number;
/**
 * `year` / `year(time, timezone)` — the four-digit year.
 * @getter
 * @returns {series int} The year of `time` in `timezone`.
 */
export declare function year(ctx: Context, time?: any, timezone?: any): number;
/**
 * `month` / `month(time, timezone)` — 1 for January, 12 for December.
 * @getter
 * @returns {series int} The month of `time` in `timezone`.
 */
export declare function month(ctx: Context, time?: any, timezone?: any): number;
/**
 * `dayofmonth` / `dayofmonth(time, timezone)` — 1 to 31.
 * @getter
 * @returns {series int} The day of the month of `time` in `timezone`.
 */
export declare function dayofmonth(ctx: Context, time?: any, timezone?: any): number;
/**
 * `dayofweek` / `dayofweek(time, timezone)` — Sunday is 1, Saturday is 7.
 * @getter
 * @returns {series int} The day of the week of `time` in `timezone`.
 */
export declare function dayofweek(ctx: Context, time?: any, timezone?: any): number;
/**
 * `hour` / `hour(time, timezone)` — 0 to 23.
 * @getter
 * @returns {series int} The hour of `time` in `timezone`.
 */
export declare function hour(ctx: Context, time?: any, timezone?: any): number;
/**
 * `minute` / `minute(time, timezone)` — 0 to 59.
 * @getter
 * @returns {series int} The minute of `time` in `timezone`.
 */
export declare function minute(ctx: Context, time?: any, timezone?: any): number;
/**
 * `second` / `second(time, timezone)` — 0 to 59.
 * @getter
 * @returns {series int} The second of `time` in `timezone`.
 */
export declare function second(ctx: Context, time?: any, timezone?: any): number;
/**
 * `weekofyear` / `weekofyear(time, timezone)` — the ISO week, 1 to 53.
 * @getter
 * @returns {series int} The week of the year of `time` in `timezone`.
 */
export declare function weekofyear(ctx: Context, time?: any, timezone?: any): number;
/**
 * `time(resolution)` / `time(resolution, session)`.
 *
 * With one argument, the current bar's UNIX time. With a session, the bar's
 * time when it falls INSIDE that session and `na` otherwise — which is how
 * pre-v4 scripts express "only trade the cash session".
 *
 * TIMEZONE. The session window, and its day mask, are evaluated in the
 * `timezone` argument when one is given, otherwise in the symbol's exchange
 * timezone (`ctx.timezone`, which a host sets with `Session.setChart`; "UTC"
 * until it does). Evidence: TradingView's Pine Logs for the ICT Silver Bullet
 * script (conformance/v5/parity/harness_ict_silver_bullet.BTCUSDT.5.csv) show
 * "0300-0400" in "America/New_York" opening at 07:00 UTC on 2026-10-05 (EDT,
 * UTC-4); evaluated in UTC it opened at 03:00. Daylight saving follows the
 * zone, so the same window opens at 08:00 UTC in winter. An unknown zone name
 * reads as UTC, as for `hour()` and the other calendar accessors.
 *
 * The `resolution` argument is accepted and ignored: honouring it means
 * re-aggregating the chart into that timeframe, which is the same missing
 * engine that blocks `heikinashi()`.
 *
 * ⚠ THE DEFAULT SESSION IS NOT APPLIED. Omitting `session` returns the bar
 * time unfiltered. TradingView instead applies the SYMBOL's session, and the
 * v4 → v5 guide records its literal fallback widening from `"23456"` (Mon-Fri)
 * to `"1234567"` (Sun-Sat) — a difference this engine therefore does not model.
 *
 * Applying either literal was tried and reverted. It needs the same exchange
 * calendar the timezone note above is missing, and Mon-Fri broke a published
 * script in the corpus outright: sunday.pine marks Sunday opens by testing
 * `dayofweek(time('D'))`, and a weekday mask makes that `na` on every bar it
 * exists to find. See the note in transpiler/common/profiles/index.ts.
 *
 * @returns {series float} The bar's UNIX time in ms, or na.
 */
export declare function time(ctx: any, _resolution?: any, session?: any, timezone?: any, bars_back?: any, timeframe_bars_back?: any): number;
/**
 * `time_close(resolution, session, timezone)` — the bar's CLOSING time.
 *
 * Added in Pine v4. Where `time` is the instant a bar opened, this is the
 * instant it closes, which is what a script needs to place a drawing at the
 * right-hand edge of the current bar rather than its left.
 *
 * It is derived from the chart's resolution rather than read from the data,
 * because the closing time of the bar being evaluated is the OPENING time of a
 * bar that has not arrived yet — on the last bar there is no next bar to read.
 *
 * `session` filters exactly as it does for `time()`, in the same timezone
 * (the `timezone` argument, else the exchange's).
 *
 * Marked `@getter` because Pine documents it as "both a variable and a
 * function": bare `time_close` must read as the current bar's closing time,
 * while `time_close("D")` still resolves through the ordinary call path. `time`
 * itself does not need the tag only because the runtime binds an `opsv2_time`
 * SERIES into the sandbox for the bare form to find; there is no such series
 * here, and without the tag `plot(time_close)` plotted the function object,
 * which reads as `na`.
 *
 * @getter
 * @returns {series float} The bar's closing UNIX time in ms, or na.
 */
export declare function time_close(ctx: any, resolution?: any, session?: any, timezone?: any, bars_back?: any, timeframe_bars_back?: any): number;
/**
 * `time_tradingday` — the start of the trading day the bar belongs to.
 *
 * Added in Pine v4 (February 2021): "the beginning time of the trading day the
 * current bar belongs to". The v5 manual states it as the 00:00 UTC start of
 * the last trading day in the bar's final session.
 *
 * With no exchange calendar this is UTC midnight of the bar's own day — exact
 * for a symbol whose session does not straddle midnight, and shifted for one
 * that does. Same limitation, and same remedy, as the rest of this file:
 * supply bar timestamps already shifted to the exchange timezone.
 *
 * @getter
 * @returns {series float} UNIX time of the trading day's start, in ms.
 */
export declare function time_tradingday(ctx: any): number;
