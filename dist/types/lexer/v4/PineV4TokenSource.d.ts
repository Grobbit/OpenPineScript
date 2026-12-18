/**
 * Pine Script v4 token source.
 *
 * v4 adds eleven tokens (VAR, VARIP, three qualifiers, nine type names), which
 * shifts every inherited token id. The shared indentation logic reads its ids
 * from the lexer class it is applied to, so that renumbering is absorbed
 * automatically — nothing here needs to know about it.
 *
 * Indentation behaviour itself is unchanged from v1: v4 introduces no new block
 * form. `var`/`varip` are modifiers on a declaration, not block openers.
 */
import { PineV4Lexer } from "../../parser/v4/generated/PineV4Lexer.js";
declare const PineV4TokenSource_base: {
    new (...args: any[]): {
        pendingTokens: import("antlr4ng").Token[];
        indentStack: number[];
        indentUnit: number | null;
        parenLevel: number;
        openBrackets: {
            line: number;
            column: number;
        }[];
        lastRealToken: number;
        lineOpensBlock: boolean;
        atLineStart: boolean;
        indentErrors: {
            line: number;
            column: number;
            message: string;
        }[];
        tokenFactory: import("antlr4ng").TokenFactory<import("antlr4ng").Token>;
        nextToken(): import("antlr4ng").Token;
        startsAtColumnZero(t: import("antlr4ng").Token): boolean;
        newlinesIn(t: import("antlr4ng").Token): number;
        handleIndentation(indentLength: number, triggerToken: import("antlr4ng").Token, isEOF?: boolean): import("antlr4ng").Token;
        nextLineStartsWithOperator(): boolean;
        isContinuationIndent(indentLength: number): boolean;
        nextLineStartsWithArithmetic(): boolean;
        createVirtualToken(type: number, text: string, original: import("antlr4ng").Token): import("antlr4ng").Token;
        readonly inputStream: {
            getTextFromInterval(interval: import("antlr4ng").Interval): string;
            LA(offset: number): number;
        } | null;
    };
} & typeof PineV4Lexer;
export declare class PineV4TokenSource extends PineV4TokenSource_base {
}
export {};
