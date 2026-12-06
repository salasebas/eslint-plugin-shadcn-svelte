import { componentLimits } from "./rules/component-limits";
import { itemsInGroup } from "./rules/items-in-group";

export type { ComponentLimits } from "./rules/component-limits";
export type { ItemsInGroupOptions } from "./rules/items-in-group";

export const rules = {
  "component-limits": componentLimits,
  "items-in-group": itemsInGroup,
};

/** `meta.name` is the rule namespace in Oxlint, so rule IDs read `shadcn-extra/items-in-group` in both linters. */
export const plugin = {
  meta: { name: "shadcn-extra" },
  rules,
};

export default plugin;
