/**
 * Pine Script strings — the `str.*` namespace.
 *
 * v5 moved string handling into its own namespace: `tostring(x)` became
 * `str.tostring(value, format)` and `tonumber(x)` became `str.tonumber(string)`
 * (docs/common/VERSIONS.md §4a). The rest of the namespace —
 * `str.format`, `str.length`, `str.split` and friends — has no v1–v4 spelling
 * at all and exists only here.
 *
 * v5-only, which this file does NOT enforce: the registry split in ./index.ts
 * keeps the whole namespace out of the v1–v4 views, so a v4 script naming
 * `str.length` is refused there rather than by a check in every function.
 *
 * ── The number FORMAT is the load-bearing part ──────────────────────────────
 *
 * `str.tostring(value, format)` is how the golden-data harnesses get numbers
 * out of TradingView (see scripts/common/make-log-harness.ts): every column is emitted
 * as `str.tostring(v, "#.##########")`. If this formatter disagrees with
 * TradingView's, every golden comparison is measuring the formatter rather than
 * the indicator — so the digit rules below are implemented literally from
 * Pine's format-string grammar rather than approximated with toFixed.
 *
 *   '#'  an OPTIONAL digit — printed only when non-zero material remains
 *   '0'  a REQUIRED digit  — always printed, padded if necessary
 *
 * so "#.##" is up to two decimals with trailing zeros trimmed, "0.00" is
 * exactly two, and "#" is an integer. That trimming is why the harnesses can
 * ask for ten decimals without every row carrying ten characters of padding.
 */
import { Context } from "../context";
export declare const str: {
    /**
     * `str.tostring(value, format)` — v5's spelling of v1–v4's `tostring(x)`.
     *
     * The second argument is new in this spelling. The v1–v4 flat `tostring`
     * keeps its own one-argument implementation in ./core.ts — `str.tostring`
     * is a rename for DIAGNOSTIC purposes only, and ./index.ts is careful not
     * to let the rename table overwrite this entry with it.
     *
     * ── The format is EITHER a format string or a `format.*` constant ────────
     *
     * "use str.tostring(myValue, format.mintick) to first round the number to
     *  tick precision and then return its string representation."
     *
     * `format.mintick` needs the instrument's tick size, which is why this is
     * the one `str.*` member that takes a Context. The other `format.*`
     * constants describe how a value appears on the PRICE AXIS and in the Data
     * Window — neither of which exists here — so they are recognised and then
     * render the value plainly, rather than being fed to the number-format
     * parser, where "format.volume" would be read as a mask with no digit
     * placeholders and produce an empty string.
     */
    tostring: (ctx: Context, value: any, format?: any) => string;
    /** `str.tonumber(string)` — na (NaN) when the string is not a number. */
    tonumber: (string: any) => number;
    /** `str.format(formatString, arg0, arg1, …)`. */
    format: (formatString: any, ...args: any[]) => string;
    length: (string: any) => number;
    contains: (source: any, str: any) => boolean;
    startswith: (source: any, str: any) => boolean;
    endswith: (source: any, str: any) => boolean;
    /** Index of the first occurrence, or na — Pine returns na, not -1. */
    pos: (source: any, str: any) => number;
    /**
     * `str.substring(source, begin_pos, end_pos)`.
     *
     * `end_pos` is EXCLUSIVE and optional; omitting it runs to the end.
     */
    substring: (source: any, begin_pos: any, end_pos?: any) => string;
    replace_all: (source: any, target: any, replacement: any) => string;
    /**
     * `str.replace(source, target, replacement, occurrence)` — ONE occurrence.
     *
     * The sibling of `replace_all`, and the difference is the fourth argument:
     * `occurrence` is a zero-based index selecting WHICH match to replace, and
     * defaults to 0 — the first. An index past the last match leaves the string
     * alone, which is the same answer as "there was nothing to replace".
     */
    replace: (source: any, target: any, replacement: any, occurrence?: any) => string;
    /** `str.trim(string)` — leading and trailing whitespace removed. */
    trim: (string: any) => string;
    /**
     * `str.format_time(time, format, timezone)` — October 2022.
     *
     * "Converts a timestamp to a formatted string using the specified format
     *  and time zone."
     *
     * The format is a Java `SimpleDateFormat` pattern, which is what
     * TradingView's own examples pass — "yyyy-MM-dd", "HH:mm:ss",
     * "yyyy-MM-dd'T'HH:mm:ss". The subset implemented is the one those patterns
     * use, and an unrecognised letter run is left as written rather than
     * silently dropped: a pattern this engine does not understand should be
     * visible in the output, not invisible.
     *
     * Quoted runs are literal — `'T'` is the letter T and not a year field —
     * because a date-time pattern without that rule cannot express ISO 8601,
     * which is the commonest thing anyone formats.
     */
    format_time: (ctx: Context, time: any, format?: any, timezone?: any) => string;
    upper: (source: any) => string;
    lower: (source: any) => string;
    /** `str.split(string, separator)` — returns a Pine array of strings. */
    split: (string: any, separator: any) => string[];
    /** `str.repeat(string, repeat, separator)`. */
    repeat: (string: any, repeat: any, separator?: any) => string;
    /**
     * `str.match(source, regex)` — the first match, or an empty string.
     *
     * Pine documents this as a RE2 regular expression. JavaScript's engine is
     * not RE2, and the two disagree on backreferences and lookaround, which RE2
     * does not support at all. Patterns that stay inside the common subset
     * behave identically; anything relying on a JavaScript-only construct will
     * work here and fail on TradingView, which is the safe direction for a
     * feature no harness exercises.
     */
    match: (source: any, regex: any) => string;
};
