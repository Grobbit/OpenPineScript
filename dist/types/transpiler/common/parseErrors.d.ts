/**
 * Parse errors a person can act on.
 *
 * ANTLR's messages describe the parser's state — `token recognition error at:
 * '$'`, `no viable alternative at input 'if…<BEGIN>…'` — and say nothing about
 * what went wrong in the script. Four causes are common enough to name:
 *
 *   - a string literal broken across two lines
 *   - `$` in a name
 *   - a script with no `//@version` line whose body is newer than v1
 *   - a file that ends in the middle of a statement (a truncated paste)
 *
 * The parser's own text is kept in `original`; `line` and `column` are never
 * touched. The visitor's errors get the same treatment for the one case that
 * is about the end of the file: see `explainEndOfFile`.
 */
import type { ParserError } from "../../parser/v1";
export interface ParseErrorContext {
    /** The source has no `//@version` line at all. */
    noVersionLine: boolean;
    /** True when the body parses as v5 or v6, evaluated only if asked. */
    parsesAsNewer: () => boolean;
}
export declare function explainParseErrors(source: string, errors: readonly ParserError[], ctx: ParseErrorContext): ParserError[];
/**
 * What to add to ANY error in a script with no `//@version` line that parses
 * as v5 or v6: the script was read as v1 and the error is very likely only
 * that. A parse error, a transpile error ("Undeclared identifier 'indicator'")
 * and a built-in the dry run finds missing all start here.
 */
export declare const NO_VERSION_HINT: string;
/**
 * The visitor's "Undeclared identifier 'x'" and "'ns' has no member 'x'" are
 * ordinary errors in the middle of a file. At the very end they are a script
 * cut off in the middle of a word: nothing but whitespace follows the name.
 * Returns the sentence to append, or null.
 */
export declare function explainEndOfFile(source: string, message: string): string | null;
