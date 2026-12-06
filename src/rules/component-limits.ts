import type { Rule } from "eslint";
import { visitComponents, type Variant } from "../readers";

type ComponentLimit = {
  readonly maxTextLength?: number;
  readonly maxPerVariant?: Readonly<Record<string, number>>;
};

/** Limits keyed by the component name as the tag writes it, such as `Button` or `CardTitle`. */
export type ComponentLimits = Readonly<Record<string, ComponentLimit>>;

const DEFAULT_VARIANT = "default";

function variantNames(variant: Variant): readonly string[] {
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
    description:
      "Enforce per-component limits: the most characters of static text, and the most uses of a variant in one file.",
    url: "https://github.com/salasebas/shadcn-lint-extra/blob/main/docs/rules/component-limits.md",
  },
  schema: [
    {
      type: "object",
      additionalProperties: {
        type: "object",
        additionalProperties: false,
        properties: {
          maxTextLength: { type: "integer", minimum: 1 },
          maxPerVariant: {
            type: "object",
            additionalProperties: { type: "integer", minimum: 0 },
          },
        },
      },
    },
  ],
  messages: {
    tooLong: "{{component}} text is {{length}} characters; the limit is {{max}}. Shorten the copy.",
    tooMany:
      'A file may use {{component}} variant="{{variant}}" at most {{max}} time(s); this is use {{count}}.',
    repeated:
      '{{component}} variant="{{variant}}" is limited to {{max}} per file, so it cannot render once per item of a loop.',
  },
};

export const componentLimits = {
  meta,
  create(context: Rule.RuleContext): Rule.RuleListener {
    const limits: ComponentLimits = context.options[0] ?? {};
    const counts = new Map<string, number>();

    return visitComponents(context, (element) => {
      const component = element.name;
      const limit = limits[component];
      if (!limit) return;
      const loc = element.loc;

      if (limit.maxTextLength !== undefined) {
        const text = element.staticText().replace(/\s+/g, " ").trim();
        const length = [...text].length;
        if (length > limit.maxTextLength) {
          context.report({
            loc,
            messageId: "tooLong",
            data: { component, length: String(length), max: String(limit.maxTextLength) },
          });
        }
      }

      for (const variant of variantNames(element.variant())) {
        const max = limit.maxPerVariant?.[variant];
        if (max === undefined) continue;
        const data = { component, variant, max: String(max) };
        if (element.insideLoop()) {
          context.report({ loc, messageId: "repeated", data });
          continue;
        }
        const key = `${component}:${variant}`;
        const count = (counts.get(key) ?? 0) + 1;
        counts.set(key, count);
        if (count > max) {
          context.report({ loc, messageId: "tooMany", data: { ...data, count: String(count) } });
        }
      }
    });
  },
};
