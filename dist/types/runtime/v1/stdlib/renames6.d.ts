/**
 * The v5 → v6 registry delta.
 *
 * ── Why there is no rename table ───────────────────────────────────────────
 *
 * v4 and v5 were each, in bulk, a renaming: `sma` → `ta.sma`, `red` →
 * `color.red`. v6 renames NOTHING. Every v5 spelling is still a v6 spelling,
 * which is why this file has no `RenameSpec[]` and why `V6_VIEW` is built with
 * an empty rename step.
 *
 * What v6 does to the registry instead is:
 *
 *   ADD     new built-ins, from the launch notes and the two years of monthly
 *           releases after it — V6_ONLY_NAMES / V6_ONLY_NAMESPACES below
 *   CHANGE  the VALUE of three colour constants and one default — handled at
 *           the point of use, not here, because the key is unchanged
 *   REMOVE  nothing that is a NAME
 *
 * ── Why V6_REMOVED is empty rather than absent ─────────────────────────────
 *
 * The migration guide does remove things: `transp` from six plotting
 * functions, `when` from seven strategy functions. Neither is a registry key.
 * They are PARAMETERS, and a parameter is removed by refusing it at the call
 * site, where the error can name the argument and the line — which is
 * transpiler/v6/ToJsVisitor.ts.
 *
 * The empty array is kept, and spread, so that `V6_VIEW` reads the same as
 * `V4_VIEW` and `V5_VIEW` and so that the question "did v6 take a name away?"
 * has an answer in the code rather than in a reader's memory.
 *
 * ── Source ─────────────────────────────────────────────────────────────────
 *
 * https://www.tradingview.com/pine-script-docs/migration-guides/to-pine-version-6/
 * https://www.tradingview.com/pine-script-docs/release-notes/
 */
/**
 * Namespaces that exist only from v6. A member of one of these must not
 * resolve at v1–v5, however completely it is implemented in the shared
 * stdlib — the same gate `V5_ONLY_NAMESPACES` applies to `str.*` and
 * `matrix.*`.
 */
export declare const V6_ONLY_NAMESPACES: readonly string[];
/**
 * Individual names that arrive at v6, for namespaces that already existed.
 *
 * Listed by name rather than by namespace because every one of these joins a
 * namespace v5 already has — `request.footprint()` is new, `request.*` is not
 * — so gating the root would take the whole namespace out of v5 with it.
 */
export declare const V6_ONLY_NAMES: readonly string[];
/**
 * The v6 POSITIONAL order of functions whose shared signature differs from it,
 * by parameter name. Read by Context.positionalForVersion.
 *
 * The shared stdlib keeps one signature per function, the union of every
 * version's, and v6 removed parameters from the middle of several — `transp`
 * (MG §"The transp parameter is removed") and `when` (§"Removal of when
 * parameter"). Opening a one-slot gap where each was assumed the rest already
 * matched v6, and it did not: `fill()` has no `show_last`, and
 * `strategy.entry`'s tenth v6 argument, `disable_alert`, landed in a broker
 * internal. Mapping BY NAME has no such assumption: the n-th positional
 * argument is the n-th name here, wherever the shared function keeps it, and a
 * name the shared function lacks is dropped and recorded like any unknown
 * argument.
 *
 * Names are the shared function's where they differ only in spelling — the
 * engine's `strategy.order` calls its direction `dir`.
 */
export declare const V6_POSITIONAL: Readonly<Record<string, readonly string[]>>;
/** Spellings v6 takes away. See the header: there are none. */
export declare const V6_REMOVED: readonly string[];
/**
 * Parameters v6 added to functions that earlier versions already have,
 * keyed by registry name.
 *
 * Not a registry key, so not a view: the FUNCTION exists at every version and
 * only its signature grew. Context.call reads this when binding keyword
 * arguments, and below v6 a listed name is dropped and recorded as unknown —
 * exactly the treatment it got before it was added.
 */
export declare const V6_ONLY_PARAMS: Readonly<Record<string, readonly string[]>>;
