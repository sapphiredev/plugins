import './index';

import { Plugin, SapphireClient, container, postLogin, preGenericsInitialization, preLogin } from '@sapphire/framework';
import { watch } from 'chokidar';
import type { ClientOptions } from 'discord.js';
import { InternationalizationHandler } from './lib/InternationalizationHandler';

export class I18nextPlugin extends Plugin {
	public static override [preGenericsInitialization](this: SapphireClient, options: ClientOptions): void {
		container.i18n = new InternationalizationHandler(options.i18n);
	}

	public static override async [preLogin](this: SapphireClient): Promise<void> {
		await container.i18n.init();
	}

	public static override [postLogin](this: SapphireClient): void {
		if (this.options.i18n?.hmr?.enabled) {
			container.logger.info('[i18next-Plugin]: HMR enabled. Watching for languages changes.');

			watch(container.i18n.languagesDirectory, this.options.i18n.hmr.options ?? {})
				.on('change', async () => container.i18n.reloadResources())
				.on('unlink', async () => container.i18n.reloadResources());
		}
	}
}

SapphireClient.plugins.registerPostInitializationHook(I18nextPlugin[preGenericsInitialization], 'I18next-PreGenericsInitialization');
SapphireClient.plugins.registerPreLoginHook(I18nextPlugin[preLogin], 'I18next-PreLogin');
SapphireClient.plugins.registerPostLoginHook(I18nextPlugin[postLogin], 'I18next-PostLogin');
