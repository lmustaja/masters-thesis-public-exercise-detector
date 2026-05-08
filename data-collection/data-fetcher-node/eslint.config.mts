import js from "@eslint/js";
import globals from "globals";
import tseslint, { parser } from "typescript-eslint";
import json from "@eslint/json";
import { defineConfig } from "eslint/config";
import path from "node:path";

export default defineConfig([
  {
    files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: { globals: globals.node },
  },
  tseslint.configs.recommended,
  {
    languageOptions: {
      parserOptions: {
        // tsconfigRootDir: __dirname,
        project: "./tsconfig.json",
      },
    },
  },
  {
    files: ["**/*.json"],
    plugins: { json },
    language: "json/json",
    extends: ["json/recommended"],
  },
]);
