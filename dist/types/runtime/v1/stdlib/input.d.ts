import { Context } from "../context";
/**
 * Pine Script input() function
 * @returns series float (or int/bool depending on type)
 */
export declare function input(ctx: Context, defval: any, title?: any, type?: any, minval?: any, maxval?: any, confirm?: any, step?: any, options?: any, tooltip?: any, inline?: any, group?: any, display?: any, active?: any): any;
export declare const integer = "integer";
export declare const float = "float";
export declare const bool = "bool";
export declare const string = "string";
export declare const source = "source";
export declare const resolution = "resolution";
export declare const session = "session";
export declare const symbol = "symbol";
