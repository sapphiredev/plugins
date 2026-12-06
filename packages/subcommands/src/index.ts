import type { CooldownOptions } from '@sapphire/framework';
import {
	PluginPrecondition as PluginSubcommandCooldown,
	type PluginSubcommandCooldownPreconditionContext
} from './preconditions/PluginSubcommandCooldown';

export * from './lib/Subcommand';
export * as SubcommandPreconditionResolvers from './lib/precondition-resolvers/subcommandCooldown';
export * from './lib/types/Enums';
export * from './lib/types/Events';
export type * from './lib/types/SubcommandMappings';
export {
	PluginPrecondition as PluginSubcommandCooldownPrecondition,
	type PluginSubcommandCooldownPreconditionContext
} from './preconditions/PluginSubcommandCooldown';

export { loadListeners } from './listeners/_load';
export { loadPreconditions } from './preconditions/_load';

declare module 'discord.js' {
	interface ClientOptions {
		/**
		 * If Plugin-subcommand to load pre-included subcommand error event listeners that log any encountered errors to the client logger instance
		 *
		 * Available since 3.1.2.
		 *
		 * @defaultValue `true`
		 */
		loadSubcommandErrorListeners?: boolean;
		/**
		 * Sets the default cooldown time for all subcommands.
		 *
		 * Unlike {@link ClientOptions.defaultCooldown}, this applies only to subcommands.
		 * Use the following names in `filteredCommands`:
		 * - For a subcommand without a group: `commandName.subcommandName` (e.g. `config.show`).
		 * - For a subcommand with a group: `commandName.groupName.subcommandName` (e.g. `config.set.prefix`).
		 *
		 * Available since 5.1.0.
		 *
		 * @defaultValue No cooldown options.
		 */
		subcommandDefaultCooldown?: CooldownOptions;
	}
}

declare module '@sapphire/framework' {
	interface Preconditions {
		PluginSubcommandCooldown: SubcommandPreconditions.PluginSubcommandCooldownContext;
	}
}

/**
 * The preconditions specific to subcommands
 *
 * Available since 5.1.0.
 *
 * @deprecated - This will be replaced with a regular top level export of {@link PluginSubcommandCooldown}
 * in the next major version as opposed to a namespaced export.
 */
export const SubcommandPreconditions = {
	PluginSubcommandCooldown
};

/**
 * The preconditions specific to subcommands
 *
 * Available since 5.1.0.
 *
 * @deprecated - This will be replaced with a regular top level export of {@link PluginSubcommandCooldownPreconditionContext}
 * in the next major version as opposed to a namespaced export.
 */
export declare namespace SubcommandPreconditions {
	/**
	 * The context for the subcommand cooldown precondition
	 */
	export type PluginSubcommandCooldownContext = PluginSubcommandCooldownPreconditionContext;
}

/**
 * The [\@sapphire/plugin-subcommands](https://github.com/sapphiredev/plugins/blob/main/packages/subcommands) version that you are currently using.
 * An example use of this is showing it of in a bot information command.
 */
// eslint-disable-next-line @typescript-eslint/no-inferrable-types -- do not expose the build placeholder as a literal type
export const version: string = '[VI]{{inject}}[/VI]';
