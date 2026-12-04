import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['**/dist/**', '**/coverage/**', '.husky/_/**', 'tmp/**']),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommended],
    rules: {
      'func-style': ['error', 'expression', { allowArrowFunctions: true }],
      'object-shorthand': 'error',
    },
  },
]);
