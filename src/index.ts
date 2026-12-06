import type { Linter } from "eslint";
import { maxTextLength } from "./rules/max-text-length";
import { maxVariantUses } from "./rules/max-variant-uses";
import { requireItemGroup } from "./rules/require-item-group";

export type { MaxTextLength } from "./rules/max-text-length";
export type { MaxVariantUses } from "./rules/max-variant-uses";
export type { RequireItemGroupOptions } from "./rules/require-item-group";

export const rules = {
  "max-text-length": maxTextLength,
  "max-variant-uses": maxVariantUses,
  "require-item-group": requireItemGroup,
};

const recommended: Linter.Config = {
  name: "shadcn-extra/recommended",
  rules: {
    "shadcn-extra/require-item-group": "error",
    "shadcn-extra/max-text-length": ["error", { Button: 24, TabsTrigger: 20, "Tabs.Trigger": 20 }],
    "shadcn-extra/max-variant-uses": ["error", { Button: { default: 1 } }],
  },
};

/** `meta.name` is the rule namespace in Oxlint, so rule IDs read `shadcn-extra/require-item-group` in both linters. */
export const plugin: {
  readonly meta: { readonly name: string };
  readonly rules: typeof rules;
  readonly configs: { readonly recommended: Linter.Config };
} = {
  meta: { name: "shadcn-extra" },
  rules,
  configs: { recommended },
};

recommended.plugins = { "shadcn-extra": plugin };

export default plugin;
