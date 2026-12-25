/**
 * Represents a timestamp for a log entry.
 * The timestamp is a Unix epoch time with nanosecond precision.
 * The timestamp is generated when the `LogTimestamp` object is created.
 * The timestamp is immutable.
 * The timestamp is represented as a string in the format `YYYY-MM-DDTHH:MM:SS.NNNNNNNNNZ`.
 */
export class LogTimestamp {
  /**
   * A unique identifier for the log entry within the same millisecond.
   */
  private static _insertId = 0;

  /**
   * The timestamp of the last log entry.
   */
  private static _lastTimestamp = 0;

  /**
   * The number of seconds since the Unix epoch.
   */
  public readonly seconds: number;

  /**
   * The number of nanoseconds since the Unix epoch.
   */
  public readonly nanos: number;

  /**
   * Creates a new timestamp for a log entry.
   */
  public constructor() {
    const now = Date.now();
    if (now === LogTimestamp._lastTimestamp) {
      LogTimestamp._insertId = ++LogTimestamp._insertId % 1_000_000;
    } else {
      LogTimestamp._lastTimestamp = now;
      LogTimestamp._insertId = 0;
    }
    this.seconds = Math.trunc(now / 1000);
    this.nanos = (now % 1000) * 1_000_000 + LogTimestamp._insertId;
  }

  /**
   * Returns a string representation of the timestamp in RFC3339 UTC "Zulu" format.
   *
   * **Example:**
   *
   * ```typescript
   * const timestamp = new LogTimestamp();
   * console.log(timestamp.toString());
   * // Output: 2021-07-29T23:27:47.000000000Z
   * ```
   */
  public toString(): string {
    const dateTime = new Date(this.seconds * 1000).toISOString().slice(0, 19);
    const nanos = this.nanos.toString().padStart(9, '0');
    return `${dateTime}.${nanos}Z`;
  }

  /**
   * Returns a JSON representation of the timestamp.
   */
  public toJSON(): {
    seconds: number;
    nanos: number;
  } {
    return {
      seconds: this.seconds,
      nanos: this.nanos,
    };
  }
}
