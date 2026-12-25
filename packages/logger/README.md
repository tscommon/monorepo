# Logger

[![codecov](https://codecov.io/gh/tscommon/monorepo/graph/badge.svg?token=I222OQNV9L)](https://codecov.io/gh/tscommon/monorepo)

A logger for TypeScript projects.

## Recipes

### Writers

`Logger` writes JSON for Google Cloud Logging by default. To change how it's written, copy one of these writers into your app and change its `../src/index.js` import to `@tscommon/logger`:

- [Local development](https://github.com/tscommon/monorepo/blob/main/packages/logger/examples/dev.ts): pretty-prints entries in the terminal. For Node only.
- [Node](https://github.com/tscommon/monorepo/blob/main/packages/logger/examples/node.ts): writes the same JSON, but defers it with `setImmediate` so logging doesn't hold up the current work. Don't change a payload after logging it, as it's serialized later. Handle `SIGTERM` and end with `process.exit()`, or entries still pending at shutdown are lost.
- [Browser](https://github.com/tscommon/monorepo/blob/main/packages/logger/examples/browser.ts): logs raw objects that you can expand in DevTools. In Next.js 15.3 or later, put it in `instrumentation-client.ts`.

### Next.js

Copy the writers you need into e.g. `logging/`, then load them from the instrumentation files. Importing a writer sets it globally.

On the server, in `instrumentation.ts`:

```ts
export async function register(): Promise<void> {
  // The writers need Node; the Edge runtime keeps the default JSON
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    if (process.env.NODE_ENV === 'development') {
      await import('./logging/dev');
    } else {
      await import('./logging/node');
    }
  }
}
```

In the browser, in `instrumentation-client.ts` (Next.js 15.3 or later):

```ts
import './logging/browser';
```

In `next.config.mjs`, keep the logger out of the server bundles. Otherwise routes and pages get their own copy of `Logger` and ignore the writer:

```js
export default {
  serverExternalPackages: ['@tscommon/logger'],
};
```

### Messages and tags

Keep [every message and event name in one place](https://github.com/tscommon/monorepo/blob/main/packages/logger/examples/messages.ts), and pass the event name as a label:

```ts
Logger.info(LogMessage.OrderPlaced, { total: 42 }, { type: LogTag.OrderPlaced });
```

- Filter log metrics on the `type` label rather than the message, so you can reword messages without breaking them. In Google Cloud Logging:

  ```text
  labels.type = "order.placed"
  ```

- Pass errors as `{ error }` in the payload, e.g. `Logger.error(LogMessage.PaymentFailed, { error })`, so their stack is also written to `stack_trace` for Google Cloud Error Reporting.
- Put IDs and other changing values in the payload, or in labels if you filter by them, never in the message or tag.
- On a server, pass request data as labels of the call. `Logger.labels` is shared by all requests in the process.
- Keep the enums inside your app. A `const enum` exported from a published package can break projects that use `isolatedModules`.
- TypeScript inlines `const enum` values only when both `isolatedModules` and `verbatimModuleSyntax` are off. Next.js requires `isolatedModules`, so the values may stay as imports there; the code works the same.
