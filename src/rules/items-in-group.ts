import type { Rule } from "eslint";
import type { AST } from "svelte-eslint-parser";
import { componentName } from "../component-name";

export type ItemsInGroupOptions = {
  /** Regexes for the import paths of the project's shadcn-svelte components. */
  readonly componentImports?: readonly string[];
};

const DEFAULT_COMPONENT_IMPORTS = ["^\\$lib/components/ui/"];

type Family = "Select" | "Command";

const FAMILY_MODULES: Readonly<Record<string, Family>> = { select: "Select", command: "Command" };

const ITEM_EXPORTS: Readonly<Record<Family, readonly string[]>> = {
  Select: ["Item", "SelectItem"],
  Command: ["Item", "LinkItem", "CommandItem", "CommandLinkItem"],
};

const GROUP_EXPORTS: Readonly<Record<Family, readonly string[]>> = {
  Select: ["Group", "SelectGroup"],
  Command: ["Group", "CommandGroup"],
};

/** `$lib/components/ui/select/index.js` and `$lib/components/ui/select` both name `select`. */
function moduleName(source: string): string | undefined {
  return source
    .replace(/\/index(\.[cm]?[jt]s)?$/, "")
    .split("/")
    .at(-1);
}

type SvelteNode = { readonly type: string; readonly parent?: SvelteNode | null };

function isElement(node: SvelteNode): node is SvelteNode & AST.SvelteElement {
  return node.type === "SvelteElement";
}

function ancestorNames(element: SvelteNode): string[] {
  const names: string[] = [];
  for (let parent = element.parent; parent; parent = parent.parent) {
    if (isElement(parent)) names.push(componentName(parent.name));
  }
  return names;
}

const meta: Rule.RuleMetaData = {
  type: "problem",
  docs: {
    description:
      "Require Select and Command items inside their group, which carries the menu's padding.",
    url: "https://github.com/salasebas/eslint-plugin-shadcn-svelte/blob/main/docs/rules/items-in-group.md",
  },
  schema: [
    {
      type: "object",
      additionalProperties: false,
      properties: {
        componentImports: { type: "array", items: { type: "string", minLength: 1 } },
      },
    },
  ],
  messages: {
    outsideGroup:
      "Put {{item}} inside a {{family}} group. The group carries the menu's padding, so an item outside it touches the menu's edges.",
  },
};

export const itemsInGroup = {
  meta,
  create(context: Rule.RuleContext) {
    const options: ItemsInGroupOptions = context.options[0] ?? {};
    const componentImports = (options.componentImports ?? DEFAULT_COMPONENT_IMPORTS).map(
      (pattern) => new RegExp(pattern),
    );
    const items = new Map<string, Family>();
    const groups = new Map<string, Family>();
    const components: AST.SvelteElement[] = [];

    return {
      ImportDeclaration(node: Rule.Node) {
        if (node.type !== "ImportDeclaration" || typeof node.source.value !== "string") return;
        const source = node.source.value;
        if (!componentImports.some((pattern) => pattern.test(source))) return;
        const family = FAMILY_MODULES[moduleName(source) ?? ""];
        if (!family) return;
        for (const specifier of node.specifiers) {
          const local = specifier.local.name;
          if (specifier.type === "ImportNamespaceSpecifier") {
            for (const name of ITEM_EXPORTS[family]) items.set(`${local}.${name}`, family);
            for (const name of GROUP_EXPORTS[family]) groups.set(`${local}.${name}`, family);
          } else if (specifier.type === "ImportSpecifier") {
            const imported =
              specifier.imported.type === "Identifier"
                ? specifier.imported.name
                : String(specifier.imported.value);
            if (ITEM_EXPORTS[family].includes(imported)) items.set(local, family);
            if (GROUP_EXPORTS[family].includes(imported)) groups.set(local, family);
          }
        }
      },
      SvelteElement(element: AST.SvelteElement) {
        if (element.kind === "component") components.push(element);
      },
      "Program:exit"() {
        for (const element of components) {
          const item = componentName(element.name);
          const family = items.get(item);
          if (!family) continue;
          if (ancestorNames(element).some((name) => groups.get(name) === family)) continue;
          context.report({
            loc: element.startTag.loc,
            messageId: "outsideGroup",
            data: { item, family },
          });
        }
      },
    };
  },
};
