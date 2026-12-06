import type { AST } from "eslint";
import type { ImportDeclaration } from "estree";

/** What a template says about one prop of a component. */
export type PropValue =
  | { readonly kind: "unset" }
  | { readonly kind: "values"; readonly values: readonly string[] }
  | { readonly kind: "unknown" };

/** A component tag, read the same way from JSX, Svelte, and Vue templates. */
export type ComponentElement = {
  /** The tag as written: `Button`, `Select.Item`. Vue's `<select-item>` reads `SelectItem`. */
  readonly name: string;
  readonly loc: AST.SourceLocation;
  /** Static text inside the tag and its nested tags. Expressions add nothing. */
  readonly staticText: () => string;
  /** `unknown` when the value is not a string literal, or when a spread may set the prop. */
  readonly prop: (name: string) => PropValue;
  /** True inside `{#each}`, `v-for`, or a `.map()` callback. */
  readonly insideLoop: () => boolean;
  /** Names of the components that enclose this one, nearest first. */
  readonly ancestorNames: () => readonly string[];
};

export type TemplateReader = {
  readonly elementType: string;
  readonly read: (node: unknown) => ComponentElement | null;
  readonly imports: (program: unknown) => readonly ImportDeclaration[];
};
