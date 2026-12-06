import type { Rule } from "eslint";
import { visitComponents } from "../readers";

const LABEL_PROPS = ["aria-label", "aria-labelledby", "title"];

const meta: Rule.RuleMetaData = {
  type: "problem",
  docs: {
    description: "Require an accessible name on a Button sized as an icon.",
    url: "https://github.com/salasebas/shadcn-lint-extra/blob/main/docs/rules/require-icon-button-label.md",
  },
  schema: [],
  messages: {
    missingLabel:
      'Button size="{{size}}" shows only an icon, so screen readers have no name to announce. Add aria-label, or text in a span with the sr-only class.',
  },
};

export const requireIconButtonLabel = {
  meta,
  create(context: Rule.RuleContext): Rule.RuleListener {
    return visitComponents(context, (element) => {
      if (element.name !== "Button") return;
      const size = element.prop("size");
      if (size.kind !== "values") return;
      const iconSize = size.values.find((value) => value.startsWith("icon"));
      if (iconSize === undefined) return;
      const labelled =
        LABEL_PROPS.some((name) => element.prop(name).kind !== "unset") ||
        element.staticText().trim() !== "";
      if (labelled) return;
      context.report({ loc: element.loc, messageId: "missingLabel", data: { size: iconSize } });
    });
  },
};
