---
'@tscommon/logger': minor
---

Log methods take labels for a single entry as an optional third argument, e.g. `logger.info('Order placed', { total: 42 }, { orderId: '123' })`. `LogTimestamp.toString()` now returns the correct date.
