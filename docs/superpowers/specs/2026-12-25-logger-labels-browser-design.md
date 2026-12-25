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
- Include it in the `LogWriter` docs beside the development example, and name `instrumentation-client.ts` as the place for it in Next.js.
- No library code changes for this part. `LogWriter` keeps writing JSON everywhere by default.

### Development recipe

- `DevLogWriter` stays a recipe in `examples/dev.ts`, already included in the `LogWriter` docs; the package doesn't export it.
- Add a "Recipes" section to the package README that links the development and browser examples and says when to use each. The development recipe is for Node only, as it uses `node:util`.

### Node recipe

- Add `examples/node.ts`: `NodeLogWriter` queues entries and writes them with `setImmediate`, in order, and flushes what is pending on the process `exit` event, after which it writes immediately. An entry that fails to serialize is written with the error in place of its payload, so it neither crashes the process nor drops the entries after it. It serializes later, so a payload changed after logging shows its new state.
- Link it from the README and include it in the `LogWriter` docs.

### Next.js hint

- The README shows `instrumentation.ts` for the server writers, `instrumentation-client.ts` for the browser writer, and `serverExternalPackages: ['@tscommon/logger']`. Without the last one, routes and pages bundle their own copy of `Logger` and ignore the writer.

### Messages and tags recipe

- Add `examples/messages.ts`: a `const enum LogMessage` holds every message, and a `const enum LogTag` holds stable event names, `<Scope><Event> = '<scope>.<event>'`, passed as `{ type: LogTag.OrderPlaced }`. The log points are inside a sample function, so importing the file logs nothing.
- The README links it and says to filter metrics on the `type` label, `labels.type` in Google Cloud, keep changing values in the payload or labels, and not export the enums from a published package.
- It also says that values are inlined only when `isolatedModules` and `verbatimModuleSyntax` are off; Next.js requires `isolatedModules`, and the code works the same either way.

### Google Cloud output

- The logger is Google Cloud first: `LogWriter.transform()` writes labels to `logging.googleapis.com/labels` rather than `labels`, so Cloud Logging can filter on `labels.type`. This changes the default JSON output.
- The context moves there too, as `context`, unless a label has that name. It's no longer a top-level field.
- The stack of an `Error` logged as `{ error }`, the one supported way to pass an error, is also written to a top-level `stack_trace`, for Error Reporting. The error stays in the payload.
- Remove `examples/gcp.ts`, which the default writer and the Node recipe replace.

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
- One major changeset for `@tscommon/logger`, as `context` and `labels` leave the root of the default JSON output.
- The build rejects an included example that contains `*/`, as it would break the published types.
