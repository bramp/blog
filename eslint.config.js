import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default [
  {
    ignores: [
      "public/**",
      "external/**",
      "resources/**",
      "static/**",
      "search/**",
      "future/**",
      "node_modules/**",
      "playwright-report/**",
      "test-results/**",
      "themes/bramp/assets/js/sortable.min.js",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["themes/bramp/assets/js/nav.js"],
    languageOptions: {
      globals: {
        document: "readonly",
      },
    },
  },
];
