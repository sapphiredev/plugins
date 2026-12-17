import { container } from '@sapphire/pieces';
import { AsyncEventEmitter } from '@vladfrangu/async_event_emitter';
import { type Server as HttpServer, type ServerOptions as HttpOptions, createServer as httpCreateServer } from 'node:http';
import type { ListenOptions } from 'node:net';
import { MiddlewareStore } from '../MiddlewareStore';
import type { Route } from '../Route';
import { RouteStore } from '../RouteStore';
import { ApiRequest } from '../api/ApiRequest';
import { ApiResponse } from '../api/ApiResponse';
import type { RouterBranch } from '../router/RouterBranch';
import { Auth, type ServerOptionsAuth } from './Auth';

export enum ServerEvent {
	Error = 'error',
	MiddlewareError = 'middlewareError',
	MiddlewareFailure = 'middlewareFailure',
	MiddlewareSuccess = 'middlewareSuccess',
	Request = 'request',
	RouteError = 'routeError',
	RouterBranchMethodNotAllowed = 'routerBranchMethodNotAllowed',
	RouterBranchNotFound = 'routerBranchNotFound',
	RouterFound = 'routerFound'
}

export interface ServerEvents {
	[ServerEvent.Error]: [error: Error, request: ApiRequest, response: ApiResponse];
	[ServerEvent.Request]: [request: ApiRequest, response: ApiResponse];
	[ServerEvent.RouterBranchNotFound]: [request: ApiRequest, response: ApiResponse];
	[ServerEvent.RouterBranchMethodNotAllowed]: [request: ApiRequest, response: ApiResponse, node: RouterBranch];
	[ServerEvent.RouterFound]: [request: ApiRequest, response: ApiResponse];
	[ServerEvent.RouteError]: [error: Error, request: ApiRequest, response: ApiResponse];
	[ServerEvent.MiddlewareFailure]: [request: ApiRequest, response: ApiResponse];
	[ServerEvent.MiddlewareSuccess]: [request: Route.Request, response: Route.Response, route: Route];
	[ServerEvent.MiddlewareError]: [error: Error, request: ApiRequest, response: ApiResponse];
}

/**
 * Available since 1.0.0.
 */
export class Server extends AsyncEventEmitter<ServerEvents> {
	/**
	 * The routes this server holds.
	 *
	 * Available since 1.0.0.
	 */
	public readonly routes: RouteStore;

	/**
	 * The middlewares this server holds.
	 *
	 * Available since 1.0.0.
	 */
	public readonly middlewares: MiddlewareStore;

	/**
	 * The authentication system.
	 *
	 * Available since 1.0.0.
	 */
	public readonly auth: Auth | null;

	/**
	 * The http.Server instance that manages the recieved HTTP requests.
	 *
	 * Available since 1.0.0.
	 */
	public readonly server: HttpServer;

	/**
	 * The options for this server.
	 *
	 * Available since 1.0.0.
	 */
	public readonly options: AuthLessServerOptions;

	/**
	 * Creates the HTTP server and its route and middleware stores. Set {@link ServerOptions.auth} to enable authentication.
	 *
	 * Available since 1.0.0.
	 */
	public constructor({ auth, ...options }: ServerOptions = {}) {
		super();

		container.server = this;

		this.options = options;
		this.server = httpCreateServer({
			IncomingMessage: ApiRequest,
			ServerResponse: ApiResponse,
			...options.server
		});
		this.routes = new RouteStore();
		this.middlewares = new MiddlewareStore();
		this.auth = Auth.create(auth);
		this.server.on('error', this.emit.bind(this, ServerEvent.Error));
		this.server.on('request', this.emit.bind(this, ServerEvent.Request));
	}

	public async connect() {
		const { server } = this;
		server.listen({
			port: 4_000,
			...this.options.listenOptions
		});

		return new Promise<void>((resolve, reject) => {
			function listening() {
				cleanup();
				resolve();
			}

			function error(error: Error) {
				cleanup();
				reject(error);
			}

			function close() {
				cleanup();
				reject(new Error('Closed unexpectedly.'));
			}

			function cleanup() {
				server.off('listening', listening);
				server.off('error', error);
				server.off('close', close);
			}

			server.on('listening', listening);
			server.on('error', error);
			server.on('close', close);
		});
	}

	public async disconnect() {
		return new Promise<void>((resolve, reject) => {
			// eslint-disable-next-line promise/prefer-await-to-callbacks
			this.server.close((error) => (error ? reject(error) : resolve()));
		});
	}
}

/**
 * RFC 1341 4: Defines a Content-Type's type, which follows the following structure:
 *
 * - `type` = `text` | `multipart` | `message` | `image` | `audio` | `video` | `application` | x-token
 * - `x-token` = The two characters "X-" followed, with no intervening white space, by any token
 *
 * Available since 1.3.0.
 */
export type ContentTypeType = 'application' | 'audio' | 'image' | 'message' | 'multipart' | 'text' | 'video' | `X-${string}`;

/**
 * RFC 1341 4: Defines a Content-Type's parameter, which follows the following structure:
 *
 * - `parameter` = `attribute` "=" `value`
 * - `attribute` = `token`
 * - `value` = `token` / `quoted-string`
 * - `token` = `1*<any CHAR except "SPACE", "CTLs", or "tspecials">`
 * - `tspecials` = `(` | `)` | `<` | `>` | `@` | `,` | `;` | `:` | `\` | `"` | `/` | `[` | `]` | `?` | `.` | `=`
 *
 * Parameter values containing `tspecials` must be quoted. The `tspecials` set includes the RFC 822 `specials`
 * plus `/`, `?`, and `=`.
 *
 * Available since 1.3.0.
 */
export type ContentTypeParameter = `; ${string}=${string}`;

/**
 * RFC 1341 4: Defines the syntax for a Content-Type field without parameters, which follows the following structure:
 * `type "/" subtype`.
 *
 * Available since 7.0.0.
 */
export type GenericMimeType = `${ContentTypeType}/${string}`;

/**
 * RFC 1341 4: Defines the syntax for a Content-Type field, which follows the following structure:
 * `type "/" subtype *[";" parameter]`.
 *
 * Available since 7.0.0.
 */
export type GenericParametrizedMimeType = `${GenericMimeType}${ContentTypeParameter | ''}`;

/**
 * The API options.
 *
 * Available since 1.0.0.
 */
export interface ServerOptions {
	/**
	 * The auth options. If neither `auth` nor `auth.secret` are defined, auth-related routes and middlewares will be
	 * automatically disabled.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `{}`
	 */
	auth?: ServerOptionsAuth;

	/**
	 * Whether the server should connect upon being when the plugin is loaded.
	 *
	 * Available since 3.2.0.
	 *
	 * @defaultValue `true`
	 */
	automaticallyConnect?: boolean;

	/**
	 * The HTTP listen options.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `{ port: 4000 }`
	 */
	listenOptions?: ListenOptions;

	/**
	 * (RFC 7230 3.3.2) The maximum decimal number of octets.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `1024 * 1024 * 50`
	 */
	maximumBodyLength?: number;

	/**
	 * The origin header to be set on every request at 'Access-Control-Allow-Origin'.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `'*'`
	 */
	origin?: string;

	/**
	 * The prefix for all routes, e.g. `v1/`.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `''`
	 */
	prefix?: string;

	/**
	 * The HTTP server options.
	 *
	 * Available since 1.0.0.
	 *
	 * @defaultValue `{}`
	 */
	server?: HttpOptions;
}

/**
 * The {@link ServerOptions} without {@link ServerOptions.auth}.
 *
 * Available since 1.0.0.
 */
export type AuthLessServerOptions = Omit<ServerOptions, 'auth'>;
