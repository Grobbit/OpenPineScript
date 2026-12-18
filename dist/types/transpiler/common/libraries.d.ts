export interface ImportsOptions {
    /**
     * The version the script will be compiled as, when the host forces one
     * (`TranspileOptions.version`) instead of letting `//@version` decide.
     */
    readonly version?: number;
}
/**
 * The import paths written in one source, in order, without duplicates.
 * Only v5 has `import`: a script annotated v1–v4 (or forced to one), or with a
 * version this engine does not know, imports nothing as far as the host is
 * concerned.
 */
export declare function importsOf(source: string, opts?: ImportsOptions): string[];
/**
 * Every library path the script needs that is not in `supplied`, following
 * imports through the supplied ones. Empty means every library the script
 * reaches has a source; whether they then compile -- a library that does not
 * declare `library()`, one that exports nothing, libraries that import each
 * other in a cycle, a chain deeper than the compiler allows -- is a compile
 * error that names the library.
 *
 * A source that does not parse yields the imports error recovery could still
 * read. For a supplied library that means its later imports may go unasked:
 * that library cannot compile whatever else is supplied, and the compile says
 * so by name ("parsing the library 'x/Y/1' failed"), which is the error the
 * author has to fix first.
 */
export declare function requiredLibraries(source: string, supplied?: Readonly<Record<string, string>>, opts?: ImportsOptions): string[];
