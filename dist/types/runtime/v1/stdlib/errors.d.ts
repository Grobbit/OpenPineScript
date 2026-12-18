/**
 * The `runtime.*` namespace — v5's script-authored failure path.
 *
 * One member: `runtime.error(message)`, which halts the script with the
 * author's own message. It exists so a script can refuse to produce numbers it
 * knows are wrong — the same stance this engine takes everywhere else — rather
 * than plotting `na` and leaving the reader to guess why.
 */
import { Context } from "../context";
/**
 * Thrown by `runtime.error`. A distinct class so a host can tell an intentional
 * script-level halt from an engine defect: the first is the script working as
 * written, the second is a bug here.
 */
export declare class PineRuntimeError extends Error {
    readonly bar: number;
    /**
     * True only for `runtime.error(...)`: the script's own message. The same
     * class also carries limits TradingView enforces at run time ("String is
     * too long ..."), which are failures, not the script speaking.
     */
    readonly fromScript: boolean;
    constructor(message: string, bar: number, fromScript?: boolean);
}
export declare const runtime: {
    error: (ctx: Context, message: any) => never;
};
