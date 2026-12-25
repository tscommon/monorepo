import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LogLevel, type LogEntry } from '../src/index.js';
import { LogTimestamp } from '../src/LogTimestamp.js';
import { DevLogWriter } from './dev.js';

describe(DevLogWriter.name, () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  it.each([
    {
      name: 'labels',
      labels: { orderId: '123', region: 'eu' },
      text: '[INFO] (checkout) {orderId: 123, region: eu} Hi',
    },
    { name: 'no labels', labels: undefined, text: '[INFO] (checkout) Hi' },
    { name: 'only undefined labels', labels: { orderId: undefined }, text: '[INFO] (checkout) Hi' },
    { name: 'an empty label', labels: { flag: '' }, text: '[INFO] (checkout) {flag: } Hi' },
  ] as const)('prints $name', ({ labels, text }) => {
    const entry: LogEntry = {
      severity: LogLevel.INFO,
      timestamp: new LogTimestamp(),
      context: 'checkout',
      message: 'Hi',
      labels,
    };
    new DevLogWriter().write(entry);
    expect(console.log).toHaveBeenCalledExactlyOnceWith(expect.stringContaining(text));
  });
});
