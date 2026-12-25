import { describe, expect, it, vi } from 'vitest';
import { LogTimestamp } from './LogTimestamp.js';

describe(LogTimestamp.name, () => {
  it('returns current timestamp with insert id', () => {
    vi.setSystemTime(new Date('1970-01-01T00:00:00.123Z'));
    expect(new LogTimestamp()).toEqual({ seconds: 0, nanos: 123_000_000 });
    expect(new LogTimestamp()).toEqual({ seconds: 0, nanos: 123_000_001 });
  });

  it('returns current timestamp without insert id', () => {
    vi.setSystemTime(new Date('1970-01-01T00:00:00.124Z'));
    expect(new LogTimestamp()).toEqual({ seconds: 0, nanos: 124_000_000 });
    vi.setSystemTime(new Date('1970-01-01T00:00:00.125Z'));
    expect(new LogTimestamp()).toEqual({ seconds: 0, nanos: 125_000_000 });
  });

  it('returns timestamp in RFC3339 UTC format', () => {
    vi.setSystemTime(new Date('1970-01-01T00:00:00.126Z'));
    expect(new LogTimestamp().toString()).toBe('1970-01-01T00:00:00.126000000Z');
  });

  it.each([
    { name: 'a recent date', now: '2026-12-25T10:15:30.123Z', text: '2026-12-25T10:15:30.123000000Z' },
    { name: 'a leap day', now: '2024-02-29T12:34:56.789Z', text: '2024-02-29T12:34:56.789000000Z' },
    { name: 'the end of a year', now: '2025-12-31T23:59:59.999Z', text: '2025-12-31T23:59:59.999000000Z' },
    { name: 'the start of a year', now: '2026-01-01T00:00:00.000Z', text: '2026-01-01T00:00:00.000000000Z' },
  ] as const)('formats $name', ({ now, text }) => {
    vi.setSystemTime(new Date(now));
    expect(new LogTimestamp().toString()).toBe(text);
  });

  it('returns JSON string', () => {
    vi.setSystemTime(new Date('1970-01-01T00:00:00.127Z'));
    expect(JSON.stringify(new LogTimestamp())).toBe('{"seconds":0,"nanos":127000000}');
  });
});
