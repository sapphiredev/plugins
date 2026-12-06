import { defineConfig } from 'tsdown';
import replace from 'unplugin-replace/rolldown';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
	entry: ['src/index.ts', 'src/register.ts'],
	format: 'esm',
	target: 'node24',
	fixedExtension: false,
	tsconfig: 'src/tsconfig.json',
	dts: true,
	outputOptions: { keepNames: true },
	clean: true,
	sourcemap: true,
	plugins: [replace({ values: { '[VI]{{inject}}[/VI]': pkg.version }, delimiters: ['', ''] })]
});
