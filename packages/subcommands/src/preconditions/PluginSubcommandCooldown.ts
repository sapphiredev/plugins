import { type Command, type CorePreconditions, AllFlowsPrecondition, BucketScope } from '@sapphire/framework';
import { RateLimitManager } from '@sapphire/ratelimits';
import {
	TimestampStyles,
	time,
	type ChatInputCommandInteraction,
	type CommandInteraction,
	type ContextMenuCommandInteraction,
	type Message
} from 'discord.js';
import type { Subcommand } from '../lib/Subcommand';
import { SubcommandIdentifiers } from '../lib/types/Enums';

/**
 * The context for the subcommand cooldown precondition
 *
 * Available since 5.1.0.
 */
export interface PluginSubcommandCooldownPreconditionContext extends CorePreconditions.CooldownContext {
	/**
	 * The name of the subcommand group, if any
	 */
	subcommandGroupName?: string;
	/**
	 * The name of the subcommand
	 */
	subcommandMethodName: string;
}

/**
 * The subcommand cooldown precondition. This differs from the cooldown precondition in framework by using a separate
 * bucket as well as resolving the id differently to ensure it is specific to a subcommand.
 *
 * Available since 5.1.0.
 */
export class PluginPrecondition extends AllFlowsPrecondition {
	public subcommandBuckets = new WeakMap<Subcommand, RateLimitManager<string>>();

	public override messageRun(
		message: Message,
		subcommand: Subcommand,
		context: PluginSubcommandCooldownPreconditionContext
	): AllFlowsPrecondition.Result {
		const cooldownId = this.getIdFromMessage(message, context);

		return this.sharedRun(message.author.id, subcommand, context, cooldownId, 'message');
	}

	public override chatInputRun(
		interaction: ChatInputCommandInteraction,
		subcommand: Subcommand,
		context: PluginSubcommandCooldownPreconditionContext
	): AllFlowsPrecondition.Result {
		const cooldownId = this.getIdFromInteraction(interaction, context);

		return this.sharedRun(interaction.user.id, subcommand, context, cooldownId, 'chat input');
	}

	public override contextMenuRun(
		interaction: ContextMenuCommandInteraction,
		subcommand: Command,
		context: PluginSubcommandCooldownPreconditionContext
	): AllFlowsPrecondition.Result {
		const cooldownId = this.getIdFromInteraction(interaction, context);

		return this.sharedRun(interaction.user.id, subcommand as Subcommand, context, cooldownId, 'context menu');
	}

	private sharedRun(
		authorId: string,
		subcommand: Subcommand,
		context: PluginSubcommandCooldownPreconditionContext,
		cooldownId: string,
		commandType: string
	): AllFlowsPrecondition.Result {
		// If the subcommand it is testing for is not this one, return ok:
		if (context.external) return this.ok();

		// If there is no delay (undefined, null, 0), return ok:
		if (!context.delay) return this.ok();

		// If the user has provided any filtered users and the authorId is in that array, return ok:
		if (context.filteredUsers?.includes(authorId)) return this.ok();

		const rateLimit = this.getManager(subcommand, context).acquire(cooldownId);

		if (rateLimit.limited) {
			const remaining = rateLimit.remainingTime;

			const nextAvailable = time(Math.floor(rateLimit.expires / 1_000), TimestampStyles.RelativeTime);
			return this.error({
				identifier: SubcommandIdentifiers.SubcommandPreconditionCooldown,
				message: `There is a cooldown in effect for this ${commandType} subcommand. It'll be available ${nextAvailable}.`,
				context: { remaining }
			});
		}

		rateLimit.consume();
		return this.ok();
	}

	private getIdFromMessage(message: Message, context: PluginSubcommandCooldownPreconditionContext) {
		const subcommandIdentifier = this.getSubcommandMappingName(context);
		switch (context.scope) {
			case BucketScope.Global:
				return `global.${subcommandIdentifier}`;
			case BucketScope.Channel:
				return `${message.channelId}.${subcommandIdentifier}`;
			case BucketScope.Guild:
				return message.guildId ? `${message.guildId}.${subcommandIdentifier}` : `${message.channelId}.${subcommandIdentifier}`;
			case BucketScope.User:
			case undefined:
				return `${message.author.id}.${subcommandIdentifier}`;
		}
	}

	private getIdFromInteraction(interaction: CommandInteraction, context: PluginSubcommandCooldownPreconditionContext) {
		const subcommandIdentifier = this.getSubcommandMappingName(context);
		switch (context.scope) {
			case BucketScope.Global:
				return `global.${subcommandIdentifier}`;
			case BucketScope.Channel:
				return `${interaction.channelId}.${subcommandIdentifier}`;
			case BucketScope.Guild:
				return interaction.guildId ? `${interaction.guildId}.${subcommandIdentifier}` : `${interaction.channelId}.${subcommandIdentifier}`;
			case BucketScope.User:
			case undefined:
				return `${interaction.user.id}.${subcommandIdentifier}`;
		}
	}

	private getSubcommandMappingName(context: PluginSubcommandCooldownPreconditionContext) {
		return context.subcommandGroupName ? `${context.subcommandGroupName}.${context.subcommandMethodName}` : context.subcommandMethodName;
	}

	private getManager(subcommand: Subcommand, context: PluginSubcommandCooldownPreconditionContext) {
		let manager = this.subcommandBuckets.get(subcommand);
		if (!manager) {
			manager = new RateLimitManager(context.delay, context.limit);
			this.subcommandBuckets.set(subcommand, manager);
		}

		return manager;
	}
}
