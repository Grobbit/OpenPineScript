export interface PineType {
    kind: "scalar" | "series" | "tuple";
    type?: string;
    itemTypes?: PineType[];
}
export interface StdlibEntry {
    uses_context: boolean;
    args: string[];
    is_getter: boolean;
    returns: PineType;
    is_value: boolean;
    ref: any;
}
export declare function getGeneratedRegistry(): Record<string, StdlibEntry>;
