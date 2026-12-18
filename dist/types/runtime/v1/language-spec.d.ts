import type { PineVersion } from "../../transpiler/common/version";
export interface LanguageSpec {
    version: PineVersion;
    /** Reserved words this version recognises, cumulative. */
    keywords: string[];
    /** Every built-in name, including dotted members like `ta.sma`. */
    builtins: string[];
    /** The leading segment of every dotted name — `ta`, `strategy`, `color`. */
    namespaces: string[];
}
/** What `version` knows. Sorted, so the output is stable to diff. */
export declare function languageSpec(version: PineVersion): LanguageSpec;
