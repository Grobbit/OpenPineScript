/**
 * Copies a built-in's persistent state for the per-bar rollback point.
 *
 * Every stateful call site is snapshotted on every bar (see `call` in
 * ./context.ts), and a state is usually a rolling buffer: `ta.sma` keeps up to
 * 5,000 values. `structuredClone` of that, once per site per bar, was most of
 * the run on a 110,000-bar chart (70% for a script with a few moving averages).
 *
 * States are plain data, so a plain copy does the same job: objects of
 * primitives, arrays of primitives, and those nested. Anything else — a Map, a
 * class instance, a function (which `structuredClone` refuses, and the caller
 * reports), a value reachable twice (whose sharing `structuredClone` keeps) —
 * hands the WHOLE value to `structuredClone`, so what it copies, and what it
 * throws on, is unchanged.
 *
 * Not in stdlib/, where every export becomes a Pine built-in.
 */
/** What `structuredClone(v)` returns, faster for plain data. */
export declare function cloneState<T>(v: T): T;
