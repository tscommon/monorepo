import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Logger, LogLevel, type LogEntry } from '../src/index.js';
import { LogTimestamp } from '../src/LogTimestamp.js';
import './browser.js';

describe('browser writer', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it.each([
    { severity: LogLevel.WARNING, channel: 'log' },
    { severity: LogLevel.ERROR, channel: 'error' },
  ] as const)('writes the raw entry to console.$channel', ({ severity, channel }) => {
    const entry: LogEntry = { severity, timestamp: new LogTimestamp(), message: '100%s', payload: { a: { b: 1 } } };
    Logger.writer.write(entry);
    expect(console[channel]).toHaveBeenCalledExactlyOnceWith('%s', '100%s', entry);
    expect(vi.mocked(console[channel]).mock.lastCall?.[2]).toBe(entry);
  });
});
