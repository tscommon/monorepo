import { Logger, LogLevel } from '../src/index.js';

const logger = new Logger('MyApp', {
  version: 'v1.0.0',
});

Logger.logLevel = LogLevel.DEBUG;

logger.info('Hello, world!');
logger.info('Order placed', { total: 42 }, { orderId: '123' });
logger.error('Something went wrong', { error: new Error('An error occurred') });
logger.debug('This message will be logged');
