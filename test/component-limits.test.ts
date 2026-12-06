import { componentLimits, type ComponentLimits } from "../src/rules/component-limits";
import { react, svelte, vue } from "./testers";

const limits: ComponentLimits = {
  Button: { maxTextLength: 12, maxPerVariant: { default: 1 } },
  "Card.Title": { maxTextLength: 10 },
  CardTitle: { maxTextLength: 10 },
};
const options = [limits];

svelte.run("component-limits (Svelte)", componentLimits, {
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
    { code: "<Card.Title>Settings</Card.Title><Badge>A very long badge label</Badge>", options },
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
    {
      code: '<Button variant="ghost">Download <b>every</b> page</Button>',
      options,
      errors: [{ messageId: "tooLong", data: { component: "Button", length: "19", max: "12" } }],
    },
    {
      code: "<Card.Title>Translation settings</Card.Title>",
      options,
      errors: [{ messageId: "tooLong" }],
    },
  ],
});

react.run("component-limits (React)", componentLimits, {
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
    {
      code: '<Button variant="ghost">Download <b>every</b> page</Button>',
      options,
      errors: [{ messageId: "tooLong", data: { component: "Button", length: "19", max: "12" } }],
    },
  ],
});

vue.run("component-limits (Vue)", componentLimits, {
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
    {
      code: `<template><card-title>Translation settings</card-title></template>`,
      options,
      errors: [{ messageId: "tooLong", data: { component: "CardTitle", length: "20", max: "10" } }],
    },
  ],
});
