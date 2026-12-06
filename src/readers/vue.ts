import type { AST } from "vue-eslint-parser";
import { importDeclarations, isNode, parentOf, programBody, stringValues } from "./nodes";
import type { ComponentElement, PropValue, TemplateReader } from "./types";

type VElement = AST.VElement;

function pascalCase(name: string): string {
  return name
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

/** Null for an intrinsic element. `<select-item>` is the `SelectItem` the script imported. */
function componentName(element: VElement): string | null {
  const raw = element.rawName;
  if (raw.includes(".") || /^[A-Z]/.test(raw)) return raw;
  return raw.includes("-") ? pascalCase(raw) : null;
}

function staticText(children: readonly VElement["children"][number][]): string {
  return children
    .map((child) => {
      if (child.type === "VText") return child.value;
      if (child.type === "VElement") return staticText(child.children);
      return "";
    })
    .join("");
}

function directive(
  attribute: AST.VAttribute | AST.VDirective,
  name: string,
): AST.VDirective | null {
  return attribute.directive && attribute.key.name.name === name ? attribute : null;
}

function boundName(attribute: AST.VDirective): string | null {
  const argument = attribute.key.argument;
  return argument?.type === "VIdentifier" ? argument.name : null;
}

function propOf(element: VElement, name: string): PropValue {
  const attributes = element.startTag.attributes;
  for (const attribute of attributes) {
    if (!attribute.directive && attribute.key.name === name) {
      return attribute.value
        ? { kind: "values", values: [attribute.value.value] }
        : { kind: "unknown" };
    }
    const bind = directive(attribute, "bind");
    if (bind && boundName(bind) === name) {
      const values = stringValues(bind.value?.expression);
      return values ? { kind: "values", values } : { kind: "unknown" };
    }
  }
  const spreads = attributes.some((attribute) => {
    const bind = directive(attribute, "bind");
    return bind !== null && bind.key.argument === null;
  });
  return spreads ? { kind: "unknown" } : { kind: "unset" };
}

function hasFor(element: VElement): boolean {
  return element.startTag.attributes.some((attribute) => directive(attribute, "for") !== null);
}

function read(node: unknown): ComponentElement | null {
  if (!isNode<VElement>(node, "VElement")) return null;
  const name = componentName(node);
  if (!name) return null;
  return {
    name,
    loc: node.startTag.loc,
    staticText: () => staticText(node.children),
    prop: (name) => propOf(node, name),
    insideLoop() {
      for (let element: unknown = node; element; element = parentOf(element)) {
        if (isNode<VElement>(element, "VElement") && hasFor(element)) return true;
      }
      return false;
    },
    ancestorNames() {
      const names: string[] = [];
      for (let parent = parentOf(node); parent; parent = parentOf(parent)) {
        if (!isNode<VElement>(parent, "VElement")) continue;
        const ancestor = componentName(parent);
        if (ancestor) names.push(ancestor);
      }
      return names;
    },
  };
}

export const vueReader: TemplateReader = {
  elementType: "VElement",
  read,
  imports: (program) => importDeclarations(programBody(program)),
};
