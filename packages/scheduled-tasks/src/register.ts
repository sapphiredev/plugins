import './index';

import { container, Plugin, postInitialization, postLogin, preGenericsInitialization, SapphireClient } from '@sapphire/framework';
import type { ClientOptions } from 'discord.js';
import { loadListeners } from './listeners/_load';
import { ScheduledTaskHandler } from './lib/ScheduledTaskHandler';
import { ScheduledTaskStore } from './lib/structures/ScheduledTaskStore';

/**
 * A plugin for scheduling tasks in a SapphireClient.
 *
 * Available since 1.0.0.
 */
export class ScheduledTasksPlugin extends Plugin {
	public service: string | undefined;

	/**
	 * Available since 1.0.0.
	 */
	public static override [preGenericsInitialization](this: SapphireClient, options: ClientOptions): void {
		container.tasks = new ScheduledTaskHandler(options.tasks);
	}

	/**
	 * Available since 1.0.0.
	 */
	public static override [postInitialization](this: SapphireClient, options: ClientOptions): void {
		this.stores.register(new ScheduledTaskStore());

		if (options.loadScheduledTaskErrorListeners !== false) {
			loadListeners();
		}
	}

	/**
	 * Available since 1.0.0.
	 */
	public static override [postLogin](this: SapphireClient): void {
		void container.tasks.createRepeated();
	}
}

SapphireClient.plugins.registerPreGenericsInitializationHook(
	ScheduledTasksPlugin[preGenericsInitialization],
	'Scheduled-Task-PreGenericsInitialization'
);

SapphireClient.plugins.registerPostInitializationHook(ScheduledTasksPlugin[postInitialization], 'Scheduled-Task-PostInitialization');

SapphireClient.plugins.registerPostLoginHook(ScheduledTasksPlugin[postLogin], 'Scheduled-Task-PostLogin');
