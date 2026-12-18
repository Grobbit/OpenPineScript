import type { Context } from "../context";
export declare const array: {
    new_float: (size?: any, initial_value?: any) => any[];
    new_int: (size?: any, initial_value?: any) => any[];
    new_bool: (size?: any, initial_value?: any) => any[];
    new_string: (size?: any, initial_value?: any) => any[];
    new_color: (size?: any, initial_value?: any) => any[];
    new_line: (size?: any, initial_value?: any) => any[];
    new_linefill: (size?: any, initial_value?: any) => any[];
    /**
     * The value `percentage` percent of the array's values are at or below,
     * by nearest rank: `ceil(P/100 * N)` over the ascending values, so the
     * answer is always one of them. The rule `ta.percentile_nearest_rank`
     * applies to a window. `na` values are left out.
     */
    percentile_nearest_rank: (id: any, percentage: any) => number;
    /**
     * The same percentile, interpolating linearly between the two values that
     * straddle it — the rule `ta.percentile_linear_interpolation` applies.
     */
    percentile_linear_interpolation: (id: any, percentage: any) => number;
    new_label: (size?: any, initial_value?: any) => any[];
    new_box: (size?: any, initial_value?: any) => any[];
    new_table: (size?: any, initial_value?: any) => any[];
    /** `array.from(v1, v2, …)` — build an array from its arguments. */
    from: (...items: any[]) => any[];
    get: (ctx: Context, id: any, index: any) => any;
    set: (ctx: Context, id: any, index: any, value: any) => void;
    size: (id: any) => number;
    /**
     * `array.first(id)` and `array.last(id)` — January 2023.
     *
     * "Returns the array's first element" / "Returns the array's last element."
     *
     * An EMPTY array is an error rather than `na`, which is the same rule
     * `array.get` follows for an out-of-range index: the two are the same
     * mistake, and answering `na` would let a script average nothing and plot
     * it.
     */
    first: (id: any) => any;
    last: (id: any) => any;
    /**
     * `array.binary_search(id, val)` — the index of `val`, or -1.
     *
     * Requires the array to be sorted ASCENDING, which is the contract of every
     * binary search and is why the three `binary_search*` functions exist
     * alongside `array.indexof`: on a sorted array they are the fast answer, and
     * on an unsorted one they are a wrong one. This engine does not verify the
     * ordering — checking it would cost the very thing the function is for.
     */
    binary_search: (ctx: Context, id: any, value: any, sort_field?: any) => number;
    push: (id: any, value: any) => void;
    pop: (id: any) => any;
    shift: (id: any) => any;
    unshift: (id: any, value: any) => void;
    insert: (ctx: Context, id: any, index: any, value: any) => void;
    remove: (ctx: Context, id: any, index: any) => any;
    clear: (id: any) => void;
    /**
     * Fills a contiguous range, and RETURNS THE ARRAY.
     *
     * The reference gives `array.fill(id, value, index_from, index_to) → void`,
     * and the manual's Methods page gives this example
     *
     *     srcArray.copy().fill(1.0, 0.0, min, val).avg()
     *
     * with the explanation: "We are able to call `copy()`, `fill()`, and
     * `avg()` successively on the same line of code because the first two
     * methods return an `array<float>` instance."
     *
     * The two statements disagree. The example is the one a script can depend
     * on — it is TradingView's own published code, and returning the receiver
     * is a strict superset of returning nothing: a caller that ignores the
     * result cannot tell the difference. So the receiver is returned, and the
     * conflict is recorded here rather than resolved silently.
     */
    fill: (id: any, value: any, index_from?: any, index_to?: any) => any[];
    copy: (id: any) => any[];
    slice: (id: any, index_from: any, index_to: any) => any[];
    concat: (id1: any, id2: any) => any[];
    reverse: (id: any) => void;
    /**
     * `array.sort_indices(id, order, sort_field)` — the indices that WOULD
     * sort the array, which is left as it is. v6 (April 2026) adds
     * `sort_field` for arrays of objects.
     *
     * TradingView's log (conformance/common/v5_gaps_golden.test.ts) settles the
     * two things the reference leaves open: ascending is a STABLE sort with
     * `na` last, and descending is exactly that order REVERSED — so `na` comes
     * first, and equal values come out in reverse index order.
     */
    sort_indices: (ctx: Context, id: any, order?: any, sort_field?: any) => number[];
    sort: (ctx: Context, id: any, order?: any, sort_field?: any) => void;
    /**
     * `binary_search_leftmost` / `_rightmost`. v6 (August 2026) adds
     * `sort_field` for arrays of objects.
     *
     * From the reference: the index of the value when it is found; otherwise
     * leftmost gives "the index of the next smallest element to the left of
     * where the value would lie", rightmost the element to its right. With
     * duplicates, each returns the occurrence its name says — and below the
     * whole array leftmost answers 0, not -1. Both pinned by TradingView's log.
     */
    binary_search_leftmost: (ctx: Context, id: any, value: any, sort_field?: any) => number;
    binary_search_rightmost: (ctx: Context, id: any, value: any, sort_field?: any) => number;
    some: (id: any) => boolean;
    every: (id: any) => boolean;
    /** A NEW array of absolute values; `na` stays `na` and the source is untouched. */
    abs: (id: any) => number[];
    /**
     * `array.percentrank(id, index)` (v5+; v4 unprobed, stays refused): the share
     * of the OTHER elements that are <= the one at `index`, as a percentage of
     * (size - 1). `na` elements count in the denominator but never in the
     * numerator. TradingView: [1,5,3,2,3] at 0,1,2,4 -> 0,100,75,75; [1,na,3,2]
     * at 2 -> 66.6667. An na value at `index` has no capture; it gives na.
     */
    percentrank: (id: any, index: any) => number;
    includes: (id: any, value: any) => boolean;
    indexof: (id: any, value: any) => number;
    lastindexof: (id: any, value: any) => number;
    sum: (id: any) => number;
    avg: (id: any) => number;
    min: (id: any) => number;
    max: (id: any) => number;
    range: (id: any) => number;
    median: (id: any) => number;
    mode: (id: any) => number;
    /** `biased` (default true) divides by n; false divides by n - 1. */
    variance: (ctx: Context, id: any, biased?: any) => number;
    stdev: (ctx: Context, id: any, biased?: any) => number;
    covariance: (ctx: Context, id1: any, id2: any, biased?: any) => number;
    /** `array.join(id, separator)` — v4 spells the default separator as ",". */
    join: (id: any, separator?: any) => string;
};
/**
 * `array.sort`'s direction argument.
 *
 * A namespace of its own in Pine rather than a string, which is why the tests
 * spell `order.descending` and not `"desc"`. `array.sort` accepts either, since
 * it only asks whether the value contains "desc".
 */
export declare const order: {
    ascending: string;
    descending: string;
};
