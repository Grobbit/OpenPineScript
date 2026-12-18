/**
 * v5's TYPED input functions — `input.int()`, `input.float()`, `input.bool()`, …
 *
 * ── What changed at v5 ──────────────────────────────────────────────────────
 *
 * v1–v3 pass the type as a value: `input(14, type=integer)`.
 * v4 moves those values into a namespace: `input(14, type=input.integer)`.
 * v5 removes them as values and makes them FUNCTIONS: `input.int(14)`.
 *
 * Two of them also change name in the process — `integer` becomes `int` and
 * `resolution` becomes `timeframe` (docs/common/VERSIONS.md §4c).
 *
 * ── Six of these names collide with v4's constants ──────────────────────────
 *
 * `float`, `bool`, `string`, `source`, `session` and `symbol` are live at BOTH
 * v4 (as constants, holding the type name) and v5 (as the functions below), and
 * the sandbox holds ONE object per name. Nothing in this file resolves that:
 * `createStdlib` in ./index.ts binds each version's own meaning, reading the
 * version off the Context.
 *
 * The alternative — one object that is callable AND stringifies to the v4
 * constant — was tried and abandoned. It works for `input(1.0,
 * type=input.float)`, which unwraps its argument, and leaks everywhere else:
 * `x = input.float` at v4 binds a function that merely LOOKS like "float" to
 * anything that asks it politely.
 *
 * `int`, `timeframe`, `color`, `time`, `price` and `text_area` have no v4
 * constant of the same spelling, so they collide with nothing.
 */
import { Context } from "../context";
export declare const input: {
    int: (ctx: Context, defval: any, title?: any, minval?: any, maxval?: any, step?: any, tooltip?: any, inline?: any, group?: any, confirm?: any, display?: any, options?: any, active?: any) => any;
    float: (ctx: Context, defval: any, title?: any, minval?: any, maxval?: any, step?: any, tooltip?: any, inline?: any, group?: any, confirm?: any, display?: any, options?: any, active?: any) => any;
    bool: (ctx: Context, defval: any, title?: any, tooltip?: any, inline?: any, group?: any, confirm?: any, display?: any, active?: any) => any;
    string: (ctx: Context, defval: any, title?: any, options?: any, tooltip?: any, inline?: any, group?: any, confirm?: any, display?: any, active?: any) => any;
    color: (ctx: Context, defval: any, title?: any, tooltip?: any, inline?: any, group?: any, confirm?: any, display?: any, active?: any) => any;
    /** v5's rename of v4's `input.resolution`. */
    timeframe: (ctx: Context, defval: any, title?: any, options?: any, tooltip?: any, inline?: any, group?: any, confirm?: any, display?: any, active?: any) => any;
    session: (ctx: Context, defval: any, title?: any, options?: any, tooltip?: any, inline?: any, group?: any, confirm?: any, display?: any, active?: any) => any;
    symbol: (ctx: Context, defval: any, title?: any, tooltip?: any, inline?: any, group?: any, confirm?: any, display?: any, active?: any) => any;
    /** The chart series an indicator runs on — `close`, `hl2`, another plot. */
    source: (ctx: Context, defval: any, title?: any, tooltip?: any, inline?: any, group?: any, display?: any, active?: any) => any;
    time: (ctx: Context, defval: any, title?: any, tooltip?: any, inline?: any, group?: any, confirm?: any, display?: any, active?: any) => any;
    price: (ctx: Context, defval: any, title?: any, tooltip?: any, inline?: any, group?: any, confirm?: any, display?: any, active?: any) => any;
    text_area: (ctx: Context, defval: any, title?: any, tooltip?: any, inline?: any, group?: any, confirm?: any, display?: any, active?: any) => any;
    /**
     * `input.enum(defaultValue, title, options, …)` — a dropdown of enum members.
     *
     * June 2024, with enums themselves: they "enable convenient dropdown input
     * creation with the new input.enum() function", and "the input displays all
     * enum field titles in its dropdown menu".
     *
     * The declared type is `enum` rather than `string` so a host rendering the
     * inputs can list the right choices: `Context.enumMembers` holds every
     * member of the enum the default belongs to, and `Context.enumTitles` turns
     * each into the text the dropdown should show. A plain `string` input would
     * offer a free-text box for a value that must be one of a fixed set.
     */
    enum: (ctx: Context, defval: any, title?: any, options?: any, tooltip?: any, inline?: any, group?: any, confirm?: any, display?: any, active?: any) => any;
};
