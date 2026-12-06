import { Timestamp } from '@sapphire/timestamp';
import { LoggerStyle, type LoggerStyleResolvable } from './LoggerStyle';

/**
 * Logger utility that formats a timestamp.
 *
 * Available since 1.0.0.
 */
export class LoggerTimestamp {
	/**
	 * The timestamp used to format the current date.
	 *
	 * Available since 1.0.0.
	 */
	public timestamp: Timestamp;

	/**
	 * Whether or not the logger will show a timestamp in UTC.
	 *
	 * Available since 1.0.0.
	 */
	public utc: boolean;

	/**
	 * The logger style to apply the color to the timestamp.
	 *
	 * Available since 1.0.0.
	 */
	public color: LoggerStyle | null;

	/**
	 * The final formatter.
	 *
	 * Available since 1.0.0.
	 */
	public formatter: LoggerTimestampFormatter;

	public constructor(options: LoggerTimestampOptions = {}) {
		this.timestamp = new Timestamp(options.pattern ?? 'YYYY-MM-DD HH:mm:ss');
		this.utc = options.utc ?? false;
		this.color = options.color === null ? null : new LoggerStyle(options.color);
		this.formatter = options.formatter ?? ((timestamp) => `${timestamp} - `);
	}

	/**
	 * Formats the current time.
	 *
	 * Available since 1.0.0.
	 */
	public run() {
		const date = new Date();
		const result = this.utc ? this.timestamp.displayUTC(date) : this.timestamp.display(date);
		return this.formatter(this.color ? this.color.run(result) : result);
	}
}

/**
 * The options for {@link LoggerTimestamp}.
 *
 * Available since 1.0.0.
 */
export interface LoggerTimestampOptions {
	/**
	 * The color to use.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `colorette.reset`
	 */
	color?: LoggerStyleResolvable | null;

	/**
	 * The formatter. See {@link LoggerTimestampFormatter} for more information.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `(value) => ${value} - `
	 */
	formatter?: LoggerTimestampFormatter;

	/**
	 * The {@link Timestamp} pattern.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `'YYYY-MM-DD HH:mm:ss'`
	 * @example
	 * ```typescript
	 * 'YYYY-MM-DD HH:mm:ss'
	 * // 2020-12-23 22:01:10
	 * ```
	 */
	pattern?: string;

	/**
	 * Whether or not the date should be UTC.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `false`
	 */
	utc?: boolean;
}

/**
 * Formats the timestamp after applying its color.
 *
 * Available since 1.0.0.
 *
 * @param timestamp - The output of {@link LoggerStyle.run} on {@link Timestamp.display}/{@link Timestamp.displayUTC}.
 */
export type LoggerTimestampFormatter = (timestamp: string) => string;
