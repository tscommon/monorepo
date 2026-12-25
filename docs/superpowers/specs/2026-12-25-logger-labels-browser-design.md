# Logger: call labels, writer recipes, timestamp fix

## Intent

- Add labels to a single log call without creating a logger or using the payload.
- Use the same `Logger` in the browser and see expandable objects rather than a JSON string.
- Show developers how to pretty-print logs in local development.
- Suggest one place for messages and event names, so logs stay consistent and metrics need no message parsing.
- Print correct dates from `LogTimestamp.toString()`.

## Design

### Call labels

- Every level method, static and instance, and `ILogger` take an optional third argument: `info(message, payload?, labels?)`.
- Labels merge in the order global, instance, call; the last one wins. `labels` stays `undefined` when none are set.

### Browser recipe

- Add `examples/browser.ts`, which sets `Logger.writer` to an `ILogWriter` that passes the message and the raw `LogEntry` to the console, with a `%s` format so a `%` in a message prints as is: `console.error` from `ERROR` up, otherwise `console.log`.
- Include it in the `LogWriter` docs beside the development and Google Cloud examples, and name `instrumentation-client.ts` as the place for it in Next.js.
- No library code changes for this part. `LogWriter` keeps writing JSON everywhere by default.

### Development recipe

- `DevLogWriter` stays a recipe in `examples/dev.ts`, already included in the `LogWriter` docs; the package doesn't export it.
- Add a "Recipes" section to the package README that links the development, browser and Google Cloud examples and says when to use each. The development recipe is for Node only, as it uses `node:util`.

### Messages and tags recipe

- Add `examples/messages.ts`: a `const enum LogMessage` holds every message, and a `const enum LogTag` holds stable event names, `<Scope><Event> = '<scope>.<event>'`, passed as `{ type: LogTag.OrderPlaced }`.
- The README links it and says to filter metrics on `labels.type`, keep changing values in the payload, and not export the enums from a published package.
- It also says that values are inlined only when `isolatedModules` is off; Next.js requires it on, and the code works the same either way.

### Timestamp

- `toString()` takes its date and time from `new Date(this.seconds * 1000).toISOString()` and appends the 9-digit `nanos`. The format and `toJSON()` are unchanged.

## Behavior to know about

- Next.js: `instrumentation-client.ts` runs only in the browser, so the server keeps writing JSON. A client component that logs while rendering can log on both sides.
- `Logger.writer`, `Logger.labels` and `Logger.logLevel` are set separately on the server and in the browser.
- `Logger.labels` is shared by all requests in a server process, so request data belongs in call labels.
- A custom `ILogger` set as `Logger.instance` must handle the third argument itself.

## Approaches

- Labels: a third argument (picked) keeps existing calls working. `withLabels()` creates a logger per one-off label; an options object breaks existing calls or makes them ambiguous.
- Development: a recipe (picked) adds no public API. An exported `DevLogWriter` would be ready to use, but is another class to maintain, and its `node:util` import could break browser bundles.
- Browser: a documented recipe (picked) needs no library code and leaves existing output alone, but each app sets its own writer. An exported `BrowserLogWriter` is another class to maintain. A `window` check in `LogWriter.write()` needs no setup, but bypasses `serialize()` overrides. An optional `serialize` breaks subclasses that call `super.serialize()`.

## Non-goals

- Browser detection, a separate browser build, and nested or child loggers.

## Delivery

- Tests: labels forwarded by all nine levels, static and instance; merge order; a recent date, a leap day and a year boundary.
- Update the usage example, API docs and README.
- One minor changeset for `@tscommon/logger`, covering labels and the timestamp fix.
