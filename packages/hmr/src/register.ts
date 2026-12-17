import './index';

import { Plugin, postLogin, SapphireClient } from '@sapphire/framework';
import { start } from './lib/hmr';

/**
 * Available since 1.0.0.
 */
export class HmrPlugin extends Plugin {
	/**
	 * Available since 1.0.0.
	 */
	public static override [postLogin](this: SapphireClient): void {
		start(this.options.hmr);
	}
}

SapphireClient.plugins.registerPostLoginHook(HmrPlugin[postLogin], 'Hmr-PostLogin');
