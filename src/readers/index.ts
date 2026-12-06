import type { Rule } from "eslint";
import type { ImportDeclaration } from "estree";
import { jsxReader } from "./jsx";
import { svelteReader } from "./svelte";
import type { ComponentElement, TemplateReader } from "./types";
import { vueReader } from "./vue";

export type { ComponentElement, PropValue } from "./types";

type TemplateBodyServices = {
  defineTemplateBodyVisitor(templateVisitor: Rule.RuleListener): Rule.RuleListener;
};

/** vue-eslint-parser keeps the template out of the script AST and visits it only through this service. */
function hasTemplateBody(services: unknown): services is TemplateBodyServices {
  return (
    typeof services === "object" &&
    services !== null &&
    "defineTemplateBodyVisitor" in services &&
    typeof services.defineTemplateBodyVisitor === "function"
  );
}

function isSvelte(services: unknown): boolean {
  return (
    typeof services === "object" &&
    services !== null &&
    "isSvelte" in services &&
    services.isSvelte === true
  );
}

/** The parser decides: each template language has its own node types. */
function readerFor(services: unknown): TemplateReader {
  if (hasTemplateBody(services)) return vueReader;
  if (isSvelte(services)) return svelteReader;
  return jsxReader;
}

export function importsOf(context: Rule.RuleContext): readonly ImportDeclaration[] {
  return readerFor(context.sourceCode.parserServices).imports(context.sourceCode.ast);
}

export function visitComponents(
  context: Rule.RuleContext,
  visit: (element: ComponentElement) => void,
): Rule.RuleListener {
  const services: unknown = context.sourceCode.parserServices;
  const reader = readerFor(services);
  const visitors: Rule.RuleListener = {
    [reader.elementType](node: unknown) {
      const element = reader.read(node);
      if (element) visit(element);
    },
  };
  return hasTemplateBody(services) ? services.defineTemplateBodyVisitor(visitors) : visitors;
}
