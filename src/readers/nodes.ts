import type { ConditionalExpression, ImportDeclaration, Literal, TemplateLiteral } from "estree";

/** ESTree and the template ASTs discriminate every node by its `type`. */
export function isNode<T extends { readonly type: string }>(
  value: unknown,
  type: `${T["type"]}`,
): value is T {
  return typeof value === "object" && value !== null && "type" in value && value.type === type;
}

export function parentOf(node: unknown): unknown {
  return typeof node === "object" && node !== null && "parent" in node ? node.parent : null;
}

/** Every string an expression can produce, or null when one of them is not a literal. */
export function stringValues(expression: unknown): string[] | null {
  if (isNode<Literal>(expression, "Literal")) {
    return typeof expression.value === "string" ? [expression.value] : null;
  }
  if (isNode<TemplateLiteral>(expression, "TemplateLiteral")) {
    const [quasi, ...rest] = expression.quasis;
    return quasi && rest.length === 0 && typeof quasi.value.cooked === "string"
      ? [quasi.value.cooked]
      : null;
  }
  if (isNode<ConditionalExpression>(expression, "ConditionalExpression")) {
    const consequent = stringValues(expression.consequent);
    const alternate = stringValues(expression.alternate);
    return consequent && alternate ? [...consequent, ...alternate] : null;
  }
  return null;
}

export function importDeclarations(statements: readonly unknown[]): ImportDeclaration[] {
  return statements.filter((statement) =>
    isNode<ImportDeclaration>(statement, "ImportDeclaration"),
  );
}

export function programBody(program: unknown): readonly unknown[] {
  return typeof program === "object" &&
    program !== null &&
    "body" in program &&
    Array.isArray(program.body)
    ? program.body
    : [];
}
