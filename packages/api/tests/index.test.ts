import { isClass } from '@sapphire/utilities';
import { Socket } from 'node:net';
import { ApiRequest, ApiResponse, CookieStore, Server } from '../src';

describe('Integration', () => {
	test('asWeb streams UTF-8 across chunk boundaries', async () => {
		const request = new ApiRequest(new Socket());
		request.headers['transfer-encoding'] = 'chunked';
		const web = request.asWeb();
		expect(web.bodyUsed).toBe(false);
		const text = Array.fromAsync(web.textStream());
		request.push(Buffer.from([0xe2, 0x82]));
		request.push(Buffer.from([0xac]));
		request.push(null);
		expect((await text).join('')).toBe('\u20AC');
		expect(web.bodyUsed).toBe(true);
		expect(() => web.textStream()).toThrow(TypeError);
	});

	test('asWeb splits combined cookie headers without splitting Expires dates', () => {
		const request = new ApiRequest(new Socket());
		const cookie = 'a=1; Expires=Wed, 21 Oct 2026 07:28:00 GMT';
		request.headers['set-cookie'] = [`${cookie}, b=2`, 'c=3'];
		expect(request.asWeb().headers.getSetCookie()).toEqual([cookie, 'b=2', 'c=3']);
	});

	test('ApiRequest should be a class', () => {
		expect(isClass(ApiRequest)).toBe(true);
	});

	test('ApiResponse should be a class', () => {
		expect(isClass(ApiResponse)).toBe(true);
	});

	test('CookieStore should be a class', () => {
		expect(isClass(CookieStore)).toBe(true);
	});

	test('Server should be a class', () => {
		expect(isClass(Server)).toBe(true);
	});
});
