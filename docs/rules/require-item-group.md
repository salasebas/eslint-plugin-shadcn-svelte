# require-item-group

Requires every `Select` item inside a `Select` group, and every `Command` item inside a `Command` group.

## Why the group is required

In the shadcn styles, the group carries the padding of a Select menu and a Command list. `SelectContent` and `CommandList` have none, so an item outside a group touches the edges of the menu.

The registries of shadcn/ui, shadcn-svelte, and shadcn-vue ship the same padding in their `style-*.css` files:

| Style                        | `SelectGroup`, `CommandGroup` |
| ---------------------------- | ----------------------------- |
| luma, sera                   | `p-1.5`                       |
| maia, mira, nova, rhea, vega | `p-1`                         |
| lyra                         | none                          |

`lyra` has no padding on either part, so a group changes nothing there and the rule still applies.

`DropdownMenu`, `ContextMenu`, `Menubar`, and `Combobox` carry their padding on the content or the list. Their items need no group, and the rule ignores them.

## Options

| Option             | Default                                           | What it does                                     |
| ------------------ | ------------------------------------------------- | ------------------------------------------------ |
| `componentImports` | `["^@/components/ui/", "^\\$lib/components/ui/"]` | Regexes for the import paths of your components. |

The rule checks an import when its path matches one of the regexes and ends in `select` or `command`. It ignores a trailing `/index.js`.

```js
"shadcn-extra/require-item-group": ["error", { componentImports: ["^@acme/ui/components/"] }]
```

## Examples

```tsx
import { SelectContent, SelectGroup, SelectItem } from "@/components/ui/select";
import { CommandItem, CommandList } from "@/components/ui/command";

// Allowed.
<SelectContent>
  <SelectGroup>
    <SelectItem value="apple">Apple</SelectItem>
  </SelectGroup>
</SelectContent>

// Reported: SelectItem is outside a Select group.
<SelectContent>
  <SelectItem value="apple">Apple</SelectItem>
</SelectContent>

// Reported: CommandItem is outside a Command group.
<CommandList>
  <CommandItem>Calendar</CommandItem>
</CommandList>
```

The rule reads named imports (`SelectItem`), namespace imports (`<Select.Item>` in Svelte), and Vue's kebab-case tags (`<select-item>`). A group of another component does not count: a `SelectItem` inside `DropdownMenuGroup` is reported.
