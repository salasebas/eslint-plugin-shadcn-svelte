import { requireItemGroup } from "../src/rules/require-item-group";
import { react, svelte, vue } from "./testers";

const outsideGroup = (item: string, family: string) => ({
  messageId: "outsideGroup",
  data: { item, family },
});

const svelteImports = `<script lang="ts">
  import * as Command from "$lib/components/ui/command/index.js";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import * as Select from "$lib/components/ui/select/index.js";
</script>
`;

svelte.run("require-item-group (Svelte)", requireItemGroup, {
  valid: [
    {
      code: `${svelteImports}<Select.Content><Select.Group>{#each items as item (item)}<Select.Item value={item} />{/each}</Select.Group></Select.Content>`,
    },
    {
      code: `<script lang="ts">
  import { SelectContent, SelectGroup, SelectItem } from "$lib/components/ui/select";
</script>
<SelectContent><SelectGroup><SelectItem value="a" /></SelectGroup></SelectContent>`,
    },
    {
      code: `${svelteImports}<Command.List><Command.Group><Command.Item>Open</Command.Item><Command.LinkItem href="/">Home</Command.LinkItem></Command.Group></Command.List>`,
    },
    { code: `${svelteImports}<DropdownMenu.Content><DropdownMenu.Item /></DropdownMenu.Content>` },
    {
      code: `<script lang="ts">
  import * as Select from "@acme/ui/components/select";
</script>
<Select.Content><Select.Item value="a" /></Select.Content>`,
    },
  ],
  invalid: [
    {
      code: `${svelteImports}<Select.Content>{#each items as item (item)}<Select.Item value={item} />{/each}</Select.Content>`,
      errors: [outsideGroup("Select.Item", "Select")],
    },
    {
      code: `${svelteImports}<Select.Content><DropdownMenu.Group><Select.Item value="a" /></DropdownMenu.Group></Select.Content>`,
      errors: [outsideGroup("Select.Item", "Select")],
    },
    {
      code: `${svelteImports}<Command.List><Select.Group><Command.Item>Open</Command.Item></Select.Group></Command.List>`,
      errors: [outsideGroup("Command.Item", "Command")],
    },
    {
      code: `${svelteImports}<Command.List><Command.LinkItem href="/">Home</Command.LinkItem></Command.List>`,
      errors: [outsideGroup("Command.LinkItem", "Command")],
    },
    {
      code: `<SelectContent><SelectItem value="a" /></SelectContent>
<script lang="ts">
  import { SelectContent, SelectItem } from "$lib/components/ui/select";
</script>`,
      errors: [outsideGroup("SelectItem", "Select")],
    },
    {
      code: `<script lang="ts">
  import * as Select from "@acme/ui/components/select";
</script>
<Select.Content><Select.Item value="a" /></Select.Content>`,
      options: [{ componentImports: ["^@acme/ui/components/"] }],
      errors: [outsideGroup("Select.Item", "Select")],
    },
  ],
});

const reactImports = `import { SelectContent, SelectGroup, SelectItem } from "@/components/ui/select";
import { CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
`;

react.run("require-item-group (React)", requireItemGroup, {
  valid: [
    {
      code: `${reactImports}<SelectContent><SelectGroup>{items.map((item) => <SelectItem value={item} />)}</SelectGroup></SelectContent>`,
    },
  ],
  invalid: [
    {
      code: `${reactImports}<SelectContent>{items.map((item) => <SelectItem value={item} />)}</SelectContent>`,
      errors: [outsideGroup("SelectItem", "Select")],
    },
    {
      code: `${reactImports}<CommandList><CommandItem>Calendar</CommandItem></CommandList>`,
      errors: [outsideGroup("CommandItem", "Command")],
    },
  ],
});

const vueScript = `<script setup lang="ts">
import { SelectContent, SelectGroup, SelectItem } from "@/components/ui/select";
</script>
`;

vue.run("require-item-group (Vue)", requireItemGroup, {
  valid: [
    {
      code: `${vueScript}<template><SelectContent><SelectGroup><SelectItem v-for="item in items" :key="item" :value="item" /></SelectGroup></SelectContent></template>`,
    },
    {
      code: `${vueScript}<template><select-content><select-group><select-item value="a" /></select-group></select-content></template>`,
    },
  ],
  invalid: [
    {
      code: `${vueScript}<template><SelectContent><SelectItem value="a" /></SelectContent></template>`,
      errors: [outsideGroup("SelectItem", "Select")],
    },
    {
      code: `${vueScript}<template><select-content><select-item value="a" /></select-content></template>`,
      errors: [outsideGroup("SelectItem", "Select")],
    },
  ],
});
