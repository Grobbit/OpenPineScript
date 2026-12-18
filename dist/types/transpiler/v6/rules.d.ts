/**
 * Static facts the v6 emitter needs about an expression, and the tables of
 * names the migration guide's rules apply to.
 *
 * ── The rule every predicate here follows ──────────────────────────────────
 *
 * Each answers "PROVABLY", never "probably". These feed compile errors, and
 * the two ways to be wrong are not symmetric: a missed case compiles a script
 * TradingView would have rejected — the status quo at v5 — while a false
 * positive rejects a correct script outright. So a predicate that cannot prove
 * its answer says no. This is the same contract `isStaticallyBool` in
 * ../common/passes/ScopeAnalysis.ts states, and the two are meant to be read
 * together.
 *
 * Source for every table: the v6 migration guide,
 * https://www.tradingview.com/pine-script-docs/migration-guides/to-pine-version-6/
 */
import type { ScopeInfo } from "../common/passes/ScopeAnalysis";
/** Duck-typed node access — the generated contexts share no usable base type. */
export declare function kids(node: any): any[];
export declare function ruleName(node: any): string;
export declare function unwrap(node: any): any;
/** Is `node` provably an int or float value? */
export declare function isStaticallyNumeric(node: any, scopes: ScopeInfo): boolean;
/** The type name to put in a diagnostic for a numeric node: int, or float. */
export declare function numericTypeName(node: any, scopes: ScopeInfo): "int" | "float";
/** Is `node` a literal value — `6`, `"text"`, `true`, `#FF0000`? */
export declare function isLiteral(node: any): boolean;
/** Is `node` the bare identifier `na`? */
export declare function isNaLiteral(node: any): boolean;
/**
 * MG §"Removal of `when` parameter": removed from these seven functions.
 */
export declare const WHEN_REMOVED: Set<string>;
/**
 * MG §"The `transp` parameter is removed": from these six functions.
 */
export declare const TRANSP_REMOVED: Set<string>;
/** Does `callee`'s parameter `name` take a unique type? Built-ins only. */
export declare function isUniqueParam(callee: string, name: string): boolean;
/** Is `node` a bare read of a unique-type constant, like `plot.style_line`? */
export declare function isUniqueConstant(node: any): boolean;
/**
 * Parameters of built-ins that take a "simple" length, where v6 makes passing
 * a mutable variable a compile error (MG §"Mutable variables are always
 * series"). The guide's own example is `ta.ema`; each entry below is a
 * parameter the reference manual types as "simple int". Indices are the
 * POSITIONAL slot, names the keyword.
 */
export declare const SIMPLE_LENGTH_PARAMS: ReadonlyMap<string, ReadonlyArray<[number, string]>>;
/**
 * Is `node` provably a "series" value?
 *
 * True when it reads a bar-varying built-in, calls a `ta.*` or `request.*`
 * function, or reads a variable that is reassigned with `:=` — which v6 makes
 * series unconditionally (MG §"Mutable variables are always series").
 */
export declare function isStaticallySeries(node: any, scopes: ScopeInfo): boolean;
/**
 * Does `node` read a numeric literal below 1 — `0`, `-5`, `0.5`?
 *
 * MG §"Minimum linewidth is 1". Only literals are decided here: a computed
 * width is a run-time value on TradingView too.
 */
export declare function isLiteralBelowOne(node: any): boolean;
/** Does the declaration pass `dynamic_requests = false`? */
export declare function declaresStaticRequests(root: any): boolean;
/**
 * User functions that reach a `request.*()` call, directly or by calling
 * another such function. A fixed point over the call graph, because the
 * wrapper may itself be wrapped.
 */
export declare function findRequestingFunctions(root: any): Set<string>;
/**
 * Is `node` inside the body of a loop or conditional? Stops at a function
 * definition: a function's body is its own scope, and whether IT runs
 * conditionally is decided where it is called.
 *
 * "Body", not condition: `if request.security(…) > 0` evaluates the request in
 * the enclosing scope, so only a request below a block counts.
 */
export declare function insideConditionalOrLoop(node: any): boolean;
/** `dynamic_requests` as the declaration states it: "true", "false", or absent. */
export declare function dynamicRequestsSetting(root: any): string | null;
/** The name of the script's declaration call: indicator, strategy or library. */
export declare function declarationName(root: any): string | null;
/** Every call name in the script. */
export declare function allCallNames(root: any): Set<string>;
export declare function hasIndicatorOutput(root: any): boolean;
/**
 * Is `node` PROVABLY a colour: a `color.*` constant, a `color.new/rgb/
 * from_gradient` result, or a `#hex` literal.
 */
export declare function isColorExpression(node: any): boolean;
