import tsParser from "@typescript-eslint/parser";
import { RuleTester } from "eslint";
import svelteParser from "svelte-eslint-parser";
import { describe, it } from "vitest";
import vueParser from "vue-eslint-parser";

RuleTester.describe = describe;
RuleTester.it = it;

export const svelte = new RuleTester({
  languageOptions: { parser: svelteParser, parserOptions: { parser: tsParser } },
});

export const react = new RuleTester({
  languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } },
});

export const vue = new RuleTester({
  languageOptions: { parser: vueParser, parserOptions: { parser: tsParser } },
});
