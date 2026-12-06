import { OAuth2Routes, type RESTPostOAuth2AccessTokenResult, type RESTPostOAuth2AccessTokenURLEncodedData } from 'discord.js';
import { stringify } from 'node:querystring';
import { fetch } from 'undici';
import { Route } from '../../lib/structures/Route';
import { HttpCodes } from '../../lib/structures/http/HttpCodes';

export class PluginRoute extends Route {
	private readonly redirectUri: string | undefined;

	public constructor(context: Route.LoaderContext) {
		super(context, { route: 'oauth/callback', methods: ['POST'] });

		const { server } = this.container;
		this.enabled = server.auth !== null;
		this.redirectUri = server.auth?.redirect;
	}

	public override async run(request: Route.Request, response: Route.Response) {
		const body = (await request.readBodyJson()) as OAuth2BodyData;
		if (typeof body?.code !== 'string') {
			response.badRequest();
			return;
		}

		const value = await this.fetchAuth(body);
		if (value === null) {
			response.status(HttpCodes.InternalServerError).json({ error: 'Failed to fetch the token.' });
			return;
		}

		const now = Date.now();
		const auth = this.container.server.auth!;
		const data = await auth.fetchData(value.access_token);
		if (!data.user) {
			response.status(HttpCodes.InternalServerError).json({ error: 'Failed to fetch the user.' });
			return;
		}

		const token = auth.encrypt({
			id: data.user.id,
			expires: now + value.expires_in * 1_000,
			refresh: value.refresh_token,
			token: value.access_token
		});

		response.cookies.add(auth.cookie, token, { maxAge: value.expires_in });
		response.json(data);
	}

	private async fetchAuth(body: OAuth2BodyData) {
		const { id, secret } = this.container.server.auth!;

		const data: RESTPostOAuth2AccessTokenURLEncodedData = {
			client_id: id,
			client_secret: secret,
			code: body.code,
			grant_type: 'authorization_code',
			redirect_uri: this.redirectUri ?? body.redirectUri
		};

		const result = await fetch(OAuth2Routes.tokenURL, {
			method: 'POST',
			body: stringify(data as any),
			headers: {
				'content-type': 'application/x-www-form-urlencoded'
			}
		});

		const json = await result.json();
		if (result.ok) return json as RESTPostOAuth2AccessTokenResult;

		this.container.logger.error(json);
		return null;
	}
}

/**
 * The OAuth2 body data sent to the callback.
 *
 * Available since 1.2.0.
 */
export interface OAuth2BodyData {
	/**
	 * The client's ID.
	 *
	 * Available since 1.2.0.
	 */
	clientId: string;

	/**
	 * The code sent by the client.
	 *
	 * Available since 1.2.0.
	 */
	code: string;

	/**
	 * The redirect URI.
	 *
	 * Available since 1.2.0.
	 */
	redirectUri: string;
}
