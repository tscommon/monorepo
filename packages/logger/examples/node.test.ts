import { setImmediate } from 'node:timers/promises';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LogLevel, type LogEntry } from '../src/index.js';
import { LogTimestamp } from '../src/LogTimestamp.js';
import { NodeLogWriter } from './node.js';

function createEntry(message: string): LogEntry {
  return { severity: LogLevel.INFO, timestamp: new LogTimestamp(), message };
}

describe(NodeLogWriter.name, () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  it('defers entries and keeps their order', async () => {
    const writer = new NodeLogWriter();
    writer.write(createEntry('first'));
    writer.write(createEntry('second'));
    expect(console.log).not.toHaveBeenCalled();
    await setImmediate();
    expect(console.log).toHaveBeenCalledTimes(2);
    expect(console.log).toHaveBeenNthCalledWith(1, expect.stringContaining('first'));
    expect(console.log).toHaveBeenNthCalledWith(2, expect.stringContaining('second'));
  });

  it('writes entries logged after a flush', async () => {
    const writer = new NodeLogWriter();
    writer.write(createEntry('first'));
    await setImmediate();
    writer.write(createEntry('second'));
    await setImmediate();
    expect(console.log).toHaveBeenCalledTimes(2);
  });

  it('writes pending entries once when flushed early', async () => {
    const writer = new NodeLogWriter();
    writer.write(createEntry('first'));
    writer.flush();
    expect(console.log).toHaveBeenCalledTimes(1);
    await setImmediate();
    expect(console.log).toHaveBeenCalledTimes(1);
  });

  it('writes an entry that fails to serialize without its payload, and the entries after it', () => {
    const writer = new NodeLogWriter();
    const payload = {
      get broken(): never {
        throw new Error('boom');
      },
    };
    writer.write({ ...createEntry('first'), payload });
    writer.write(createEntry('second'));
    writer.flush();
    expect(console.log).toHaveBeenCalledTimes(2);
    expect(console.log).toHaveBeenNthCalledWith(1, expect.stringMatching(/first.*boom/));
    expect(console.log).toHaveBeenNthCalledWith(2, expect.stringContaining('second'));
  });

  it('writes pending entries when closed, and later ones immediately', () => {
    const writer = new NodeLogWriter();
    writer.write(createEntry('first'));
    writer.close();
    expect(console.log).toHaveBeenCalledTimes(1);
    writer.write(createEntry('second'));
    expect(console.log).toHaveBeenCalledTimes(2);
  });
});
