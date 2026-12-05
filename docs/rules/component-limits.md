# component-limits

Limits two things per component: how many characters of static text it holds, and how many times one file uses a variant.

Use it to keep button labels short and to allow one primary action per screen.

## Options

The option is an object keyed by the component name as the tag writes it, such as `Button` or `Card.Title`. Each value accepts these keys:

| Key             | Type                     | What it limits                                                              |
| --------------- | ------------------------ | --------------------------------------------------------------------------- |
| `maxTextLength` | integer, 1 or more       | Characters of static text inside the component, after whitespace collapses. |
| `maxPerVariant` | object of variant to max | Uses of each named variant in one file.                                     |

A component without a `variant` attribute counts as `variant="default"`.

```js
"shadcn-svelte/component-limits": ["error", {
  Button: { maxTextLength: 24, maxPerVariant: { default: 1 } },
  Badge: { maxTextLength: 24 },
  "Card.Title": { maxTextLength: 48 },
}]
```

## Examples

With the options above:

```svelte
<!-- Allowed. -->
<Button>Save</Button>
<Button variant="outline">Cancel</Button>

<!-- Reported: the second primary Button in the file. -->
<Button>Save</Button>
<Button>Send</Button>

<!-- Reported: a primary Button inside {#each} renders once per item. -->
{#each pages as page}
  <Button>Open {page.title}</Button>
{/each}

<!-- Reported: 35 characters, and the limit is 24. -->
<Button variant="ghost">Download every page of this chapter</Button>
```

## What the rule reads

- Text counts only static text, including text in nested elements. A `{expression}` adds nothing, because its value is unknown until runtime.
- A `variant` written as a string, or as a ternary of two strings, counts every value it can take.
- A `variant` the rule cannot read, such as `variant={kind}` or a spread `{...props}`, counts as no variant.
- The rule matches components by tag name, not by import. Any component written `<Button>` counts as `Button`.
