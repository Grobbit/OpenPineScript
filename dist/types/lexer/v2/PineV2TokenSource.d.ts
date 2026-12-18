/**
 * Pine Script v2 token source.
 *
 * v2 changes nothing about indentation handling, so it imports the shared logic
 * from v1 and applies it to v2's own generated lexer.
 *
 * Note this deliberately does NOT extend PineV1TokenSource: that would inherit
 * v1's LEXER along with the behaviour, and parse v2 with v1's token set. See the
 * header of lexer/v1/IndentTokenSource.ts.
 */
import { PineV2Lexer } from "../../parser/v2/generated/PineV2Lexer.js";
declare const PineV2TokenSource_base: {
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
} & typeof PineV2Lexer;
export declare class PineV2TokenSource extends PineV2TokenSource_base {
}
export {};
