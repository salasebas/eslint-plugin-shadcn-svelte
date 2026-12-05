# items-in-group

Requires every `Select` item to sit inside a `Select` group, and every `Command` item to sit inside a `Command` group.

## Why the group is required

In the shadcn-svelte styles, the group carries the padding of a Select menu and a Command list. `Select.Content` and `Command.List` have none. An item outside a group therefore touches the edges of the menu.

The table lists the padding on each part in shadcn-svelte's style files (`docs/src/lib/registry/styles/style-*.css`, checked at commit [`7da90a3`](https://github.com/huntabyte/shadcn-svelte/tree/7da90a37d6d55912dac175b6eac988e6830f0136/docs/src/lib/registry/styles)):

| Style | `Select.Group` | `Command.Group` | `DropdownMenu.Content` |
| ----- | -------------- | --------------- | ---------------------- |
| luma  | `p-1.5`        | `p-1.5`         | `p-1.5`                |
| maia  | `p-1`          | `p-1`           | `p-1`                  |
| mira  | `p-1`          | `p-1`           | `p-1`                  |
| nova  | `p-1`          | `p-1`           | `p-1`                  |
| rhea  | `p-1`          | `p-1`           | `p-1`                  |
| sera  | `p-1.5`        | `p-1.5`         | `p-1.5`                |
| vega  | `p-1`          | `p-1`           | `p-1`                  |
| lyra  | none           | none            | none                   |

`lyra` puts no padding on any of these parts, so a group changes nothing there. A group never hurts in `lyra`, so the rule applies to every style.

`DropdownMenu`, `ContextMenu`, and `Menubar` carry their padding on the content. Their items do not need a group, and the rule ignores them.

## Options

| Option             | Default                      | What it does                                                   |
| ------------------ | ---------------------------- | -------------------------------------------------------------- |
| `componentImports` | `["^\\$lib/components/ui/"]` | Regexes for the import paths of your shadcn-svelte components. |

The rule checks an import only when its path matches one of the regexes and ends in `select` or `command`. A trailing `/index.js` is ignored. For a components package such as `@acme/ui/components/select`:

```js
"shadcn-svelte/items-in-group": ["error", {
  componentImports: ["^@acme/ui/components/"],
}]
```

## Examples

```svelte
<script lang="ts">
  import * as Command from "$lib/components/ui/command/index.js";
  import * as Select from "$lib/components/ui/select/index.js";
</script>

<!-- Allowed. -->
<Select.Content>
  <Select.Group>
    {#each fruits as fruit (fruit.value)}
      <Select.Item value={fruit.value}>{fruit.label}</Select.Item>
    {/each}
  </Select.Group>
</Select.Content>

<!-- Reported: Select.Item is outside a Select group. -->
<Select.Content>
  <Select.Item value="apple">Apple</Select.Item>
</Select.Content>

<!-- Reported: Command.Item is outside a Command group. -->
<Command.List>
  <Command.Item>Calendar</Command.Item>
</Command.List>
```

The rule understands namespace imports (`Select.Item`), named imports (`SelectItem`, `Item`), and renamed imports. A group from another component does not count: a `Select.Item` inside `DropdownMenu.Group` is reported.
