import { defineConfig } from 'vitest/config';

export default defineConfig({
	root: import.meta.dirname,
	test: {
		name: 'scheduled-tasks',
		globals: true,
		include: ['tests/**/*.test.ts'],
		coverage: { enabled: true, reporter: ['text', 'lcov'] }
	}
});
