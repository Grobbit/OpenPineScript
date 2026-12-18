import { Context } from "../context";
import { StdlibEntry } from "./metadata";
/**
 * The v1–v3 stdlib: everything generated, minus the namespaces that do not
 * exist yet.
 *
 * The subtraction is what keeps `array.new_float`, `label.new` and `str.length`
 * from resolving at v1 — they live in the ordinary stdlib source files, because
 * the runtime is one implementation across versions, so nothing else would stop
 * them.
 */
export declare const BASE_REGISTRY: Record<string, StdlibEntry>;
/** The v4-only names, kept aside so v4's view can add them back. */
export declare const V4_NAMESPACE_REGISTRY: Record<string, StdlibEntry>;
/** The v5-only names, kept aside so v5's view can add them back. */
export declare const V5_NAMESPACE_REGISTRY: Record<string, StdlibEntry>;
export declare const V4_REGISTRY: Record<string, StdlibEntry>;
export declare const V4_VIEW: Record<string, StdlibEntry>;
export declare const V5_REGISTRY: Record<string, StdlibEntry>;
/** What a v5 script may spell. */
export declare const V5_VIEW: Record<string, StdlibEntry>;
/**
 * The v6-only names, kept out of every earlier view and added back here.
 *
 * Built from GENERATED rather than from a literal, so a name on the v6 list
 * that nothing implements yet is simply absent — rather than a registry entry
 * pointing at nothing, which would compile and then fail at run time.
 */
export declare const V6_REGISTRY: Record<string, StdlibEntry>;
/**
 * What a v6 script may spell.
 *
 * v6 is the first version since v3 that renames nothing. Its registry delta is
 * entirely SUBTRACTIVE plus a handful of new members, so this view is built
 * the same way V5_VIEW is — remove, then add — with an empty rename table.
 *
 * The removals are the migration guide's: `transp` off the six plotting
 * functions, `when` off the seven strategy functions. Those are PARAMETERS
 * rather than registry keys, so they are enforced by the emitter, which can
 * name the line; see transpiler/v6/ToJsVisitor.ts. Nothing v5 could spell as a
 * NAME was taken away, which is why V6_REMOVED is empty rather than absent —
 * an empty list that is spread is a statement that the question was asked.
 */
export declare const V6_VIEW: Record<string, StdlibEntry>;
/**
 * Every name the RUNTIME can resolve, at any version.
 *
 * Deliberately the union. The runtime is shared across versions by design
 * (docs/common/ARCHITECTURE.md ("Design rules")) and is not the gatekeeper — the
 * transpiler decides what a given version may spell and refuses to emit
 * anything else. A union here just means the sandbox can execute whatever the
 * transpiler let through.
 *
 * ORDER MATTERS for the one key that means different things at different
 * versions: `input.float` is a constant at v4 and a function at v5, and one
 * sandbox holds one object per name. V5_NAMESPACE_REGISTRY comes after
 * V4_REGISTRY so the FUNCTION wins, and ./inputs.ts gives that function a
 * `valueOf` returning the v4 constant so both readings survive.
 */
export declare const REGISTRY: Record<string, StdlibEntry>;
/**
 * The view a given version writes against.
 *
 * Used by `createStdlib` to settle the handful of keys that MEAN different
 * things at different versions. It is not a gatekeeper — the transpiler decides
 * what a version may spell, and this function is never consulted about whether
 * a name is allowed, only about which of two meanings a name has.
 */
export declare function viewFor(version: number): Record<string, StdlibEntry>;
export declare function createStdlib(ctx: Context): Record<string, any>;
export { UNIMPLEMENTED_BUILTINS } from "./renames";
