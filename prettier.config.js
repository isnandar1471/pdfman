/** @type {import("prettier").Config} */
const config = {
  useTabs: false,
  tabWidth: 2,
  singleQuote: true,
  trailingComma: 'none',
  printWidth: 100,
  plugins: [
    'prettier-plugin-svelte',
    'prettier-plugin-classnames',
    'prettier-plugin-tailwindcss',
    'prettier-plugin-merge'
  ],
  overrides: [{ files: '*.svelte', options: { parser: 'svelte' } }],
  tailwindStylesheet: './src/routes/layout.css'
};

export default config;
