import oxlintConfig from "@byarcadia-app/oxlint-config";
import { defineConfig } from "oxlint";

// Only the anti-slop rules that fit a website: the React Native, database and animation rules of
// the app have no code to check here.
export default defineConfig({
  extends: [oxlintConfig],
  jsPlugins: ["@byarcadia-app/anti-slop"],
  rules: {
    "anti-slop/max-ternary-depth": "error",
    "anti-slop/no-chained-type-assertions": "error",
    "anti-slop/no-dynamic-process-env": "error",
    "anti-slop/no-module-mocking": "error",
    "anti-slop/no-reduce-accumulator-copy": "error",
    "anti-slop/no-reflect-apply": "error",
    "anti-slop/no-reflect-get": "error",
    "anti-slop/no-runtime-typeof": ["error", { allowInTypeGuards: true }],
    "anti-slop/no-unknown-parameters": "error",
    "anti-slop/no-unknown-returns": "error",
    "anti-slop/no-unknown-type-aliases": "error",
    "anti-slop/no-unsafe-dictionary-type": "error",
    "anti-slop/no-widen-then-assert": "error",
    "anti-slop/require-safety-comment-for-type-assertion": "error",
  },
  overrides: [
    {
      // Vitest's `ProvidedContext` is typed by merging into an interface; a type alias cannot merge.
      files: ["fixtures/*/tests/global-setup.ts"],
      rules: { "typescript/consistent-type-definitions": "off" },
    },
  ],
  ignorePatterns: [
    "node_modules",
    "dist",
    ".astro",
    "references",
    ".agents",
    ".claude",
    // The Scaffold's template is a site's own code: the Gate of a site created from it lints it.
    "packages/create-website/template",
    // Their `vitest/config` types load Node's globals into the type-aware program.
    "vitest.config.mts",
    "fixtures/*/vitest.config.mts",
  ],
});
