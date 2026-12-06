import { LoggerStyle, type LoggerStyleResolvable } from './LoggerStyle';
import { LoggerTimestamp, type LoggerTimestampOptions } from './LoggerTimestamp';

/**
 * Logger utility that stores and applies a full style into the message.
 *
 * Available since 1.0.0.
 */
export class LoggerLevel {
	/**
	 * The timestamp formatter.
	 *
	 * Available since 1.0.0.
	 */
	public timestamp: LoggerTimestamp | null;

	/**
	 * The infix, added between the timestamp and the message.
	 *
	 * Available since 1.0.0.
	 */
	public infix: string;

	/**
	 * The style formatter for the message.
	 *
	 * Available since 1.0.0.
	 */
	public message: LoggerStyle | null;

	public constructor(options: LoggerLevelOptions = {}) {
		this.timestamp = options.timestamp === null ? null : new LoggerTimestamp(options.timestamp);
		this.infix = options.infix ?? '';
		this.message = options.message === null ? null : new LoggerStyle(options.message);
	}

	public run(content: string) {
		const prefix = (this.timestamp?.run() ?? '') + this.infix;

		if (prefix.length) {
			const formatter = this.message //
				? (line: string) => prefix + this.message!.run(line)
				: (line: string) => prefix + line;
			return content.split('\n').map(formatter).join('\n');
		}

		return this.message ? this.message.run(content) : content;
	}
}

/**
 * The options for {@link LoggerLevel}.
 *
 * Available since 1.0.0.
 */
export interface LoggerLevelOptions {
	/**
	 * The infix to be included between the timestamp and the message.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `''`
	 */
	infix?: string;

	/**
	 * The style options for the message.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `colorette.clear`
	 */
	message?: LoggerStyleResolvable | null;

	/**
	 * The timestamp options. Set to `null` to disable timestamp parsing.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `{}`
	 */
	timestamp?: LoggerTimestampOptions | null;
}
