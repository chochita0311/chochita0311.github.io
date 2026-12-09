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
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "script",
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
      },
    },
    rules: {
      "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["assets/js/**/*.mjs"],
    languageOptions: { globals: globals.browser },
  },
];
