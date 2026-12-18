import { Context } from "./context";
export { Context };
export declare function run(jsCode: string, ctx: Context, sandbox: any): any;
export declare function compile(jsCode: string, ctx: Context, sandbox: any): () => any;
export { Session, runScript, buildRenderModel, PROTOCOL_VERSION, ENGINE_VERSION } from "./session";
export type { Compiled, SimResult, RenderSeries, RenderDelta, EngineError, InputView, Candle, ChartSettings, RunOptions } from "./session";
export type { Drawing, LogEntry, AlertEntry, AlertConditionDecl, PlotData, FillData, ScriptMeta, SecurityCandle, InputDef, Trade, Position } from "./context";
