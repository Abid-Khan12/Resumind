import { defineConfig, globalIgnores } from "eslint/config";
import prettierConfig from "eslint-config-prettier";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import sonarjs from "eslint-plugin-sonarjs";
import unicorn from "eslint-plugin-unicorn";
import unusedImports from "eslint-plugin-unused-imports";
import nodePlugin from "eslint-plugin-n";
import globals from "globals";
import tseslint from "typescript-eslint";

const eslintConfig = defineConfig([
  ...tseslint.configs.recommended,

  {
    files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],

    languageOptions: {
      globals: globals.node,
    },
  },

  {
    ...unicorn.configs.recommended,
    files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
  },

  {
    ...sonarjs.configs.recommended,
    files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
  },

  {
    plugins: {
      "simple-import-sort": simpleImportSort,
      "unused-imports": unusedImports,
      n: nodePlugin,
    },

    rules: {
      // Import sorting
      "simple-import-sort/exports": "error",
      "simple-import-sort/imports": [
        "error",
        {
          groups: [
            // Side effects
            [String.raw`^\u0000`],

            // Node.js built-ins
            [String.raw`^node:`],

            // External packages
            [String.raw`^@?\w`],

            // Internal aliases
            [String.raw`^@/`, String.raw`^#`],

            // Parent imports
            [String.raw`^\.\.(?!/?$)`, String.raw`^\.\./?$`],

            // Sibling and index imports
            [
              String.raw`^\./(?=.*/)(?!/?$)`,
              String.raw`^\.(?!/?$)`,
              String.raw`^\./?$`,
            ],
          ],
        },
      ],

      // Unused imports and variables
      "@typescript-eslint/no-unused-vars": "off",

      "unused-imports/no-unused-imports": "error",

      "unused-imports/no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],

      // Node.js rules
      "n/no-new-require": "error",
      "n/no-path-concat": "error",
      "n/no-process-exit": "warn",

      // Unicorn overrides
      "unicorn/no-null": "off",
      "unicorn/prevent-abbreviations": "off",
      "unicorn/filename-case": "off",
      "unicorn/no-nested-ternary": "off",
      "unicorn/no-array-reduce": "off",
    },
  },

  // Keep Prettier last
  prettierConfig,

  // Ignored files
  globalIgnores([
    "node_modules/**",
    "dist/**",
    "coverage/**",
    "build/**",
    "logs/**",
    "*.config.js",
    "*.config.mjs",
    "*.config.ts",
  ]),
]);

export default eslintConfig;
