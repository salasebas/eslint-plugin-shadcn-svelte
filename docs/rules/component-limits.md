# component-limits

Limits two things per component: the characters of static text it holds, and how many times one file uses a variant. Use it to keep labels short and to allow one primary action per file.

## Options

An object keyed by the component name as the tag writes it: `Button`, `CardTitle`, or `Card.Title`. Vue's `<card-title>` reads `CardTitle`.

| Key             | What it limits                                                              |
| --------------- | --------------------------------------------------------------------------- |
| `maxTextLength` | Characters of static text inside the component, after whitespace collapses. |
| `maxPerVariant` | Uses of each named variant in one file.                                     |

A component without a `variant` prop counts as `variant="default"`.

```js
"shadcn-extra/component-limits": ["error", {
  Button: { maxTextLength: 24, maxPerVariant: { default: 1 } },
  CardTitle: { maxTextLength: 48 },
}]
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

// Reported: 35 characters, and the limit is 24.
<Button variant="ghost">Download every page of this chapter</Button>
```

## What the rule reads

- Static text, including text in nested tags. An expression such as `{page.title}` adds nothing.
- A `variant` written as a string, or as a ternary of two strings. The rule counts every value it can take.
- A loop is `.map()` or `.flatMap()` in JSX, `{#each}` in Svelte, and `v-for` in Vue.
- A `variant` the rule cannot read, such as `variant={kind}` or a spread of props, counts as no variant.
- The rule matches components by tag name, not by import.
