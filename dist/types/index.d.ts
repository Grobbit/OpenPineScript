/**
 * OpenPineScript — public package entry point.
 *
 * Everything a host needs to compile and run Pine Script is re-exported here,
 * so an integrator imports from the package root and never from a path inside
 * it. Internal paths are NOT a public API and move between versions; this file
 * is the contract.
 *
 *     import { Session } from "openpinescript";
 *
 *     const s = new Session();
 *     const compiled = s.compile(pineSource);
 *     if (compiled.errors.length === 0) {
 *         const result = s.runHistory(candles);
 *         // result.series   → one entry per plot, ready to draw
 *         // result.drawings → lines, boxes, labels the script created
 *         // result.trades   → the broker's fills, for a strategy
 *     }
 *
 * See docs/common/integration/ for the full integration guide.
 */
export { Session, runScript, letToVar, buildRenderModel, PROTOCOL_VERSION, ENGINE_VERSION, } from "./runtime/v1/session";
export type { Compiled, SimResult, RenderSeries, RenderDelta, EngineError, InputView, PropertyView, Performance, PerformanceStats, Candle, ChartSettings, RunOptions, } from "./runtime/v1/session";
export type { PlotData, FillData, Drawing, LogEntry, AlertEntry, AlertConditionDecl, ScriptMeta, SecurityCandle, InputDef, Trade, Position, EquityPoint, } from "./runtime/v1/context";
export { compileScript, transpile, detectVersion, IMPLEMENTED_VERSIONS, } from "./transpiler/common";
export type { PineVersion, TranspileOptions, CompileResult } from "./transpiler/common";
export { importsOf, requiredLibraries } from "./transpiler/common/libraries";
export type { ImportsOptions } from "./transpiler/common/libraries";
export { languageSpec } from "./runtime/v1/language-spec";
export type { LanguageSpec } from "./runtime/v1/language-spec";
export { Context, compile, run } from "./runtime/v1";
