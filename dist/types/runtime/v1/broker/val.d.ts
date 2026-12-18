/**
 * Unwraps a Series (or anything with a valueOf) to a primitive number.
 *
 * Here rather than in stdlib/strategy.ts, where it used to live as a private
 * helper: the broker needs it too, and EVERY export of a stdlib module is
 * published as a Pine built-in by scripts/common/generate-metadata.ts. Exported
 * from there, it became `strategy.val(x)` — callable from a script.
 */
export declare function val(x: any): number;
/**
 * Unwraps a Series (or any wrapper with a valueOf) to a primitive string; `na`
 * is the empty string.
 *
 * Every id, comment and alert message the broker records goes through here
 * first. A `string` variable reaches a strategy call as its Series, which holds
 * the whole runtime (`ctx.__sandbox`); stored as is, it made the result
 * impossible to `postMessage`.
 */
export declare function text(x: any): string;
/**
 * A strategy call's direction as the broker spells it.
 *
 * v1-v4 name the argument `long` and it is a bool: "true for buy, false for
 * sell". From v5 it is `direction`, which is `strategy.long` or
 * `strategy.short` -- here the strings "long" and "short". Both reach the same
 * parameter, so a bool is mapped and anything else is passed through as text.
 */
export declare function directionOf(x: any): string;
