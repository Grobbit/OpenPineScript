/**
 * Pine Script v3 → JavaScript emitter.
 *
 * ── THE WORKED EXAMPLE OF A VERSION DELTA ───────────────────────────────────
 *
 * v3 inherits every line of emit logic from v2 (and thus v1). This file
 * contains ONLY what the v2→v3 migration guide documents:
 *
 *   1. A variable may not reference itself in its own '=' declaration.
 *   2. An identifier may not be used before it is declared.
 *   3. Bools no longer coerce to numbers in arithmetic.
 *   4. A ':='-mutated variable may not be passed to security().
 *
 * Each is one `enforce*` method plus a two-line override that calls it and
 * delegates to `super`. Nothing in v1 or v2 was touched to add any of them.
 *
 * Every one is a TIGHTENING. v3 relaxes nothing: an earlier draft listed
 * "':=' becomes available at every scope" as a fifth delta, but v2 never had a
 * scope restriction to lift — see the sourcing note in ../v2/ToJsVisitor.ts.
 *
 * The security() lookahead default also flips in v3, but that is a RUNTIME
 * behaviour rather than an emit one — it lives in the v3 language profile and is
 * read by runtime/v1/stdlib/mtf.ts.
 *
 * NOTE ON `:=` — inherited from v2 wholesale, operator and guard alike. v1
 * rejects it as a syntax error because PineV1Lexer.g4 has no such token.
 */
import type { ParseTree } from "antlr4ng";
import type { PineVersion } from "../common/version";
import { V2ToJsVisitor } from "../v2/ToJsVisitor";
import { Var_defContext, Add_exprContext, Mult_exprContext, Fun_callContext, IdContext } from "../../parser/v3/generated/PineV3Parser";
/** Anything carrying a source position (see the v1 base for why it is structural). */
interface SourceLocated {
    start?: {
        line: number;
        column: number;
    } | null;
}
export declare class V3ToJsVisitor extends V2ToJsVisitor {
    protected readonly version: PineVersion;
    /**
     * `s = nz(s[1]) + close` was the v1/v2 state idiom. v3 requires declaring
     * first (`s = 0.0`) and then assigning with ':='.
     *
     * What is NOT a self-reference (dev-docs/tv-parity/_probes/corpus98/p7_*,
     * p9_*, p10_*, BINANCE:BTCUSDT 1h, 2026-11-14):
     *
     *   - A KEYWORD ARGUMENT's name: `type = input(defval = "A", type = string)`
     *     names a parameter, never reads a variable.
     *   - An `if` expression whose branches declare the name: `hh = if c` /
     *     `hh = 1.0` / `else` / `hh = 2.0`. The branches' `hh` are their own.
     *   - An inner declaration over an OUTER variable of the same name, in a
     *     nested block or a function body: a new local whose initialiser reads the
     *     outer one. See `allowsShadowOfOuter`.
     */
    protected enforceNoSelfReference(name: string, value: ParseTree, ctx: SourceLocated): void;
    /**
     * Does this initialiser read the variable being declared?
     *
     * `skipCallees`: Pine keeps functions and variables in separate namespaces,
     * so `sma = sma(src, length)` binds a VARIABLE from the BUILTIN function and
     * is not self-reference. It is a common published idiom. Arguments are still
     * scanned, so `s = nz(s[1])` is still caught.
     */
    protected valueReadsName(name: string, node: ParseTree | null): boolean;
    /**
     * Does a dotted id (`x.y`, `x.f()`) read the variable `x`? v5 added fields,
     * methods and user types, so there it does unless `x` is a namespace, type,
     * enum or library; before that a dotted name is always a built-in's.
     */
    protected readsDottedRoots(): boolean;
    /** Is `root` a namespace, user type, enum or library alias — a qualifier, not a variable? */
    protected isQualifierRoot(_root: string): boolean;
    /** Does this version refuse a shadow whose outer initialiser is a constant? */
    protected refusesShadowOfConstant(): boolean;
    /**
     * An inner `x = <expr using x>` over an outer `x` is a new local reading the
     * outer one; the outer keeps its value. TradingView v3 and v4 compile that
     * when the outer's initialiser is not a compile-time constant, and refuse
     * with "Undeclared identifier" when it is (a literal or operators over
     * literals); v5 and v6 compile either way.
     *
     * Returns true when the shadow is allowed, false when there is no outer
     * variable (a true self-reference), and throws for the constant case.
     */
    protected allowsShadowOfOuter(name: string, ctx: SourceLocated): boolean;
    /**
     * Every `name = …` declaration and `name := …` assignment of the script, with
     * the blocks around each, built once on first use: `findOuterDeclaration` and
     * `isReassigned` run for every self-referencing declaration, and walking the
     * whole tree for each was quadratic on a large script.
     */
    private shadowIndex;
    private shadowIndexOf;
    /**
     * The nearest earlier declaration of `name` in a scope that strictly
     * encloses `ctx`'s: every block around it also surrounds `ctx`, and `ctx`
     * sits in at least one more. The same block is a redeclaration, not a shadow.
     */
    private findOuterDeclaration;
    /**
     * Is `name` the target of a `:=` anywhere in the scope `outer` was declared in
     * (before or after it)? Such a variable is no longer a constant: TradingView
     * v3 and v4 load a shadow over it (dev-docs/tv-parity/_probes/corpus98/
     * p11_*, J and L).
     *
     * Only a `:=` that assigns `outer` counts: one under a nested declaration of
     * the same name (an earlier `name = …` in a block between it and the scope),
     * or inside a function or loop that binds the name, assigns that shadow.
     */
    private isReassigned;
    /** A function (its parameters) or `for` (its counter) that binds `name` for its body. */
    private bindsName;
    /**
     * A literal, or operators over literals only. Conservative: any name, call or
     * history reference makes it NOT constant, and a shadow of a non-constant is
     * the allowed direction.
     */
    protected isCompileTimeConstant(node: ParseTree | null | undefined): boolean;
    visitVar_def(ctx: Var_defContext): string;
    /** An identifier may not be used before its declaration. Checked lexically. */
    protected enforceNoForwardReference(name: string, ctx: SourceLocated): void;
    visitId(ctx: IdContext): string;
    /**
     * v1/v2 coerced true→1 and false→0; v3 requires an explicit `b ? 1 : 0`.
     *
     * Static detection only, and deliberately conservative — `isStaticallyBool`
     * answers "provably bool", not "possibly bool". A false negative is caught by
     * the runtime backstop in the arithmetic helpers; a false positive would
     * reject valid code.
     */
    protected enforceNoBoolArithmetic(operand: ParseTree, ctx: SourceLocated, op: string): void;
    /**
     * The operator ADJACENT to operand `i`, in a flat `a + b - c` chain.
     *
     * Children alternate operand, operator, operand, …, so operand `i` is
     * preceded by the operator at `i * 2 - 1`. Reading `getChild(1)`
     * unconditionally named the FIRST operator every time, so `z = 1 + 2 - b`
     * with a bool `b` reported "cannot use a bool as an operand of '+'" when the
     * offending operator is '-'. Cosmetic, but a diagnostic that points at the
     * wrong token sends the reader to the wrong place.
     */
    private operatorFor;
    visitAdd_expr(ctx: Add_exprContext): string;
    visitMult_expr(ctx: Mult_exprContext): string;
    /**
     * Its value at HTF evaluation time is not the value the chart context holds,
     * so the result would be silently wrong. Wrap the calculation in a function.
     */
    protected enforceNoMutableSecurityArg(args: ParseTree | null, ctx: SourceLocated): void;
    /**
     * Does this security-family call carry the mutable-argument restriction?
     *
     * A seam, because v5 splits the family: `request.security_lower_tf` keeps the
     * rule and `request.security` loses it. Answering here rather than in
     * `emitSecurity` keeps the walk in one place.
     */
    protected securityRestrictsMutableArgs(_ctx: Fun_callContext): boolean;
    protected emitSecurity(ctx: Fun_callContext): string;
}
export {};
