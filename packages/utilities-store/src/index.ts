import type { Utilities } from './lib/Utilities';
import type { UtilitiesStore } from './lib/UtilitiesStore';

export * from './lib/Utilities';
export * from './lib/UtilitiesStore';
export * from './lib/Utility';

declare module 'discord.js' {
	export interface Client {
		utilities: Utilities;
	}
}

declare module '@sapphire/pieces' {
	interface StoreRegistryEntries {
		utilities: UtilitiesStore;
	}

	interface Container {
		utilities: Utilities;
	}
}

/**
 * The [\@sapphire/plugin-utilities-store](https://github.com/sapphiredev/plugins/blob/main/packages/utilities-store) version that you are currently using.
 * An example use of this is showing it of in a bot information command.
 */
// eslint-disable-next-line @typescript-eslint/no-inferrable-types -- do not expose the build placeholder as a literal type
export const version: string = '[VI]{{inject}}[/VI]';
