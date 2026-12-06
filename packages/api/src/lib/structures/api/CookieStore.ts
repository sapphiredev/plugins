// Copyright (c) 2018 Stanislav Woodger. All rights reserved. MIT license.
// Source: https://github.com/woodger/cookie-httponly

import { getDomain } from 'tldts';
import type { ApiRequest } from './ApiRequest';
import type { ApiResponse } from './ApiResponse';

export class CookieStore extends Map<string, string> {
	protected request: ApiRequest;

	protected response: ApiResponse;

	private readonly domain: string;

	private readonly secure: boolean;

	public constructor(request: ApiRequest, response: ApiResponse, secure: boolean, domainOverwrite?: string | null) {
		super();

		this.request = request;
		this.response = response;

		// Read cookies
		const { cookie = '' } = request.headers;
		const pairs = cookie.split(';');

		for (const pair of pairs) {
			const index = pair.indexOf('=');
			if (index === -1) continue;

			const key = decodeURIComponent(pair.slice(0, index).trim());
			const value = decodeURIComponent(pair.slice(index + 1).trim());
			this.set(key, value);
		}

		const [splitHost] = this.request.headers.host?.split(':') ?? [''];

		this.domain = domainOverwrite ?? this.getHostDomain(splitHost);

		if (this.request.socket.remoteAddress === this.domain) {
			throw new Error('The connection must be established from the domain name (i.e., not an IP address)');
		}

		// RFC 6265 4.1.2.5. The Secure Attribute
		this.secure = secure;
	}

	public add(name: string, value: string, options?: SecureCookieStoreSetOptions) {
		this.insert(name, this.prepare(name, value, options));
	}

	public remove(name: string) {
		this.add(name, '', { expires: new Date(0) });
	}

	protected insert(name: string, entry: string) {
		let set = this.response.getHeader('Set-Cookie');

		if (set === undefined) {
			set = [];
		} else if (!Array.isArray(set)) {
			set = [set.toString()];
		}

		set = set.filter((cookie) => cookie.slice(0, cookie.indexOf('=')) !== name);
		set.push(entry);

		this.response.setHeader('Set-Cookie', set);
	}

	protected prepare(name: string, value: string, { expires, maxAge, domain, path, httpOnly }: SecureCookieStoreSetOptions = {}) {
		// RFC 6265 4.1.1. Syntax
		let entry = `${CookieStore.encodeCookieOctet(name)}=${CookieStore.encodeCookieOctet(value)}`;

		if (expires !== undefined) {
			entry += `; Expires=${expires.toUTCString()}`;
		} else if (maxAge) {
			entry += `; Max-Age=${maxAge}`;
		}

		// RFC 6265 5.1.3 Domain Matching
		entry += `; Domain=${(domain ?? this.domain).toLowerCase()}`;
		entry += `; Path=${path ?? '/'}`;

		if (this.secure) {
			entry += `; Secure`;
		}

		if (httpOnly ?? true) {
			entry += `; HttpOnly`;
		}

		return entry;
	}

	/**
	 * Uses {@link https://github.com/remusao/tldts | tldts} to extract the cookie domain from the host.
	 *
	 * @param host - The host to parse.
	 * @returns Either the host in all lower case or the parsed domain, ready for use on cookies
	 */
	private getHostDomain(host: string): string {
		// Transform the host to lower case
		const lowercaseHost = host.toLowerCase();

		// Try parsing the host with tldts
		const tldParsedInfo = getDomain(lowercaseHost);

		// If the domain is not defined then return the host in lowercase
		if (!tldParsedInfo) return lowercaseHost;

		// If the domain was found from parsing then prefix it with a . for a cookie that works with subdomains and return it
		return `.${tldParsedInfo}`;
	}

	// RFC 6265 4.1.1. Syntax
	private static readonly octetRegExp = /[^!\u0023-\u002B\u002D-\u003A\u003C-\u005B\u005D-\u007E]/g;

	private static encodeCookieOctet(value: string) {
		if (CookieStore.octetRegExp.test(value)) {
			throw new Error(`Invalid character in value`);
		}

		return encodeURIComponent(value);
	}
}

export interface SecureCookieStoreSetOptions {
	domain?: string;
	expires?: Date;
	httpOnly?: boolean;
	maxAge?: number;
	path?: string;
}
