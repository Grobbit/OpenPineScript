/**
 * Pine Script v6 → JavaScript emitter.
 *
 * v6 inherits every line of emit logic from v5 (and so from v1 through v4).
 * This file contains only what TradingView's v6 migration guide and release
 * notes document as different.
 *
 * ── Why so much of v6 lands here ───────────────────────────────────────────
 *
 * "Breaking changes" is TradingView's term for USER SCRIPTS moving v5 to v6.
 * Sorted by where each of the 25 actually lands in this engine, 11 are emit
 * decisions — a different JavaScript expression, or a new compile error over a
 * tree that parses fine. 9 are registry or profile DATA. 5 are run-time, and
 * all 5 are a flag or a broker override rather than a second runtime.
 *
 * So this file is where v6 mostly lives, exactly as transpiler/v5 is where v5
 * mostly lives. Nothing in v1–v5 is touched to add any of it: a v5 script
 * reaches V5ToJsVisitor and emits what it always did.
 */
import type { PineVersion } from "../common/version";
import { V5ToJsVisitor, V5Options } from "../v5/ToJsVisitor";
import type { StdlibEntry } from "../../runtime/v1/stdlib/metadata";
import type { Eq_exprContext } from "../../parser/v1/generated/PineV1Parser";
import { Once_exprContext } from "../../parser/v6/generated/PineV6Parser";
export interface V6Options extends V5Options {
}
/** Anything carrying a source position (see the v1 base for why it is structural). */
interface SourceLocated {
    start?: {
        line: number;
        column: number;
    } | null;
}
/**
 * A triple-quoted literal's text, as a JavaScript string literal.
 *
 * Quoted, from the release notes (April 2026):
 *
 *   "All code between the """ or ''' delimiters in a multiline string
 *    definition represents literal text."
 *   "Each code line between the delimiters defines a separate text line"
 *   "multiline strings automatically include all spaces used for indentation"
 *
 * So newlines are KEPT, and so is every leading space — unlike the inherited
 * `unwrapString`, which collapses a wrapped ordinary string onto one line.
 * Stripping a common indent, the way some languages do, would be the wrong
 * guess: the notes' own example says "any indentation in the definition is
 * still included literally in the string".
 *
 * Escapes keep their ordinary meaning (`\t`, `\\`, `\"`), which is why a
 * backslash and the character after it are copied as a pair. Everything else
 * is re-escaped for JavaScript: a raw newline becomes `\n`, and a bare `"`
 * — legal inside `'''…'''` — becomes `\"`.
 */
export declare function unwrapMultilineString(text: string): string;
export declare class V6ToJsVisitor extends V5ToJsVisitor {
    protected readonly version: PineVersion;
    constructor(options?: V6Options);
    /**
     * MG §"Fractional division of constants": "Non-even int division always
     * returns a fraction (5/2 = 2.5) for all qualifiers." v5 truncated two
     * constant ints; v6 does not.
     */
    protected truncatesConstIntDivision(): boolean;
    /**
     * v6 refuses `x == na` and `x != na` at compile time; v1–v5 compile them
     * (dev-docs/tv-parity/_probes/corpus98/p8_v6_eq_na, 2026-11-14).
     */
    protected enforceNaComparison(ctx: Eq_exprContext): void;
    /** v6's view of the stdlib. See V6_VIEW for what differs from v5's. */
    protected get registry(): Record<string, StdlibEntry>;
    /**
     * A library is read by the grammar of the version IT declares.
     *
     * A v6 script may import a v5 library, and the two grammars disagree: v5
     * lets a library bind a variable called `once`, v6 does not. Parsing every
     * library as v6 would reject published v5 libraries for using a word that
     * was legal when they were written.
     */
    protected parseLibrary(source: string): {
        parsed: ReturnType<typeof import("../../parser/v5").parse>;
        version: PineVersion;
    };
    protected createLibraryVisitor(version: PineVersion, options: V5Options): V5ToJsVisitor;
    /** The types a library constant may have. Release notes, June 2025. */
    private static readonly CONSTANT_TYPES;
    /** Names this library exports as constants. */
    protected exportedConstants: Set<string>;
    /** alias → the constants that library exports, so `alias.NAME` resolves. */
    protected libraryConstants: Map<string, Set<string>>;
    /** The visitor of the library compiled most recently — see compileLibrary. */
    private lastLibraryVisitor;
    /**
     * `export const <type> <NAME> = <value>` — the only form the release notes
     * allow: the `const` qualifier, and one of five types. Anything else is a
     * variable a library cannot export, and is refused here by name.
     */
    visitExport_stmt(ctx: any): string;
    protected exportedMemberJs(name: string, types: ReadonlyMap<string, unknown>, enums: ReadonlyMap<string, unknown>): string;
    protected compileLibrary(path: string, alias: string, source: string, ctx: SourceLocated): {
        js: string;
        exports: Set<string>;
        types: Map<string, string[]>;
        methods: Set<string>;
        methodSigs: Map<string, Array<{
            receiver: string;
            sig: import("../v5/ToJsVisitor").FnOverload;
        }>>;
        members: string[];
        enums: Map<string, string[]>;
    };
    /** `alias.NAME` — a constant an imported library exports. */
    protected emitFieldChain(text: string): string | null;
    visitOther_literal(ctx: any): string;
    protected visitContent(ctx: any): string;
    /**
     * `once [<condition>]` — run the block the first time the condition holds,
     * and never again.
     *
     * Lowered onto `var`, because that is precisely the state the manual
     * describes. From the Conditional structures page:
     *
     *   - on historical bars the block runs once, the first time the condition
     *     is true, and never again;
     *   - on the realtime bar the structure's state is ROLLED BACK between ticks,
     *     so the block can run on several ticks of one bar, and the structure
     *     only goes inactive when the block runs on the bar's closing tick.
     *
     * A `var` flag is committed on a confirmed bar and rolled back on an
     * unconfirmed tick — which is that behaviour exactly, with no new runtime
     * mechanism. `varip` would be wrong: it survives rollback, and would stop
     * the block after the first realtime tick.
     *
     * The flag is keyed by the structure's SOURCE LOCATION through
     * `seriesKey`, so two `once` blocks never share it, and one inside a user
     * function gets the same per-call-site storage a `var` there gets. The
     * manual does not say whether a `once` in a function fires once per call
     * site or once overall; following `var` is the reading consistent with the
     * rest of the language, and it is stated here because it is an assumption.
     *
     * Emitted as a plain `if`, never an IIFE: `once` is a statement with no
     * value (the manual makes assigning one a compile error), and a plain block
     * is what lets `break` and `continue` inside it reach an enclosing loop.
     */
    visitOnce_expr(ctx: Once_exprContext): string;
    /** The value of a block's last statement, or null. */
    protected blockTail(block: any): any | null;
    /** The value an arm of a switch ends with, or null. */
    protected caseTail(arm: any): any | null;
    /**
     * MG §"Explicit bool casting": "int and float values are no longer
     * implicitly cast to bool". A numeric value where a condition is required
     * is a compile error; the fix the guide gives is `bool(x)`.
     */
    protected enforceBoolCondition(node: any, where?: SourceLocated): void;
    visitIf_expr(ctx: any): string;
    visitTernary_expr(ctx: any): string;
    visitUnary_expr(ctx: any): string;
    visitWhile_expr(ctx: any): string;
    /**
     * MG §"Lazy evaluation of conditions": "evaluation stops once the result is
     * determined". v5 evaluated every operand (see the long note on
     * `visitOr_expr` in the v1 base for why, and the golden export that proved
     * it); v6 short-circuits, so a `ta.*` call on the right of an `and` really
     * is skipped on bars where the left is false — the guide's own warning, and
     * TradingView's behaviour, which this engine must reproduce surprise and all.
     *
     * The guide also names the payoff: `arr.size() != 0 and arr.first()` no
     * longer reads an empty array.
     */
    /** MG §"Boolean values cannot be na": a comparison with an na operand is false. */
    protected comparisonSuffix(): string;
    visitOr_expr(ctx: any): string;
    visitAnd_expr(ctx: any): string;
    /**
     * The operands short-circuit, but the base of a history reference `(expr)[n]` in an operand
     * that may be skipped is still written on every bar the statement runs: it is evaluated ahead
     * of the chain and read by name inside it. TradingView capture, popular-author batch
     * 2026-11-21, n146 (v6): `timeframe.isintraday and (timeframe.change("D") or
     * timeframe.change("D")[1])` is true on the bar after a day starts, where the `[1]` operand
     * was skipped (its left side was true); with the base carried over the skipped bar instead,
     * an FVG TradingView blocks was created and 13 drawings differed (all match with this).
     * Only the history base moves; everything else in the operand stays lazy.
     */
    private lazyChain;
    /**
     * MG §"Boolean values cannot be na": "In if/switch expressions returning
     * bool, a missing branch yields false instead of na."
     *
     * Decided from the FIRST branch's value, which is the type the structure
     * has: Pine requires every branch to agree, and disagreeing is a separate
     * compile error on TradingView.
     */
    protected ifFallthrough(ctx: any): string;
    protected switchFallthrough(ctx: any): string;
    /**
     * MG §"Unique parameters cannot be na": "switch needs a default branch, and
     * if needs an else branch, when the result is a unique type" — because the
     * missing branch would be `na`, which a unique type can no longer hold.
     *
     * Only in VALUE position. A statement-`if` produces nothing, so its missing
     * branch produces no `na` either.
     */
    protected enforceUniqueIfHasElse(ctx: any): void;
    visitSwitch_expr(ctx: any): string;
    /** Is this switch a statement whose value is discarded? */
    protected isStatementSwitch(ctx: any): boolean;
    /**
     * MG §"Boolean values cannot be na": "Declaring a bool with na as its
     * default is invalid."
     */
    visitVar_def(ctx: any): string;
    /**
     * MG §"History-referencing operator":
     *
     *   - "[] on a literal or constant is a compile error"
     *   - "obj.field[10] is invalid. Use (obj[10]).field"
     */
    visitSqbr_expr(ctx: any): string;
    /**
     * MG §"Dynamic for loop boundaries": "The to_num expression ... is
     * re-evaluated before every iteration." v5 read it once.
     *
     * The same loop as the v1 base in every other respect — start value, step
     * magnitude and DIRECTION are still fixed when the loop starts — with the
     * bound moved into a thunk that is called once before the first iteration
     * and again after each one. Calling it in the loop CONDITION instead would
     * evaluate it twice before the first pass, and a bound with a side effect —
     * the guide's own example appends to an array — would see that.
     */
    visitFor_expr(ctx: any): string;
    /**
     * True when the declaration says `dynamic_requests = false`.
     *
     * MG §"Dynamic requests": v6 defaults it to true, so `request.*()` may run
     * in loops and conditional blocks. Turned off EXPLICITLY, "calling
     * request.*() inside loop or conditional scopes, even through a wrapper
     * function, is a compile error". This engine never restricted request scope
     * at v5 either, so the default case needs nothing; only the opt-out does.
     */
    protected dynamicRequestsOff: boolean;
    /**
     * User functions that issue a request, directly or through another user
     * function — the "wrapper function" of the rule.
     */
    protected requestingFunctions: Set<string>;
    visitPine_script(ctx: any): string;
    protected enforceStaticRequestScope(ctx: any, callee: string): void;
    visitFun_call(ctx: any): string;
    /** The keyword arguments of a call, in order. */
    protected kwArgs(ctx: any): Array<{
        name: string;
        value: any;
        node: any;
    }>;
    /** The positional arguments of a call, in order. */
    protected posArgs(ctx: any): any[];
    protected enforceV6CallRules(ctx: any): void;
}
export {};
