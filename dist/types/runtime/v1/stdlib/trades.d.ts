/**
 * `strategy.opentrades.*` and `strategy.closedtrades.*` — the trade inspectors.
 *
 * SOURCING. From the manual's strategies page, these are indexed accessors:
 * `strategy.opentrades.entry_price(trade_num)` "returns the entry price of the
 * open trade at `trade_num`", and the `closedtrades` family answers the same
 * questions about trades that have already been closed. Trade numbers are
 * ZERO-BASED and count from the oldest.
 *
 * ── Why this is a file of its own ───────────────────────────────────────────
 *
 * `strategy.opentrades` is BOTH a number — how many trades are open — and the
 * root of these functions. `runtime/v1/stdlib/strategy.ts` is a namespace
 * module, so its exported `function opentrades(ctx)` already claims that key,
 * and TypeScript will not let one name be a function and an object literal in
 * one file.
 *
 * So the sub-members are declared here, in a non-namespace file whose exported
 * object is called `strategy`. The generator reads the object literal and emits
 * `strategy.opentrades.entry_price`; `createStdlib` then attaches those members
 * onto the getter function, which is the merge it already does for `log.info`
 * beside a flat `log`.
 *
 * ── What is a trade ─────────────────────────────────────────────────────────
 *
 * An open trade is one filled entry not yet fully closed (see ../openTrades),
 * so `strategy.opentrades` is the length of the list these functions index. A
 * partial close shrinks the oldest entry's size; it does not add a trade.
 * The excursions (`max_drawdown`, `max_runup`) are tracked for the position as
 * a whole, and every open trade reports that figure.
 */
import { Context } from "../context";
export declare const strategy: {
    opentrades: {
        /** The entry price of the open trade at `trade_num`. */
        entry_price: (ctx: Context, trade_num?: any) => number;
        /** The bar index on which the open trade at `trade_num` was entered. */
        entry_bar_index: (ctx: Context, trade_num?: any) => number;
        /** The order id that opened the trade at `trade_num`. */
        entry_id: (ctx: Context, trade_num?: any) => any;
        /** The trade's UNREALISED profit, in the strategy's currency. */
        profit: (ctx: Context, trade_num?: any) => number;
        /** The trade's direction as a signed size: positive long, negative short. */
        size: (ctx: Context, trade_num?: any) => number;
        /** The open position's largest adverse and favourable excursions so far. */
        max_drawdown: (ctx: Context, trade_num?: any) => number;
        max_runup: (ctx: Context, trade_num?: any) => number;
        /** Unrealised result as a percentage of the entry value. */
        profit_percent: (ctx: Context, trade_num?: any) => number;
        /** When the open trade began, UNIX ms. */
        entry_time: (ctx: Context, trade_num?: any) => number;
        /** Entry commission paid on the open trade. */
        commission: (ctx: Context, trade_num?: any) => number;
        /** The entry order's comment, which this engine does not record: na. */
        entry_comment: (_ctx: Context, _trade_num?: any) => any;
    };
    closedtrades: {
        /**
         * v6: the index of the oldest closed trade that has not been trimmed —
         * "0, representing the actual first trade in the simulation" until the
         * strategy has more than 9000. A v6-only name; see renames6.ts.
         * @getter
         */
        first_index: (ctx: Context) => number;
        /** The entry price of the closed trade at `trade_num`. */
        entry_price: (ctx: Context, trade_num?: any) => number;
        /** The exit price of the closed trade at `trade_num`. */
        exit_price: (ctx: Context, trade_num?: any) => number;
        /**
         * The order id that opened the closed trade at `trade_num`. `id` is the
         * CLOSING order's name, which is what this returned until TradingView's
         * log showed "L" where it read "Exit XL1".
         */
        entry_id: (ctx: Context, trade_num?: any) => any;
        /**
         * The id of the order that closed the trade at `trade_num`, or na when
         * there is no such trade — the string "NaN" passed `na()` as a value.
         */
        exit_id: (ctx: Context, trade_num?: any) => any;
        /** The comment of the order that closed the trade, or na when it had none. */
        exit_comment: (ctx: Context, trade_num?: any) => any;
        /** Commission paid on the trade's entry and exit, in the account currency. */
        commission: (ctx: Context, trade_num?: any) => number;
        /** The bar index the closed trade was entered on. */
        entry_bar_index: (ctx: Context, trade_num?: any) => number;
        /** The bar index the closed trade was exited on. */
        exit_bar_index: (ctx: Context, trade_num?: any) => number;
        /** The trade's REALISED profit, in the strategy's currency. */
        profit: (ctx: Context, trade_num?: any) => number;
        /** The trade's size as a signed number: positive long, negative short. */
        size: (ctx: Context, trade_num?: any) => number;
        /** The largest adverse excursion while the trade was open, in money. */
        max_drawdown: (ctx: Context, trade_num?: any) => number;
        /** The largest favourable excursion, in money. */
        max_runup: (ctx: Context, trade_num?: any) => number;
        /** The drawdown as a percentage of the trade's entry value. */
        max_drawdown_percent: (ctx: Context, trade_num?: any) => number;
        /** The run-up as a percentage of the trade's entry value. */
        max_runup_percent: (ctx: Context, trade_num?: any) => number;
        /** The trade's result as a percentage of its entry value. */
        profit_percent: (ctx: Context, trade_num?: any) => number;
        /** When the trade opened and closed, UNIX ms. */
        entry_time: (ctx: Context, trade_num?: any) => number;
        exit_time: (ctx: Context, trade_num?: any) => number;
        /** The entry order's comment, which this engine does not record: na. */
        entry_comment: (_ctx: Context, _trade_num?: any) => any;
    };
};
