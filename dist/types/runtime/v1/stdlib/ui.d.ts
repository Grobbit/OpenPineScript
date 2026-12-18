/**
 * runtime/v1/stdlib/ui.ts
 * Implements "Full" Plotting Support (Colors, Styles, Shapes, Fills)
 */
import { Context } from "../context";
export declare const color_red = "#FF5252";
export declare const color_green = "#4CAF50";
export declare const color_blue = "#2196F3";
export declare const color_orange = "#FF9800";
export declare const color_teal = "#009688";
export declare const color_navy = "#3F51B5";
export declare const color_white = "#FFFFFF";
export declare const color_black = "#000000";
export declare const color_gray = "#9E9E9E";
export declare const color_purple = "#9C27B0";
export declare function plot(ctx: Context, series: number, title?: string, color?: string, linewidth?: number, style?: number, transp?: any, trackprice?: any, histbase?: any, offset?: any, join?: any, editable?: any, show_last?: any, display?: any, format?: any, precision?: any, force_overlay?: any, linestyle?: any): string;
export declare function plotshape(ctx: Context, series: boolean | number, title?: string, style?: string, location?: string, color?: string, transp?: any, offset?: any, text?: any, textcolor?: any, editable?: any, size?: any, show_last?: any, display?: any, format?: any, precision?: any, force_overlay?: any): void;
export declare function plotchar(ctx: Context, series: boolean | number, title?: string, char?: string, location?: string, color?: string, transp?: any, offset?: any, text?: any, textcolor?: any, editable?: any, size?: any, show_last?: any, display?: any, format?: any, precision?: any, force_overlay?: any): void;
export declare function hline(ctx: Context, price: number, title?: string, color?: string, linestyle?: number, linewidth?: number, editable?: any, display?: any, force_overlay?: any): string;
export declare function plotbar(ctx: Context, open: number, high: number, low: number, close: number, title?: string, color?: string, transp?: any, editable?: any, show_last?: any, display?: any, format?: any, precision?: any, force_overlay?: any): void;
export declare function plotcandle(ctx: Context, open: number, high: number, low: number, close: number, title?: string, color?: string, transp?: any, wickcolor?: any, editable?: any, show_last?: any, bordercolor?: any, display?: any, format?: any, precision?: any, force_overlay?: any): void;
export declare function plotarrow(ctx: Context, series: number, title?: string, colorup?: string, colordown?: string, _minheight?: number, _maxheight?: number): void;
export declare function bgcolor(ctx: Context, color: string, transp?: number, offset?: any, editable?: any, show_last?: any, title?: any, display?: any, force_overlay?: any): void;
export declare function barcolor(ctx: Context, color: string, offset?: any, editable?: any, show_last?: any, title?: any, display?: any): void;
export declare function fill(ctx: Context, plot1: string, plot2: string, color?: string, title?: string, editable?: boolean, fillgaps?: boolean, transp?: any, display?: any, force_overlay?: any, show_last?: any, top_value?: any, bottom_value?: any, top_color?: any, bottom_color?: any): void;
export declare const line = "line";
export declare const histogram = "histogram";
export declare const columns = "columns";
export declare const circles = "circles";
export declare const areabr = "areabr";
export declare const linebr = "linebr";
export declare const stepline = "stepline";
export declare const area = "area";
export declare const dotted = "dotted";
export declare const dashed = "dashed";
export declare const solid = "solid";
export declare const location: {
    abovebar: string;
    belowbar: string;
    top: string;
    bottom: string;
    absolute: string;
};
export declare const shape: {
    xcross: string;
    cross: string;
    triangleup: string;
    triangledown: string;
    flag: string;
    circle: string;
    arrowup: string;
    arrowdown: string;
    labelup: string;
    labeldown: string;
    square: string;
    diamond: string;
};
export declare const size: {
    auto: string;
    tiny: string;
    small: string;
    normal: string;
    large: string;
    huge: string;
};
/**
 * color(col, transp) — the v1-v3 spelling. v4 renamed it to color.new().
 * Applies a transparency percentage (0 = opaque, 100 = invisible) to a hex
 * colour, returning #RRGGBBAA.
 *
 * `color(na)` is `na`. It used to build the string "NaNff" from the NaN, so a
 * label drawn with `color = color(na)` carried a colour no renderer can parse,
 * where `color = na` carries `na` (NaN, which serialises as null) and is drawn
 * with no fill. On TradingView the ▲/▼ labels of harness_trader_club, drawn
 * with `color(na)`, show as bare text with no background (seen on the chart;
 * Pine Logs do not carry colours).
 */
export declare function color(col: any, transp?: any): string | number;
/**
 * `tickerid(prefix, ticker, session, adjustment)` — builds a ticker id string.
 *
 * The FUNCTION, not the variable: `syminfo.tickerid` is the current chart's id
 * and lives in ./syminfo.ts. Pine keeps functions and variables in separate
 * namespaces, so v1–v4 spell both of them `tickerid`; v5 renames this one to
 * `ticker.new` and leaves the variable alone.
 *
 * `session` and `adjustment` are accepted and IGNORED. Both select a different
 * data feed on TradingView — extended hours, dividend adjustment — and this
 * engine has one feed, the bars it was handed. Accepting them keeps
 * `tickerid("BATS", "AAPL", session.regular)` (a v4 documentation example)
 * running against the chart's own data, which is what it would produce anyway
 * for a regular-session request; asking for `session.extended` gets the same
 * bars, which is a divergence rather than a refusal because the ticker id is
 * usually handed straight to `security()`, where an unknown symbol already
 * reports itself.
 */
export declare function tickerid(prefix: any, ticker: any, _session?: any, _adjustment?: any): string;
/**
 * alertcondition(condition, title, message) — stub.
 *
 * There is no alert delivery system to integrate with locally, so the fired
 * condition is recorded into the context instead of dispatched, which keeps it
 * inspectable. Signature-compatible so real scripts run. See R-10.
 */
export declare function alertcondition(ctx: Context, condition: any, title?: any, message?: any): void;
/**
 * `alert(message, freq)` — the v4 script-alert call.
 *
 * ── How it differs from alertcondition() above ─────────────────────────────
 *
 * `alertcondition()` DECLARES an alert a user can then configure from the
 * chart UI; `alert()` FIRES one at the moment it is called, with a message that
 * may be computed on the bar. Both land in `ctx.alerts` here, because there is
 * no delivery system to integrate with locally — recording keeps them
 * inspectable, which is what a backtest can actually use.
 *
 * ── Realtime only, deliberately ────────────────────────────────────────────
 *
 * The v4 manual is explicit that an `alert()` call only triggers on realtime
 * bars — it is the property that separates it from Pine Logs, which run on
 * history too. Firing on every historical bar would make a backtest report
 * thousands of alerts TradingView would never have sent, so `is_realtime`
 * gates it.
 *
 * `freq` is recorded rather than enforced (the constants live in
 * ./alerts.ts — see the note there on why they cannot sit in this file): the three frequencies differ in how
 * many times a single realtime bar may re-fire as it updates, and that depends
 * on a tick feed the host supplies rather than on anything decidable here.
 *
 * Source: https://www.tradingview.com/pine-script-docs/v4/essential/alerts/
 *
 * @returns {void}
 */
export declare function alert(ctx: Context, message: any, freq?: any): void;
/**
 * currency.* — the account currency the strategy reports in. Host-provided;
 * NONE means "same as the symbol". See R-15.
 */
export declare const currency: {
    NONE: string;
    USD: string;
    EUR: string;
    GBP: string;
    JPY: string;
    CHF: string;
    AUD: string;
    CAD: string;
    NZD: string;
    HKD: string;
    SGD: string;
    INR: string;
    RUB: string;
    ZAR: string;
    TRY: string;
    KRW: string;
    BRL: string;
    CNY: string;
    DKK: string;
    ILS: string;
    MYR: string;
    NOK: string;
    PHP: string;
    PLN: string;
    SEK: string;
    THB: string;
    MXN: string;
    ARS: string;
    BTC: string;
    ETH: string;
    HUF: string;
    CZK: string;
    RON: string;
    RSD: string;
    ISK: string;
    IDR: string;
    TWD: string;
    VND: string;
    PKR: string;
    BDT: string;
    LKR: string;
    KWD: string;
    BHD: string;
    QAR: string;
    SAR: string;
    AED: string;
    EGP: string;
    NGN: string;
    KES: string;
    MAD: string;
    TND: string;
    CLP: string;
    COP: string;
    PEN: string;
    VES: string;
    USDT: string;
};
