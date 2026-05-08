// @ts-check

import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

const additionalConfig = {
  ignores: ["build/"],
  // project: "tsconfig.json",
  tsConfigRootDir: "./",
};

export default defineConfig(
  js.configs.recommended,
  tseslint.configs.recommended,
  additionalConfig,
);
