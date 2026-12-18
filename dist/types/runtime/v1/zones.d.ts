/**
 * Named time zones, without a time-zone database.
 *
 * `Intl.DateTimeFormat` already carries one, so the offset of a zone at a given
 * instant can be recovered by formatting that instant IN the zone and reading
 * the result back as if it were UTC: the difference is the offset. That handles
 * daylight saving without a table, because ICU already knows.
 *
 * Not in runtime/v1/stdlib/, where every exported name would become a Pine
 * built-in — see the header of ./timeframes.ts for the same reason.
 */
/**
 * The UTC instant of a wall-clock reading in `zone`.
 *
 * The inverse of `asIfUtc`, and iterated once: the offset that applies is the
 * one at the ANSWER, not at the guess, and near a daylight-saving boundary
 * those differ by an hour. One correction is enough for every real zone.
 */
export declare function utcFromZoned(year: number, month: number, day: number, hour: number, minute: number, second: number, zone: string | undefined): number;
/**
 * An instant re-expressed so its UTC fields ARE the wall clock in `zone`.
 *
 * The forward direction of `utcFromZoned`, and the one the calendar accessors
 * need: `hour(t, "America/New_York")` wants the hour a New York clock shows at
 * `t`, which is `new Date(zonedFields(t, "America/New_York")).getUTCHours()`.
 *
 * The result is NOT a real instant and must not be compared with one. It exists
 * to be read field by field.
 */
export declare function zonedFields(ms: number, zone: string | undefined): number;
