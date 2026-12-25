---
'@tscommon/logger': major
---

Log methods take labels for a single entry as an optional third argument, e.g. `logger.info('Order placed', { total: 42 }, { orderId: '123' })`. `LogWriter` writes labels to `logging.googleapis.com/labels` instead of `labels`, so Google Cloud Logging can filter on them, e.g. on `labels.type`. The context moves there too, as `labels.context`. The stack of an error logged as `{ error }` is also written to `stack_trace`, for Error Reporting. Update anything that reads `labels` or `context` from the JSON output. `LogTimestamp.toString()` now returns the correct date.
