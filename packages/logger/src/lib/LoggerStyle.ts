import * as Colorette from 'colorette';

/**
 * Logger utility that applies a style to a string.
 *
 * Available since 1.0.0.
 */
export class LoggerStyle {
	public readonly style: Colorette.Color;

	public constructor(resolvable: LoggerStyleResolvable = {}) {
		if (typeof resolvable === 'function') {
			this.style = resolvable;
		} else {
			const styles: Colorette.Color[] = [];
			if (resolvable.effects) styles.push(...resolvable.effects.map((text) => Colorette[text]));
			if (resolvable.text) styles.push(Colorette[resolvable.text]);
			if (resolvable.background) styles.push(Colorette[resolvable.background]);

			this.style = styles.length
				? styles.length === 1
					? styles[0]
					: (string) => styles.reduce((out, style) => style(out), string) as string
				: Colorette.reset;
		}
	}

	/**
	 * Applies the style to a string.
	 *
	 * Available since 1.0.0.
	 *
	 * @param string - The value to apply the style to.
	 */
	public run(string: number | string) {
		return this.style(string);
	}
}

/**
 * The options for {@link LoggerStyle}.
 *
 * Available since 1.0.0.
 */
export interface LoggerStyleOptions {
	/**
	 * The background color, e.g. `magenta` or `red`.
	 *
	 * Available since 1.0.0.
	 */
	background?: LoggerStyleBackground;

	/**
	 * The text effects, e.g. `italic`, `strikethrough`, etc.
	 *
	 * Available since 1.0.0.
	 */
	effects?: LoggerStyleEffect[];

	/**
	 * The text color, e.g. `red` or `yellow`.
	 *
	 * Available since 1.0.0.
	 */
	text?: LoggerStyleText;
}

/**
 * The value accepted by {@link LoggerStyle}'s constructor. Read `colorette`'s documentation for more information.
 *
 * Available since 1.0.0.
 *
 * @see https://www.npmjs.com/package/colorette
 */
export type LoggerStyleResolvable = Colorette.Color | LoggerStyleOptions;

/**
 * The text styles.
 *
 * Available since 1.0.0.
 */
export enum LoggerStyleEffect {
	Bold = 'bold',
	Dim = 'dim',
	Hidden = 'hidden',
	Inverse = 'inverse',
	Italic = 'italic',
	Reset = 'reset',
	Strikethrough = 'strikethrough',
	Underline = 'underline'
}

/**
 * The text colors.
 *
 * Available since 1.0.0.
 */
export enum LoggerStyleText {
	Black = 'black',
	BlackBright = 'blackBright',
	Blue = 'blue',
	BlueBright = 'blueBright',
	Cyan = 'cyan',
	CyanBright = 'cyanBright',
	Gray = 'gray',
	Green = 'green',
	GreenBright = 'greenBright',
	Magenta = 'magenta',
	MagentaBright = 'magentaBright',
	Red = 'red',
	RedBright = 'redBright',
	White = 'white',
	WhiteBright = 'whiteBright',
	Yellow = 'yellow',
	YellowBright = 'yellowBright'
}

/**
 * The background colors.
 *
 * Available since 1.0.0.
 */
export enum LoggerStyleBackground {
	Black = 'bgBlack',
	BlackBright = 'bgBlackBright',
	Blue = 'bgBlue',
	BlueBright = 'bgBlueBright',
	Cyan = 'bgCyan',
	CyanBright = 'bgCyanBright',
	Green = 'bgGreen',
	GreenBright = 'bgGreenBright',
	Magenta = 'bgMagenta',
	MagentaBright = 'bgMagentaBright',
	Red = 'bgRed',
	RedBright = 'bgRedBright',
	White = 'bgWhite',
	WhiteBright = 'bgWhiteBright',
	Yellow = 'bgYellow',
	YellowBright = 'bgYellowBright'
}
