import type { LogLabels } from './LogLabels.js';
import type { LogPayload } from './LogPayload.js';

export interface ILogger {
  /**
   * The log entry has no assigned severity level.
   *
   * **Example:**
   *
   * ```typescript
   * Logger.default('The server is running');
   * Logger.default('The server is running', { port: 3000 });
   * Logger.default('The server is running', { port: 3000 }, { requestId: '12345' });
   * ```
   *
   * @param message The log message.
   * @param payload A map of key-value pairs that provides additional data to be logged.
   * @param labels Labels for this entry only. They override the logger's labels with the same key.
   */
  default(message: string, payload?: LogPayload, labels?: LogLabels): void;

  /**
   * Debug or trace information.
   *
   * **Example:**
   *
   * ```typescript
   * Logger.debug('The server is running');
   * Logger.debug('The server is running', { port: 3000 });
   * Logger.debug('The server is running', { port: 3000 }, { requestId: '12345' });
   * ```
   *
   * @param message The log message.
   * @param payload A map of key-value pairs that provides additional data to be logged.
   * @param labels Labels for this entry only. They override the logger's labels with the same key.
   */
  debug(message: string, payload?: LogPayload, labels?: LogLabels): void;

  /**
   * Routine information, such as ongoing status or performance.
   *
   * **Example:**
   *
   * ```typescript
   * Logger.info('The server is running');
   * Logger.info('The server is running', { port: 3000 });
   * Logger.info('The server is running', { port: 3000 }, { requestId: '12345' });
   * ```
   *
   * @param message The log message.
   * @param payload A map of key-value pairs that provides additional data to be logged.
   * @param labels Labels for this entry only. They override the logger's labels with the same key.
   */
  info(message: string, payload?: LogPayload, labels?: LogLabels): void;

  /**
   * Normal but significant events, such as start up, shut down, or a configuration change.
   *
   * **Example:**
   *
   * ```typescript
   * Logger.notice('The server is running');
   * Logger.notice('The server is running', { port: 3000 });
   * Logger.notice('The server is running', { port: 3000 }, { requestId: '12345' });
   * ```
   *
   * @param message The log message.
   * @param payload A map of key-value pairs that provides additional data to be logged.
   * @param labels Labels for this entry only. They override the logger's labels with the same key.
   */
  notice(message: string, payload?: LogPayload, labels?: LogLabels): void;

  /**
   * Warning events might cause problems.
   *
   * **Example:**
   *
   * ```typescript
   * Logger.warning('Unauthorized access', { status: 401 });
   * Logger.warning('Unauthorized access', { status: 401 }, { requestId: '12345' });
   * ```
   *
   * @param message The log message.
   * @param payload A map of key-value pairs that provides additional data to be logged.
   * @param labels Labels for this entry only. They override the logger's labels with the same key.
   */
  warning(message: string, payload?: LogPayload, labels?: LogLabels): void;

  /**
   * Error events are likely to cause problems.
   *
   * **Example:**
   *
   * ```typescript
   * Logger.error('An error occurred', { status: 500, error: new Error('Something went wrong') });
   * Logger.error('An error occurred', { status: 500, error: new Error('Something went wrong') }, { requestId: '12345' });
   * ```
   *
   * @param message The log message.
   * @param payload A map of key-value pairs that provides additional data to be logged.
   * @param labels Labels for this entry only. They override the logger's labels with the same key.
   */
  error(message: string, payload?: LogPayload, labels?: LogLabels): void;

  /**
   * Critical events cause more severe problems or outages.
   *
   * **Example:**
   *
   * ```typescript
   * Logger.critical('An error occurred', { status: 500, error: new Error('Something went wrong') });
   * Logger.critical('An error occurred', { status: 500, error: new Error('Something went wrong') }, { requestId: '12345' });
   * ```
   *
   * @param message The log message.
   * @param payload A map of key-value pairs that provides additional data to be logged.
   * @param labels Labels for this entry only. They override the logger's labels with the same key.
   */
  critical(message: string, payload?: LogPayload, labels?: LogLabels): void;

  /**
   * A person must take an action immediately.
   *
   * **Example:**
   *
   * ```typescript
   * Logger.alert('An error occurred', { status: 500, error: new Error('Something went wrong') });
   * Logger.alert('An error occurred', { status: 500, error: new Error('Something went wrong') }, { requestId: '12345' });
   * ```
   *
   * @param message The log message.
   * @param payload A map of key-value pairs that provides additional data to be logged.
   * @param labels Labels for this entry only. They override the logger's labels with the same key.
   */
  alert(message: string, payload?: LogPayload, labels?: LogLabels): void;

  /**
   * One or more systems are unusable.
   *
   * **Example:**
   *
   * ```typescript
   * Logger.emergency('An error occurred', { status: 500, error: new Error('Something went wrong') });
   * Logger.emergency('An error occurred', { status: 500, error: new Error('Something went wrong') }, { requestId: '12345' });
   * ```
   *
   * @param message The log message.
   * @param payload A map of key-value pairs that provides additional data to be logged.
   * @param labels Labels for this entry only. They override the logger's labels with the same key.
   */
  emergency(message: string, payload?: LogPayload, labels?: LogLabels): void;
}
