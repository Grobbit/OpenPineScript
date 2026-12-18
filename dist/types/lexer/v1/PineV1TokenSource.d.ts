/**
 * Pine Script v1 token source — the base of the lexer hierarchy.
 *
 * Applies the shared indentation logic to v1's own generated lexer.
 */
import { PineV1Lexer } from "../../parser/v1/generated/PineV1Lexer.js";
declare const PineV1TokenSource_base: {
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
} & typeof PineV1Lexer;
export declare class PineV1TokenSource extends PineV1TokenSource_base {
}
export {};
