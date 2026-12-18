/**
 * Footprint construction for `request.footprint()` — the rows, POC, Value Area
 * and imbalances, from the volume-per-level a host supplies.
 *
 * Outside stdlib/ deliberately: every export of a stdlib module is published
 * as a Pine built-in, and this is a helper. The documented rules, and the
 * undocumented choices made here, are listed in ./stdlib/footprint.ts.
 */
/** One price level as the host supplies it. */
export interface FootprintLevel {
    price: number;
    buy: number;
    sell: number;
}
export interface Row {
    __builtin: "volume_row";
    down: number;
    up: number;
    buy: number;
    sell: number;
    buyImbalance: boolean;
    sellImbalance: boolean;
}
export interface Footprint {
    __builtin: "footprint";
    rows: Row[];
    poc: Row;
    vah: Row;
    val: Row;
}
/** Groups levels into rows and derives the footprint, or null when empty. */
export declare function buildFootprint(levels: readonly FootprintLevel[], rowSize: number, vaPercent: number, imbalancePercent: number): Footprint | null;
