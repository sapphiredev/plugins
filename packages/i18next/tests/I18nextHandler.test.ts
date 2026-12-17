import { isClass } from '@sapphire/utilities';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { InternationalizationHandler } from '../src';

function structureTest(i18n: InternationalizationHandler) {
	expect(i18n.languagesLoaded).toBe(false);
	expect(i18n.languages).toBeDefined();
}

describe('InternationalizationHandler', () => {
	test('initializes the backend and forwards interpolation and fallback options', async () => {
		const directory = await mkdtemp(join(tmpdir(), 'sapphire-i18next-'));
		try {
			await mkdir(join(directory, 'en-US'));
			await writeFile(join(directory, 'en-US', 'default.json'), JSON.stringify({ hello: 'Hello {{name}}' }));
			const handler = new InternationalizationHandler({ defaultLanguageDirectory: directory });
			await handler.init();
			expect(handler.format('en-US', 'hello', { name: 'Sapphire' })).toBe('Hello Sapphire');
			expect(handler.format('en-US', 'missing', 'Fallback {{name}}', { name: 'value' })).toBe('Fallback value');
		} finally {
			await rm(directory, { recursive: true });
		}
	});

	test('InternationalizationHandler should be a class', () => {
		expect(isClass(InternationalizationHandler)).toBe(true);
	});

	test('Empty Constructor', () => {
		const i18n = new InternationalizationHandler();
		structureTest(i18n);
	});

	test('Empty Object Constructor', () => {
		const i18n = new InternationalizationHandler({});
		structureTest(i18n);
	});
});
