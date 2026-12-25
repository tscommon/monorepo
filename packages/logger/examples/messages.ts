import { Logger } from '../src/index.js';

/** Every log message, in one place. */
export const enum LogMessage {
  OrderPlaced = 'Order placed',
  PaymentFailed = 'Payment failed',
}

/** Stable event names, `<Scope><Event> = '<scope>.<event>'`, to build log metrics on. */
export const enum LogTag {
  OrderPlaced = 'order.placed',
  PaymentFailed = 'payment.failed',
}

Logger.info(LogMessage.OrderPlaced, { total: 42 }, { type: LogTag.OrderPlaced });
Logger.error(LogMessage.PaymentFailed, { error: new Error('Card declined') }, { type: LogTag.PaymentFailed });
