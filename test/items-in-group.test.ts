import tsParser from "@typescript-eslint/parser";
import { RuleTester } from "eslint";
import svelteParser from "svelte-eslint-parser";
import { describe, it } from "vitest";
import { itemsInGroup } from "../src/rules/items-in-group";

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: { parser: svelteParser, parserOptions: { parser: tsParser } },
});

const imports = `<script lang="ts">
  import * as Command from "$lib/components/ui/command/index.js";
  import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
  import * as Select from "$lib/components/ui/select/index.js";
</script>
`;

const outsideGroup = (item: string, family: string) => ({
  messageId: "outsideGroup",
  data: { item, family },
});

ruleTester.run("items-in-group", itemsInGroup, {
  valid: [
    {
      code: `${imports}<Select.Content><Select.Group>{#each items as item (item)}<Select.Item value={item} />{/each}</Select.Group></Select.Content>`,
    },
    {
      code: `<script lang="ts">
  import { SelectContent, SelectGroup, SelectItem } from "$lib/components/ui/select";
</script>
<SelectContent><SelectGroup><SelectItem value="a" /></SelectGroup></SelectContent>`,
    },
    {
      code: `${imports}<Command.List><Command.Group><Command.Item>Open</Command.Item><Command.LinkItem href="/">Home</Command.LinkItem></Command.Group></Command.List>`,
    },
    { code: `${imports}<DropdownMenu.Content><DropdownMenu.Item /></DropdownMenu.Content>` },
    {
      code: `<script lang="ts">
  import * as Select from "@acme/ui/components/select";
</script>
<Select.Content><Select.Item value="a" /></Select.Content>`,
    },
  ],
  invalid: [
    {
      code: `${imports}<Select.Content>{#each items as item (item)}<Select.Item value={item} />{/each}</Select.Content>`,
      errors: [outsideGroup("Select.Item", "Select")],
    },
    {
      code: `${imports}<Select.Content><DropdownMenu.Group><Select.Item value="a" /></DropdownMenu.Group></Select.Content>`,
      errors: [outsideGroup("Select.Item", "Select")],
    },
    {
      code: `${imports}<Command.List><Select.Group><Command.Item>Open</Command.Item></Select.Group></Command.List>`,
      errors: [outsideGroup("Command.Item", "Command")],
    },
    {
      code: `${imports}<Command.List><Command.LinkItem href="/">Home</Command.LinkItem></Command.List>`,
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
