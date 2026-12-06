import type { Rule } from "eslint";
import type { ImportDeclaration } from "estree";
import { importsOf, visitComponents } from "../readers";

export type RequireItemGroupOptions = {
  /** Regexes for the import paths of the project's shadcn components. */
  readonly componentImports?: readonly string[];
};

const DEFAULT_COMPONENT_IMPORTS = ["^@/components/ui/", "^\\$lib/components/ui/"];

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

/** `@/components/ui/select/index.js` and `@/components/ui/select` both name `select`. */
function moduleName(source: string): string {
  return (
    source
      .replace(/\/index(\.[cm]?[jt]s)?$/, "")
      .split("/")
      .at(-1) ?? ""
  );
}

type FamilyNames = {
  readonly items: ReadonlyMap<string, Family>;
  readonly groups: ReadonlyMap<string, Family>;
};

function familyNames(
  imports: readonly ImportDeclaration[],
  patterns: readonly RegExp[],
): FamilyNames {
  const items = new Map<string, Family>();
  const groups = new Map<string, Family>();
  for (const declaration of imports) {
    const source = declaration.source.value;
    if (typeof source !== "string" || !patterns.some((pattern) => pattern.test(source))) continue;
    const family = FAMILY_MODULES[moduleName(source)];
    if (!family) continue;
    for (const specifier of declaration.specifiers) {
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
  }
  return { items, groups };
}

const meta: Rule.RuleMetaData = {
  type: "problem",
  docs: {
    description:
      "Require Select and Command items inside their group, which carries the menu's padding.",
    url: "https://github.com/salasebas/shadcn-lint-extra/blob/main/docs/rules/require-item-group.md",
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

export const requireItemGroup = {
  meta,
  create(context: Rule.RuleContext): Rule.RuleListener {
    const options: RequireItemGroupOptions = context.options[0] ?? {};
    const patterns = (options.componentImports ?? DEFAULT_COMPONENT_IMPORTS).map(
      (pattern) => new RegExp(pattern),
    );
    const { items, groups } = familyNames(importsOf(context), patterns);

    return visitComponents(context, (element) => {
      const family = items.get(element.name);
      if (!family) return;
      if (element.ancestorNames().some((name) => groups.get(name) === family)) return;
      context.report({
        loc: element.loc,
        messageId: "outsideGroup",
        data: { item: element.name, family },
      });
    });
  },
};
