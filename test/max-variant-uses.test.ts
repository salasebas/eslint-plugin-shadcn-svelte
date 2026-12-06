import { maxVariantUses, type MaxVariantUses } from "../src/rules/max-variant-uses";
import { react, svelte, vue } from "./testers";

const limits: MaxVariantUses = { Button: { default: 1 } };
const options = [limits];

svelte.run("max-variant-uses (Svelte)", maxVariantUses, {
  valid: [
    { code: '<Button>Save</Button><Button variant="outline">Cancel</Button>', options },
    {
      code: `<script>let active = $state(false)</script>
<Button>Save</Button>
{#each [1, 2] as item}<Button variant={active ? 'secondary' : 'ghost'}>{item}</Button>{/each}`,
      options,
    },
    { code: "<Button>Save</Button><Button {...props}>Open</Button>", options },
    { code: "<Button>Save</Button><Button variant={kind}>{label}</Button>", options },
  ],
  invalid: [
    {
      code: '<Button>Save</Button><Button variant="default">Send</Button>',
      options,
      errors: [{ messageId: "tooMany", column: 22 }],
    },
    {
      code: `<script>let primary = $state(true)</script>
<Button>Save</Button>
<Button variant={primary ? 'default' : 'ghost'}>Send</Button>`,
      options,
      errors: [{ messageId: "tooMany", line: 3 }],
    },
    {
      code: "{#each [1, 2] as item}<Button>Open {item}</Button>{/each}",
      options,
      errors: [{ messageId: "repeated" }],
    },
  ],
});

react.run("max-variant-uses (React)", maxVariantUses, {
  valid: [
    {
      code: `<><Button>Save</Button><Button variant="outline">Cancel</Button></>`,
      options,
    },
    { code: "<><Button>Save</Button><Button {...props}>Open</Button></>", options },
    {
      code: `items.map((item) => <Button variant={active ? "secondary" : "ghost"}>{item}</Button>)`,
      options,
    },
  ],
  invalid: [
    {
      code: `<><Button>Save</Button><Button variant={primary ? "default" : "ghost"}>Send</Button></>`,
      options,
      errors: [{ messageId: "tooMany", column: 24 }],
    },
    {
      code: "items.map((item) => <Button>Open {item}</Button>)",
      options,
      errors: [{ messageId: "repeated" }],
    },
  ],
});

vue.run("max-variant-uses (Vue)", maxVariantUses, {
  valid: [
    {
      code: `<template><Button>Save</Button><Button variant="outline">Cancel</Button></template>`,
      options,
    },
    {
      code: `<template><Button>Save</Button><Button v-bind="props">Open</Button></template>`,
      options,
    },
    {
      code: `<template><Button>Save</Button><Button :variant="active ? 'secondary' : 'ghost'">Open</Button></template>`,
      options,
    },
  ],
  invalid: [
    {
      code: `<template><Button v-for="item in items" :key="item">Open {{ item }}</Button></template>`,
      options,
      errors: [{ messageId: "repeated" }],
    },
  ],
});
