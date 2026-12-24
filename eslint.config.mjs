import js from '@eslint/js';

const node = { process: 'readonly', URL: 'readonly', console: 'readonly', setTimeout: 'readonly' };
const browser = { document: 'readonly', window: 'readonly', getComputedStyle: 'readonly', HTMLImageElement: 'readonly' };

const page = Object.fromEntries(['navigator', 'innerWidth', 'innerHeight', 'scrollX', 'scrollY', 'matchMedia', 'performance', 'setTimeout', 'clearTimeout',
  'requestAnimationFrame', 'cancelAnimationFrame', 'addEventListener', 'removeEventListener', 'IntersectionObserver', 'ResizeObserver', 'Image', 'CSS']
  .map((name) => [name, 'readonly']));

export default [
  js.configs.recommended,
  {
    files: ['**/*.mjs'],
    languageOptions: { globals: page },
  },
  {
    files: ['**/*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...browser, ...page } },
  },
  {
    files: ['**/*.mjs'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...node, ...browser } },
  },
];
