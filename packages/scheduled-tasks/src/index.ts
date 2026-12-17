import type { ScheduledTaskHandler } from './lib/ScheduledTaskHandler';
import type { ScheduledTaskStore } from './lib/structures/ScheduledTaskStore';
import type { ScheduledTaskHandlerOptions } from './lib/types/ScheduledTaskTypes';

export * from './lib/ScheduledTaskHandler';
export * from './lib/structures/ScheduledTask';
export * from './lib/structures/ScheduledTaskStore';
export * from './lib/types/ScheduledTaskEvents';
export type * from './lib/types/ScheduledTaskTypes';

export { loadListeners } from './listeners/_load';

declare module '@sapphire/pieces' {
	interface Container {
		tasks: ScheduledTaskHandler;
	}

	interface StoreRegistryEntries {
		'scheduled-tasks': ScheduledTaskStore;
	}
}

declare module 'discord.js' {
	export interface ClientOptions {
		/**
		 * If the the pre-included scheduled task error listeners should be loaded
		 *
		 * @defaultValue `true`
		 */
		loadScheduledTaskErrorListeners?: boolean;
		tasks: ScheduledTaskHandlerOptions;
	}
}

/**
 * The [\@sapphire/plugin-scheduled-tasks](https://github.com/sapphiredev/plugins/blob/main/packages/scheduled-tasks) version that you are currently using.
 * An example use of this is showing it of in a bot information command.
 */
// eslint-disable-next-line @typescript-eslint/no-inferrable-types -- do not expose the build placeholder as a literal type
export const version: string = '[VI]{{inject}}[/VI]';
