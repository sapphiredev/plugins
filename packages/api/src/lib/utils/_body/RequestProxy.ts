import { isNullishOrEmpty } from '@sapphire/utilities';
import { Blob } from 'node:buffer';
import { ReadableStream } from 'node:stream/web';
import {
	Response,
	type FormData,
	type Headers,
	type ReferrerPolicy,
	type Request,
	type RequestCache,
	type RequestCredentials,
	type RequestDestination,
	type RequestMode,
	type RequestRedirect
} from 'undici';
import type { ApiRequest } from '../../structures/api/ApiRequest';
import type { MethodName } from '../../structures/http/HttpMethods';
import { RequestHeadersProxy } from './RequestHeadersProxy';
import { RequestURLProxy } from './RequestURLProxy';

export class RequestProxy implements Request {
	public cache: RequestCache = 'default';

	public credentials: RequestCredentials = 'same-origin';

	public destination: RequestDestination = '';

	public integrity: string = '';

	public keepalive: boolean = false;

	public mode: RequestMode = 'cors';

	public redirect: RequestRedirect = 'follow';

	public referrer: string = 'about:client';

	public referrerPolicy: ReferrerPolicy = '';

	public headers: Headers;

	public duplex = 'half' as const;

	readonly #request: ApiRequest;

	readonly #url: RequestURLProxy;

	#cachedMethod: MethodName | null = null;

	#cachedHasBody: boolean | null = null;

	#abortController: AbortController | null = null;

	#bodyResponse: Response | null = null;

	public constructor(request: ApiRequest) {
		this.#request = request;
		this.#url = new RequestURLProxy(request);
		this.headers = new RequestHeadersProxy(request);
	}

	public async bytes(): Promise<Uint8Array> {
		return this.bodyResponse.bytes();
	}

	public get bodyUsed(): boolean {
		return this.#bodyResponse?.bodyUsed ?? false;
	}

	public get url(): string {
		return this.#url.href;
	}

	public get method(): MethodName {
		this.#cachedMethod ??= (this.#request.method?.toUpperCase() ?? 'GET') as MethodName;
		return this.#cachedMethod;
	}

	public get signal(): AbortSignal {
		this.#abortController ??= new AbortController();
		return this.#abortController.signal;
	}

	public get body(): ReadableStream<Uint8Array> | null {
		return this.bodyResponse.body;
	}

	private get bodyResponse(): Response {
		this.#bodyResponse ??= new Response(this.hasBody ? this.createBodyStream() : null);
		return this.#bodyResponse;
	}

	private createBodyStream(): ReadableStream<Uint8Array> {
		return new ReadableStream<Uint8Array>({
			start: (controller) => {
				this.#request
					.on('data', (chunk) => controller.enqueue(chunk))
					.once('error', (error) => {
						controller.error(error);
						this.#abortController?.abort();
					})
					.once('close', () => {
						this.#abortController?.abort();
					})
					.once('end', () => {
						controller.close();
					});
			}
		});
	}

	public async arrayBuffer(): Promise<ArrayBuffer> {
		return this.bodyResponse.arrayBuffer();
	}

	public async blob(): Promise<Blob> {
		const arrayBuffer = await this.arrayBuffer();
		return new Blob([arrayBuffer], {
			type: this.headers.get('content-type') ?? ''
		});
	}

	public async formData(): Promise<FormData> {
		return new Response(this.body, { headers: this.headers }).formData(); // NOSONAR
	}

	public async json(): Promise<unknown> {
		return this.bodyResponse.json();
	}

	public async text(): Promise<string> {
		return this.bodyResponse.text();
	}

	public textStream(): ReadableStream<string> {
		return this.bodyResponse.textStream();
	}

	public clone(): Request {
		return new RequestProxy(this.#request);
	}

	private get hasBody(): boolean {
		if (this.#cachedHasBody !== null) return this.#cachedHasBody;

		const contentLengthString = this.headers.get('content-length');
		const contentLength = isNullishOrEmpty(contentLengthString) ? 0 : Number(contentLengthString);
		if (Number.isSafeInteger(contentLength) && contentLength > 0) {
			this.#cachedHasBody = true;
			return true;
		}

		const transferEncoding = this.headers.get('transfer-encoding');
		if (transferEncoding?.includes('chunked')) {
			this.#cachedHasBody = true;
			return true;
		}

		this.#cachedHasBody = false;
		return false;
	}
}
