import { defineConfig } from 'vitest/config';

export default defineConfig({
	root: import.meta.dirname,
	test: {
		name: 'i18next',
		globals: true,
		include: ['tests/**/*.test.ts'],
		coverage: { enabled: true, reporter: ['text', 'lcov'] }
	}
});
