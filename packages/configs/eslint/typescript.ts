import eslint from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import turboPlugin from "eslint-plugin-turbo";
import tseslint, { type ConfigArray } from "typescript-eslint";
import { config, convertLinterConfigsRulesErrorsToWarnings } from "./utils.ts";

/**
 * The base rule set for TypeScript ESLint projects.
 * Includes ESLint recommended preset, as well as
 * TS-ESLint's strict + stylistic type checked presets.
 *
 * Most rules in those presets are converted to warnings
 * as to emphasize TypeScript compiler errors
 * (with the exception of a few TS-ESLint rules.)
 */
export const TS_BASE_RULES: ConfigArray = config([
  // Use eslint & ts-eslint's rules, except they're all converted to warnings
  convertLinterConfigsRulesErrorsToWarnings(
    eslint.configs.recommended,
    ...tseslint.config([
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
    ]),
  ),
  {
    rules: {
      // Turn some rules into errors
      "@typescript-eslint/restrict-plus-operands": "error",
      "@typescript-eslint/restrict-template-expressions": "error",
      "@typescript-eslint/no-base-to-string": "error",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        // Replicate TypeScript compiler's unused variables detection
        {
          args: "all",
          argsIgnorePattern: "^_",
          caughtErrors: "all",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
    },
  },
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
      },
    },
  },
]);

export const BASE_ESLINT_TS_CONFIG: ConfigArray = config([
  ...TS_BASE_RULES,
  eslintConfigPrettier,
  {
    plugins: {
      turbo: turboPlugin,
    },
    rules: {
      "turbo/no-undeclared-env-vars": "warn",
    },
  },
]);

