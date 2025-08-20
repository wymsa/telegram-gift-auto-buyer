import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { defineConfig } from 'eslint/config';
import eslintPluginPrettier from 'eslint-plugin-prettier';

export default defineConfig([
	{ ignores: ['eslint.config.mjs'] },
	{
		files: ['**/*.{ts,tsx}'],
		languageOptions: {
			parser: tseslint.ESLintParser,
			parserOptions: {
				project: './tsconfig.json',
				tsconfigRootDir: new URL('.', import.meta.url).pathname,
				sourceType: 'module'
			},
			globals: globals.browser
		},
		extends: ['plugin:@typescript-eslint/recommended']
	},
	{
		files: ['**/*.{js,mjs,cjs}'],
		plugins: { js },
		extends: ['js/recommended']
	},

	// Prettier
	{
		plugins: { prettier: eslintPluginPrettier },
		rules: {
			'prettier/prettier': [
				'error',
				{
					singleQuote: true,
					bracketSpacing: true,
					endOfLine: 'auto',
					printWidth: 100,
					semi: true,
					tabWidth: 2,
					trailingComma: 'none',
					useTabs: true
				}
			]
		}
	}
]);
