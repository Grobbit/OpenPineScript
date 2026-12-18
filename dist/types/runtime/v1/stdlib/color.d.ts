/**
 * runtime/v1/stdlib/color.ts
 * Implements Pine Script Color Namespace.
 * STRATEGY: Performance. We use Hex Strings (#RRGGBBAA) directly.
 * We do NOT create Objects.
 */
declare const color: {
    /**
     * color.new(color, transp)
     * Adds transparency to an existing hex color.
     * @param colorStr Hex string "#RRGGBB" or "#RRGGBBAA"
     * @param transp Number 0 (Opaque) to 100 (Invisible)
     */
    new: (colorStr: any, transp: any) => string;
    /**
     * color.rgb(red, green, blue, transp)
     * Creates a color from RGBA components.
     */
    rgb: (r: any, g: any, b: any, transp?: any) => string;
    /**
     * `color.from_gradient(value, bottom_value, top_value, bottom_color, top_color)`
     *
     * Added with `color.rgb` and `color.r/g/b/t` in the same v4 batch (May
     * 2021): "returns color calculated from the linear gradient between
     * bottom_color to top_color".
     *
     * Every OTHER member of that batch was implemented; this one was missed,
     * and the gap was invisible because `color` IS a namespace — a missing
     * MEMBER of a real namespace emits `opsv2_color.opsv2_from_gradient`,
     * reads `undefined`, and only fails when the result is called. Two of
     * TradingView's own documentation examples died that way with "The
     * provided reference is not a function".
     *
     * `value` is clamped to [bottom_value, top_value] — outside the range Pine
     * returns the endpoint colour rather than extrapolating — and RGB
     * channels truncate while transparency is interpolated in 0-100 space and
     * rounded (Pine Logs probe color-gradient).
     */
    from_gradient: (value: any, bottomValue: any, topValue: any, bottomColor: any, topColor: any) => string;
    /**
     * color.r / .g / .b / .t
     * Extract components from a hex string.
     */
    r: (c: any) => number;
    g: (c: any) => number;
    b: (c: any) => number;
    t: (c: any) => number;
};
export default color;
/** v4's `color.from_gradient`: not probed on TradingView, so it keeps per-channel rounding. */
export declare const legacyFromGradient: (value: any, bottomValue: any, topValue: any, bottomColor: any, topColor: any) => string;
