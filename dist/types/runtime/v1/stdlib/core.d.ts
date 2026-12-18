/**
 * runtime/v1/stdlib/core.ts
 * Core functions for Pine Script v2 (Strict Compliance)
 */
export declare function na(x: any): boolean;
export declare function nz(x: any, y?: any): any;
/**
 * $pick: the v1-v3 ternary. The transpiler emits `opsv2_$pick(ctx.truthy(c), T, F)`, so JS
 * evaluates the condition and then BOTH branches, in order (see `ternaryRunsBothBranches`),
 * and this keeps the one the condition picks. Internal: no allocation per evaluation.
 */
export declare function $pick(cond: boolean, t: any, f: any): any;
export declare function iff(cond: any, t: any, f: any): any;
/**
 * `+` — numeric addition, or STRING CONCATENATION when either side is a string.
 *
 * Pine overloads `+` exactly as JavaScript does, and this used to coerce
 * unconditionally: `"a" + "b"` came out as `NaN`, because `Number("a")` is NaN.
 * Nothing caught it, because v1–v4 have almost no reason to build a string —
 * `tostring` exists and is rarely used, and a plot cannot show one.
 *
 * v5 makes it central. Pine Logs are how this project collects golden data
 * without a paid TradingView plan (see runtime/v1/stdlib/logging.ts), every
 * generated harness builds its CSV row with `str.tostring(x) + "," + …`, and
 * all seven of them logged the single string "NaN".
 */
export declare function safe_add(a: any, b: any): number | string;
export declare function safe_sub(a: any, b: any): number;
/**
 * `a == b` and `a != b`, with both sides UNWRAPPED first.
 *
 * ── The bug this fixes ──────────────────────────────────────────────────────
 *
 * Every script variable is a Series OBJECT, and JavaScript compares two objects
 * with `==` by REFERENCE. So
 *
 *     x = 1.0
 *     y = 1.0
 *     equal = x == y      // false
 *
 * Two variables holding the same number were never equal, at any version. It
 * survived because the common shapes hide it: `x == 0` compares an object to a
 * primitive, which coerces through `valueOf`, and `<`, `>`, `<=`, `>=` coerce
 * unconditionally. Only `==` and `!=` between two variables reach the reference
 * comparison, and then they are silently, permanently false.
 *
 * ── Why `==` and not `===` after unwrapping ─────────────────────────────────
 *
 * Because objects must still compare by reference once unwrapped. An ENUM
 * member is a plain object with no `valueOf` of its own — deliberately, so that
 * two enums with identically named and titled fields are not equal, which is
 * the rule the manual states: "Scripts cannot compare members of different
 * enums ... even if the fields have identical names and titles." Unwrapping
 * leaves those objects alone, and `==` then does exactly the right thing for
 * both cases.
 *
 * `na` needs no special handling: it is NaN, and NaN equals nothing including
 * itself, which is what Pine reports for a comparison involving `na`.
 */
/**
 * TradingView treats two floats as equal when they differ by at most 1e-10
 * (absolute, at any magnitude). Measured with Pine Logs; see
 * dev-docs/tv-parity/ENGINE-BUGS.md section 5.
 */
export declare const FLOAT_TOLERANCE = 1e-10;
export declare function safe_eq(a: any, b: any): boolean;
/**
 * `a != b` is false when either side is `na`, at every version v1-v6. TradingView,
 * `x = bar_index % 2 == 0 ? na : close` (`n` at v1-v3): on all 150 na bars of each
 * of v1-v6, `x != 0`, `x == 0`, `x > 0`, `x < 0`, `x != x` and `x != 1` gave 0
 * (dev-docs/tv-parity/_probes/run-20261113-na-hma, run-20261113-na-v1v3). Where a
 * bool can be na (v1-v5) a ternary reads na as false, so those runs cannot tell
 * "false" from "na bool"; either way `true` was wrong. In a script, a guard like
 * `x != 0 ? a / x : 0.0` with `x` na therefore takes the `0.0` branch.
 */
export declare function safe_ne(a: any, b: any): boolean;
/**
 * Ordering comparisons share the equality tolerance: `a < b` is "less AND not
 * equal", `a <= b` is "less OR equal". A NaN difference fails every test, so
 * `na` stays false throughout, as before.
 */
export declare function safe_lt(a: any, b: any): boolean;
export declare function safe_gt(a: any, b: any): boolean;
export declare function safe_le(a: any, b: any): boolean;
export declare function safe_ge(a: any, b: any): boolean;
/**
 * v1-v5 comparisons: an `na` operand gives an na BOOL (NaN), not false. v6 bools are never
 * na, so V6ToJsVisitor keeps the plain helpers above.
 *
 * TradingView: v4, bar 0, `c = close > close[1]` -> `na(c)` is true while `c ? 1 : 0` is 0
 * (probe p2c_na_bool_plots). v2, `sum(close > close[1], 20)` is na through bar 19
 * (n427 Psychological line: all 386 trades match only so). v1-v5, probes p_na_cmp_v1..v5
 * (dev-docs/tv-parity/_probes/triage/r6/runs/nacmp, nacmp3): na(close > close[1]) and
 * na(close == close[1]) are true on bar 0 at every version, a ternary on it gives the false arm,
 * and `not c`, `c and true`, `c or false` are plain bools (never na). A condition reads NaN as false
 * (Context.truthy, and/or/not, `if`), `na()` sees it, and arithmetic carries it.
 *
 * Same tolerance as the plain helpers; only a NaN difference (an na operand, or inf - inf)
 * changes the result, from false to NaN.
 */
export declare function safe_eq_na(a: any, b: any): boolean | number;
export declare function safe_ne_na(a: any, b: any): boolean | number;
export declare function safe_lt_na(a: any, b: any): boolean | number;
export declare function safe_gt_na(a: any, b: any): boolean | number;
export declare function safe_le_na(a: any, b: any): boolean | number;
export declare function safe_ge_na(a: any, b: any): boolean | number;
export declare function tostring(x: any): string;
export declare function abs(x: any): number;
export declare function acos(x: any): number;
export declare function asin(x: any): number;
export declare function atan(x: any): number;
export declare function ceil(x: any): number;
export declare function cos(x: any): number;
export declare function exp(x: any): number;
export declare function floor(x: any): number;
export declare function log(x: any): number;
export declare function log10(x: any): number;
export declare function max(...args: any[]): number;
export declare function min(...args: any[]): number;
export declare function pow(x: any, y: any): number;
/**
 * `round(x)`, and from v5 `math.round(number, precision)`.
 *
 * Half rounds AWAY from zero, and `precision` rounds to that many decimals as
 * the number is WRITTEN: TradingView's log gives math.round(-2.5) = -3 and
 * math.round(1.005, 2) = 1.01 (conformance/v6/golden/harness_v6_language).
 * JavaScript's Math.round gives -2, and 1.005 * 100 is 100.49999999999999 in
 * binary, so both need doing here. Shifting by exponent notation —
 * Number("1.005e2") is exactly 100.5 — moves the decimal point in the decimal
 * representation instead of multiplying in binary.
 */
export declare function round(x: any, precision?: any): number;
export declare function sign(x: any): number;
export declare function sin(x: any): number;
export declare function sqrt(x: any): number;
export declare function tan(x: any): number;
export declare function avg(...args: any[]): number;
export declare const red = "#FF5252";
export declare const green = "#4CAF50";
export declare const blue = "#2196F3";
export declare const orange = "#FF9800";
export declare const teal = "#009688";
export declare const navy = "#3F51B5";
export declare const white = "#FFFFFF";
export declare const black = "#000000";
export declare const gray = "#9E9E9E";
export declare const purple = "#9C27B0";
export declare const yellow = "#FFEB3B";
export declare const lime = "#CDDC39";
export declare const aqua = "#00BCD4";
export declare const fuchsia = "#E040FB";
export declare const olive = "#808000";
export declare const maroon = "#800000";
export declare const silver = "#C0C0C0";
/**
 * `int(x)` — explicit cast from float to int.
 *
 * Pine v4 added "functions for explicit type casting" (June 2019) because it
 * has no implicit float → integer conversion. The v4 manual's own example is
 * the reason this matters:
 *
 *     len = 10.0
 *     s = sma(close, int(len))
 *
 * without which `sma` rejects `const float` where it wants `integer`.
 *
 * Truncates toward zero rather than rounding — `int(-1.7)` is `-1`, not `-2` —
 * and propagates `na`, since a cast cannot invent a value.
 *
 * Source: https://www.tradingview.com/pine-script-docs/v4/language/type-system/
 *
 * @returns {series int} `x` truncated toward zero, or na.
 */
export declare function int(x: any): number;
/**
 * `max_bars_back(var, num)` — request a deeper history buffer for one series.
 *
 * ── Deliberately a no-op ────────────────────────────────────────────────────
 *
 * On TradingView this raises the internal lookback buffer for `var`, and exists
 * because that buffer is capped: a script that indexes further back than the
 * engine guessed fails with "Pine cannot determine the referencing length of
 * series".
 *
 * This engine has no such cap. Lookback depth is bounded by available memory,
 * which is one of the limits skipped on purpose — see the "Deliberate
 * deviations" section of docs/common/CONFORMANCE.md and the table that follows it.
 * Every buffer is therefore already at least as large as any `max_bars_back`
 * call could ask for, and honouring the request would mean SHRINKING history
 * to match a restriction that is not being modelled.
 *
 * Accepting and ignoring it is what keeps scripts that call it runnable. The
 * alternative — leaving the name unbound — is what made four of TradingView's
 * own documentation examples die with a ReferenceError.
 *
 * @returns {void}
 */
export declare function max_bars_back(_series: any, _num: any): void;
