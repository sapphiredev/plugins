import sapphire from '@sapphire/eslint-config';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig(globalIgnores(['**/dist/**', '**/build/**', '**/coverage/**', '**/*.d.ts']), ...sapphire, {
	languageOptions: { parserOptions: { tsconfigRootDir: import.meta.dirname, project: './tsconfig.eslint.json' } },
	rules: {
		'@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports', fixStyle: 'inline-type-imports' }],
		'@typescript-eslint/unbound-method': 'off',
		'@typescript-eslint/no-empty-object-type': ['error', { allowInterfaces: 'with-single-extends' }],
		'import-x/no-duplicates': ['error', { 'prefer-inline': true }]
	}
});
