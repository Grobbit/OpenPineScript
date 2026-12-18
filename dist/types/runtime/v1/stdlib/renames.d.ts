/**
 * The v3 → v4 rename table.
 *
 * ── What this is ────────────────────────────────────────────────────────────
 *
 * §3a of the v3→v4 migration guide is a pure alias list: v4 moved a pile of
 * loose globals into namespaces and changed nothing about what they mean.
 * `red` became `color.red`, `period` became `timeframe.period`, `ticker` became
 * `syminfo.ticker`. Same value, same implementation, new spelling.
 *
 * So this is DATA, not code. Each entry names the v4 spelling and the v1–v3
 * registry key it renames, and the alias inherits that key's entry wholesale —
 * `uses_context`, `is_getter`, `args`, `returns`, `ref`. Re-implementing
 * `timeframe.period` as a second function beside `period` would be two things
 * to keep in step with no test that could catch them drifting.
 *
 * ── The bar counter is NOT here ─────────────────────────────────────────────
 *
 * `n` → `bar_index` is the one rename that is not an alias: v4 REMOVES `n`.
 * Every other old spelling below is also removed at v4, but they are removed by
 * absence from v4's registry view, which costs nothing. The bar counter needs a
 * real poison pill because the runtime binds it directly as a series rather
 * than through the registry — so it lives in LANGUAGE_PROFILES[4].banned.
 *
 * ── Source ──────────────────────────────────────────────────────────────────
 *
 * https://www.tradingview.com/pine-script-docs/migration-guides/to-pine-version-4/
 * transcribed into docs/common/VERSIONS.md §3a.
 */
/** One rename: the v4 spelling, and where its value comes from. */
export interface RenameSpec {
    /** The v4 spelling, e.g. "color.red". */
    readonly to: string;
    /** The v1–v3 registry key it renames, e.g. "red". */
    readonly from?: string;
    /**
     * A literal, for the handful of v4 constants with no reachable v1–v3
     * spelling in this engine. Used only where `from` genuinely cannot be given.
     */
    readonly value?: unknown;
}
/**
 * Namespaces that exist ONLY from v4, and are therefore removed from the v1–v3
 * registry view.
 *
 * They live in the ordinary stdlib source files — the runtime is one
 * implementation across versions by design — so without this list the
 * generator would make `array.new_float` and `label.new` resolvable at v1,
 * where TradingView reports `Undeclared identifier`.
 *
 * Dates, from the v4 release notes:
 *   line, label      June 2019
 *   array            September 2020
 *   box, table       May 2021
 *
 * `xloc`, `yloc`, `extend`, `position` and `text` are the constant namespaces
 * that only exist to parameterise the above, so they are v4-only for the same
 * reason.
 */
export declare const V4_ONLY_NAMESPACES: readonly string[];
/**
 * FLAT names that exist only from v4 — the indicator functions TradingView
 * added in March 2020.
 *
 * Separate from V4_ONLY_NAMESPACES because these are not namespaces: they are
 * bare function names sitting in the same flat space as `sma` and `rsi`, so
 * gating them needs an exact-name list rather than a root-prefix one.
 *
 * Until this existed, a //@version=3 script calling `bb()` compiled and ran
 * here while TradingView answered
 *
 *     Could not find function or function reference 'bb'
 *
 * — a parity gap in the opposite direction from most: the engine was too
 * permissive, not too strict. It was recorded in conformance/golden/README.md
 * as unfixable-for-now, because gating it would have made
 * golden/v4/harness_builtins.pine unrunnable while v4 had no pipeline. It has
 * one now, so the gate costs nothing.
 *
 * The volume family — obv, pvt, nvi, pvi, iii, wad, wvad — is gated here too.
 * TradingView probes (dev-docs/tv-parity/_probes/volume-builtins, run-20261113-v1v3)
 * show these seven are `Undeclared identifier` at v1–v3 and exist from v4.
 * `accdist` is NOT here: it exists at v1–v3 with values identical to v4's, so
 * every version shares one implementation.
 */
export declare const V4_ONLY_NAMES: readonly string[];
export declare const V4_RENAMES: readonly RenameSpec[];
/**
 * The v1–v3 spellings v4 removes.
 *
 * Every `from` above, minus the names that survive v4 under their old spelling
 * because something ELSE of that name is what moved. `line` is the clearest
 * case: `plot.style_line` is the renamed constant, but v4 also has a `line`
 * DRAWING type, so the word itself is very much still in the language.
 *
 * Removal is what makes a v4 script fail on a v3 spelling the way TradingView
 * does, instead of silently accepting both dialects.
 */
export declare const V4_REMOVED: readonly string[];
/**
 * Pine names this engine knows about and deliberately does NOT implement.
 *
 * Empty. It held the volume family (accdist, iii, nvi, obv, pvi, pvt, wad,
 * wvad) while v1–v3 were unprobed. TradingView probes
 * (dev-docs/tv-parity/_probes/volume-builtins, run-20261113-v1v3 and
 * run-20261113-accdist-v1v3) settled it: at v1–v3 `accdist` exists with values
 * identical to v4's, and the other seven are compile errors (TradingView says
 * `Undeclared identifier`; the V4_ONLY_NAMES gate here says the name "is not
 * available in Pine Script v3", which is also a compile-time refusal).
 *
 * The mechanism stays: runtime/v1/index.ts binds a name listed here as a poison
 * pill that throws only when READ, and the transpiler skips its
 * undeclared-identifier check for it. A name goes here when it is real Pine but
 * this engine cannot yet run it, because "absent from the registry" and "not a
 * Pine name at all" must not produce the same diagnostic.
 */
export declare const UNIMPLEMENTED_BUILTINS: ReadonlySet<string>;
