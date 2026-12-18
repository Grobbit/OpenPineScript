/**
 * Pine Script v5 token source.
 *
 * v5 adds two tokens (WHILE, SWITCH), which shifts every inherited token id.
 * The shared indentation logic reads its ids from the lexer class it is applied
 * to, so that renumbering is absorbed automatically — nothing here needs to
 * know about it.
 *
 * Indentation behaviour itself is unchanged. `while` and `switch` open blocks
 * exactly the way `if` and `for` do — a newline plus an indent — so the
 * inherited BEGIN/END/LEND logic already describes them. `switch` bodies are
 * the one new shape, and they are ordinary indented blocks whose lines happen
 * to contain '=>'; ARROW is already excluded from the continuation set for
 * multi-line function definitions, which is the same reason it must be
 * excluded here.
 */
import { PineV5Lexer } from "../../parser/v5/generated/PineV5Lexer.js";
declare const PineV5TokenSource_base: {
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
} & typeof PineV5Lexer;
export declare class PineV5TokenSource extends PineV5TokenSource_base {
}
export {};
