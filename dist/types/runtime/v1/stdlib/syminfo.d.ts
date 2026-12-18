import { Context } from "../context";
export declare const syminfo: {
    /**
     * The dataset's symbol WITHOUT the exchange prefix — "AAPL".
     *
     * v4's spelling of the v1–v3 `ticker` variable, and implemented here rather
     * than aliased to it so that it stays a sibling of `prefix`: the two are one
     * split of one string.
     * @getter
     */
    ticker: (ctx: Context, symbol?: unknown) => string;
    /**
     * The full ticker identifier — "NASDAQ:AAPL".
     *
     * ── The conflation this ends ────────────────────────────────────────────
     *
     * Pine keeps FUNCTIONS and VARIABLES in separate namespaces, so v1–v4 spell
     * two different things `tickerid`:
     *
     *   tickerid                    the current chart's ticker id  (a VARIABLE)
     *   tickerid(prefix, ticker)    builds one from its parts      (a FUNCTION)
     *
     * v4 renamed only the variable — "The `ticker` and `tickerid` variables are
     * renamed to `syminfo.ticker` and `syminfo.tickerid` respectively" — and v5
     * renamed only the function, to `ticker.new`. This engine has one registry
     * key per name, so it had aliased `syminfo.tickerid` to the FUNCTION: 89
     * uses across TradingView's own v5 examples each read a function object
     * instead of a string, silently.
     * @getter
     */
    tickerid: (ctx: Context) => string;
    /**
     * The instrument's base currency — the LEFT half of a pair.
     * @getter
     */
    basecurrency: (ctx: Context) => string;
    /**
     * The currency the instrument's prices are quoted in.
     * @getter
     */
    currency: (ctx: Context) => string;
    /**
     * The instrument's description or extended name.
     * @getter
     */
    description: (ctx: Context) => string;
    /**
     * The smallest increment by which prices change.
     * @getter
     */
    mintick: (ctx: Context) => number;
    /**
     * The price multiplier for one contract.
     * @getter
     */
    pointvalue: (ctx: Context) => number;
    /**
     * The broker/exchange identifier — "NASDAQ" for "NASDAQ:AAPL".
     *
     * DERIVED from the ticker id rather than stored, so the two cannot
     * disagree: they are two readings of one string.
     * @getter
     */
    prefix: (ctx: Context, symbol?: unknown) => string;
    /**
     * The futures root code, or the plain ticker when the symbol is not one.
     *
     * The fallback is the manual's, not a convenience: "Otherwise, it stores
     * the same value as syminfo.ticker."
     * @getter
     */
    root: (ctx: Context) => string;
    /**
     * The dataset's session setting — "regular" or "extended".
     * @getter
     */
    session: (ctx: Context) => string;
    /**
     * The exchange time zone, in IANA format.
     *
     * ⚠ This engine does not SHIFT anything by it. ./time.ts evaluates every
     * calendar value in UTC and states the same divergence: a host that wants
     * agreement supplies bar timestamps already shifted. Reporting the zone
     * while ignoring it would be worse than reporting nothing, so it is said
     * here too.
     * @getter
     */
    timezone: (ctx: Context) => string;
    /**
     * The instrument's type — "stock", "futures", "crypto", "forex", …
     * @getter
     */
    type: (ctx: Context) => string;
    /**
     * "The number of minimum price ticks in one point" side of the mintick:
     * `syminfo.mintick = syminfo.minmove / syminfo.pricescale`. With the
     * host stating only the tick, minmove is 1 and pricescale its inverse.
     * @getter
     */
    pricescale: (ctx: Context) => number;
    /** @getter */
    minmove: (ctx: Context) => number;
    /**
     * Company and contract facts a host may know and this engine does not:
     * empty strings, and `na` for the expiry of a symbol that is not a future.
     * @getter
     */
    sector: (_ctx: Context) => string;
    /** @getter */
    industry: (_ctx: Context) => string;
    /** @getter */
    country: (_ctx: Context) => string;
    /** @getter */
    expiration_date: (_ctx: Context) => number;
    /**
     * What the symbol's volume counts: "base" (units of the base currency, as
     * a crypto pair's does), "quote", "tick", or "n/a" when unspecified.
     * @getter
     */
    volumetype: (ctx: Context) => string;
    /**
     * Company fundamentals and analyst figures: data a host may hold and this
     * engine does not, so `na`.
     * @getter
     */
    shares_outstanding_float: (_ctx: Context) => number;
    /** @getter */
    shares_outstanding_total: (_ctx: Context) => number;
    /** @getter */
    employees: (_ctx: Context) => number;
    /** @getter */
    shareholders: (_ctx: Context) => number;
    /** @getter */
    recommendations_buy: (_ctx: Context) => number;
    /** @getter */
    recommendations_buy_strong: (_ctx: Context) => number;
    /** @getter */
    recommendations_date: (_ctx: Context) => number;
    /** @getter */
    recommendations_hold: (_ctx: Context) => number;
    /** @getter */
    recommendations_sell: (_ctx: Context) => number;
    /** @getter */
    recommendations_sell_strong: (_ctx: Context) => number;
    /** @getter */
    recommendations_total: (_ctx: Context) => number;
    /** @getter */
    target_price_average: (_ctx: Context) => number;
    /** @getter */
    target_price_date: (_ctx: Context) => number;
    /** @getter */
    target_price_estimates: (_ctx: Context) => number;
    /** @getter */
    target_price_high: (_ctx: Context) => number;
    /** @getter */
    target_price_low: (_ctx: Context) => number;
    /** @getter */
    target_price_median: (_ctx: Context) => number;
};
