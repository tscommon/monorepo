# Logger

[![codecov](https://codecov.io/gh/tscommon/monorepo/graph/badge.svg?token=I222OQNV9L)](https://codecov.io/gh/tscommon/monorepo)

A logger for TypeScript projects.

## Recipes

### Writers

`Logger` writes JSON by default. To change that, copy one of these writers into your app:

- [Local development](https://github.com/tscommon/monorepo/blob/main/packages/logger/examples/dev.ts): pretty-prints entries in the terminal. For Node only.
- [Browser](https://github.com/tscommon/monorepo/blob/main/packages/logger/examples/browser.ts): logs raw objects that you can expand in DevTools. In Next.js, put it in `instrumentation-client.ts`.
- [Google Cloud](https://github.com/tscommon/monorepo/blob/main/packages/logger/examples/gcp.ts): batches entries for Cloud Logging.

### Messages and tags

Keep [every message and event name in one place](https://github.com/tscommon/monorepo/blob/main/packages/logger/examples/messages.ts), and pass the event name as a label:

```ts
Logger.info(LogMessage.OrderPlaced, { total: 42 }, { type: LogTag.OrderPlaced });
```

- Filter log metrics on `labels.type` rather than the message, so you can reword messages without breaking them.
- Put IDs and other changing values in the payload, not in the message or tag.
- Keep the enums inside your app. A `const enum` exported from a published package can break projects that use `isolatedModules`.
- TypeScript inlines `const enum` values only when `isolatedModules` is off. Next.js requires it on, so the values may stay as imports there; the code works the same.
