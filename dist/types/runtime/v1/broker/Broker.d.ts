/**
 * The broker for Pine v1 to v5. TradingView's migration guides list no strategy
 * or broker change between those versions: to-pine-version-3 and -4 have none,
 * and to-pine-version-5 lists compile-time checks only (https://www.tradingview.com/pine-script-docs/migration-guides/to-pine-version-3/,
 * .../to-pine-version-4/, .../to-pine-version-5/). It holds every rule
 * TradingView's own logs have shown, and V6Broker extends it, overriding only
 * what the v6 guide documents (https://www.tradingview.com/pine-script-docs/migration-guides/to-pine-version-6/).
 *
 *   rule                                                    v1–v5            v6               status
 *   per-entry closed trades, first in first out             yes              yes (same)       log-verified (pyr0, pyr3: v5 and v6 identical)
 *   strategy.close(id) takes its qty off the position FIFO  yes              yes (same)       log-verified (pyr3 phase d)
 *   an opposite strategy.order closes the oldest entry      yes              yes (same)       log-verified (pyr0 phase c)
 *   process_orders_on_close fills at the placing bar close  yes              yes (same)       log-verified (pooc)
 *   close(immediately) fills at the bar close, after script yes              yes (same)       log-verified (pyr0 g2, g4)
 *   strategy.exit once per entry, qty_percent of opened     yes              yes (same)       log-verified (v5 release_notes_04, v6 golden)
 *   two ledgers: an id's quantity apart from the trades    yes              yes (same)       log-verified (exit_mix a; pyr3 d). from_entry / close(id) draw on the id, the fill takes the OLDEST trades
 *   relative exit levels from each trade's own fill price   yes              yes (same)       log-verified (exit_mix a, e; reentry b: two L fills, each its own target)
 *   an exit with no from_entry is one order per entry id    yes              yes (same)       log-verified (exit_mix c, d). Each id has its own qty and its own trail
 *   one exit unit per trade, re-armed when the id re-enters yes              yes (same)       log-verified (reentry a, 5m and 1D: xa fills again for the second A)
 *   a bar's exits fill in price-path order, oldest trade    yes              yes (same)       log-verified (reentry c1-c4: limit first when the open is nearer the high, stop first when nearer the low)
 *   exit() before its entry exists has no effect that call  yes              yes (same)       log-verified (exit_order d1/d2 on AAPL 5m; reentry a; release_notes_04)
 *   trailing stop with offset 0 holds at its activation    yes              yes (same)       log-verified (v5 and v6 release_notes_04: fills at 4285.58, 4286.08); a nonzero offset follows intrabar (v6 harness_v6_strategy), the same rule for all
 *   margin_long / margin_short                              0, no checks     100, entries blocked, shorts called   log-verified for the block (v6 release_notes_04 at 100K capital); margin calls doc-only (MG "Default margin percentage")
 *   strategy.exit absolute vs relative pairs                absolute wins    nearer level wins     doc-only (MG "strategy.exit() evaluates parameter pairs")
 *   9000 orders                                             runtime error    oldest trimmed   doc-only (MG "Excess orders are trimmed")
 *   `when` argument                                         accepted         compile error    doc-only (MG "Removal of when parameter")
 *   calc_bars_count (security, security_lower_tf)           no effect        no effect        log-verified (harness_security_cbc, v5): accepted, never limits history
 *   entry commission charged at the fill                    yes              yes (same)       log-verified on v6 (harness_v6_strategy), applied to all: the guides document no difference
 */
/**
 * runtime/v1/broker/Broker.ts
 *
 * The broker emulator, as a class so a Pine version can extend it.
 *
 * ── Why a class, when four versions needed no such thing ──────────────────
 *
 * TradingView did not change the broker across v1-v5. The v2->v3, v3->v4 and
 * v4->v5 migration guides document no change to order fills, trade
 * calculation or the emulator: every strategy delta in them is compile-time
 * API shape (`strategy.exit()` must have an effect, named constants
 * mandatory, `long` renamed to `direction`) or a general language rule, and
 * each is already handled in the transpiler or the registry.
 *
 * v6 is the first version where the EMULATOR itself differs. `strategy.exit()`
 * now evaluates its relative and absolute parameters as a pair and takes
 * whichever level is expected to trigger first, where v5 always took the
 * absolute one; and the 9000-order cap trims the oldest orders instead of
 * halting the script. The same orders produce different fills depending on the
 * `//@version` line, which is what a subclass is for.
 *
 * ── State stays on the Context, and that is deliberate ────────────────────
 *
 * `Context` snapshots broker state for live-tick re-evaluation and restores it
 * with `structuredClone` (`RuntimeSnapshot`, ../context.ts). `structuredClone`
 * does not preserve prototypes: cloning an instance would return a plain
 * object with no methods, and the next call on the restored broker would throw
 * — on the live path, which the ordinary suite does not exercise on every run.
 *
 * So this class is BEHAVIOUR and the context keeps the DATA. The accessors
 * below still read `(ctx as any)._pendingExits` and friends, which is exactly
 * what the snapshot already clones by name.
 */
import type { Context } from "../context";
import { type PendingExit, type ExitUnit, type PendingEntry, type RiskState, type MarketOrder } from "../stdlib/strategy";
export declare class Broker {
    protected readonly ctx: Context;
    constructor(ctx: Context);
    /**
     * The broker's order sequence: every placement or modification of a pending entry, every
     * `strategy.exit` call and every fill takes the next number. Orders that fill at the same price
     * on the same tick fill in this order (see processBarOrders). Kept on the context; only the order
     * of the numbers matters, so a rolled-back tick leaving gaps is harmless.
     */
    protected nextSeq(): number;
    protected getPendingExits(): Map<string, PendingExit>;
    protected getPendingEntries(): Map<string, PendingEntry>;
    getRiskState(): RiskState;
    protected syncRiskState(): RiskState;
    /**
     * The equity `strategy.risk.max_drawdown` measures: open equity before v5, where nothing
     * contradicts it (see V5Broker for what TradingView does).
     */
    protected drawdownEquity(): number;
    protected checkRiskHalt(rs: RiskState): boolean;
    protected gated(when: any): boolean;
    order(id: string, dir: string, qty?: any, limit?: any, stop?: any, oca_name?: string, oca_type?: string, comment?: string, when?: any, alert_message?: string, obeysPyramiding?: boolean): void;
    /**
     * Whether a pending `strategy.entry` (limit or stop) is judged when the script places it,
     * as TradingView does, rather than when it fills. TradingView, v4, BINANCE:BTCUSDT 1h
     * (dev-docs/tv-parity/_probes/two-entries):
     *  - placed while flat, a long stop and a short stop that both fill on one bar: the second
     *    only closes the first trade (an order of 1 against a position of 1), it does not reverse;
     *  - placed while short 1 (pyramiding 1), the short stop never fills, before or after the long
     *    stop reverses the position on the same bar; the long stop is a reversal of 2.
     * The engine sized and admitted each at its fill, so both turned into full reversals
     * (Monthly Returns in PineScript Strategies: an extra reversal on 2026-01-12, and every
     * trade after it drifted).
     */
    protected entryFixedAtPlacement(): boolean;
    /**
     * Whether a percent_of_equity entry is sized from `strategy.equity` when the script placed
     * it (divided by its fill price), rather than from the equity at the fill. TradingView: a
     * short stop placed on a bar closing at 78288.27 with equity 986637.30 fills at 77500 as
     * 6.3654 at v2, v3, v4, v5 and v6 alike (dev-docs/tv-parity/_probes/reversal-sizing, runs
     * p_stopsize_v2, p_stopsize_v3, ss4-ss6). Overridden in V2Broker; later versions inherit.
     */
    protected sizesFromPlacedEquity(): boolean;
    /**
     * Fills the queued market orders at `price`: the open of the bar after the
     * one that placed them, or with `process_orders_on_close` the close of the
     * bar that did (see `Context.finalizeBar`).
     */
    fillMarketOrders(price?: number): void;
    /** Fills a queued `strategy.close` / `close_all` at `price`. */
    protected fillClose(o: MarketOrder, price: number): void;
    entry(id: string, direction: string, qty?: any, limit?: any, stop?: any, oca_name?: string, oca_type?: string, comment?: string, when?: any, alert_message?: string, overridePrice?: number, viaLimit?: boolean, exempt?: boolean, sizingPrice?: number, nets?: boolean, placedEquity?: number): boolean;
    /**
     * Whether `pyramiding` holds back an entry in this direction: the position
     * is already open the same way with as many entries as it allows.
     */
    protected pyramidingBlocks(isLong: boolean, exempt: boolean): boolean;
    /**
     * Whether a cash / percent-of-equity size is computed at the price the ORDER names rather
     * than the price it fills at: a market entry at the close of the bar that placed it, a
     * limit entry at its limit price even when it fills at a better open. TradingView v6,
     * AAPL 1D: dev-docs/tv-parity/_probes/sizing-price/run-20261113-043958 (market ps = qc,
     * floor(eq/close[1]); limit ps = ql, floor(eq/limit)). Only v6 has the evidence; V6Broker
     * turns it on, and moving the override to V5Broker (or here) widens it.
     */
    protected sizesAtOrderPrice(): boolean;
    /** `orderPrice` when sizing follows the order's price, else undefined (size at the fill price). */
    protected sizingPriceFor(orderPrice: number | undefined): number | undefined;
    /** The quantity an entry with no `qty` takes at `price`: `strategy.default_entry_qty`. */
    entryQtyAt(price: number): number;
    /**
     * TradingView floors an order's quantity to `syminfo.mincontract`, the
     * script's own variable staying as written. Only when the host supplied
     * the minimum: the context default (1) would floor fractional sizes to 0.
     */
    /**
     * Whether quantities are floored to `syminfo.mincontract`. TradingView evidence: v4
     * (Adaptive Momentum Test, floor to 0.00001), v5 (_probes/v5-sizing) and v6 (_probes/sizing). Overridden in
     * V2Broker (every later version inherits; v2 and v3: _probes/reversal-sizing).
     */
    protected floorsToMinContract(): boolean;
    /**
     * Whether a percent_of_equity size leaves room for the entry commission:
     * `equity * pct / (price * (1 + commission%))`. Evidence: v4 (_probes/version-scope/v4-sizing,
     * 30/30 trades), v5 (_probes/v5-sizing) and v6 (_probes/sizing). Overridden in V4Broker (v5, v6 inherit).
     */
    protected sizesWithCommissionRoom(): boolean;
    /**
     * Whether each fill's commission is rounded to 8 decimals. Evidence: v6 only
     * (_probes/sizing-precision); v4-sizing checks position sizes, not commission values.
     */
    protected roundsCommissionTo8(): boolean;
    protected floorToMinContract(qty: number): number;
    protected defaultQty(price: number, placedEquity?: number, alwaysPlaced?: boolean): number;
    close(id: string, when?: any, comment?: string, qty?: any, qty_percent?: any, alert_message?: string, immediately?: any): void;
    close_all(comment?: string, when?: any, alert_message?: string, immediately?: any): void;
    /**
     * Queues a close for the next bar's open -- see MarketOrder -- or, with
     * `immediately`, fills it now. strategy.close_all: "immediately (series
     * bool) If true, the closing order will be executed on the tick where it
     * has been placed, ignoring the strategy parameters that restrict the
     * order execution to the open of the next bar." On a historical bar the
     * tick that places it is the bar's close.
     */
    protected placeClose(order: MarketOrder, immediately: any): void;
    closeAt(comment: string, price: number, exitId?: string, exitComment?: string): void;
    cancel(id: string, when?: any): void;
    cancel_all(): void;
    exit(id: string, from_entry?: string, qty?: any, qty_percent?: any, profit?: any, limit?: any, loss?: any, stop?: any, trail_price?: any, trail_points?: any, trail_offset?: any, oca_name?: string, comment?: string, when?: any, alert_message?: string, comment_profit?: string, comment_loss?: string, comment_trailing?: string): void;
    /**
     * May an entry of `qty` at `price` be placed? A seam for V5Broker's margin
     * rule (`placedEquity`: strategy.equity when the order was placed); v1-v4
     * admit every entry, as they always have.
     */
    protected admitsEntry(_isLong: boolean, _qty: number, _price: number, _placedEquity?: number): boolean;
    /**
     * `strategy.netprofit`: the closed trades' profit, which already carries
     * each trade's commission. Summed as the trades close (`recordTrade`), in
     * the order a re-sum would add them, and rolled back with the snapshot.
     */
    netProfit(): number;
    /**
     * What `strategy.netprofit` reports: the closed trades' profit less the
     * open position's entry commission, charged when the entry FILLS, not when
     * the trade closes. TradingView's v6 log reads -12.0041896 the bar a 0.731
     * entry at 82108 fills, at 0.02% (conformance/v6/golden/harness_v6_strategy).
     * The migration guides document no difference between versions, so every
     * version has it. Only the accessor: `avg_trade` and `netprofit_percent`
     * are defined over closed trades, and stay on `netProfit`.
     */
    reportedNetProfit(): number;
    /**
     * The margin requirement for a side, as a ratio: 25% margin is 0.25, and
     * 0 when the script sets none. Enforced by V5Broker (v5, v6); read by
     * `strategy.margin_liquidation_price` too, so the two cannot disagree.
     */
    marginRatio(isLong: boolean): number;
    /**
     * Fills at the bar's close what is due there once the script has run: every
     * queued market order under `process_orders_on_close`, otherwise the
     * closes placed with `immediately`.
     */
    fillAtClose(): void;
    /**
     * Whether the strategy halts at its 9000th order (v4, v5) instead of
     * trimming the oldest (v6, which overrides this). Doc-only; see the table at the top of this file.
     */
    protected haltsAtOrderLimit(): boolean;
    /** One more order filled: past 9000 a pre-v6 strategy stops with a runtime error. */
    protected countOrder(): void;
    /** Whether market orders fill at the close of the bar that placed them. */
    fillsOnClose(): boolean;
    /**
     * One exit level, given as an absolute PRICE and/or a RELATIVE distance
     * (already converted to a price). Either may be NaN.
     *
     * v1–v5: "When both absolute (limit, stop) and relative (profit, loss)
     * parameters are given, the absolute ones always win" — the v6 migration
     * guide, describing v5. `favourable` and `isLong` are unused here; they are
     * what V6Broker needs to choose between the two instead.
     */
    protected pairLevel(absolute: number, relative: number, _isLong: boolean, _favourable: boolean): number;
    protected applyEntryOCA(entries: Map<string, PendingEntry>, filledOrder: PendingEntry, price: number): void;
    protected applyExitOCA(exits: Map<string, PendingExit>, filledExit: PendingExit): void;
    protected commissionFor(price: number, qty: number): number;
    protected slip(price: number, buying: boolean): number;
    protected recordTrade(t: {
        id: string;
        entryPrice: number;
        exitPrice: number;
        qty: number;
        pnl: number;
        direction: "long" | "short";
        exitId?: string;
        exitComment?: string;
        /** The entry this trade closes, where the broker tracks entries. */
        entry?: {
            id: string;
            bar: number;
            time: number;
            commission: number;
        };
        /** A further entry closed by the same order: a flat per-order fee was paid by the first. */
        sameOrder?: boolean;
    }): void;
    protected entryTimeOf(): number;
    protected toTick(price: number): number;
    /**
     * A price already on the tick, with the float noise `round(p / tick) * tick`
     * leaves (92.85 comes out 92.85000000000001) written off. The entry's own
     * fill price is what a closed trade reports, so it has to read as the price.
     */
    protected exactTick(price: number): number;
    protected levelToTick(level: number, above: boolean): number;
    protected fillPrice(level: number, open: number, worseIsHigher: boolean): number;
    protected livesYet(placedBar: number): boolean;
    /**
     * One step of `calc_on_order_fills`: fills the FIRST pending entry or exit
     * the rest of the bar's path reaches, and moves the cursor there. False
     * when nothing more is reached. Market orders are not handled here (they
     * fill at the cursor's price, see `Context.runBarWithFills`).
     */
    processIntrabarStep(): boolean;
    private pickIntrabar;
    processPendingOrders(high: number, low: number): void;
    /**
     * The risk checks that run before any order is matched: true when one of
     * them halted the strategy (and so ends the bar's order processing).
     */
    protected riskGate(rs: any, high: number, low: number): boolean;
    /** Matches the pending entries and exits against the whole bar. */
    protected processBarOrders(rs: any, high: number, low: number): void;
    /**
     * The pending exits' fills on this bar, in path order; only those reached before `before` (a position on
     * the bar's path) when it is finite: the exits of the position the bar started with that come before an
     * entry on the path fill first (see processBarOrders).
     */
    protected fillExitsOnPath(rs: any, high: number, low: number, whole: number[], openedAt: Map<string, number>, before: number): void;
    /**
     * Where along the bar's path each live exit unit of the open position is reached, in path order
     * (fillExitsOnPath). `skipTrails`: leave trailing exits out (they move their peak as they walk, so they
     * walk once, in the main pass).
     */
    protected collectExitHits(high: number, low: number, whole: number[], openedAt: Map<string, number>, skipTrails: boolean): Array<{
        exitId: string;
        exit: PendingExit;
        unit: ExitUnit;
        hit: {
            price: number;
            kind: string;
        };
        at: number;
    }>;
    /**
     * An entry that was pending when the exit was called gets its unit when
     * it fills, live from the bar after that call.
     */
    protected armExitUnits(exits: Map<string, PendingExit>): void;
    /**
     * Whether, under `process_orders_on_close`, a `strategy.exit` stop or limit that
     * the bar's close has already passed fills at that close, on the bar that placed it
     * (v5, v6). v4 and earlier are not probed: their orders wait for the next bar and fill
     * at its open.
     */
    protected fillsBreachedExitAtClose(): boolean;
    /**
     * The close-of-bar pass of `process_orders_on_close` for exits: a stop or limit whose
     * level the close is already beyond fills at the close, as the close's market fills do.
     * TradingView, a position entered at the close of every 20th bar and given a
     * `strategy.exit` already beyond the close on the next bar, 380 trades per run, every exit
     * on the bar that placed the order at that bar's close:
     *   v6: long stop, long limit, short stop, short limit (dev-docs/tv-parity/_probes/
     *       pooc-stop-breach/run-20261113);
     *   v5: long stop (same run), long limit, short stop, short limit (run-20261113-review).
     * An exit placed on the SAME bar as the entry is live at that close too: with the exit
     * issued right after the entry, already beyond the close, TradingView closes the trade at
     * the entry's own close, a zero-length trade, 380/380 for v5 long stop and long limit and
     * v6 long stop, long limit and short stop (run-20261113-review). That is why this pass has
     * no `livesYet` gate: at the close, an order placed on this bar counts.
     * Also a v6 strategy capture with a `strategy.exit` stop re-issued every bar: a bar whose
     * high lifted the stop well above its close closed every open entry at that close (with
     * the script's 2 ticks of slippage), after the same close had filled a scale-out market
     * order.
     *
     * An exit with a trailing stop (`trail_price` / `trail_points`) is left to the bar walk,
     * as before this pass existed: no capture shows how TradingView treats one at the close.
     */
    fillBreachedExitsAtClose(): void;
    /** Fills one exit unit at the level `hit` says the bar reached. */
    protected fillExitHit(rs: any, exits: Map<string, PendingExit>, exitId: string, pendingExit: PendingExit, unit: ExitUnit, hit: {
        price: number;
        kind: string;
    }, isLong: boolean): void;
    /**
     * Where the bar first reaches an exit's limit, stop or trailing stop,
     * walking the bar the way TradingView's broker emulator does: "if the
     * high is closer to the open than the low, open → high → low → close,
     * otherwise open → low → high → close". Used where the broker tracks
     * trades (every version).
     *
     * The order matters for a trailing stop more than for anything else. A
     * bar that opens at its high and falls through the activation level arms
     * the trail at the LOW; the high came before, so it cannot stop the
     * position out. Testing the bar's high against a trail armed by its low
     * exited a short TradingView kept (bar 220 of
     * conformance/v6/golden/harness_v6_strategy).
     *
     * Prices are mirrored for a short, so "up" is always the favourable side:
     * the limit above, the stops below. The trail's best price is carried
     * across bars in `trail_peak`, in real prices.
     *
     * Performance: `processPendingOrders` calls this once per exit, not once per
     * unit, for an exit with no relative levels (`profit`, `loss`) and no trail
     * (`trail_price`, `trail_points`), and gives every unit the one answer. That
     * holds only while, for such an exit, this reads nothing from `st` or `basis`
     * and leaves `st.trail_peak` as it found it (it writes back what it read,
     * NaN or the unit's own peak, which is no change). If this ever reads the
     * unit or `basis` there, update `levelsFixed` in `processPendingOrders`
     * together with it. Guarded by tests/v1/runtime/broker_exit_sharing.test.ts.
     */
    protected walkExit(ex: PendingExit, st: {
        trail_peak: number;
    }, basis: number, isLong: boolean, open: number, high: number, low: number, close: number, path?: number[]): {
        hit: {
            price: number;
            kind: "limit" | "stop" | "trail";
        } | null;
        at: number;
    };
    /**
     * Whether the exit already has a unit for trade `uid`. Performance: a scan
     * from the newest, where the live trade's unit is, instead of
     * `units.some` over the thousands a reversing strategy leaves behind.
     */
    protected hasUnit(units: ExitUnit[], uid: string | undefined): boolean;
    /**
     * How much the exit unit `unit` may sell: its trade's share (`qty`, else
     * `qty_percent` of what the trade opened, else all of it), less what the
     * unfilled units BEFORE it (exits in placement order, units in trade order)
     * have reserved on the same entry id, and never more than the id still owns.
     */
    protected reservedQty(exits: Map<string, PendingExit>, unit: ExitUnit): number;
    /** What the entry id still owns on the ledger; see `Position.ledger`. */
    protected openQty(id: string): number;
    /**
     * The price a relative level is measured from for an exit scoped to entry
     * `id`: the fill price of the oldest open trade with that id
     * (harness_strategy_exit_mix: `profit = 1` from_entry "B" exits at B's fill
     * plus one tick, not at the average). Several trades under one id are not
     * covered by the log; the oldest is a choice. With none open, the average.
     */
    protected basisPrice(id: string): number;
    /**
     * Closes `qty` of the position at `price` (already on the tick and
     * slipped), from the entries named `only` or else oldest first, and books
     * ONE TRADE PER ENTRY it consumes, at that entry's own price and with that
     * entry's own commission — TradingView's list of trades. What is left
     * re-averages: the position's price is the remaining entries'.
     */
    /**
     * `strategy(close_entries_rule = "ANY")`: an exit or close naming an entry closes THAT entry's
     * trades, not the oldest ones first (FIFO, the default). TradingView, a 4-entry pyramiding
     * strategy with "ANY": the exit of the entry opened 2026-11-18 23:00 closed it at 11-19 09:00
     * while the entries of 11-17 stayed open until 14:00 (FIFO closed 11-17 03:00 first).
     */
    protected closesNamedEntry(): boolean;
    protected closeEntries(qty: number, price: number, only: string | undefined, names: {
        id: string;
        exitId?: string;
        exitComment?: string;
        ledger?: string;
    }): void;
}
