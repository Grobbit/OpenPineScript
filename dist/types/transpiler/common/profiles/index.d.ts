/**
 * Language profiles — per-version RUNTIME configuration.
 *
 * ── SCOPE, AND WHAT USED TO BE HERE ─────────────────────────────────────────
 *
 * This file once carried a `restrictions: Set<RestrictionId>` that the emitter
 * consulted on every guard (`if (!this.restricts("no_reassignment")) return`).
 * That is gone. Language rules now live in the version that owns them:
 *
 *   - SYNTAX differences are grammar files    (grammar/v{N}/PineV{N}Lexer|Parser.g4)
 *   - EMIT differences are visitor subclasses (transpiler/v{N}/ToJsVisitor.ts)
 *
 * A flag table cannot express "v1 has never heard of ':='" — it can only express
 * "v1 parses ':=' and then complains", which is not what TradingView does.
 * Inheritance can.
 *
 * What remains is configuration the RUNTIME reads at execution time, which has
 * no parse tree to hang off: banned identifiers and behavioural defaults.
 *
 * Sources for every entry: docs/common/VERSIONS.md, which cites
 * TradingView's official migration guides.
 */
import { PineVersion } from "../version";
export interface LanguageProfile {
    readonly version: PineVersion;
    /**
     * Identifiers that must throw when read, mapped to their message.
     * v1–v3 ban `bar_index` (the v2-era name is `n`); v4+ invert this and ban `n`.
     */
    readonly banned: ReadonlyMap<string, string>;
    readonly defaults: {
        /** The indicator-declaration directive. v5 renames study() to indicator(). */
        readonly scriptDirective: "study" | "indicator";
        /**
         * security()'s `lookahead` default. Read by runtime/v1/stdlib/mtf.ts.
         * v1/v2 default to lookahead_on; the v2→v3 migration flipped it to off.
         *
         * Only fields with a real consumer belong here — a default nothing reads
         * lets a test assert the constant against itself and call it coverage.
         */
        readonly securityLookahead: "on" | "off";
        /**
         * ── v6 behavioural flags ──────────────────────────────────────────────
         *
         * Optional, and ABSENT on v1–v5 rather than set to a v5 value. Absence is
         * what "this version predates the question" looks like, and it keeps the
         * five earlier profile literals byte-identical — so no v5 script can pick
         * up a v6 default by way of an edit to a shared helper.
         *
         * Each is read in exactly one place, named on the field.
         */
        /**
         * Colour constants whose VALUE changed, keyed by their dotted name.
         * MG §"Color changes". Read by createStdlib in runtime/v1/stdlib/index.ts.
         */
        readonly palette?: Readonly<Record<string, string>>;
        /**
         * `time(timeframe)` returns the start of that timeframe's bar, not the
         * chart bar's own time. Verified for v5 against TradingView's log
         * (conformance/common/v5_gaps_golden.test.ts). Read by `time()` in
         * runtime/v1/stdlib/time.ts.
         */
        readonly alignsTimeframe?: boolean;
        /**
         * `timeframe.period` always carries a multiplier: "D" -> "1D".
         * MG §"Timeframes must include a multiplier". Read by `period()` in
         * runtime/v1/stdlib/chart.ts.
         */
        readonly timeframeAlwaysMultiplied?: boolean;
        /**
         * Array accessors read -1 as the last element. MG §"Negative indices in
         * arrays". Read by the index check in runtime/v1/stdlib/arrays.ts.
         */
        readonly negativeArrayIndices?: boolean;
        /**
         * A bool can never be `na`, so history past the start of a bool series is
         * `false`. MG §"Boolean values cannot be na". Read by Context.get.
         */
        readonly boolsCanBeNa?: boolean;
        /**
         * How many of the most recent closed trades stay inspectable. Older ones
         * are "trimmed": `strategy.closedtrades.*()` returns na for them and
         * `strategy.closedtrades.first_index` names the oldest kept. MG §"Excess
         * orders are trimmed", detailed on the Strategies page's trade-limit
         * section. Read by `closed()` in runtime/v1/stdlib/trades.ts.
         */
        readonly retainedClosedTrades?: number;
    };
}
export declare const LANGUAGE_PROFILES: Readonly<Record<PineVersion, LanguageProfile>>;
export declare function profileFor(version: PineVersion): LanguageProfile;
export declare const DEFAULT_PROFILE: LanguageProfile;
export declare class UnimplementedVersionError extends Error {
    readonly version: PineVersion;
    constructor(version: PineVersion);
}
