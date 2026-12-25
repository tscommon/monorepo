import { afterEach, describe, expect, it, vi } from 'vitest';
import { Logger } from './Logger.js';
import { LogLevel } from './LogLevel.js';

const writer = vi.hoisted(() => ({
  write: vi.fn(),
}));

vi.mock('./LogWriter', () => ({
  LogWriter: vi.fn(function () {
    return writer;
  }),
}));

const timestamp = vi.hoisted(() => ({}));

vi.mock('./LogTimestamp', () => ({
  LogTimestamp: vi.fn(function () {
    return timestamp;
  }),
}));

Logger.logLevel = LogLevel.DEFAULT;

describe(Logger.name, () => {
  afterEach(() => {
    Logger.labels = undefined;
  });

  it.each(['default', 'debug', 'info', 'notice', 'warning', 'error', 'critical', 'alert', 'emergency'] as const)(
    'logs %s',
    (level) => {
      expect(Logger[level]('test')).toBeUndefined();
      expect(writer.write).toHaveBeenCalledWith({
        timestamp,
        severity: LogLevel[level.toUpperCase() as keyof typeof LogLevel],
        message: 'test',
        context: undefined,
        labels: undefined,
        payload: undefined,
      });
    },
  );

  it('logs with context', () => {
    const logger = new Logger('test');
    logger.info('test');
    expect(writer.write).toHaveBeenCalledWith({
      timestamp,
      severity: LogLevel.INFO,
      message: 'test',
      context: 'test',
    });
  });

  it('merges labels', () => {
    Logger.labels = { a: 'b' };
    const logger = new Logger(undefined, { c: 'd' });
    logger.info('test');
    expect(writer.write).toHaveBeenCalledWith({
      timestamp,
      severity: LogLevel.INFO,
      message: 'test',
      context: undefined,
      labels: { a: 'b', c: 'd' },
      payload: undefined,
    });
  });

  it.each(['default', 'debug', 'info', 'notice', 'warning', 'error', 'critical', 'alert', 'emergency'] as const)(
    'logs %s with call labels',
    (level) => {
      Logger[level]('test', undefined, { a: 'b' });
      expect(writer.write).toHaveBeenCalledWith({
        timestamp,
        severity: LogLevel[level.toUpperCase() as keyof typeof LogLevel],
        message: 'test',
        labels: { a: 'b' },
      });
    },
  );

  it('prefers call labels over instance labels over global labels', () => {
    Logger.labels = { a: 'global', b: 'global', c: 'global' };
    const logger = new Logger(undefined, { b: 'instance', c: 'instance' });
    logger.info('test', { port: 3000 }, { c: 'call' });
    expect(writer.write).toHaveBeenCalledWith(
      expect.objectContaining({ payload: { port: 3000 }, labels: { a: 'global', b: 'instance', c: 'call' } }),
    );
  });

  it('keeps call labels out of later entries', () => {
    Logger.labels = { a: 'global' };
    const logger = new Logger(undefined, { b: 'instance' });
    logger.info('first', undefined, { a: 'call', b: 'call' });
    logger.info('second');
    expect(writer.write).toHaveBeenLastCalledWith(
      expect.objectContaining({ message: 'second', labels: { a: 'global', b: 'instance' } }),
    );
  });

  it('overrides an inherited label with undefined', () => {
    const logger = new Logger(undefined, { a: 'instance' });
    logger.info('test', undefined, { a: undefined });
    const [entry] = writer.write.mock.lastCall ?? [];
    expect(entry.labels).toStrictEqual({ a: undefined });
  });

  it('skips entries below the log level', () => {
    const logger = new Logger('test');
    logger.logLevel = LogLevel.ERROR;
    logger.info('test');
    expect(writer.write).not.toHaveBeenCalled();
  });
});
