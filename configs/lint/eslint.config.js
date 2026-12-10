const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  {
    ignores: [
      ".git/**",
      ".playwright-mcp/**",
      "node_modules/**",
      "tmp/**",
      "assets/generated/**",
    ],
  },
  js.configs.recommended,
  {
    files: ["**/*.{js,mjs}"],
    languageOptions: { ecmaVersion: "latest" },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["assets/js/**/*.js"],
    languageOptions: {
      sourceType: "script",
      globals: globals.browser,
    },
  },
  {
    files: ["assets/js/archive/route.js"],
    languageOptions: { globals: { module: "readonly" } },
  },
  {
    files: ["assets/js/**/*.mjs"],
    languageOptions: {
      sourceType: "module",
      globals: globals.browser,
    },
  },
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: { sourceType: "module", globals: globals.node },
  },
];
