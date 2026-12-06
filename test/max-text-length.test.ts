import { maxTextLength, type MaxTextLength } from "../src/rules/max-text-length";
import { react, svelte, vue } from "./testers";

const limits: MaxTextLength = { Button: 12, "Card.Title": 10, CardTitle: 10 };
const options = [limits];

svelte.run("max-text-length (Svelte)", maxTextLength, {
  valid: [
    { code: "<Button>Save {label}</Button>", options },
    { code: "<Card.Title>Settings</Card.Title><Badge>A very long badge label</Badge>", options },
  ],
  invalid: [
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

react.run("max-text-length (React)", maxTextLength, {
  valid: [{ code: "<Button>Save {label}</Button>", options }],
  invalid: [
    {
      code: '<Button variant="ghost">Download <b>every</b> page</Button>',
      options,
      errors: [{ messageId: "tooLong", data: { component: "Button", length: "19", max: "12" } }],
    },
  ],
});

vue.run("max-text-length (Vue)", maxTextLength, {
  valid: [{ code: "<template><Button>Save {{ label }}</Button></template>", options }],
  invalid: [
    {
      code: `<template><card-title>Translation settings</card-title></template>`,
      options,
      errors: [{ messageId: "tooLong", data: { component: "CardTitle", length: "20", max: "10" } }],
    },
  ],
});
