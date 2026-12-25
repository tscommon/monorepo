import { Logger, LogWriter, type LogEntry } from '../src/index.js';

// Defers serializing and writing entries until the current work is done
export class NodeLogWriter extends LogWriter {
  static {
    // Set your writer globally
    const writer = new NodeLogWriter(5);
    Logger.writer = writer;
    // Write what is pending on process.exit() or an uncaught exception
    process.on('exit', () => writer.close());
  }

  private _entries: LogEntry[] = [];
  private _closed = false;

  public override write(entry: LogEntry): void {
    if (this._closed) {
      super.write(entry);
    } else if (this._entries.push(entry) === 1) {
      setImmediate(() => this.flush());
    }
  }

  public flush(): void {
    const entries = this._entries;
    this._entries = [];
    for (let i = 0; i < entries.length; ++i) {
      const entry = entries[i]!;
      try {
        super.write(entry);
      } catch (error) {
        // Nothing can catch it here, so keep the message and write the rest
        super.write({ ...entry, payload: { error } });
      }
    }
  }

  // Writes pending entries, and later ones immediately, as nothing deferred runs once the process exits
  public close(): void {
    this._closed = true;
    this.flush();
  }
}
