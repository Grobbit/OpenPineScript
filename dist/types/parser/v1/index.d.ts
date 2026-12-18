/**
 * Pine Script v1 parser entry point — the base of the parser hierarchy.
 *
 * The parse procedure itself (wire up the token source, collect lexer AND parser
 * diagnostics, run the entry rule) is identical for every version. It lives here
 * as `createParser`, and each later version applies it to its own generated
 * classes. See parser/v2/index.ts and parser/v3/index.ts.
 */
import { CommonTokenStream, BaseErrorListener, Lexer, Parser } from "antlr4ng";
export interface ParserError {
    line: number;
    column: number;
    message: string;
    /** The parser's own text, when `message` was rewritten to say what is wrong. */
    original?: string;
}
/**
 * Collects diagnostics from either a lexer or a parser.
 *
 * The parameters are `any` because antlr4ng types this callback against the
 * recogniser's ATN simulator, which differs between the two — one listener class
 * cannot satisfy both signatures nominally, and only `line`/`column`/`msg` are
 * read here.
 */
export declare class ErrorCollector extends BaseErrorListener {
    errors: ParserError[];
    syntaxError(recognizer: any, offendingSymbol: any, line: number, charPositionInLine: number, msg: string, e: any): void;
}
export interface ParseResult<TTree> {
    tree: TTree;
    errorCount: number;
    errors: ParserError[];
}
/**
 * Builds a `parse(source)` for one version, from that version's token source
 * and parser. `entry` names the grammar's start rule.
 */
export declare function createParser<TParser extends Parser, TTree>(TokenSourceCtor: new (input: any) => Lexer, ParserCtor: new (input: CommonTokenStream) => TParser, entry: (parser: TParser) => TTree): (source: string) => ParseResult<TTree>;
export declare const parse: (source: string) => ParseResult<import("./generated/PineV1Parser.js").Pine_scriptContext>;
