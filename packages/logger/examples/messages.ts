import { Logger } from '../src/index.js';

/** Every log message, in one place. Reword them freely: metrics don't depend on them. */
export const enum LogMessage {
  OrderPlaced = 'Order placed',
  PaymentFailed = 'Payment failed',
}

/** Stable event names, `<Scope><Event> = '<scope>.<event>'`, to build log metrics on. */
export const enum LogTag {
  OrderPlaced = 'order.placed',
  PaymentFailed = 'payment.failed',
}

interface Order {
  readonly id: string;
  readonly total: number;
}

// Filter by it with: labels.context = "checkout"
const logger = new Logger('checkout');

export async function placeOrder({ id, total }: Order, pay: () => Promise<void>): Promise<void> {
  try {
    await pay();
  } catch (error) {
    // `error` in the payload also writes its stack to `stack_trace`
    logger.error(LogMessage.PaymentFailed, { error, total }, { type: LogTag.PaymentFailed, orderId: id });
    throw error;
  }
  // Payload: details to read. Labels: values to filter by, e.g. labels.type = "order.placed"
  logger.info(LogMessage.OrderPlaced, { total }, { type: LogTag.OrderPlaced, orderId: id });
}
