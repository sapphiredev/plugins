import type { Awaitable } from '@sapphire/utilities';
import type { Backend } from '@skyra/i18next-backend';
import type { ChokidarOptions } from 'chokidar';
import type { BaseInteraction, Guild, Interaction, LocalizationMap, Message, StageChannel, User, VoiceChannel } from 'discord.js';
import type { InitOptions } from 'i18next';

/**
 * This is a re-exported type from i18next.
 * It is essentially an object of key-value pairs, where the key is a string and the value is any.
 */
export interface $Dictionary {
	[key: string]: any;
}

/**
 * This is a re-exported type from i18next.
 * It is the returned type from `resolveKey` when `returnObjects` is `true` in the options.
 */
export type $SpecialObject = ($Dictionary | string)[] | $Dictionary;

/**
 * Configure whether to use Hot-Module-Replacement (HMR) for your i18next resources using these options. The minimum config to enable HMR is to set `enabled` to true. Any other properties are optional.
 *
 * Available since 2.2.0.
 */
export interface HMROptions {
	/**
	 * HMR status for the i18next plugin.
	 *
	 * @defaultValue `false`
	 */
	enabled: boolean;

	/**
	 * Languages that will be reloaded when updating the languages directory.
	 *
	 * @defaultValue All languages that are automatically resolved from your folder setup
	 */
	languages?: string[] | string;

	/**
	 * Namespaces that will be reloaded when updating the languages directory.
	 *
	 * @defaultValue All namespaces that are automatically resolved from your languages folder setup
	 */
	namespaces?: string[] | string;

	/**
	 * HMR options
	 */
	options?: ChokidarOptions;
}

/**
 * Builds i18next options from the namespaces and languages discovered by {@link InternationalizationHandler#init}.
 *
 * Available since 1.1.0.
 *
 * @internal
 */
export type DynamicOptions<T extends InitOptions> = (namespaces: string[], languages: string[]) => T;

/**
 * The options used in `InternationalizationHandler`.
 *
 * Available since 1.0.0.
 */
export interface InternationalizationOptions {
	/**
	 * The options passed to `backend` in `i18next.init`.
	 *
	 * Available since 1.0.0.
	 */
	backend?: Backend.Options;

	/**
	 * The directory in which "i18next-fs-backend" should search for files.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `rootDirectory/language`
	 */
	defaultLanguageDirectory?: string;

	/**
	 * The default value to be used if a specific language key isn't found.
	 * Defaults to "default:default".
	 *
	 * Available since 1.0.0.
	 */
	defaultMissingKey?: string;

	/**
	 * The default NS that is prefixed to all keys that don't specify it.
	 * Defaults to "default".
	 *
	 * Available since 1.0.0.
	 */
	defaultNS?: string;

	/**
	 * Used as the default 2nd to last fallback locale if no other is found.
	 * It's only followed by "en-US".
	 *
	 * Available since 1.0.0.
	 */
	defaultName?: string;

	/**
	 * A function that is to be used to retrieve the language for the current context.
	 * The context includes a {@link Guild | guild}, a {@link DiscordChannel | channel}, and a {@link User | user}.
	 *
	 * If this is not set, then the language will always be the default language.
	 *
	 * This will be inserted for `InternationalizationHandler.fetchLanguage`.
	 *
	 * Available since 2.0.0.
	 *
	 * @defaultValue `() => InternationalizationOptions.defaultName`
	 */
	fetchLanguage?(context: InternationalizationContext): Awaitable<string | null>;

	/**
	 * Array of formatters to add to i18n.
	 *
	 * Available since 2.0.0.
	 *
	 * @defaultValue `[]`
	 */
	formatters?: I18nextFormatter[];

	/**
	 * Reload languages and namespaces when updating the languages directory.
	 *
	 * Available since 2.2.0.
	 */
	hmr?: HMROptions;

	/**
	 * The options passed to `i18next.init`.
	 *
	 * Available since 1.0.0.
	 */
	i18next?: DynamicOptions<InitOptions> | InitOptions;
}

export type TextBasedDiscordChannel = Message['channel'];
export type DiscordChannel = StageChannel | TextBasedDiscordChannel | VoiceChannel;

/**
 * Context for `InternationalizationHandler.fetchLanguage` functions.
 * This context enables implementation of per-guild, per-channel, and per-user localization.
 */
export interface InternationalizationContext {
	/**
	 * The {@link DiscordChannel} object to fetch the preferred language for.
	 */
	channel: DiscordChannel | null;
	/**
	 * The {@link Guild} object to fetch the preferred language for, or `null` if the language is to be fetched in a DM.
	 */
	guild: Guild | null;
	interactionGuildLocale?: Interaction['guildLocale'];
	interactionLocale?: Interaction['locale'];
	/**
	 * The user to fetch the preferred language for.
	 */
	user: User | null;
}

export interface InternationalizationClientOptions {
	i18n?: InternationalizationOptions;
}

/**
 * @deprecated Use {@link I18nextFormatter} instead
 */
export interface I18nextFormatters extends I18nextNamedFormatter {}

/**
 * Represents a formatter that is added to i18next with `i18next.services.formatter.add` or `i18next.services.formatter.addCached`,
 * depending on the `cached` property.
 *
 * Available since 7.1.0.
 *
 * @see {@link https://www.i18next.com/translation-function/formatting#adding-custom-format-function}
 */
export type I18nextFormatter = I18nextNamedCachedFormatter | I18nextNamedFormatter;

/**
 * Represents a cached formatter that is added to i18next with `i18next.services.formatter.add`.
 *
 * Available since 7.1.0.
 *
 * @see {@link https://www.i18next.com/translation-function/formatting#adding-custom-format-function}
 */
export interface I18nextNamedFormatter {
	cached?: false;
	format(value: any, lng: string | undefined, options: any): string;
	name: string;
}

/**
 * Represents a cached formatter that is added to i18next with `i18next.services.formatter.addCached`.
 *
 * Available since 7.1.0.
 *
 * @see {@link https://www.i18next.com/translation-function/formatting#adding-custom-format-function}
 */
export interface I18nextNamedCachedFormatter {
	cached: true;
	format(lng: string | undefined, options: any): (value: any) => string;
	name: string;
}

export interface LocalizedData {
	localizations: LocalizationMap;
	value: string;
}

export interface BuilderWithName {
	setName(name: string): this;
	setNameLocalizations(localizedNames: LocalizationMap | null): this;
}

export interface BuilderWithDescription {
	setDescription(description: string): this;
	setDescriptionLocalizations(localizedDescriptions: LocalizationMap | null): this;
}

export type BuilderWithNameAndDescription = BuilderWithDescription & BuilderWithName;
export type ChannelTarget = DiscordChannel | Message;
export type Target = BaseInteraction | ChannelTarget | Guild;
