/**
 * Pine Logs — the `log.*` namespace. v5 only.
 *
 * ── Why this matters more than it looks ─────────────────────────────────────
 *
 * `log.info()` is how this project collects golden data from TradingView
 * without a PRO+ subscription. "Export chart data…" is a paid feature; Pine
 * Logs are not, they run on HISTORICAL bars (unlike `alert()`, which only ever
 * fires on realtime bars), and they retain the last 10,000 messages. Every
 * harness in conformance/v5/golden ends by writing one CSV row per bar through
 * `log.info`, and scripts/common/make-log-harness.ts generates them.
 *
 * So the engine must be able to RUN those harnesses, not merely compile them —
 * otherwise the one artefact that proves the harness itself is well-formed
 * cannot be produced locally before it is pasted into TradingView.
 *
 * ── The flat `log` collision ────────────────────────────────────────────────
 *
 * v1–v4 spell the natural logarithm as the bare function `log(x)`; v5 renames
 * it to `math.log` and gives the word to this namespace. Both spellings exist
 * in the RUNTIME registry at once, deliberately — the runtime is one
 * implementation across versions, and the transpiler decides which spelling
 * each version may write. `createStdlib` in ./index.ts merges a namespace onto
 * a callable of the same name, which is what makes the two coexist.
 */
import { Context } from "../context";
export declare const log: {
    info: (ctx: Context, message: any, ...args: any[]) => void;
    warning: (ctx: Context, message: any, ...args: any[]) => void;
    error: (ctx: Context, message: any, ...args: any[]) => void;
};
