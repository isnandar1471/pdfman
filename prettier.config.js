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
  tailwindStylesheet: './src/routes/layout.css',
  // urutkan class
  tailwindAttributes: ['/^.*Class$/', 'classes'],
  tailwindFunctions: ['tw'],
  // rapikan spasi dan pecah baris panjang
  customAttributes: ['aClass', 'spanClass', 'classes'],
  customFunctions: ['tw']
};

export default config;
