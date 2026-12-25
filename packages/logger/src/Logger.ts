import type { ILogger } from './ILogger.js';
import type { ILogWriter } from './ILogWriter.js';
import type { LogLabels } from './LogLabels.js';
import { LogLevel } from './LogLevel.js';
import type { LogPayload } from './LogPayload.js';
import { LogTimestamp } from './LogTimestamp.js';
import { LogWriter } from './LogWriter.js';

/**
 * A logger for writing log entries with various severity levels.
 *
 * **Example:**
 * {@includeCode ../examples/index.ts}
 */
export class Logger implements ILogger {
  /**
   * The default context for loggers.
   */
  public static context?: string;

  /**
   * The default labels for loggers.
   */
  public static labels?: LogLabels;

  /**
   * The minimum severity level to log.
   */
  public static logLevel: LogLevel = LogLevel.INFO;

  /**
   * The writer to use for logging.
   */
  public static writer: ILogWriter = new LogWriter(5);

  /**
   * The default logger instance.
   */
  public static instance: ILogger = new Logger();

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
  public static default(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.instance.default(message, payload, labels);
  }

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
  public static debug(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.instance.debug(message, payload, labels);
  }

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
  public static info(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.instance.info(message, payload, labels);
  }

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
  public static notice(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.instance.notice(message, payload, labels);
  }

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
  public static warning(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.instance.warning(message, payload, labels);
  }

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
  public static error(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.instance.error(message, payload, labels);
  }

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
  public static critical(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.instance.critical(message, payload, labels);
  }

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
  public static alert(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.instance.alert(message, payload, labels);
  }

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
  public static emergency(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.instance.emergency(message, payload, labels);
  }

  /**
   * The context for this logger instance.
   */
  public context?: string;

  /**
   * The labels for this logger instance.
   */
  public labels?: LogLabels;

  /**
   * The minimum severity level to log for this logger instance.
   */
  public logLevel?: LogLevel;

  public constructor(context?: string, labels?: LogLabels) {
    this.context = context;
    this.labels = labels;
  }

  /**
   * Writes a log entry.
   */
  private write(severity: LogLevel, message: string, payload?: LogPayload, labels?: LogLabels): void {
    if (severity >= (this.logLevel ?? Logger.logLevel)) {
      Logger.writer.write({
        timestamp: new LogTimestamp(),
        severity,
        message,
        context: this.context ?? Logger.context,
        labels: (labels ?? this.labels ?? Logger.labels) ? { ...Logger.labels, ...this.labels, ...labels } : undefined,
        payload,
      });
    }
  }

  public default(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.write(LogLevel.DEFAULT, message, payload, labels);
  }

  public debug(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.write(LogLevel.DEBUG, message, payload, labels);
  }

  public info(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.write(LogLevel.INFO, message, payload, labels);
  }

  public notice(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.write(LogLevel.NOTICE, message, payload, labels);
  }

  public warning(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.write(LogLevel.WARNING, message, payload, labels);
  }

  public error(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.write(LogLevel.ERROR, message, payload, labels);
  }

  public critical(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.write(LogLevel.CRITICAL, message, payload, labels);
  }

  public alert(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.write(LogLevel.ALERT, message, payload, labels);
  }

  public emergency(message: string, payload?: LogPayload, labels?: LogLabels): void {
    this.write(LogLevel.EMERGENCY, message, payload, labels);
  }
}
