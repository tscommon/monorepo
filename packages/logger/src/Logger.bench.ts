import { afterAll, beforeAll, describe, test } from 'vitest';
import type { LogEntry } from './LogEntry.js';
import { Logger } from './Logger.js';
import { LogLevel } from './LogLevel.js';
import { LogTimestamp } from './LogTimestamp.js';
import { LogWriter } from './LogWriter.js';

const NUM_OPERATIONS = 1_000;

/**
 * Runs the full serialization pipeline but drops the output,
 * so the benchmark does not measure console I/O.
 */
class NullLogWriter extends LogWriter {
  public output = '';

  public override write(entry: LogEntry): void {
    this.output = this.serialize(entry);
  }
}

const payload = {
  requestId: 'f3b1c2d4-5e6f-7a8b-9c0d-1e2f3a4b5c6d',
  status: 200,
  durationMs: 12.5,
  user: { id: 42, roles: ['admin', 'editor'], createdAt: new Date(0) },
  tags: new Set(['http', 'api']),
  headers: new Map([
    ['content-type', 'application/json'],
    ['x-forwarded-for', '10.0.0.1'],
  ]),
  nested: { a: { b: { c: { d: { e: 'deep' } } } } },
};

// CodSpeed's CPU simulation in CI is far slower than a native run
describe('Logger', { timeout: 300_000 }, () => {
  const logger = new Logger('bench', { service: 'api' });
  let previousWriter: typeof Logger.writer;
  let previousLevel: LogLevel;

  beforeAll(() => {
    previousWriter = Logger.writer;
    previousLevel = Logger.logLevel;
    Logger.writer = new NullLogWriter(5);
    Logger.logLevel = LogLevel.INFO;
  });

  afterAll(() => {
    Logger.writer = previousWriter;
    Logger.logLevel = previousLevel;
  });

  test('write', async ({ bench }) => {
    await bench.compare(
      bench('info: message only', () => {
        for (let i = 0; i < NUM_OPERATIONS; i++) {
          logger.info('The server is running');
        }
      }),

      bench('info: with payload', () => {
        for (let i = 0; i < NUM_OPERATIONS; i++) {
          logger.info('Request handled', payload);
        }
      }),

      bench('debug: below log level', () => {
        for (let i = 0; i < NUM_OPERATIONS; i++) {
          logger.debug('Ignored', payload);
        }
      }),
    );
  });

  test('LogTimestamp', async ({ bench }) => {
    await bench('LogTimestamp#toString', () => {
      for (let i = 0; i < NUM_OPERATIONS; i++) {
        new LogTimestamp().toString();
      }
    }).run();
  });
});
