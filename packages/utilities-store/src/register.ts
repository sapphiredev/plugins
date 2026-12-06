import './index';

import { Plugin, postLogin, preInitialization, SapphireClient } from '@sapphire/framework';
import { Utilities } from './lib/Utilities';

/**
 * Available since 1.0.0.
 */
export class UtilitiesPlugin extends Plugin {
	/**
	 * Available since 1.0.0.
	 */
	public static override [preInitialization](this: SapphireClient): void {
		this.utilities = new Utilities();
		this.stores.register(this.utilities.store);
	}

	/**
	 * Available since 1.0.0.
	 */
	public static override [postLogin](this: SapphireClient): void {
		const pieces = this.utilities.store;

		for (const [name, piece] of pieces.entries()) {
			this.utilities.exposePiece(name, piece);
		}
	}
}

SapphireClient.plugins.registerPreInitializationHook(UtilitiesPlugin[preInitialization], 'UtilitiesStore-PreInitialization');
SapphireClient.plugins.registerPostLoginHook(UtilitiesPlugin[postLogin], 'UtilitiesStore-PostLogin');
