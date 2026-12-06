# @salasebas/shadcn-lint-extra

Extra lint rules for [shadcn/ui](https://ui.shadcn.com) projects, to run next to [`@shadcn/lint`](https://github.com/shadcn-ui/lint). Runs on ESLint and Oxlint, and reads React, Svelte, and Vue templates.

`@shadcn/lint` checks the classes you pass to a component. This plugin checks how you compose components: which group an item belongs in, how long a label is, and how often a variant repeats in one file.

This is a community plugin. It is not part of shadcn/ui.

| Rule                                                 | What it checks                                             |
| ---------------------------------------------------- | ---------------------------------------------------------- |
| [items-in-group](./docs/rules/items-in-group.md)     | `Select` and `Command` items outside their group.          |
| [component-limits](./docs/rules/component-limits.md) | Text length per component, and uses of a variant per file. |

## Get started

```bash
pnpm add -D @salasebas/shadcn-lint-extra
```

Set it up the same way as [`@shadcn/lint`](https://github.com/shadcn-ui/lint#get-started), with the same parsers, and add both plugins to the same block. In Oxlint, add `@salasebas/shadcn-lint-extra` to `jsPlugins`. Rule IDs read `shadcn-extra/<rule>` in both linters.

```js
import { plugin as shadcn } from "@shadcn/lint";
import { plugin as shadcnExtra } from "@salasebas/shadcn-lint-extra";

export default [
  {
    plugins: { shadcn, "shadcn-extra": shadcnExtra },
    rules: {
      "shadcn/no-restyle": ["error", { allow: ["layout"] }],
      "shadcn-extra/items-in-group": "error",
      "shadcn-extra/component-limits": [
        "error",
        { Button: { maxTextLength: 24, maxPerVariant: { default: 1 } } },
      ],
    },
  },
];
```

This plugin has no rule for padding on a component. `shadcn/no-restyle` already reports it and suggests a size instead.

Oxlint reads only the `<script>` block of `.svelte` and `.vue` files, so lint Svelte and Vue templates with ESLint. `@shadcn/lint` has the same limit.

## License

[MIT](./LICENSE)
