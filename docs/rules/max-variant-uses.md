# max-variant-uses

Limits how many times one file uses a component variant. Use it to allow one primary action per file.

## Options

An object keyed by the component name as the tag writes it, such as `Button`, `CardTitle`, or `Card.Title`. Vue's `<card-title>` reads `CardTitle`. Each value maps a variant to the most uses allowed in one file.

A component without a `variant` prop counts as `variant="default"`.

```js
"shadcn-extra/max-variant-uses": ["error", { Button: { default: 1 } }]
```

## Examples

With the options above:

```tsx
// Allowed.
<Button>Save</Button>
<Button variant="outline">Cancel</Button>

// Reported: the second primary Button in the file.
<Button>Save</Button>
<Button>Send</Button>

// Reported: a primary Button in a loop renders once per item.
{pages.map((page) => <Button>Open {page.title}</Button>)}
```

## What the rule reads

- A `variant` written as a string, or as a ternary of two strings. The rule counts every value it can take.
- A loop is `.map()` or `.flatMap()` in JSX, `{#each}` in Svelte, and `v-for` in Vue.
- A `variant` the rule cannot read, such as `variant={kind}` or a spread of props, counts as no variant.
- The rule matches components by tag name, not by import.
