/**
 * Pine Script maps — the `map.*` namespace. v5, August 2023.
 *
 * ── Representation ──────────────────────────────────────────────────────────
 *
 * A JavaScript `Map`, unwrapped. Same reasoning as arrays (see ./arrays.ts): a
 * wrapper class would buy a type tag this engine does not model anywhere else,
 * and cost interop with every iteration in the runtime.
 *
 * Keys are STORED UNWRAPPED. A Pine map key is a scalar, but the emitter hands
 * the runtime a Series wherever the key came from a variable, and `Map` keys
 * compare by identity — so putting `Series(3)` and later looking up `3` would
 * miss, and worse, two writes of the same logical key would both be kept. Every
 * entry point below therefore passes its key through `val` first.
 *
 * ── Insertion order is the documented order ─────────────────────────────────
 *
 * `map.keys()` and `map.values()` return arrays, and Pine specifies them as
 * being in insertion order. `Map` iterates in insertion order, so nothing here
 * has to sort — but a re-`put` of an existing key must not move it to the end,
 * which is `Map.set`'s behaviour for an existing key and is why `put` does not
 * delete-then-set.
 *
 * v5-only, which this file does not enforce: the registry split in ./index.ts
 * keeps the namespace out of the v1–v4 views.
 */
export declare const map: {
    /**
     * `map.new<keyType, valueType>()`.
     *
     * The type arguments are parsed by the grammar and discarded by the
     * emitter: this engine does not track element types anywhere, and a
     * constructor that pretended to would be checking nothing.
     */
    new: () => Map<any, any>;
    /** Pine returns `na` for a missing key rather than raising. */
    get: (id: any, k: any) => any;
    contains: (id: any, k: any) => boolean;
    size: (id: any) => number;
    /**
     * `map.put(id, key, value)` — returns the PREVIOUS value, or na.
     *
     * The return value is not decoration: `map.put` is how a script detects a
     * first write, and dropping it would make that idiom silently impossible.
     */
    put: (id: any, k: any, value: any) => any;
    put_all: (id: any, id2: any) => void;
    /** Returns the removed value, or na when the key was absent. */
    remove: (id: any, k: any) => any;
    clear: (id: any) => void;
    keys: (id: any) => any[];
    values: (id: any) => any[];
    /** A shallow copy — the entries are shared, the map is not. */
    copy: (id: any) => Map<any, any>;
};
