import { Logger, LogLevel, type LogEntry } from '../src/index.js';

// Set your writer globally
Logger.writer = {
  write(entry: LogEntry): void {
    const channel = entry.severity < LogLevel.ERROR ? 'log' : 'error';
    // Pass the entry as is, so you can expand it in DevTools
    console[channel]('%s', entry.message, entry);
  },
};
