import './index';

import { Plugin, preGenericsInitialization, SapphireClient } from '@sapphire/framework';
import type { ClientOptions } from 'discord.js';
import { Logger } from './lib/Logger';

/**
 * Available since 1.0.0.
 */
export class LoggerPlugin extends Plugin {
	/**
	 * Available since 1.0.0.
	 */
	public static override [preGenericsInitialization](this: SapphireClient, options: ClientOptions): void {
		options.logger ??= {};
		options.logger.instance ??= new Logger(options.logger);
	}
}

SapphireClient.plugins.registerPreGenericsInitializationHook(LoggerPlugin[preGenericsInitialization], 'Logger-PreGenericsInitialization');
