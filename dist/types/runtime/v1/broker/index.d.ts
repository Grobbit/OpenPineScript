/**
 * runtime/v1/broker/index.ts
 *
 * One broker class per Pine version, each extending the one below it — the
 * same chain the transpilers use (`V2ToJsVisitor extends V1ToJsVisitor`, and
 * so on) and the same chain the version runtimes express as re-exports.
 *
 * ── Why four of these are empty ───────────────────────────────────────────
 *
 * Because TradingView changed nothing. The v2→v3, v3→v4 and v4→v5 migration
 * guides document no change to order fills, trade calculation or the broker
 * emulator; every strategy delta in them is compile-time API shape or a
 * general language rule, and all of those are already implemented in the
 * transpiler and the registry.
 *
 * An empty subclass is the same kind of statement `runtime/v3/index.ts` makes
 * by being one re-export line: it records that the question was asked and the
 * answer was "nothing", and it gives the next version-specific behaviour an
 * obvious place to land. Deleting them would save five lines and lose that.
 */
import type { Context } from "../context";
import { Broker } from "./Broker";
/**
 * The documented margin-call size, in contracts, or 0 when no call is due.
 * Pure, so the Strategies page's worked example can be checked against it
 * digit for digit. `cash` is Initial Capital + Net Profit; `size` is signed.
 */
export declare function marginCallSize(cash: number, size: number, avgPrice: number, price: number, ratio: number, minContract?: number): number;
/**
 * v1 to v5 share ONE broker, `Broker`. TradingView's own migration guides list
 * no fill, trade or emulator change between them:
 *   - https://www.tradingview.com/pine-script-docs/migration-guides/to-pine-version-3/
 *     no strategy or broker changes (the `security` lookahead default flips,
 *     which is profile data);
 *   - https://www.tradingview.com/pine-script-docs/migration-guides/to-pine-version-4/
 *     renamed built-ins and `na` typing only;
 *   - https://www.tradingview.com/pine-script-docs/migration-guides/to-pine-version-5/
 *     compile-time checks only: a `strategy.exit()` must use profit, limit,
 *     loss, stop or a trail pair; `strategy.long` cannot be passed to `when`;
 *     `long` became `direction`.
 * So these classes are empty on purpose: they record that the question was
 * asked and the answer was "nothing", and give a version-specific difference an
 * obvious place to land.
 */
export declare class V2Broker extends Broker {
    protected floorsToMinContract(): boolean;
    /** Sizing from the equity when the order was placed: Broker.sizesFromPlacedEquity. */
    protected sizesFromPlacedEquity(): boolean;
    protected sizesAtOrderPrice(): boolean;
}
export declare class V3Broker extends V2Broker {
    protected entryFixedAtPlacement(): boolean;
}
export declare class V4Broker extends V3Broker {
    protected sizesWithCommissionRoom(): boolean;
}
export declare class V5Broker extends V4Broker {
    /** A stop or limit already passed by the close fills at that close under `process_orders_on_close` (v5 and v6, _probes/pooc-stop-breach). */
    protected fillsBreachedExitAtClose(): boolean;
    /**
     * `strategy.risk.max_drawdown` on TradingView (v5, BINANCE:BTCUSDT 1h; dev-docs/tv-parity/
     * _probes/risk-drawdown/run-20261113-044227): the drawdown is measured on REALIZED equity
     * (cash: initial capital plus closed trades), not open equity.
     * A long held through a 3.1% open-equity drawdown (bar close 2026-01-18 23:00) was not closed
     * until its scheduled exit, and after the closed-trade drawdown passed 3% (trade 44) the
     * strategy never traded again. v6 inherits it (its broker takes v5's rules); no v1-v4 evidence.
     */
    protected drawdownEquity(): number;
    /**
     * "Entries exceeding available funds are blocked." An entry needs
     * `qty * price * marginRatio` of available funds: equity, less the margin
     * a same-direction position already ties up. An opposite position is about
     * to be closed by this entry, so it ties up nothing.
     *
     * The equity is the one the order was PLACED with (`strategy.equity` at the
     * placing bar's close), the price the one it fills at: TradingView probe triage
     * r6 s1strat/01 (v6 defaults, a 100%-of-equity reversal every 7 bars on
     * BINANCE:BTCUSDT 1h): on 2026-01-28 18:00 the short of 1.01649 at 90169.89
     * needed 91656.7915 against 91656.785 at 17:00's close and was refused, although
     * the equity at the fill (91656.7948) would have funded it. With this rule and the
     * fill-price margin call (checkMarginCall) all 1852 trades match.
     */
    protected admitsEntry(isLong: boolean, qty: number, price: number, placedEquity?: number): boolean;
    processPendingOrders(high: number, low: number): void;
    /**
     * The margin call, transcribed from the Strategies page ("Margin"):
     *
     *     Money Spent      = Quantity * Entry Price
     *     MVS              = Position Size * Current Price
     *     Open Profit      = MVS - Money Spent            (× -1 if short)
     *     Equity           = Initial Capital + Net Profit + Open Profit
     *     Margin           = MVS * Margin Ratio
     *     Available Funds  = Equity - Margin
     *     Loss             = Available Funds / Margin Ratio
     *     Cover Amount     = TRUNCATE(Loss / Current Price)
     *     Margin Call Size = Cover Amount * 4
     *
     * "if a strategy's available funds fall below the required margin" — that
     * is, Available Funds < 0 — the emulator "immediately liquidates" that size.
     *
     * ── Not documented, so chosen and stated ─────────────────────────────
     *
     *   Current Price   the bar's ADVERSE extreme — low for a long, high for a
     *                   short. The page never says which price; this is the
     *                   rule this engine's own `max_intraday_loss` check uses,
     *                   and the one that catches a call TradingView's intrabar
     *                   emulator would also see.
     *   Fill            at that price, as a market order (so slippage applies),
     *                   recorded under the id "Margin call".

     * These three want a TradingView-captured fixture before they are trusted
     * for numbers; the formula itself is the documented one and reproduces the
     * page's worked example exactly (see tests/v6/runtime/margin.test.ts).
     */
    protected checkMarginCall(high: number, low: number): void;
    /** Closes `qty` of the position at `price`, under the id "Margin call". */
    protected liquidate(qty: number, price: number): void;
}
/**
 * v6 — the first version whose broker differs.
 *
 * MG §"strategy.exit() evaluates parameter pairs": "When both absolute (limit,
 * stop) and relative (profit, loss) parameters are given, the absolute ones
 * always win" in v5; in v6 "both levels are evaluated, and the one the price
 * hits first is used". Price reaches whichever level is NEARER the entry first,
 * so that is the one kept:
 *
 *                     long          short
 *     take-profit     lower         higher       (favourable side)
 *     stop-loss       higher        lower        (adverse side)
 *     trail start     lower         higher       (favourable side)
 *
 * The guide's own example is the sharpest check: `profit = 0, loss = 0`
 * beside 2×ATR `limit`/`stop` exits immediately at the entry price in v6,
 * because a zero distance is nearer than any ATR.
 *
 * It also enforces MARGIN, which no earlier broker does — see the section
 * below.
 *
 * The guide's remaining strategy change, trimming beyond 9000 trades, is NOT
 * here: it changes what the per-trade accessors report, not what the broker
 * does, so it is profile data read by runtime/v1/stdlib/trades.ts.
 */
export declare class V6Broker extends V5Broker {
    /**
     * v6's pyr0, pyr3 and pooc logs are row for row those of v5, so it takes
     * the same rules. Only the trailing stop differs: v6's own golden
     * (harness_v6_strategy) has it follow the bar's highs intrabar.
     */
    /**
     * MG §"Excess orders are trimmed": past 9000 orders "v5 raises a runtime
     * error and halts" and v6 trims the oldest and continues
     * (https://www.tradingview.com/pine-script-docs/migration-guides/to-pine-version-6/).
     */
    protected haltsAtOrderLimit(): boolean;
    protected floorsToMinContract(): boolean;
    protected sizesWithCommissionRoom(): boolean;
    protected roundsCommissionTo8(): boolean;
    /** Market and limit entries are sized at their order price (see `Broker.sizesAtOrderPrice`). */
    protected sizesAtOrderPrice(): boolean;
    protected pairLevel(absolute: number, relative: number, isLong: boolean, favourable: boolean): number;
}
export { Broker } from "./Broker";
/**
 * This context's broker, built once and kept on the context.
 *
 * Memoised per context rather than per version, because the instance holds a
 * reference to its own context. It holds no trading state — that stays on the
 * context so the live-tick snapshot can keep cloning it (see Broker.ts) — so
 * rebuilding one would be harmless, just wasteful.
 */
export declare function brokerFor(ctx: Context): Broker;
