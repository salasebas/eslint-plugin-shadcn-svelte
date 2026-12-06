import type { TSESTree } from "@typescript-eslint/types";
import { importDeclarations, isNode, parentOf, programBody, stringValues } from "./nodes";
import type { ComponentElement, PropValue, TemplateReader } from "./types";

type JSXElement = TSESTree.JSXElement;

const LOOP_METHODS = new Set(["map", "flatMap"]);

function objectName(name: TSESTree.JSXTagNameExpression): string | null {
  if (name.type === "JSXIdentifier") return name.name;
  if (name.type === "JSXNamespacedName") return null;
  const object = objectName(name.object);
  return object === null ? null : `${object}.${name.property.name}`;
}

/** Null for an intrinsic element such as `<div>`. */
function componentName(name: TSESTree.JSXTagNameExpression): string | null {
  if (name.type === "JSXMemberExpression") return objectName(name);
  if (name.type === "JSXIdentifier" && /^[A-Z]/.test(name.name)) return name.name;
  return null;
}

function staticText(children: readonly TSESTree.JSXChild[]): string {
  return children
    .map((child) => {
      if (child.type === "JSXText") return child.value;
      if (child.type === "JSXElement" || child.type === "JSXFragment") {
        return staticText(child.children);
      }
      return "";
    })
    .join("");
}

function propOf(element: JSXElement, name: string): PropValue {
  const attributes = element.openingElement.attributes;
  const prop = attributes.find(
    (attribute): attribute is TSESTree.JSXAttribute =>
      attribute.type === "JSXAttribute" && attribute.name.name === name,
  );
  if (!prop) {
    return attributes.some((attribute) => attribute.type === "JSXSpreadAttribute")
      ? { kind: "unknown" }
      : { kind: "unset" };
  }
  const value = prop.value;
  const values =
    value?.type === "JSXExpressionContainer" ? stringValues(value.expression) : stringValues(value);
  return values ? { kind: "values", values } : { kind: "unknown" };
}

function isLoopCallback(node: unknown): boolean {
  if (
    !isNode<TSESTree.ArrowFunctionExpression>(node, "ArrowFunctionExpression") &&
    !isNode<TSESTree.FunctionExpression>(node, "FunctionExpression")
  ) {
    return false;
  }
  const call = parentOf(node);
  if (!isNode<TSESTree.CallExpression>(call, "CallExpression")) return false;
  const callee = call.callee;
  return (
    call.arguments.includes(node) &&
    callee.type === "MemberExpression" &&
    callee.property.type === "Identifier" &&
    LOOP_METHODS.has(callee.property.name)
  );
}

function read(node: unknown): ComponentElement | null {
  if (!isNode<JSXElement>(node, "JSXElement")) return null;
  const name = componentName(node.openingElement.name);
  if (!name) return null;
  return {
    name,
    loc: node.openingElement.loc,
    staticText: () => staticText(node.children),
    prop: (name) => propOf(node, name),
    insideLoop() {
      for (let parent = parentOf(node); parent; parent = parentOf(parent)) {
        if (isLoopCallback(parent)) return true;
      }
      return false;
    },
    ancestorNames() {
      const names: string[] = [];
      for (let parent = parentOf(node); parent; parent = parentOf(parent)) {
        if (!isNode<JSXElement>(parent, "JSXElement")) continue;
        const ancestor = componentName(parent.openingElement.name);
        if (ancestor) names.push(ancestor);
      }
      return names;
    },
  };
}

export const jsxReader: TemplateReader = {
  elementType: "JSXElement",
  read,
  imports: (program) => importDeclarations(programBody(program)),
};
