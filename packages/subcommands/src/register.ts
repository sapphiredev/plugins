import './index';

import { Plugin, postInitialization, SapphireClient } from '@sapphire/framework';
import type { ClientOptions } from 'discord.js';
import { loadListeners } from './listeners/_load';
import { loadPreconditions } from './preconditions/_load';

/**
 * Available since 3.1.2.
 */
export class SubcommandsPlugin extends Plugin {
	/**
	 * Available since 3.1.2.
	 */
	public static override [postInitialization](this: SapphireClient, options: ClientOptions): void {
		loadPreconditions();

		if (options.loadSubcommandErrorListeners !== false) {
			loadListeners();
		}
	}
}

SapphireClient.plugins.registerPostInitializationHook(SubcommandsPlugin[postInitialization], 'Subcommand-PostInitialization');
