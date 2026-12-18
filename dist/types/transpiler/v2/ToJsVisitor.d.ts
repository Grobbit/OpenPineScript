/**
 * Pine Script v2 → JavaScript emitter.
 *
 * v2 inherits every line of emit logic from v1 and adds exactly one thing:
 * reassignment with ':='.
 *
 * The operator is a v2 GRAMMAR addition (PineV2Lexer.g4 declares the token,
 * PineV2Parser.g4 the rule), so v1 rejects `x := 1` as a syntax error — its
 * grammar has never heard of the token. There is no "reassignment is not
 * allowed in v1" guard anywhere, because v1 cannot reach one.
 *
 * SCOPE is the part a grammar cannot express, and the documented rule is a
 * DECLARATION rule, not a scope one:
 *
 *   "Pine now supports mutable variables! Use the ':=' operator to assign a new
 *    value to a variable that has already been defined."
 *      — TradingView release notes, Pine v2
 *   "A variable must be declared before you can set a value for it."
 *      — Expressions, declarations and statements (v3 manual, which documents
 *        ':=' as requiring only //@version=2)
 *
 * Neither source restricts ':=' by scope, and the corpus agrees: two published
 * //@version=2 scripts reassign at script scope —
 *
 *     longStopPrice = 0.0                          gap_down_reversal_strategy
 *     longStopPrice := if (strategy.position_size > 0)
 *
 *     if crossunder(corVix, -.1) or ...            VIX_bonds_strategy
 *         signal1 := -100
 *
 * An earlier version of this file restricted ':=' to for-loop accumulators and
 * rejected both. That restriction was inferred, not sourced, and it was wrong:
 * TradingView compiled and published these scripts. What is enforced now is the
 * rule the documentation actually states — assign only to a name that was
 * declared.
 *
 * v3 inherits this guard unchanged. ':=' scope was never a v1→v2→v3 delta.
 *
 * ⚠ See the sourcing note in grammar/v2/PineV2Lexer.g4 on why ':=' is placed at v2
 * rather than v1. If that turns out to be wrong, this class moves to v1 wholesale.
 */
import type { PineVersion } from "../common/version";
import { V1ToJsVisitor } from "../v1/ToJsVisitor";
import { Var_assignContext, Global_stmt_contentContext, Local_stmt_contentContext } from "../../parser/v2/generated/PineV2Parser";
export type { Local_stmt_contentContext };
export declare class V2ToJsVisitor extends V1ToJsVisitor {
    protected readonly version: PineVersion;
    /**
     * ':=' assigns to a variable "that has already been defined". Assigning to a
     * name that is never declared is the `Undeclared identifier` error, which is
     * how `if x==1 / y := 2` fails on TradingView.
     *
     * Scope is deliberately NOT checked — see the sourcing note at the top of this
     * file. POSITION is not checked here either: forward references are legal in
     * v2, and v3 rejects them through `enforceNoForwardReference`, which already
     * sees this id because `visitVar_assign` visits it.
     */
    protected enforceDeclaredBeforeReassignment(ctx: Var_assignContext): void;
    /** Handle: x := 1 */
    visitVar_assign(ctx: Var_assignContext): string;
    /**
     * v2's global_stmt_content / local_stmt_content gained a `var_assign`
     * alternative, so the statement dispatcher has to route it. Everything else
     * falls through to the inherited implementation.
     */
    protected visitContent(ctx: Global_stmt_contentContext | Local_stmt_contentContext): string;
    /**
     * ':=' is a binding form too, so a function body ending in one returns the
     * reassigned variable. v1 only knows about '='.
     */
    protected trailingValueName(content: Local_stmt_contentContext): string | null;
}
