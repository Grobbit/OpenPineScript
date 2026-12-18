import type { Context } from "../context";
/**
 * strategy.ts - Backtesting Engine Logic
 *
 * Implements: entry, exit, order, close, cancel, pending order matching,
 * OCA groups (cancel / reduce / none), and strategy.risk.* circuit breakers.
 */
export declare const long = "long";
export declare const short = "short";
/**
 * strategy.commission.* — how `commission_value` is interpreted.
 *
 *     strategy("X", commission_type=strategy.commission.percent,
 *                   commission_value=0.1)
 *
 * Nested under `strategy`, not a top-level `commission` namespace — that is
 * where Pine puts it, and a top-level constant would leave
 * `strategy.commission.percent` undefined at runtime.
 */
export declare const commission: {
    /** A percentage of the position's cash value. */
    percent: string;
    /** A fixed amount per contract/share filled. */
    cash_per_contract: string;
    /** A fixed amount per order, regardless of size. */
    cash_per_order: string;
};
export declare const direction: {
    long: string;
    short: string;
    all: string;
};
export declare const oca: {
    cancel: string;
    reduce: string;
    none: string;
};
export interface PendingExit {
    id: string;
    from_entry: string;
    qty: number;
    qty_percent: number;
    /** Profit target, in PRICE. */
    limit: number;
    /** Stop loss, in PRICE. */
    stop: number;
    /** Profit target, in TICKS from the entry. */
    profit: number;
    /** Stop loss, in TICKS from the entry. */
    loss: number;
    /** Trailing-stop activation level, in PRICE. */
    trail_price: number;
    /** Trailing-stop activation offset, in TICKS from the entry. */
    trail_points: number;
    /** How far behind the extreme the trailing stop follows, in TICKS. */
    trail_offset: number;
    /** The best price seen since the trail armed, or NaN while it has not. */
    trail_peak: number;
    /** The bar this order was first registered on. See `livesYet`. */
    placedBar: number;
    oca_name: string;
    /** `comment`, and the three that replace it by how the exit filled. */
    comment?: string;
    comment_profit?: string;
    comment_loss?: string;
    comment_trailing?: string;
    /**
     * One unit per TRADE the exit applies to (the trades `from_entry` names, or
     * every trade): its own price to measure relative levels from, its own
     * trailing high-water mark, and whether it has filled. A script re-issues the
     * same `strategy.exit` every bar, and the units survive that. A trade filled
     * after the last call has no unit until the next call (or, for an entry
     * that was pending at the call, `arms`).
     */
    units?: ExitUnit[];
    /** Entry ids that had an order pending when the exit was called, and the bar of that first call. */
    arms?: Record<string, number>;
    /** When the script last called it, in the broker's order sequence (see `Broker.nextSeq`). */
    seq?: number;
}
/** One trade's share of a `strategy.exit`; see `PendingExit.units`. */
export interface ExitUnit {
    /** `OpenEntry.uid` of the trade. */
    uid: string;
    /** The trade's entry id: what `from_entry` and the id ledger speak of. */
    id: string;
    /** The trade's fill price: relative levels (`profit`, `loss`, `trail_points`) are measured from it. */
    basis: number;
    /** What the trade opened with: a `qty_percent` is a share of it. */
    opened: number;
    /** The bar the unit was created on; it is live from the next. */
    placedBar: number;
    trail_peak: number;
    filled: boolean;
    /** When the unit was created (the exit's call, or its trade's fill), in the broker's order sequence. */
    seq?: number;
}
export interface PendingEntry {
    id: string;
    dir: string;
    qty: number;
    limit: number;
    stop: number;
    /** The bar this order was first registered on. See `livesYet`. */
    placedBar: number;
    oca_name: string;
    oca_type: string;
    /** Placed by `strategy.order`, which `pyramiding` does not bind. */
    exempt?: boolean;
    /**
     * True when the position was flat or on the order's own side when the script last
     * placed it: it was not a reversal then, so a fill against a position another order
     * opened the other way since only nets that position (see `Broker.entryFixedAtPlacement`).
     */
    nets?: boolean;
    /** `strategy.equity` when the script last placed it (see `Broker.defaultQty`). */
    placedEquity?: number;
    /** The position size when the script last placed it: `nets` holds only while it is unchanged at the fill bar's start. */
    placedSize?: number;
    /** When the script last placed it, in the broker's order sequence (see `Broker.nextSeq`). */
    seq?: number;
}
export interface RiskState {
    max_intraday_loss: number;
    max_intraday_loss_type: string;
    max_intraday_filled_orders: number;
    max_drawdown: number;
    max_drawdown_type: string;
    max_cons_loss_days: number;
    max_position_size: number;
    allow_entry_in: string;
    start_equity: number;
    peak_equity: number;
    last_day: number;
    daily_filled_orders: number;
    cons_loss_days: number;
    prev_day_equity: number;
    last_settled_day: number;
    is_halted: boolean;
}
export declare const risk: {
    max_intraday_loss: (ctx: Context, value: any, type?: string) => void;
    max_intraday_filled_orders: (ctx: Context, count: any) => void;
    max_drawdown: (ctx: Context, value: any, type?: string) => void;
    max_cons_loss_days: (ctx: Context, count: any) => void;
    max_position_size: (ctx: Context, size: any) => void;
    allow_entry_in: (ctx: Context, dir: any) => void;
};
export declare function order(ctx: Context, id: string, dir: string, qty?: any, limit?: any, stop?: any, oca_name?: string, oca_type?: string, comment?: string, when?: any, alert_message?: string): void;
export declare function entry(ctx: Context, id: string, direction: string, qty?: any, limit?: any, stop?: any, oca_name?: string, oca_type?: string, comment?: string, when?: any, alert_message?: string): any;
export declare function close(ctx: Context, id: string, when?: any, comment?: string, qty?: any, qty_percent?: any, alert_message?: string, immediately?: any, disable_alert?: any): any;
export declare function close_all(ctx: Context, comment?: string, when?: any, alert_message?: string, immediately?: any, disable_alert?: any): any;
export declare function cancel(ctx: Context, id: string, when?: any): void;
export declare function cancel_all(ctx: Context): void;
export declare function exit(ctx: Context, id: string, from_entry?: string, qty?: any, qty_percent?: any, profit?: any, limit?: any, loss?: any, stop?: any, trail_price?: any, trail_points?: any, trail_offset?: any, oca_name?: string, comment?: string, when?: any, alert_message?: string, comment_profit?: string, comment_loss?: string, comment_trailing?: string): void;
export declare function processPendingOrders(ctx: Context, high: number, low: number): void;
export interface MarketOrder {
    kind: "entry" | "close";
    id: string;
    direction?: string;
    qty?: number;
    comment?: string;
    /** For a close: the entry it closes, or absent for the whole position. */
    entry?: string;
    /** For a close: `qty` / `qty_percent`, which limit how much of that entry goes. */
    qty_percent?: number;
    /** For an entry placed by `strategy.order`, which `pyramiding` does not bind. */
    exempt?: boolean;
    /** For an entry: the close of the bar that placed it, which sizes it (see `Broker.sizesAtOrderPrice`). */
    placedClose?: number;
    /** For an entry: `strategy.equity` when the script placed it (see `Broker.defaultQty`). */
    placedEquity?: number;
    /** For a close placed with `immediately`: it fills at the close of this bar, once the script has run. */
    atClose?: boolean;
}
/** @getter */
export declare function position_size(ctx: Context): number;
/** @getter */
export declare function opentrades(ctx: Context): number;
/**
 * `strategy.max_drawdown` / `max_drawdown_percent` follow TradingView's own
 * definition (realized-equity peak to intrabar trough, percent of that peak),
 * which is not the bar-close curve the run-up still reads. See
 * Context.maxEquityDrawdown for the evidence.
 */
/** @getter */
export declare function max_drawdown(ctx: Context): number;
/** @getter */
export declare function max_drawdown_percent(ctx: Context): number;
/** @getter */
export declare function max_runup(ctx: Context): number;
/** @getter */
export declare function max_runup_percent(ctx: Context): number;
/**
 * Converts between the strategy's account currency and the symbol's. One
 * currency runs here, so a value converts to itself.
 */
export declare function convert_to_symbol(value: any): number;
export declare function convert_to_account(value: any): number;
/**
 * `strategy.default_entry_qty(fill_price)` — the quantity a `strategy.entry`
 * with no `qty` would take at that price, by the script's default_qty_type.
 */
export declare function default_entry_qty(ctx: Context, fill_price: any): number;
/**
 * `strategy.margin_liquidation_price` — where the open position would be
 * margin-called: the price at which equity falls to the margin it requires,
 *
 *     cash + (price - entry) * size = |size| * price * margin
 *
 * solved for price. `na` when flat, when the side's margin is 0, and for a
 * long at 100% margin, which no price can call. TradingView's log has na on
 * every long and 82588.14 for a 1.209 short entered at 82387.95.
 *
 * @getter
 */
export declare function margin_liquidation_price(ctx: Context): number;
/** @getter */
export declare function equity(ctx: Context): number;
/**
 * `strategy.position_avg_price` — the average entry price of the OPEN position.
 *
 * `na` while flat rather than 0: a script that plots it should draw nothing
 * between trades, and zero would draw a line at the bottom of the chart.
 *
 * @getter
 */
export declare function position_avg_price(ctx: Context): number;
/**
 * `strategy.position_entry_name` — the entry id of the OPEN position, and ""
 * while flat.
 *
 * TradingView reads "Lng" while a position opened by `strategy.entry("Lng", …)`
 * is held, "Sht" for the short that reversed it, and "" after `close_all`; no
 * other value appeared (dev-docs/tv-parity/_probes/corpus98/
 * p6_v{4,5,6}_entry_name, 2026-11-14). With pyramiding the id is the FIRST
 * open entry's — `Position.entryId` — which was not probed.
 *
 * @getter
 */
export declare function position_entry_name(ctx: Context): string;
/**
 * `strategy.closedtrades` — how many trades have been closed.
 *
 * Also the root of the `strategy.closedtrades.*` accessors, which live in
 * ./trades.ts; see the note there for why the two cannot share a file.
 *
 * @getter
 */
export declare function closedtrades(ctx: Context): number;
/**
 * `strategy.netprofit` — total REALISED profit, in the strategy's currency.
 *
 * Realised only: an open position's paper gain is `strategy.openprofit`, and
 * the two together are what `strategy.equity` reports. Summed from the closed
 * trades rather than tracked incrementally, so it cannot drift from them.
 *
 * @getter
 */
export declare function netprofit(ctx: Context): number;
/**
 * `strategy.openprofit` — the UNREALISED profit of the open position.
 *
 * @getter
 */
export declare function openprofit(ctx: Context): number;
/**
 * `strategy.grossprofit` and `strategy.grossloss` — the two halves of
 * `netprofit`, both reported as POSITIVE numbers.
 *
 * @getter
 */
export declare function grossprofit(ctx: Context): number;
/**
 * `strategy.grossloss` also holds the entry commission the open position has paid, as `netprofit` does
 * (`Broker.reportedNetProfit`) and as the Strategy Tester's "Gross loss" does. TradingView probes
 * (triage r6 fin-strat, BINANCE:BTCUSDT 1h, 0.1% commission, one closed loser and one open long):
 * v5 plots grossloss 2689.968 = closed loss 2631.103 + open commission 58.866; v6 logs
 * grossloss = netprofit = -(closed loss + open fee), openprofit gross of fees.
 *
 * @getter
 */
export declare function grossloss(ctx: Context): number;
/**
 * `strategy.initial_capital` — the equity the strategy started with.
 *
 * @getter
 */
export declare function initial_capital(ctx: Context): number;
/**
 * `strategy.wintrades` / `strategy.losstrades` / `strategy.eventrades` — how
 * the closed trades came out.
 *
 * A trade that broke exactly even is neither a win nor a loss, which is why
 * there are three and not two: `wintrades + losstrades` does NOT have to equal
 * `closedtrades`, and a script that assumes it does misreports its win rate.
 *
 * @getter
 */
export declare function wintrades(ctx: Context): number;
/** @getter */
export declare function losstrades(ctx: Context): number;
/** @getter */
export declare function eventrades(ctx: Context): number;
/**
 * `strategy.avg_winning_trade` / `strategy.avg_losing_trade` — the mean result
 * of the winners and of the losers, both as POSITIVE amounts.
 *
 * `na` when there are none of that kind, not 0: a strategy that has never lost
 * has no average loss, and reporting zero would make a profit factor infinite
 * in one direction and meaningless in the other.
 *
 * @getter
 */
export declare function avg_winning_trade(ctx: Context): number;
/** @getter */
export declare function avg_losing_trade(ctx: Context): number;
/**
 * `strategy.avg_trade_percent` — the mean of each closed trade's result as a
 * percentage of what it cost to enter (entry price × size).
 * @getter
 */
export declare function avg_trade_percent(ctx: Context): number;
/**
 * `strategy.openprofit_percent` — the open position's unrealised result as a
 * percentage of the initial capital, as `netprofit_percent` is of realised.
 * @getter
 */
export declare function openprofit_percent(ctx: Context): number;
/** `strategy.avg_trade` — the mean result of ALL closed trades, signed. @getter */
export declare function avg_trade(ctx: Context): number;
/**
 * `strategy.netprofit_percent` — realised profit as a percentage of the
 * starting equity.
 *
 * @getter
 */
export declare function netprofit_percent(ctx: Context): number;
/** @getter */
export declare function grossprofit_percent(ctx: Context): number;
/** @getter */
export declare function grossloss_percent(ctx: Context): number;
/**
 * `strategy.account_currency` — the currency the strategy's results are in.
 *
 * Set by `strategy(..., currency = ...)`, and `currency.NONE` — the empty
 * string — when the script did not ask, which means the symbol's own currency.
 * A script pairs it with `request.currency_rate(syminfo.currency,
 * strategy.account_currency)` to convert position values.
 *
 * @getter
 */
export declare function account_currency(ctx: Context): string;
/** Size orders in contracts/shares — the default. */
export declare const fixed = "strategy.fixed";
/** Size orders as an amount of CASH in the strategy's currency. */
export declare const cash = "strategy.cash";
/** Size orders as a PERCENTAGE of available equity. */
export declare const percent_of_equity = "strategy.percent_of_equity";
export declare const __IS_NAMESPACE__ = true;
