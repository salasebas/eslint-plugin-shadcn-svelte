# @salasebas/shadcn-lint-extra

Extra lint rules for [shadcn/ui](https://ui.shadcn.com) projects, to run next to [`@shadcn/lint`](https://github.com/shadcn-ui/lint). Runs on ESLint and Oxlint, and reads React, Svelte, and Vue templates.

`@shadcn/lint` checks the classes you pass to a component. This plugin checks how you compose components: which group an item belongs in, how long a label is, how often a variant repeats in one file, and whether an icon button has a name.

This is a community plugin. It is not part of shadcn/ui.

| Rule                                                                   | What it checks                                    |
| ---------------------------------------------------------------------- | ------------------------------------------------- |
| [require-item-group](./docs/rules/require-item-group.md)               | `Select` and `Command` items outside their group. |
| [max-text-length](./docs/rules/max-text-length.md)                     | Characters of text inside a component.            |
| [max-variant-uses](./docs/rules/max-variant-uses.md)                   | Uses of a component variant in one file.          |
| [require-icon-button-label](./docs/rules/require-icon-button-label.md) | An icon `Button` without an accessible name.      |

## Get started

```bash
pnpm add -D @salasebas/shadcn-lint-extra
```

Set it up the same way as [`@shadcn/lint`](https://github.com/shadcn-ui/lint#get-started), with the same parsers, and add both plugins to the same block. In Oxlint, add `@salasebas/shadcn-lint-extra` to `jsPlugins`. Rule IDs read `shadcn-extra/<rule>` in both linters.

```js
import { plugin as shadcn } from "@shadcn/lint";
import { plugin as shadcnExtra } from "@salasebas/shadcn-lint-extra";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    plugins: { shadcn },
    extends: [shadcnExtra.configs.recommended],
    rules: {
      "shadcn/no-restyle": ["error", { allow: ["layout"] }],
    },
  },
]);
```

`recommended` turns on all four rules. It allows one primary `Button` per file, `Button` labels of up to 24 characters, and tab labels of up to 20 characters. Rules in `rules` override `recommended`. To change a limit, set the rule there. To turn a rule off, set it to `"off"`:

```js
rules: {
  "shadcn-extra/max-text-length": ["error", { Button: 32, CardTitle: 48 }],
  "shadcn-extra/max-variant-uses": "off",
},
```

Without options, `max-text-length` and `max-variant-uses` report nothing. `recommended` is an ESLint config, so in Oxlint copy its rules into `.oxlintrc.json`.

This plugin has no rule for padding on a component. `shadcn/no-restyle` already reports it and suggests a size instead.

Oxlint reads only the `<script>` block of `.svelte` and `.vue` files, so lint Svelte and Vue templates with ESLint. `@shadcn/lint` has the same limit.

## License

[MIT](./LICENSE)
