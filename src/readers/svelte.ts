import type { AST } from "svelte-eslint-parser";
import { importDeclarations, isNode, parentOf, programBody, stringValues } from "./nodes";
import type { ComponentElement, TemplateReader, Variant } from "./types";

type SvelteElement = AST.SvelteElement;

function tagName(name: SvelteElement["name"]): string {
  if (name.type === "SvelteMemberExpressionName") {
    return `${tagName(name.object)}.${name.property.name}`;
  }
  return name.name;
}

function staticText(children: readonly SvelteElement["children"][number][]): string {
  return children
    .map((child) => {
      if (child.type === "SvelteText") return child.value;
      if (child.type === "SvelteElement") return staticText(child.children);
      return "";
    })
    .join("");
}

function variantOf(element: SvelteElement): Variant {
  const attributes = element.startTag.attributes;
  const variant = attributes.find(
    (attribute): attribute is AST.SvelteAttribute =>
      attribute.type === "SvelteAttribute" && attribute.key.name === "variant",
  );
  if (!variant) {
    const canSetVariant = attributes.some(
      (attribute) =>
        attribute.type === "SvelteSpreadAttribute" ||
        (attribute.type === "SvelteShorthandAttribute" && attribute.key.name === "variant"),
    );
    return canSetVariant ? { kind: "unknown" } : { kind: "unset" };
  }
  const [value, ...rest] = variant.value;
  if (!value || rest.length > 0) return { kind: "unknown" };
  const values =
    value.type === "SvelteLiteral"
      ? [value.value]
      : value.type === "SvelteMustacheTag"
        ? stringValues(value.expression)
        : null;
  return values ? { kind: "values", values } : { kind: "unknown" };
}

function read(node: unknown): ComponentElement | null {
  if (!isNode<SvelteElement>(node, "SvelteElement") || node.kind !== "component") return null;
  return {
    name: tagName(node.name),
    loc: node.startTag.loc,
    staticText: () => staticText(node.children),
    variant: () => variantOf(node),
    insideLoop() {
      for (let parent = parentOf(node); parent; parent = parentOf(parent)) {
        if (isNode<AST.SvelteEachBlock>(parent, "SvelteEachBlock")) return true;
      }
      return false;
    },
    ancestorNames() {
      const names: string[] = [];
      for (let parent = parentOf(node); parent; parent = parentOf(parent)) {
        if (isNode<SvelteElement>(parent, "SvelteElement") && parent.kind === "component") {
          names.push(tagName(parent.name));
        }
      }
      return names;
    },
  };
}

export const svelteReader: TemplateReader = {
  elementType: "SvelteElement",
  read,
  imports: (program) =>
    programBody(program).flatMap((statement) =>
      isNode<AST.SvelteScriptElement>(statement, "SvelteScriptElement")
        ? importDeclarations(statement.body)
        : importDeclarations([statement]),
    ),
};
