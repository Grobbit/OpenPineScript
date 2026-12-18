/**
 * Pine Script matrices — the `matrix.*` namespace. v5, May 2022.
 *
 * ── Representation ──────────────────────────────────────────────────────────
 *
 * An array of row arrays, unwrapped, exactly as arrays and maps are (see
 * ./arrays.ts for why there is no wrapper class). A matrix is therefore also a
 * valid Pine ARRAY as far as `array.size` is concerned, which is a genuine
 * looseness: Pine's type checker keeps them apart at compile time and this
 * engine does not model element types at all. The alternative — a tagged
 * wrapper — would have to be unwrapped at every boundary in the runtime for a
 * check no script can trigger without already being rejected by TradingView.
 *
 * Rectangularity is an INVARIANT, not an assumption: every mutator that could
 * break it (add_row, add_col, set) validates first, because a ragged matrix
 * produces plausible numbers from `mult` and `det` rather than an error.
 *
 * ── What is deliberately absent ─────────────────────────────────────────────
 *
 * `matrix.eigenvalues` and `matrix.eigenvectors`. Both need an iterative
 * eigendecomposition, and for a general (non-symmetric) matrix the eigenvalues
 * can be complex — which Pine's `array<float>` return type cannot represent, so
 * TradingView must be doing something the docs do not state. Guessing at it
 * would produce numbers that look right and are not.
 *
 * An absent name is refused by the transpiler with "not available"; a present
 * one that is subtly wrong is not refused at all. `pinv` IS here, because its
 * restriction is statable — see the note on it.
 *
 * v5-only, which this file does not enforce: the registry split in ./index.ts
 * keeps the namespace out of the v1–v4 views.
 */
import type { Context } from "../context";
type Matrix = any[][];
/**
 * The property that marks an array as a MATRIX.
 *
 * A matrix is an array of arrays, which is also a perfectly good Pine array, so
 * a value cannot answer "am I a matrix?" from its shape alone. v5's method-call
 * syntax makes that answerable-or-not the difference between `m.get(r, c)`
 * reaching `matrix.get` and reaching `array.get` — see `Context.builtinMethod`.
 *
 * NON-ENUMERABLE, and a Symbol rather than a string key, so a tagged matrix is
 * indistinguishable from a plain array to everything else: `JSON.stringify`,
 * spread, `Object.keys`, and the array functions in ./arrays.ts all behave
 * exactly as they did before.
 */
export declare const MATRIX_TAG: unique symbol;
export declare const matrix: {
    /**
     * `matrix.new<type>(rows, columns, initial_value)`.
     *
     * The type argument is parsed by the grammar and discarded by the emitter;
     * only the fill value distinguishes one element type from another here.
     */
    new: (rows?: any, columns?: any, initial_value?: any) => Matrix;
    rows: (id: any) => number;
    columns: (id: any) => number;
    elements_count: (id: any) => number;
    is_square: (id: any) => boolean;
    is_zero: (id: any) => boolean;
    /**
     * The rest of the `matrix.is_*()` family.
     *
     * SOURCING. Each description below is the line TradingView's own
     * `inspect()` example on the Matrices page prints when the predicate is
     * true, which is as close to a definition as the manual gives:
     *
     *   is_binary        "Contains only 1s and 0s."
     *   is_triangular    "Contains only 0s above and/or below its main diagonal."
     *   is_diagonal      "Only has nonzero values in its main diagonal."
     *   is_antidiagonal  "Only has nonzero values in its main antidiagonal."
     *   is_symmetric     "Equals its transpose."
     *   is_antisymmetric "Equals the negative of its transpose."
     *   is_identity      "Is the identity matrix."
     *
     * Squareness is required wherever the property is only defined for a square
     * matrix — a transpose of a 2x3 has a different shape and cannot equal it,
     * and "its main diagonal" names nothing otherwise.
     *
     * `matrix.is_stochastic()` is deliberately NOT here. It is a real Pine
     * built-in and appears in the same list on that page, but the manual never
     * says which convention it means — row-stochastic, column-stochastic or
     * doubly stochastic are three different answers for the same matrix — and a
     * predicate that is confidently wrong is worse than one that is missing.
     */
    is_binary: (id: any) => boolean;
    is_identity: (id: any) => boolean;
    is_diagonal: (id: any) => boolean;
    is_antidiagonal: (id: any) => boolean;
    is_triangular: (id: any) => boolean;
    is_symmetric: (id: any) => boolean;
    is_antisymmetric: (id: any) => boolean;
    get: (id: any, row: any, column: any) => any;
    set: (id: any, row: any, column: any, value: any) => void;
    /** A COPY of the row, as a Pine array. Mutating it must not reach back. */
    row: (id: any, row: any) => any[];
    col: (id: any, column: any) => any[];
    add_row: (id: any, row?: any, array_id?: any) => void;
    add_col: (id: any, column?: any, array_id?: any) => void;
    remove_row: (id: any, row?: any) => any[];
    remove_col: (id: any, column?: any) => any[];
    swap_rows: (id: any, row1: any, row2: any) => void;
    swap_columns: (id: any, column1: any, column2: any) => void;
    fill: (id: any, value: any, from_row?: any, to_row?: any, from_column?: any, to_column?: any) => void;
    /**
     * `matrix.reverse(id)` — reverse the order of every element, in place.
     *
     * "This function moves the references of an m-by-n matrix id at the i-th row
     *  and j-th column to the m - 1 - i row and n - 1 - j column."
     *
     * Which is the rows reversed and each row reversed. In place, like the other
     * structural mutators, and returning nothing.
     */
    reverse: (id: any) => void;
    copy: (id: any) => Matrix;
    transpose: (id: any) => Matrix;
    submatrix: (id: any, from_row?: any, to_row?: any, from_column?: any, to_column?: any) => Matrix;
    /** Row-major reshape. The element count must be preserved exactly. */
    reshape: (id: any, rows: any, columns: any) => Matrix;
    concat: (id1: any, id2: any) => Matrix;
    sum: (id1: any, id2: any) => Matrix;
    diff: (id1: any, id2: any) => Matrix;
    /**
     * Matrix product, or a scalar/vector multiply.
     *
     * Pine overloads this three ways: matrix×matrix, matrix×array (treated as a
     * column vector) and matrix×scalar. The overloads are distinguished by what
     * the second argument IS, which is the only information available at run
     * time here — the emitter does not track types.
     */
    mult: (id1: any, id2: any) => any;
    /**
     * `matrix.pow(id, power)` — a square matrix multiplied by itself `power`
     * times; the identity at 0. By repeated squaring.
     */
    pow: (id: any, power: any) => Matrix;
    /**
     * `matrix.eigenvectors(id)` — a matrix whose COLUMNS are the eigenvectors,
     * in the order `eigenvalues` returns their values. The accumulated QR
     * rotations, which are the eigenvectors of a symmetric matrix exactly and
     * the Schur vectors of any other.
     */
    eigenvectors: (id: any) => Matrix;
    /**
     * `matrix.eigenvalues(id)` — a square matrix's eigenvalues, largest first.
     * By the unshifted QR algorithm, which converges to the real eigenvalues;
     * a pair of complex ones has no real answer and stays as the 2x2 block's
     * diagonal.
     */
    eigenvalues: (id: any) => number[];
    /**
     * Determinant by Gaussian elimination with partial pivoting.
     *
     * Not cofactor expansion: that is O(n!) and loses to rounding well before
     * it loses to time. Partial pivoting is what keeps the result usable when a
     * leading element is near zero, which is the common case for a matrix built
     * from price data.
     */
    det: (id: any) => number;
    /** Inverse by Gauss-Jordan. `na`-filled when the matrix is singular. */
    inv: (id: any) => Matrix;
    /**
     * Kronecker product. Exact — no tolerance, no iteration.
     *
     * `a` is `m×n` and `b` is `p×q`, so the result is `mp×nq`: every element of
     * `a` is replaced by that element times the whole of `b`.
     */
    kron: (id1: any, id2: any) => Matrix;
    /**
     * Rank — the number of linearly independent rows.
     *
     * Row echelon form with partial pivoting. A pivot counts as zero below a
     * tolerance scaled to the matrix's largest element, because a rank computed
     * against an absolute epsilon is a rank that depends on the units the
     * prices are quoted in.
     */
    rank: (id: any) => number;
    /**
     * Moore-Penrose pseudo-inverse, for a FULL-RANK matrix.
     *
     * Computed from the normal equations — `(AᵀA)⁻¹Aᵀ` when the columns are
     * independent, `Aᵀ(AAᵀ)⁻¹` when the rows are — which is exact for a
     * full-rank matrix and is the standard construction.
     *
     * A RANK-DEFICIENT matrix has a pseudo-inverse too, but computing it needs
     * a singular value decomposition, and the cutoff that decides which
     * singular values count as zero is a tolerance TradingView does not
     * publish. Rather than pick one, this returns an `na`-filled matrix of the
     * right shape — the same answer `inv` gives a singular matrix, so a script
     * that checks for `na` catches both.
     */
    pinv: (id: any) => Matrix;
    trace: (id: any) => number;
    avg: (id: any) => number;
    max: (id: any) => number;
    min: (id: any) => number;
    /** Sorts ROWS by the value in `column`, ascending unless told otherwise. */
    sort: (ctx: Context, id: any, column?: any, order?: any, sort_field?: any) => void;
};
export {};
