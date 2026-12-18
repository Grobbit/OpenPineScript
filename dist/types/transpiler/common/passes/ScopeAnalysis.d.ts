/**
 * Pre-emit analysis pass.
 *
 * Collects facts about the whole script that a single-pass emitter cannot see,
 * because they depend on code that appears LATER in the file:
 *
 *  - which identifiers are declared, and where (forward-reference detection)
 *  - which identifiers are ever mutated with ':=' (v3 forbids passing those to
 *    security(), because the HTF sub-evaluation would see the wrong value)
 *  - which identifiers hold a boolean (v3 forbids implicit bool→number
 *    arithmetic, and the operand is usually a variable rather than a literal)
 *
 * Runs before ToJsVisitor and hands it a read-only ScopeInfo.
 */
import type { ParseTree, ParserRuleContext } from "antlr4ng";
export interface Declaration {
    line: number;
    column: number;
}
export interface ScopeInfo {
    /** name → position of its first '=' binding, script scope only. */
    declared: ReadonlyMap<string, Declaration>;
    /**
     * Names assigned with ':=' AT SCRIPT SCOPE.
     *
     * Scope-aware for the same reason `declared` is. These were collected
     * script-wide, so a function local shadowing a global made the global look
     * mutable, and v3's security() guard rejected valid code:
     *
     *     f(z) =>
     *         src = z
     *         src := src * 2      // function-local
     *         src
     *     src = close             // never mutated
     *     a = security(tickerid, "D", src)   → "cannot use mutable variable 'src'"
     */
    mutated: ReadonlySet<string>;
    /**
     * Names whose declared value is statically a boolean, AT SCRIPT SCOPE.
     *
     * Same fix, same reason — a function-local `up = close > open` made a global
     * numeric `up` look boolean and v3's arithmetic guard rejected `up + 1`.
     *
     * The trade-off is a false NEGATIVE inside function bodies: bool arithmetic on
     * a function-local is no longer caught statically. That is the safe direction —
     * the runtime backstop in the arithmetic helpers still sees it, whereas a false
     * positive rejects a script outright.
     */
    booleans: ReadonlySet<string>;
    /** user-defined function names. */
    functions: ReadonlySet<string>;
    /** all identifiers bound anywhere, including function parameters and loop vars. */
    bound: ReadonlySet<string>;
    /**
     * Names bound INSIDE a function body — parameters and locals.
     *
     * A function body runs at CALL time, so a name that is local to a function
     * says nothing about the lexical position of a same-named global. Without
     * this, a function whose body declares `src` was reported as forward-
     * referencing a global `src` declared further down the file, which rejected
     * valid published code (v3/cci_commodity_channel_index.pine).
     */
    functionScoped: ReadonlySet<string>;
    /**
     * name → the LOCAL SCOPE of each of its bindings, `null` for a binding at
     * script scope.
     *
     * From the manual's programming FAQ: "The global scope is all of the script
     * that is not inside a function, if statement, or other conditional
     * structure", and "only code that is in the same local scope can access a
     * local variable."
     *
     * `bound` and `declared` are flat sets, so a name bound only inside an `if`
     * block looked declared everywhere. TradingView's own "Scope demo" —
     *
     *     if barstate.isconfirmed
     *         int localValue = close > open ? 1 : -1
     *     plot(localValue, ...)
     *
     * — exists to show that this is an error, and the page names it: "gives an
     * 'Undeclared identifier' error when we try to access a local variable from
     * the global scope". Here it emitted `opsv2_localValue`, which `with(sandbox)`
     * turned into a ReferenceError on the first bar. It was the last such crash
     * in the whole documentation corpus.
     *
     * A SPAN rather than a depth, because visibility is a question about two
     * positions and not about nesting: a name bound in one block is invisible in
     * its SIBLING, which is at the same depth.
     */
    scopesOf: ReadonlyMap<string, ReadonlyArray<Span | null>>;
    /**
     * user function name → how many values its tuple body returns.
     *
     * "Programmers can write functions that return multiple values or references
     *  by using a tuple as the FINAL STATEMENT in the function's body" — so the
     * arity is a property of the definition and nothing else can supply it. The
     * destructuring site needs it to check `[a, b] = f()` against `f`, and Pine
     * permits forward references, so it cannot be read off the emitter's own
     * left-to-right walk.
     *
     * Absent for a function whose last statement is not a `[ ... ]` list, which
     * is how the destructuring site tells "returns a tuple of the wrong size"
     * from "does not return a tuple at all".
     */
    tupleArity: ReadonlyMap<string, number>;
    /**
     * Functions whose body COULD end in a tuple without stating its width —
     * a call, a switch — so a `[a, b] = f()` against them cannot be refused.
     */
    mayReturnTuple: ReadonlySet<string>;
    /**
     * name → its Pine TYPE, where that is knowable without evaluating anything.
     *
     * v5 dispatches an overloaded method on its receiver: "The underlying type of
     * each variable determines which overload of `getType()` the compiler will
     * use." So the compiler needs a type for a bare name, and this is the least
     * machinery that supplies one.
     *
     * Deliberately conservative — it answers "provably this type", not "probably
     * this type", and is absent for anything it cannot prove. The consumer turns
     * an absence into a diagnostic that names the overloads it could not choose
     * between, so a wrong guess is never silently dispatched on.
     *
     * Script scope only, for the same reason `booleans` is: a function-local
     * shadowing a global would otherwise retype the global.
     */
    staticTypes: ReadonlyMap<string, string>;
    /**
     * name → the initialiser of a bare script-scope `name = expr` binding.
     *
     * Only the plain form — no `var`/`varip`, no qualifier, no type — because
     * that is the one whose constness follows from its initialiser alone.
     * Consulted by `isConstNumber`, which also requires the name to be bound
     * once and never reassigned.
     */
    inits: ReadonlyMap<string, any>;
    /**
     * name -> initialiser of a script-scope binding that may be a compile-time constant: the bare form, or one
     * typed `int`/`float` (optionally `const`), never `var`/`varip`. `float x = 0.9` counts: TradingView folds
     * `1.0 - x` like `1.0 - 0.9` (probe triage/r6 cfold p_const_fold_rules, plot h). Consulted by `constFold`,
     * which also requires the name to be bound once and never reassigned.
     */
    constInits?: ReadonlyMap<string, any>;
}
/** Half-open in neither direction: both token indices are inside the scope. */
export interface Span {
    start: number;
    stop: number;
}
/**
 * The width of each way out of an `if` or `switch` that initialises a tuple:
 * the length of a `[ … ]` it ends in, 1 for a plain expression with no call
 * in it, and null where the width is not visible here (a call, a loop, a
 * statement). Nested conditionals contribute their own branches.
 */
export declare function branchTupleWidths(node: any): Array<number | null>;
/**
 * Is this expression statically known to be a boolean?
 *
 * Deliberately conservative — it answers "provably bool", not "possibly bool".
 * A false negative is caught by the runtime backstop in the arithmetic
 * helpers; a false positive would reject valid code.
 */
export declare function isStaticallyBool(node: any, booleans: ReadonlySet<string>): boolean;
export declare function analyseScopes(tree: ParseTree | ParserRuleContext): ScopeInfo;
