import type { InternationalizationHandler } from './lib/InternationalizationHandler';
import type { InternationalizationClientOptions } from './lib/types';

export { default as i18next, type TFunction, type TOptions } from 'i18next';
export * from './lib/InternationalizationHandler';
export * from './lib/functions';
export type * from './lib/types';

declare module '@sapphire/pieces' {
	interface Container {
		i18n: InternationalizationHandler;
	}
}

declare module 'discord.js' {
	export interface ClientOptions extends InternationalizationClientOptions {}
}

/**
 * The [\@sapphire/plugin-i18next](https://github.com/sapphiredev/plugins/blob/main/packages/i18next) version that you are currently using.
 * An example use of this is showing it of in a bot information command.
 */
// eslint-disable-next-line @typescript-eslint/no-inferrable-types -- do not expose the build placeholder as a literal type
export const version: string = '[VI]{{inject}}[/VI]';
