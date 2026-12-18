import { PineVersion } from "./version";
import { LanguageProfile } from "./profiles";
/** Versions with a working pipeline, ascending. */
export declare const IMPLEMENTED_VERSIONS: readonly PineVersion[];
export interface TranspileOptions {
    /**
     * Force a version, ignoring any //@version annotation. Used by the
     * cross-version test matrix to run one source under every version.
     */
    version?: PineVersion;
    /**
     * Sources for the libraries a v5 script `import`s, keyed by path
     * (`"someuser/somelib/1"`).
     *
     * A library lives on TradingView and this engine has no way to fetch one, so
     * the host provides it — the same arrangement as `Context.provideSecurityData`
     * for higher-timeframe candles. An import with no source is refused rather
     * than stubbed out.
     */
    libraries?: Readonly<Record<string, string>>;
    /**
     * Apply the checks TradingView's chart editor makes (v5/v6 only). `Session`
     * sets it; a bare transpile leaves it off so fixtures can be partial scripts.
     */
    editorRules?: boolean;
}
export interface CompileResult {
    js: string;
    version: PineVersion;
    profile: LanguageProfile;
}
/**
 * Transpiles Pine Script and reports which version was applied.
 * @throws UnsupportedVersionError   annotation names a version outside 1–5
 * @throws UnimplementedVersionError version is recognised but not built yet
 */
export declare function compileScript(source: string, opts?: TranspileOptions): CompileResult;
/**
 * Transpiles Pine Script to JavaScript.
 *
 * The version comes from the `//@version` annotation; a script without one is
 * Pine Script v1. Use `compileScript` when you also need the resolved version.
 */
export declare function transpile(source: string, opts?: TranspileOptions): string;
/**
 * The hint for an error found after the transpiler, on the compile dry run: ""
 * unless the source has no `//@version` line and parses as v5 or v6.
 */
export declare function noVersionHint(source: string): string;
export { detectVersion } from "./version";
export type { PineVersion } from "./version";
