# require-icon-button-label

Requires an accessible name on a `Button` whose `size` starts with `icon`, such as `icon`, `icon-sm`, or `icon-lg`. In shadcn, those sizes show an icon and no text, so a screen reader has nothing to announce.

Svelte and Vue check the name of a native `<button>`, but they do not look inside a `Button` component.

## What counts as a name

- An `aria-label`, `aria-labelledby`, or `title` prop, with any value.
- Static text inside the `Button`, such as `<span class="sr-only">Close</span>`.

A spread of props, such as `{...props}`, may set the name, so the rule skips that `Button`.

## Examples

```svelte
<!-- Allowed. -->
<Button size="icon-sm" aria-label="Settings"><SettingsIcon /></Button>
<Button size="icon"><XIcon /><span class="sr-only">Close</span></Button>

<!-- Reported: the Button has no name. -->
<Button size="icon-sm" variant="ghost"><XIcon /></Button>
```

## Options

None.
