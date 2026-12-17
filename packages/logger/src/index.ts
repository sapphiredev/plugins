import type { LoggerOptions } from './lib/Logger';

export * from './lib/Logger';
export * from './lib/LoggerLevel';
export * from './lib/LoggerStyle';
export * from './lib/LoggerTimestamp';

declare module '@sapphire/framework' {
	export interface ClientLoggerOptions extends LoggerOptions {}
}

/**
 * The [\@sapphire/plugin-logger](https://github.com/sapphiredev/plugins/blob/main/packages/logger) version that you are currently using.
 * An example use of this is showing it of in a bot information command.
 */
// eslint-disable-next-line @typescript-eslint/no-inferrable-types -- do not expose the build placeholder as a literal type
export const version: string = '[VI]{{inject}}[/VI]';
