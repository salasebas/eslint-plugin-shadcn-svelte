import type { Rule } from "eslint";
import { visitComponents, type PropValue } from "../readers";

/** Uses allowed per file, keyed by component name as the tag writes it, then by variant: `{ Button: { default: 1 } }`. */
export type MaxVariantUses = Readonly<Record<string, Readonly<Record<string, number>>>>;

const DEFAULT_VARIANT = "default";

function variantNames(variant: PropValue): readonly string[] {
  switch (variant.kind) {
    case "unset":
      return [DEFAULT_VARIANT];
    case "values":
      return variant.values;
    case "unknown":
      return [];
    default: {
      const exhaustive: never = variant;
      return exhaustive;
    }
  }
}

const meta: Rule.RuleMetaData = {
  type: "suggestion",
  docs: {
    description: "Limit how many times one file uses a component variant.",
    url: "https://github.com/salasebas/shadcn-lint-extra/blob/main/docs/rules/max-variant-uses.md",
  },
  schema: [
    {
      type: "object",
      additionalProperties: {
        type: "object",
        additionalProperties: { type: "integer", minimum: 0 },
      },
    },
  ],
  messages: {
    tooMany:
      'A file may use {{component}} variant="{{variant}}" at most {{max}} time(s); this is use {{count}}.',
    repeated:
      '{{component}} variant="{{variant}}" is limited to {{max}} per file, so it cannot render once per item of a loop.',
  },
};

export const maxVariantUses = {
  meta,
  create(context: Rule.RuleContext): Rule.RuleListener {
    const limits: MaxVariantUses = context.options[0] ?? {};
    const counts = new Map<string, number>();

    return visitComponents(context, (element) => {
      const component = element.name;
      const variants = limits[component];
      if (!variants) return;

      for (const variant of variantNames(element.prop("variant"))) {
        const max = variants[variant];
        if (max === undefined) continue;
        const data = { component, variant, max: String(max) };
        if (element.insideLoop()) {
          context.report({ loc: element.loc, messageId: "repeated", data });
          continue;
        }
        const key = `${component}:${variant}`;
        const count = (counts.get(key) ?? 0) + 1;
        counts.set(key, count);
        if (count > max) {
          context.report({
            loc: element.loc,
            messageId: "tooMany",
            data: { ...data, count: String(count) },
          });
        }
      }
    });
  },
};
