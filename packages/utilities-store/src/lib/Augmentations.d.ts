/**
 * ================================================
 * | THIS IS FOR TYPEDOC. DO NOT REMOVE THIS FILE |
 * ================================================
 */

import type { Utilities } from '../index';
import type { UtilitiesStore } from './UtilitiesStore';

declare module '@sapphire/pieces' {
	interface StoreRegistryEntries {
		utilities: UtilitiesStore;
	}

	interface Container {
		utilities: Utilities;
	}
}
