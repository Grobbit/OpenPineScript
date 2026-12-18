import { Context } from "./context";
/** Captured head state of a Series for live-tick rollback (P3). */
export interface SeriesSnapshot<T = any> {
    len: number;
    val: T | null;
    start: number;
    fallback: any;
    locked: boolean;
}
/**
 * Series<T> - Sparse Time-Series Storage
 * * STRATEGY: SPRASE ARRAY (Memory Optimization)
 * Unlike standard arrays that push value-by-value, this class creates "holes"
 * for missing bars. We do NOT loop to fill gaps with NaNs.
 * * - If update() is skipped for 1000 bars (e.g. inside a conditional),
 * we simply write to index+1000.
 * - The JavaScript engine optimizes these holes (V8 uses a dictionary
 * backing store for very sparse arrays).
 * - get() checks for 'undefined' (a hole) and returns the fallback (NaN/null).
 */
export declare class Series<T = any> {
    private ctx;
    id: string;
    private buffer;
    private startBarIndex;
    private _val;
    private _fallback;
    private _typeLocked;
    constructor(ctx: Context, id: string);
    update(val: T | null): Series<T>;
    /**
     * update() for the series behind a history reference on an expression
     * (`(close + 0)[3]`), which TradingView indexes by BAR: on a bar where the
     * expression is not evaluated -- inside an `if` or `for` body -- it keeps
     * its last value, and `[n]` reads n bars back in that carried series.
     *
     * The bars skipped since the last write are filled with that last value
     * here, so `get` stays a plain lookup and no other series changes meaning.
     * Before the first evaluation they stay holes, which read as na.
     */
    updateCarry(val: T | null): Series<T>;
    /**
     * Set while a `request.security` expression runs (Context.evalSecurityBar) on the chart's own
     * built-in series (open ... time): reads go to the requested context's series instead. A function
     * parameter bound to the chart's `high` before the call (`f(_s) => request.security(tf, _s[1])`,
     * `f(high)`) is then the requested timeframe's, as TradingView evaluates it (probe r6 p1).
     */
    redirect: Series<T> | null;
    get(offset: number): T | null;
    /**
     * Captures the mutable head state for live-tick rollback (P3).
     * The buffer is referenced by length only — re-running the forming bar
     * overwrites its single head index, so truncation restores prior content.
     */
    snapshotMeta(): SeriesSnapshot<T>;
    /** Restores head state captured by snapshotMeta() (live-tick rollback). */
    restoreTo(m: SeriesSnapshot<T>): void;
    /** The current head value, by reference (for a deep snapshot of `var` containers). */
    headValue(): T | null;
    /**
     * Replace the head value (and its buffer slot) with a snapshot copy.
     *
     * `restoreTo` only puts the reference back; when the head IS a mutable
     * container (`var a = array.new()`), a tick that pushed into it mutated the
     * snapshot's object too. Putting back a copy undoes that.
     */
    restoreHeadTo(value: T | null): void;
    /**
     * Primitive conversion.
     * Allows "series + 1" to work if T is number.
     */
    valueOf(): T | null;
    /**
     * String representation.
     * Allows template literals `${series}` to work.
     */
    toString(): string;
}
