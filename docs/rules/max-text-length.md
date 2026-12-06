# max-text-length

Limits the characters of static text inside a component. Use it to keep labels short.

## Options

An object keyed by the component name as the tag writes it, such as `Button`, `CardTitle`, or `Card.Title`. Vue's `<card-title>` reads `CardTitle`. Each value is the most characters allowed.

```js
"shadcn-extra/max-text-length": ["error", { Button: 24, CardTitle: 48 }]
```

## Examples

With the options above:

```tsx
// Allowed.
<Button>Download chapter</Button>

// Reported: 35 characters, and the limit is 24.
<Button variant="ghost">Download every page of this chapter</Button>
```

## What the rule reads

- Static text, including text in nested tags, after whitespace collapses. An expression such as `{page.title}` adds nothing.
- The rule matches components by tag name, not by import.
