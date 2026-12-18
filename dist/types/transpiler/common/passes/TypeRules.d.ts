/**
 * What the emitter can PROVE about the type of an expression, for the type
 * errors TradingView raises at compile time (v4+): a float stored in an `int`,
 * a float passed where an `int` length is required.
 *
 * Every answer here is "provably", never "probably". A false positive rejects
 * a script TradingView accepts; a miss leaves the status quo. So anything not
 * listed below is "unknown", and unknown never produces an error. Narrower than
 * `isStaticallyNumeric` in ../../v6/rules.ts on purpose: that one answers
 * "int or float", this one answers "float".
 */
import type { ScopeInfo } from "./ScopeAnalysis";
/** Is `node` provably a float? */
export declare function isProvablyFloat(node: any, scopes: ScopeInfo): boolean;
/** Is `node` the bare identifier `na`? */
export declare function isPlainNa(node: any): boolean;
/**
 * Is `node` provably a CONSTANT number — a literal, `math.pi`, or `+ - * / %`
 * over constants, directly or through a script-scope name bound once to one
 * and never reassigned? TradingView prints a constant float differently from a
 * series one in v4/v5 `str.tostring` (see runtime/v1/stdlib/str.ts).
 *
 * Provably, as everywhere here: anything else — inputs, `syminfo.*`, calls,
 * ternaries, a name in a function or block — is not constant.
 */
export declare function isConstNumber(node: any, scopes: ScopeInfo, seen?: Set<string>): boolean;
/**
 * TradingView's compile-time value of a constant `+ - *` expression, or null when the node is not one.
 *
 * Each `+`, `-`, `*` whose operands are both compile-time constants is done exactly on the operands' shortest
 * decimal forms and rounded back to a double per operation (`decimalOp`): `1.0 - 0.9` is 0.1 (IEEE
 * 0.09999999999999998), `0.1 * 3` is 0.3, `1e16 + 1.0 - 1e16` is 0 (1e16 + 1 rounds back to 1e16), and
 * `1e6 + 1e-10` stays above 1e6 (a 15-digit rounding would merge them; the float-eq probe says they differ).
 * Division and `%` are not folded (`0.3 / 0.1` stays
 * 2.9999999999999996) and end the constant: a chain through them is left to the runtime. Operands: numeric
 * literals, unary minus, and script-scope names bound once, never reassigned, untyped or typed int/float
 * (`float x = 0.9; 1.0 - x` is 0.1). Not: inputs, series (`close * 0 + 1.0 - 0.9` stays IEEE), calls, math.pi.
 * TradingView probes triage/r6 ind2p p_n128_features_adam4 (an Adam with `(1.0 - 0.9) * g`, bit for bit over the
 * whole history only with 0.1) and triage/r6 cfold p_const_fold_rules (a..i above); capture n128.
 * Per operation: `1e16 + 1.0 - 1e16` = 0 rules out one exact pass over the whole expression.
 */
export declare function constFold(node: any, scopes: ScopeInfo, seen?: Set<string>): number | null;
