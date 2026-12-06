import type { Linter } from "eslint";
import { componentLimits, type ComponentLimits } from "./rules/component-limits";
import { itemsInGroup } from "./rules/items-in-group";

export type { ComponentLimits } from "./rules/component-limits";
export type { ItemsInGroupOptions } from "./rules/items-in-group";

export const rules = {
  "component-limits": componentLimits,
  "items-in-group": itemsInGroup,
};

const recommendedLimits: ComponentLimits = {
  Button: { maxTextLength: 24, maxPerVariant: { default: 1 } },
};

const recommended: Linter.Config = {
  name: "shadcn-extra/recommended",
  rules: {
    "shadcn-extra/items-in-group": "error",
    "shadcn-extra/component-limits": ["error", recommendedLimits],
  },
};

/** `meta.name` is the rule namespace in Oxlint, so rule IDs read `shadcn-extra/items-in-group` in both linters. */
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
