# Logger Labels, Recipes and Timestamp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let each log call add its own labels, document browser and development writers, and print correct timestamps.

**Architecture:** `Logger` merges global, instance and call labels into the `LogEntry` it already passes to `Logger.writer`. Browser and development output are example writers, included in the API docs and not exported. `LogTimestamp.toString()` delegates calendar math to `Date`.

**Tech Stack:** TypeScript 6, Vitest 5, Rollup, TypeDoc, Changesets, pnpm.

**Spec:** [2026-12-25-logger-labels-browser-design.md](../specs/2026-12-25-logger-labels-browser-design.md)

## Global Constraints

- Work on branch `feat/logger-call-labels`. Run commands from the repo root unless a step says otherwise.
- **Before each commit, show the user the diff and wait for their confirmation.** Don't start the next task before it.
- Don't add `Co-Authored-By` lines to commit messages.
- Existing calls and `ILogger` implementations must still compile. `LogWriter` keeps writing JSON by default.
- Add no exports to `packages/logger/src/index.ts`, and no `node:` imports to `packages/logger/src`.
- Format with prettier. Coverage thresholds are 100%.

## Review Focus

- A `%` in a message, e.g. `100%s`, in the browser recipe: prints as is, and the entry is still logged (Task 3).
- Labels that are all `undefined` in the development recipe: no stray space (Task 3).
- Call labels must not change `Logger.labels` or the instance's labels for later calls (Task 1).
- A call label set to `undefined` overrides an inherited one, so JSON output omits it (Task 1).
- Labels without a payload, `info('x', undefined, labels)`: labels are kept (Task 1).

---

### Task 1: Call labels

**Files:**

- Modify: `packages/logger/src/ILogger.ts`, `packages/logger/src/Logger.ts`, `packages/logger/examples/index.ts`
- Create: `.changeset/logger-call-labels.md`
- Test: `packages/logger/src/Logger.test.ts`

**Interfaces:**

- Produces: `<level>(message: string, payload?: LogPayload, labels?: LogLabels): void` for all nine levels, on `ILogger` and on `Logger`, static and instance.

- [ ] **Step 1: Write the failing tests**

Import `afterEach`, and reset the shared state inside the `describe`, as the existing "merges labels" test leaves `Logger.labels` set:

```ts
afterEach(() => {
  Logger.labels = undefined;
});
```

Add:

```ts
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
```

- [ ] **Step 2: Run them to verify they fail**

Run: `pnpm exec vitest --run packages/logger/src/Logger.test.ts`
Expected: the nine level cases, the precedence test and the `undefined` test FAIL. "keeps call labels out of later entries" passes already; it guards the implementation.

- [ ] **Step 3: Add the `labels` parameter**

Add it to every level method in `ILogger.ts` and `Logger.ts`, static and instance, and to the private `write(severity, message, payload?, labels?)`. Merge into a new object, in the order `Logger.labels`, `this.labels`, `labels`; keep `undefined` when all three are unset.

In each documented method, add `@param labels Labels for this entry only. They override the logger's labels with the same key.` and an example line with labels.

- [ ] **Step 4: Update the usage example**

In `examples/index.ts`, after the "Hello, world!" line:

```ts
logger.info('Order placed', { total: 42 }, { orderId: '123' });
```

- [ ] **Step 5: Add the changeset**

`.changeset/logger-call-labels.md`:

```md
---
'@tscommon/logger': minor
---

Log methods take labels for a single entry as an optional third argument, e.g. `logger.info('Order placed', { total: 42 }, { orderId: '123' })`. `LogTimestamp.toString()` now returns the correct date.
```

- [ ] **Step 6: Verify**

Run: `pnpm exec vitest --run packages/logger && pnpm --filter @tscommon/logger test:types && pnpm lint && pnpm format`
Expected: all pass.

- [ ] **Step 7: Show the diff, wait for confirmation, commit**

```bash
git add .changeset/logger-call-labels.md packages/logger docs/superpowers/plans
git commit -m "feat(logger): add labels to log calls"
```

### Task 2: Timestamp fix

**Files:**

- Modify: `packages/logger/src/LogTimestamp.ts` (`toString()`)
- Test: `packages/logger/src/LogTimestamp.test.ts`

**Interfaces:**

- Produces: no signature changes. `toString()` keeps the format `YYYY-MM-DDTHH:MM:SS.NNNNNNNNNZ`.

- [ ] **Step 1: Write the failing test**

```ts
it.each([
  { name: 'a recent date', now: '2026-12-25T10:15:30.123Z', text: '2026-12-25T10:15:30.123000000Z' },
  { name: 'a leap day', now: '2024-02-29T12:34:56.789Z', text: '2024-02-29T12:34:56.789000000Z' },
  { name: 'the end of a year', now: '2025-12-31T23:59:59.999Z', text: '2025-12-31T23:59:59.999000000Z' },
  { name: 'the start of a year', now: '2026-01-01T00:00:00.000Z', text: '2026-01-01T00:00:00.000000000Z' },
] as const)('formats $name', ({ now, text }) => {
  vi.setSystemTime(new Date(now));
  expect(new LogTimestamp().toString()).toBe(text);
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `pnpm exec vitest --run packages/logger/src/LogTimestamp.test.ts`
Expected: the new cases FAIL with wrong dates.

- [ ] **Step 3: Fix `toString(): string`**

Take the first 19 characters of `new Date(this.seconds * 1000).toISOString()`, then append `.`, `nanos` padded to 9 digits, and `Z`. Remove the manual calendar math. Leave `toJSON()` alone.

- [ ] **Step 4: Verify**

Run: `pnpm exec vitest --run packages/logger && pnpm --filter @tscommon/logger test:types && pnpm lint && pnpm format`
Expected: all pass.

- [ ] **Step 5: Show the diff, wait for confirmation, commit**

```bash
git add packages/logger
git commit -m "fix(logger): print correct dates in LogTimestamp.toString()"
```

### Task 3: Writer recipes

**Files:**

- Create: `packages/logger/examples/browser.ts`, `packages/logger/examples/messages.ts`
- Modify: `packages/logger/examples/dev.ts`, `packages/logger/src/LogWriter.ts` (class docs only), `packages/logger/README.md`
- Test: `packages/logger/examples/browser.test.ts`, `packages/logger/examples/dev.test.ts`

**Interfaces:**

- Consumes: `logger.info(message, payload, labels)` from Task 1.
- Produces: `examples/browser.ts` sets `Logger.writer` when imported, as `dev.ts` and `gcp.ts` do.

- [ ] **Step 1: Write the failing tests**

`browser.test.ts` imports `./browser.js`, silences the console with `vi.spyOn(console, 'log').mockImplementation(() => undefined)`, and the same for `error`:

```ts
it.each([
  { severity: LogLevel.WARNING, channel: 'log' },
  { severity: LogLevel.ERROR, channel: 'error' },
] as const)('writes the raw entry to console.$channel', ({ severity, channel }) => {
  const entry: LogEntry = { severity, timestamp: new LogTimestamp(), message: '100%s', payload: { a: { b: 1 } } };
  Logger.writer.write(entry);
  expect(console[channel]).toHaveBeenCalledExactlyOnceWith('%s', '100%s', entry);
  expect(vi.mocked(console[channel]).mock.lastCall?.[2]).toBe(entry);
});
```

`dev.test.ts` silences `console.log` the same way:

```ts
it.each([
  { name: 'labels', labels: { orderId: '123', region: 'eu' }, text: '[INFO] (checkout) {orderId: 123, region: eu} Hi' },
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
```

Import `LogTimestamp` from `../src/LogTimestamp.js`, as the index exports only its type.

- [ ] **Step 2: Run them to verify they fail**

Run: `pnpm exec vitest --run packages/logger/examples`
Expected: `browser.test.ts` FAILS as `browser.js` doesn't exist; in `dev.test.ts`, every case but "no labels" FAILS.

- [ ] **Step 3: Create `examples/browser.ts`**

Import from `../src/index.js`, which the build rewrites to the package name. Assign `Logger.writer` an object with `write(entry: LogEntry): void` that calls `console[channel]('%s', entry.message, entry)`, where `channel` is `'log'` below `LogLevel.ERROR` and `'error'` otherwise.

- [ ] **Step 4: Fix labels in `examples/dev.ts`**

Wrap printed labels in `{}`, skip only `undefined` values, and add nothing when none are left. Change `let parts` to `const parts`.

- [ ] **Step 5: Document the recipes**

Create `examples/messages.ts` as in the spec: `LogMessage` and `LogTag`, each with `OrderPlaced` and `PaymentFailed`, and one `Logger.info` and one `Logger.error` call that use them. The type check covers it.

In the `LogWriter` class docs, between the development and Google Cloud examples:

```ts
 * **Logger for the Browser:**
 *
 * In Next.js, put it in `instrumentation-client.ts`.
 * {@includeCode ../examples/browser.ts}
```

Append to the README:

```md
## Recipes

`Logger` writes JSON by default. To change that, copy one of these writers into your app:

- [Local development](https://github.com/tscommon/monorepo/blob/main/packages/logger/examples/dev.ts): pretty-prints entries in the terminal. For Node only.
- [Browser](https://github.com/tscommon/monorepo/blob/main/packages/logger/examples/browser.ts): logs raw objects that you can expand in DevTools. In Next.js, put it in `instrumentation-client.ts`.
- [Google Cloud](https://github.com/tscommon/monorepo/blob/main/packages/logger/examples/gcp.ts): batches entries for Cloud Logging.

### Messages and tags

See the README for the final text; its content is set by the spec's "Messages and tags recipe".
```

- [ ] **Step 6: Verify**

Run: `pnpm test:coverage && pnpm --filter @tscommon/logger test:types && pnpm lint && pnpm format && pnpm --filter @tscommon/logger build && grep -A 12 "Logger for the Browser" packages/logger/dist/LogWriter.d.ts`
Expected: all pass, and the browser example appears in the output, importing from `@tscommon/logger`.

- [ ] **Step 7: Show the diff, wait for confirmation, commit**

```bash
git add packages/logger
git commit -m "docs(logger): add browser and development writer recipes"
```
