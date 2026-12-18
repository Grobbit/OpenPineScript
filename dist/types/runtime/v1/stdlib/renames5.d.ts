/**
 * The v4 → v5 rename table.
 *
 * ── What this is ────────────────────────────────────────────────────────────
 *
 * v5 is, in bulk, one enormous renaming. §4a of the migration guide moves the
 * entire technical-analysis library under `ta.`, the maths under `math.`, the
 * data requests under `request.`, the ticker constructors under `ticker.` and
 * string handling under `str.`. Nothing about what any of them MEAN changed:
 * `sma(close, 20)` and `ta.sma(close, 20)` are the same function.
 *
 * So this is DATA, exactly as ./renames.ts is for v3 → v4, and it shares that
 * file's `RenameSpec` shape. Each entry names the v5 spelling and the v4
 * registry key it renames, and the alias inherits that key's entry wholesale —
 * `uses_context`, `is_getter`, `args`, `returns`, `ref`. Re-implementing
 * `ta.sma` beside `sma` would be two things to keep in step with no test that
 * could catch them drifting.
 *
 * ── The source list, and the two names that are not on it ───────────────────
 *
 * The lists below are transcribed from docs/common/VERSIONS.md §4a,
 * which in turn is transcribed from TradingView's v4 → v5 migration guide.
 *
 * `trix` is the exception: it does not appear in the guide's enumeration and is
 * moved here anyway, because the rule the guide states is that the
 * technical-analysis library moved to `ta.` — the enumeration is the list of
 * members, not a set of exceptions to it.
 *
 * `fixnan` was treated the same way and that was WRONG. It is na HANDLING, like
 * `na` and `nz`, and none of that family moved. The argument for moving it
 * cited conformance/v5/golden/harness_state.pine calling `ta.fixnan` — which
 * was circular: the generator produced that spelling from this very list.
 * TradingView's own compiler settled it, rejecting the generated harness with
 *
 *     Could not find function or function reference 'ta.fixnan'
 *
 * so `ta.fixnan` does not resolve here either. The FLAT name is the v5
 * spelling, and the next block keeps it.
 *
 * ── The bar counter is NOT here ─────────────────────────────────────────────
 *
 * `n` → `bar_index` happened at v4 and v5 inherits it. It is a poison pill on
 * the language profile rather than an alias, for the reasons in ./renames.ts.
 *
 * ── Source ──────────────────────────────────────────────────────────────────
 *
 * https://www.tradingview.com/pine-script-docs/migration-guides/to-pine-version-5/
 * transcribed into docs/common/VERSIONS.md §4.
 */
import type { RenameSpec } from "./renames";
/**
 * Namespaces that exist ONLY from v5, and are therefore removed from the v1–v4
 * registry views.
 *
 * They live in the ordinary stdlib source files — the runtime is one
 * implementation across versions by design — so without this list the generator
 * would make `str.length` and `matrix.new` resolvable at v1, where TradingView
 * reports `Undeclared identifier`.
 *
 * Dates, from the v5 release notes:
 *   str, math, ta, request, ticker, log, runtime   v5 launch
 *   matrix                                          May 2022
 *   map                                             August 2023
 *
 * `ta`, `math` and `ticker` carry no generated keys of their own — every member
 * arrives as an ALIAS — so listing them removes nothing today. They are here so
 * that a future `ta.*` implemented directly rather than aliased is gated by
 * default rather than by remembering to.
 */
export declare const V5_ONLY_NAMESPACES: readonly string[];
/**
 * EXACT keys that exist only from v5 — the typed input functions, and the
 * dataset-extent variables.
 *
 * Separate from V5_ONLY_NAMESPACES because `input.*` is not a v5-only
 * namespace: v4 has `input.float` as a CONSTANT and v5 has it as a FUNCTION, so
 * gating the whole root would take v4's constants away with it. See the header
 * of ./inputs.ts for how one runtime object serves both readings.
 */
export declare const V5_ONLY_NAMES: readonly string[];
export declare const V5_RENAMES: readonly RenameSpec[];
/**
 * Every v4 spelling that is not writable at v5.
 *
 * The `from` side of every rename above, plus the outright removals. Removal is
 * what makes a v5 script fail on `sma(close, 20)` the way TradingView does,
 * instead of silently accepting both dialects — which is the failure mode this
 * whole table exists to prevent.
 */
export declare const V5_REMOVED: readonly string[];
/**
 * v5 positional orders that differ from the order of this engine's
 * parameters, mapped by NAME the way V6_POSITIONAL is for v6.
 *
 * `strategy.exit`: v5's reference puts `comment_profit`, `comment_loss` and
 * `comment_trailing` between `comment` and `when`. The engine's signature keeps
 * v4's order, where `when` follows `comment`, and appends the three — so
 * without this a v5 call passing them by position bound the first to `when`
 * and the second to `alert_message`.
 */
export declare const V5_POSITIONAL: Readonly<Record<string, readonly string[]>>;
/**
 * Keyword names that v5 renamed, by the name a v1-v4 script wrote, mapped to
 * the engine's parameter. Read by Context.call when binding keywords below v5.
 *
 * docs/common/VERSIONS.md §4b, from the migration guide:
 * `strategy.entry(long=)` -> `strategy.entry(direction=)`, and the same for
 * `strategy.order`. The engine's `strategy.order` calls the parameter `dir`.
 * Positionally nothing moved, so only keyword use needs this; before it
 * `strategy.entry(id = "L", long = false)` dropped the direction and opened a
 * long, or, with the argument recorded and ignored, nothing at all.
 */
export declare const V4_RENAMED_PARAMS: Readonly<Record<string, Readonly<Record<string, string>>>>;
