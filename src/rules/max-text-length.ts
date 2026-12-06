import type { Rule } from "eslint";
import { visitComponents } from "../readers";

/** Characters of static text allowed, keyed by component name as the tag writes it: `{ Button: 24 }`. */
export type MaxTextLength = Readonly<Record<string, number>>;

const meta: Rule.RuleMetaData = {
  type: "suggestion",
  docs: {
    description: "Limit the characters of static text inside a component.",
    url: "https://github.com/salasebas/shadcn-lint-extra/blob/main/docs/rules/max-text-length.md",
  },
  schema: [{ type: "object", additionalProperties: { type: "integer", minimum: 1 } }],
  messages: {
    tooLong: "{{component}} text is {{length}} characters; the limit is {{max}}. Shorten the copy.",
  },
};

export const maxTextLength = {
  meta,
  create(context: Rule.RuleContext): Rule.RuleListener {
    const limits: MaxTextLength = context.options[0] ?? {};

    return visitComponents(context, (element) => {
      const component = element.name;
      const max = limits[component];
      if (max === undefined) return;
      const text = element.staticText().replace(/\s+/g, " ").trim();
      const length = [...text].length;
      if (length > max) {
        context.report({
          loc: element.loc,
          messageId: "tooLong",
          data: { component, length: String(length), max: String(max) },
        });
      }
    });
  },
};
