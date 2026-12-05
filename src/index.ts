import { componentLimits } from "./rules/component-limits";
import { itemsInGroup } from "./rules/items-in-group";

export type { ComponentLimits } from "./rules/component-limits";
export type { ItemsInGroupOptions } from "./rules/items-in-group";

export const rules = {
  "component-limits": componentLimits,
  "items-in-group": itemsInGroup,
};

const plugin = {
  meta: { name: "@salasebas/eslint-plugin-shadcn-svelte" },
  rules,
};

export default plugin;
