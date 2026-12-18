import type { Context } from "../context";
/** Is `x` an instance of a user-defined type? Such objects carry `__type`. */
export declare function isObject(x: any): boolean;
/** The value a UDT element sorts by, or the element itself when it is not one. */
export declare function sortKey(item: any, sortField: any): any;
/** Ascending comparison of two keys: strings by code point, numbers numerically. */
export declare function compareKeys(a: any, b: any): number;
/**
 * Whether this call sorts by field. Only at v6 — at v5 a UDT array was never
 * sortable here, and turning it into one would change what v5 does.
 */
export declare function byField(ctx: Context | undefined, items: any[]): boolean;
