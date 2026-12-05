# @salasebas/eslint-plugin-shadcn-svelte

ESLint rules for [shadcn-svelte](https://shadcn-svelte.com) projects. They cover design-system checks that [`@shadcn/lint`](https://github.com/shadcn-ui/lint) does not: copy length, how often a variant appears in one file, and menu items that sit outside their group.

This is a community plugin. It is not part of shadcn-svelte or shadcn/ui.

| Rule                                                 | What it checks                                                                  |
| ---------------------------------------------------- | ------------------------------------------------------------------------------- |
| [component-limits](./docs/rules/component-limits.md) | Static text length per component, and uses of a variant per file.               |
| [items-in-group](./docs/rules/items-in-group.md)     | `Select` and `Command` items that are not inside a `Select` or `Command` group. |

## Install

The plugin needs ESLint 9 or later and `svelte-eslint-parser`. Install `@typescript-eslint/parser` too if your components use `<script lang="ts">`.

```bash
pnpm add -D @salasebas/eslint-plugin-shadcn-svelte eslint svelte-eslint-parser @typescript-eslint/parser
```

## Set up the rules

Add the plugin to the block that parses `.svelte` files. The examples use `shadcn-svelte` as the plugin key, so rule IDs read `shadcn-svelte/items-in-group`.

```js
// eslint.config.js
import shadcnSvelte from "@salasebas/eslint-plugin-shadcn-svelte";
import tsParser from "@typescript-eslint/parser";
import { defineConfig } from "eslint/config";
import svelteParser from "svelte-eslint-parser";

export default defineConfig([
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tsParser },
    },
    plugins: { "shadcn-svelte": shadcnSvelte },
    rules: {
      "shadcn-svelte/items-in-group": "error",
      "shadcn-svelte/component-limits": [
        "error",
        {
          Button: { maxTextLength: 24, maxPerVariant: { default: 1 } },
          "Card.Title": { maxTextLength: 48 },
        },
      ],
    },
  },
  {
    files: ["src/lib/components/ui/**"],
    rules: {
      "shadcn-svelte/items-in-group": "off",
      "shadcn-svelte/component-limits": "off",
    },
  },
]);
```

The second block turns the rules off inside the components directory, where the registry's own files live.

## Use it with @shadcn/lint

Run both plugins side by side. `@shadcn/lint` checks the classes you pass to components. Its `shadcn/no-restyle` rule already reports padding on a component, so this plugin has no rule for that:

```js
"shadcn/no-restyle": ["error", { allow: ["layout"] }],
```

## License

[MIT](./LICENSE)
