import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['**/node_modules/**', 'episodes/**', 'models/**', '**/.venv/**', '.superpowers/**', '**/.agents/**', '**/.claude/**'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-console': ['error', { allow: ['error'] }],
    },
  },
  {
    // Colours live only in the theme, so every video looks like the same channel.
    files: ['apps/studio/src/**/*.{ts,tsx}'],
    ignores: ['apps/studio/src/theme/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/#[0-9a-fA-F]{3,8}\\b/]',
          message: 'Use a colour from theme/tokens.ts instead of a raw hex value.',
        },
        {
          selector: 'TemplateElement[value.raw=/#[0-9a-fA-F]{3,8}\\b/]',
          message: 'Use a colour from theme/tokens.ts instead of a raw hex value.',
        },
      ],
    },
  },
  {
    // In tests a wrong index fails the test anyway, so `!` is allowed there.
    files: ['**/*.test.ts'],
    rules: { '@typescript-eslint/no-non-null-assertion': 'off' },
  },
);
