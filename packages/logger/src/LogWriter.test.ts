import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LogLevel } from './LogLevel.js';
import { LogTimestamp } from './LogTimestamp.js';
import { LogWriter } from './LogWriter.js';

const writer = new LogWriter(3);
const error = new Error('boom');

interface Test {
  actual: unknown;
  expected: unknown;
}

const tests: Test[] = [
  {
    actual: BigInt(123),
    expected: '123',
  },
  {
    actual: Symbol('symbol'),
    expected: 'Symbol(symbol)',
  },
  {
    actual: Function,
    expected: 'function Function() { [native code] }',
  },
  {
    actual: Infinity,
    expected: 'Infinity',
  },
  {
    actual: NaN,
    expected: 'NaN',
  },
  {
    actual: new Date('2023-01-01T00:00:00.000Z'),
    expected: '2023-01-01T00:00:00.000Z',
  },
  {
    actual: /test/,
    expected: '/test/',
  },
  {
    actual: new Map([['key', 'value']]),
    expected: { key: 'value' },
  },
  {
    actual: new Set([1, 2, 3]),
    expected: [1, 2, 3],
  },
  {
    actual: new Error('test'),
    expected: {
      message: 'test',
      stack: expect.stringContaining('Error: test'),
    },
  },
  {
    actual: null,
    expected: null,
  },
  {
    actual: new AggregateError([new Error('test')], 'errors'),
    expected: {
      message: 'errors',
      stack: expect.stringContaining('AggregateError:'),
      errors: [
        {
          message: 'test',
          stack: expect.stringContaining('Error: test'),
        },
      ],
    },
  },
  {
    actual: {
      get self(): object {
        return this;
      },
    },
    expected: {
      self: {
        self: {
          self: '[[Truncated]]',
        },
      },
    },
  },
];

describe(LogWriter.name, () => {
  describe('write', () => {
    beforeEach(() => {
      vi.setSystemTime(0);
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('writes log entry', () => {
      const consoleLog = vi.spyOn(console, 'log').mockImplementation(() => {});
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      writer.write({
        severity: LogLevel.INFO,
        message: 'Hello, world!',
        timestamp: new LogTimestamp(),
      });
      expect(consoleLog).toHaveBeenCalledWith(
        '{"severity":"INFO","timestamp":{"seconds":0,"nanos":1},"message":"Hello, world!"}',
      );
      writer.write({
        severity: LogLevel.ERROR,
        message: 'Hello, world!',
        timestamp: new LogTimestamp(),
      });
      expect(consoleError).toHaveBeenCalledWith(
        '{"severity":"ERROR","timestamp":{"seconds":0,"nanos":2},"message":"Hello, world!"}',
      );
    });

    it('writes labels to the field Cloud Logging reads them from', () => {
      const consoleLog = vi.spyOn(console, 'log').mockImplementation(() => {});
      writer.write({
        severity: LogLevel.INFO,
        message: 'Order placed',
        timestamp: new LogTimestamp(),
        labels: { type: 'order.placed' },
      });
      const [line] = consoleLog.mock.lastCall ?? [];
      const log = JSON.parse(line as string) as Record<string, unknown>;
      expect(log).toHaveProperty(['logging.googleapis.com/labels'], { type: 'order.placed' });
      expect(log).not.toHaveProperty('labels');
    });

    it.each([
      { name: 'the context alone', labels: undefined, expected: { context: 'checkout' } },
      {
        name: 'the context with other labels',
        labels: { type: 'order.placed' },
        expected: { context: 'checkout', type: 'order.placed' },
      },
      { name: 'a context label over the context', labels: { context: 'custom' }, expected: { context: 'custom' } },
    ] as const)('writes $name to labels', ({ labels, expected }) => {
      const consoleLog = vi.spyOn(console, 'log').mockImplementation(() => {});
      writer.write({
        severity: LogLevel.INFO,
        message: 'Order placed',
        timestamp: new LogTimestamp(),
        context: 'checkout',
        labels,
      });
      const [line] = consoleLog.mock.lastCall ?? [];
      const log = JSON.parse(line as string) as Record<string, unknown>;
      expect(log).not.toHaveProperty('context');
      expect(log['logging.googleapis.com/labels']).toEqual(expected);
    });

    it.each([
      { name: 'an error in the payload', payload: { status: 500, error }, stackTrace: error.stack },
      { name: 'an error that is not an Error', payload: { error: 'boom' }, stackTrace: undefined },
      { name: 'a payload without an error', payload: { status: 200 }, stackTrace: undefined },
    ])('writes the stack trace of $name', ({ payload, stackTrace }) => {
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      writer.write({ severity: LogLevel.ERROR, message: 'Payment failed', timestamp: new LogTimestamp(), payload });
      const [line] = consoleError.mock.lastCall ?? [];
      const log = JSON.parse(line as string) as Record<string, unknown>;
      expect(log.stack_trace).toBe(stackTrace);
    });
  });

  describe('collect', () => {
    it.each(tests)('collects $actual as $expected', ({ actual, expected }) => {
      expect(writer['collect'](actual, 0, [])).toEqual(expected);
    });
  });
});
