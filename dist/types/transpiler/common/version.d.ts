/**
 * Pine Script version detection.
 *
 * The `//@version=N` annotation is a comment, and the ANTLR lexer skips
 * comments — so detection happens here, in a pre-parse scan of the raw source,
 * rather than in the grammar.
 *
 * TradingView treats a script with no annotation as v1.
 */
export type PineVersion = 1 | 2 | 3 | 4 | 5 | 6;
/**
 * Versions this engine can PARSE an annotation for. Not the same as the
 * versions it can run — see LANGUAGE_PROFILES[v].implemented for that.
 */
export declare const KNOWN_VERSIONS: readonly PineVersion[];
/** A script with no //@version annotation is Pine Script v1. */
export declare const DEFAULT_VERSION: PineVersion;
export declare function registerImplementedVersions(versions: readonly PineVersion[]): void;
/**
 * Exported so the profiles module can name what really runs without importing
 * transpiler/common/index.ts, which imports profiles — the same cycle
 * `registerImplementedVersions` exists to avoid.
 */
export declare function implementedVersions(): readonly PineVersion[];
export declare class UnsupportedVersionError extends Error {
    readonly requested: number;
    constructor(requested: number, implemented?: readonly PineVersion[]);
}
/**
 * True when the source has a `//@version` line of any form, valid or not. A
 * script with none is read as v1, which is worth telling its author when the
 * body is newer.
 */
export declare function hasVersionLine(source: string): boolean;
/**
 * Reads the `//@version=N` annotation. Returns 1 when absent.
 * @throws UnsupportedVersionError for a well-formed annotation naming a version
 *         we do not implement.
 */
export declare function detectVersion(source: string): PineVersion;
