import { isThenable, type Awaitable } from '@sapphire/utilities';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import {
	OAuth2Scopes,
	RouteBases,
	Routes,
	type RESTGetAPICurrentUserConnectionsResult,
	type RESTGetAPICurrentUserGuildsResult,
	type RESTGetAPICurrentUserResult,
	type Snowflake
} from 'discord.js';
import { fetch } from 'undici';

export class Auth {
	/**
	 * The client's application id, this can be retrieved in Discord Developer Portal at https://discord.com/developers/applications.
	 *
	 * Available since 1.0.0.
	 */
	public id: Snowflake;

	/**
	 * The name for the cookie, this will be used to identify a Secure HttpOnly cookie.
	 *
	 * Available since 1.0.0.
	 */
	public cookie: string;

	/**
	 * The scopes defined at https://discord.com/developers/docs/topics/oauth2#shared-resources-oauth2-scopes.
	 *
	 * Available since 1.0.0.
	 */
	public scopes: readonly OAuth2Scopes[];

	/**
	 * The redirect uri.
	 *
	 * Available since 1.0.0.
	 */
	public redirect: string | undefined;

	/**
	 * The transformers used for {@link Auth.fetchData}.
	 *
	 * Available since 1.4.0.
	 */
	public transformers: LoginDataTransformer[];

	public domainOverwrite: string | null = null;

	readonly #secret: string;

	private constructor(options: ServerOptionsAuth) {
		this.id = options.id;
		this.cookie = options.cookie ?? 'SAPPHIRE_AUTH';
		this.scopes = options.scopes ?? [OAuth2Scopes.Identify];
		this.redirect = options.redirect;
		this.#secret = options.secret;
		this.transformers = options.transformers ?? [];
		this.domainOverwrite = options.domainOverwrite ?? null;
	}

	/**
	 * The client secret, this can be retrieved in Discord Developer Portal at https://discord.com/developers/applications.
	 *
	 * Available since 1.0.0.
	 */
	public get secret() {
		return this.#secret;
	}

	/**
	 * Encrypts an object with aes-256-cbc to use as a token.
	 *
	 * Available since 1.0.0.
	 *
	 * @param data - An object to encrypt
	 */
	public encrypt(data: AuthData): string {
		const iv = randomBytes(16);
		const cipher = createCipheriv('aes-256-cbc', this.#secret, iv);
		return `${cipher.update(JSON.stringify(data), 'utf8', 'base64') + cipher.final('base64')}.${iv.toString('base64')}`;
	}

	/**
	 * Decrypts an object with aes-256-cbc to use as a token.
	 *
	 * Available since 1.0.0.
	 *
	 * @param token - The encrypted token to decrypt.
	 */
	public decrypt(token: string): AuthData | null {
		const [data, iv] = token.split('.');
		const decipher = createDecipheriv('aes-256-cbc', this.#secret, Buffer.from(iv, 'base64'));

		try {
			const parsed = JSON.parse(decipher.update(data, 'base64', 'utf8') + decipher.final('utf8')) as AuthData;
			// If the token expired, return null:
			return parsed.expires >= Date.now() ? parsed : null;
		} catch {
			return null;
		}
	}

	/**
	 * Retrieves the data for a specific user.
	 *
	 * Available since 1.4.0.
	 *
	 * @param token - The access token from the user.
	 */
	public async fetchData(token: string): Promise<LoginData> {
		// Fetch the information:
		const [user, guilds, connections] = await Promise.all([
			this.fetchInformation<RESTGetAPICurrentUserResult>(OAuth2Scopes.Identify, token, `${RouteBases.api}${Routes.user()}`),
			this.fetchInformation<RESTGetAPICurrentUserGuildsResult>(OAuth2Scopes.Guilds, token, `${RouteBases.api}${Routes.userGuilds()}`),
			this.fetchInformation<RESTGetAPICurrentUserConnectionsResult>(
				OAuth2Scopes.Connections,
				token,
				`${RouteBases.api}${Routes.userConnections()}`
			)
		]);

		// Transform the information:
		let data: LoginData = { user, guilds, connections };
		for (const transformer of this.transformers) {
			const result = transformer(data);
			if (isThenable(result)) data = await result;
			else data = result as LoginData;
		}

		return data;
	}

	private async fetchInformation<T>(scope: OAuth2Scopes, token: string, url: string): Promise<T | null | undefined> {
		if (!this.scopes.includes(scope)) return undefined;

		const result = await fetch(url, {
			headers: {
				authorization: `Bearer ${token}`
			}
		});

		return result.ok ? ((await result.json()) as T) : null;
	}

	public static create(options?: ServerOptionsAuth): Auth | null {
		if (!options?.secret || !options.id) return null;
		return new Auth(options);
	}
}

/**
 * Defines the authentication data, this is to be encrypted and decrypted by the server.
 *
 * Available since 1.0.0.
 */
export interface AuthData {
	/**
	 * The timestamp at which the token expires.
	 *
	 * Available since 1.0.0.
	 */
	expires: number;

	/**
	 * The user ID.
	 *
	 * Available since 1.0.0.
	 */
	id: string;

	/**
	 * The refresh token.
	 *
	 * Available since 1.0.0.
	 */
	refresh: string;

	/**
	 * The access token.
	 *
	 * Available since 1.0.0.
	 */
	token: string;
}

/**
 * Defines the authentication options.
 *
 * Available since 1.0.0.
 */
export interface ServerOptionsAuth {
	/**
	 * The name for the cookie, this will be used to identify a Secure HttpOnly cookie.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `'SAPPHIRE_AUTH'`
	 */
	cookie?: string;

	/**
	 * The domain that should be used for the cookie. This overwrites the automatic detection of the domain.
	 *
	 * To share the cookie between subdomains such as `one.example.com` and `two.example.com`, use `.example.com`.
	 *
	 * Available since 2.1.0.
	 *
	 * @defaultValue `undefined`
	 */
	domainOverwrite?: string;

	/**
	 * The client's application id, this can be retrieved in Discord Developer Portal at https://discord.com/developers/applications.
	 *
	 * Available since 1.0.0.
	 */
	id: Snowflake;

	/**
	 * The redirect uri. This will default to `redirectUri` in the request body if missing.
	 *
	 * Available since 1.0.0.
	 */
	redirect?: string;

	/**
	 * The scopes defined at https://discord.com/developers/docs/topics/oauth2#shared-resources-oauth2-scopes.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `[OAuth2Scopes.Identify]`
	 */
	scopes?: OAuth2Scopes[];

	/**
	 * The client secret, this can be retrieved in Discord Developer Portal at https://discord.com/developers/applications.
	 *
	 * Available since 1.0.0.
	 */
	secret: string;
	/**
	 * The login data transformers used for {@link Auth.fetchData}.
	 *
	 * Available since 1.4.0.
	 *
	 * @defaultValue `[]`
	 */
	transformers?: LoginDataTransformer[];
}

/**
 * The login data sent when fetching data from a user.
 *
 * Available since 1.4.0.
 */
export interface LoginData {
	/**
	 * The connections data, defined when the `'connections'` scope is defined.
	 *
	 * Available since 1.4.0.
	 */
	connections?: RESTGetAPICurrentUserConnectionsResult | null;

	/**
	 * The guilds data, defined when the `'guilds'` scope is defined.
	 *
	 * Available since 1.4.0.
	 */
	guilds?: RESTGetAPICurrentUserGuildsResult | null;

	/**
	 * The user data, defined when the `'identify'` scope is defined.
	 *
	 * Available since 1.4.0.
	 */
	user?: RESTGetAPICurrentUserResult | null;
}

/**
 * A login data transformer.
 *
 * Available since 1.4.0.
 */
/**
 * Transforms the object by mutating its properties or adding new ones.
 *
 * Available since 1.4.0.
 */
export type LoginDataTransformer<T extends LoginData = LoginData> = (data: LoginData) => Awaitable<T>;
