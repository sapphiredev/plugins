import type { HMROptions } from './lib/hmr';

export * from './lib/hmr';

declare module 'discord.js' {
	export interface ClientOptions {
		hmr?: HMROptions;
	}
}

/**
 * The [\@sapphire/plugin-hmr](https://github.com/sapphiredev/plugins/blob/main/packages/hmr) version that you are currently using.
 * An example use of this is showing it of in a bot information command.
 */
// eslint-disable-next-line @typescript-eslint/no-inferrable-types -- do not expose the build placeholder as a literal type
export const version: string = '[VI]{{inject}}[/VI]';
