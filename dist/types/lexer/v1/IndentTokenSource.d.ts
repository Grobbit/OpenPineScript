/**
 * Indentation-sensitive token source — BASE (v1).
 *
 * Pine Script is indentation-structured, but ANTLR lexers are not. This wraps a
 * generated lexer and rewrites its raw LBEG (newline + leading whitespace)
 * tokens into the virtual BEGIN / END / LEND tokens the parser grammars expect.
 *
 * ── Why this is a MIXIN and not a plain base class ──────────────────────────
 *
 * Every version generates its own lexer class (PineV1Lexer, PineV2Lexer, …), and
 * a class can only extend one of them. A subclass chain like
 * `PineV2TokenSource extends PineV1TokenSource` would therefore inherit v1's
 * LEXER, not v2's — silently parsing every version with v1's token set.
 *
 * The mixin inverts that: each version applies this shared logic to ITS OWN
 * generated lexer, so the behaviour is inherited while the token set is not.
 *
 * ── Why token ids are read off the class, not imported ──────────────────────
 *
 * Token numbering differs per version: v3 declares ASSIGN in the importing
 * grammar, which shifts every inherited token's id. Hard-coding v1's numbers
 * would mis-identify parentheses in v3. Ids are read from the concrete lexer
 * class passed in, so each version is self-consistent by construction.
 */
import { Token, TokenFactory, Interval } from "antlr4ng";
/** The token ids this logic needs. Every version's lexer declares all of them. */
export interface IndentTokenIds {
    readonly LPAR: number;
    readonly RPAR: number;
    readonly LSQBR: number;
    readonly RSQBR: number;
    readonly LBEG: number;
    readonly BEGIN: number;
    readonly END: number;
    readonly LEND: number;
}
/**
 * The slice of a generated lexer this logic touches.
 *
 * Deliberately NOT antlr4ng's `Lexer`: that class is abstract, and a mixin whose
 * base is typed as an abstract class is itself treated as abstract, so the
 * returned class cannot be instantiated. The concrete generated lexers supply
 * those members; describing only what is used here keeps the mixin concrete.
 */
interface LexerLike {
    nextToken(): Token;
    readonly inputStream: {
        getTextFromInterval(interval: Interval): string;
        LA(offset: number): number;
    } | null;
}
/** Mixin bases must accept `...args: any[]` — TS2545. */
type GeneratedLexerCtor = new (...args: any[]) => LexerLike;
/** Per-version behaviour of the shared indentation logic. */
export interface IndentOptions {
    /**
     * TradingView's line-wrapping rule, applied literally: a line indented by a
     * number of spaces that is NOT a multiple of four continues the line above,
     * wherever the lines around it sit. Off, the lexer keeps its older
     * permissive reading: 2-space blocks are blocks.
     */
    readonly strictContinuation?: boolean;
    /**
     * A line at column 0 ends the statement even inside open parentheses, so an
     * unclosed call is an error. TradingView does this on v1 to v5 (probes
     * version-scope/v{1,2,3,4}-col0-paren; v5 KAMA, ENGINE-BUGS 3) but accepts a
     * column-0 `)` at v6 (run 75178dcf), so only v6 leaves it off.
     */
    readonly columnZeroEndsCall?: boolean;
}
export declare function IndentTokenSource<TBase extends GeneratedLexerCtor>(Base: TBase, options?: IndentOptions): {
    new (...args: any[]): {
        pendingTokens: Token[];
        indentStack: number[];
        /** Established by the first indent; later indents must be a multiple of it. */
        indentUnit: number | null;
        /** Inside ( ) or [ ], newlines are plain whitespace. */
        parenLevel: number;
        /** Position of each open ( or [, innermost last, for the column-0 error. */
        openBrackets: {
            line: number;
            column: number;
        }[];
        /** Type of the last real (non-virtual) token, for continuation detection. */
        lastRealToken: number;
        /**
         * Has the logical line being read contained a block-opening token?
         *
         * If it has, the next indented line is that block's BODY and cannot be a
         * continuation of this one. Reset when a new logical line begins — not when
         * a continuation is absorbed, because that is still the same line.
         */
        lineOpensBlock: boolean;
        /** No real token yet on this line, or only `export`. */
        atLineStart: boolean;
        /**
         * Structural indentation errors, drained by createParser.
         *
         * Public because it crosses the lexer/parser boundary: the token source has
         * no access to the parser's error listeners, and these must be reported
         * alongside syntax errors rather than written to the console.
         */
        indentErrors: {
            line: number;
            column: number;
            message: string;
        }[];
        tokenFactory: TokenFactory<Token>;
        nextToken(): Token;
        /** Is the line that LBEG token `t` introduces flush against column 0? */
        startsAtColumnZero(t: Token): boolean;
        /** Line number of the last line an LBEG token spans. */
        newlinesIn(t: Token): number;
        handleIndentation(indentLength: number, triggerToken: Token, isEOF?: boolean): Token;
        /**
         * Does the line about to start BEGIN with an operator?
         *
         * The other half of continuation detection. A break can be written either
         * side of the operator, and published code does both:
         *
         *     esam = poles == 3
         *          ? get3PoleSSF(mom, length)      <- leading '?'
         *          : get2PoleSSF(mom, length)
         *
         * The previous line ends on a complete expression (`3`), so the
         * end-of-line test cannot see this one.
         *
         * Read straight off the character stream because the token for that line
         * has not been produced yet, and a token source cannot look ahead through
         * itself. Restricted to '?', ':', 'and' and 'or' — the forms that actually
         * occur — because a leading '-' or '*' is ambiguous with a statement, and
         * over-reaching here would silently glue two statements together.
         */
        nextLineStartsWithOperator(): boolean;
        /**
         * The manual's rule for a wrapped line: "Lines that are continuations ...
         * must be indented with any number of spaces which isn't a multiple of
         * four", because four is how a block is opened. So a deeper line that is
         * not on the four-space grid continues the line above, whatever that line
         * ended with or this one starts with — `>= x`, `math.min(`, `.style(…)`.
         *
         * Only while the script's blocks are on that grid: a script indenting its
         * blocks by two (which TradingView rejects, and this engine has always
         * accepted) keeps being read as blocks.
         */
        isContinuationIndent(indentLength: number): boolean;
        /**
         * Does the line about to start begin with a BINARY ARITHMETIC operator?
         *
         * Kept apart from `nextLineStartsWithOperator` because it is only safe
         * under two extra conditions the caller checks: the line must be INDENTED,
         * and the previous line must not have opened a block. `?`, `:`, `and` and
         * `or` need neither — none of them can begin a statement — which is why
         * they are recognised unconditionally.
         *
         * A '/' is deliberately absent: a line starting with one is `//`, a
         * comment, which the blank-and-comment branch above has already handled.
         */
        nextLineStartsWithArithmetic(): boolean;
        createVirtualToken(type: number, text: string, original: Token): Token;
        readonly inputStream: {
            getTextFromInterval(interval: Interval): string;
            LA(offset: number): number;
        } | null;
    };
} & TBase;
export {};
