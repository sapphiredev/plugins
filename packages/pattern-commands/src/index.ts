import type { PatternCommandStore } from './lib/structures/PatternCommandStore';

export * from './lib/structures/PatternCommandStore';
export * from './lib/structures/PatternCommand';
export * from './lib/utils/PatternCommandEvents';
export type * from './lib/utils/PatternCommandInterfaces';
export { PluginListener as PluginPatternCommandsCommandAcceptedListener } from './listeners/PluginCommandAccepted';
export { PluginListener as PluginPatternCommandsMessageParseListener } from './listeners/PluginMessageParse';
export { PluginListener as PluginPatternCommandsPreCommandRunListener } from './listeners/PluginPreCommandRun';

export { loadListeners } from './listeners/_load';

declare module '@sapphire/pieces' {
	interface StoreRegistryEntries {
		'pattern-commands': PatternCommandStore;
	}
}

/**
 * The [\@sapphire/plugin-pattern-commands](https://github.com/sapphiredev/plugins/blob/main/packages/pattern-commands) version that you are currently using.
 * An example use of this is showing it of in a bot information command.
 */
// eslint-disable-next-line @typescript-eslint/no-inferrable-types -- do not expose the build placeholder as a literal type
export const version: string = '[VI]{{inject}}[/VI]';
