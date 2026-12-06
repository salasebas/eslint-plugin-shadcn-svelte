import { requireIconButtonLabel } from "../src/rules/require-icon-button-label";
import { react, svelte, vue } from "./testers";

svelte.run("require-icon-button-label (Svelte)", requireIconButtonLabel, {
  valid: [
    '<Button size="icon-sm" aria-label="Settings"><SettingsIcon /></Button>',
    '<Button size="icon" title={label}><XIcon /></Button>',
    '<Button size="icon"><XIcon /><span class="sr-only">Close</span></Button>',
    '<Button size="sm"><XIcon /></Button>',
    '<Button size="icon" {...props}><XIcon /></Button>',
  ],
  invalid: [
    {
      code: '<Button size="icon-sm" variant="ghost"><XIcon /></Button>',
      errors: [{ messageId: "missingLabel", data: { size: "icon-sm" } }],
    },
    {
      code: "<Button size={compact ? 'icon-sm' : 'icon'}><XIcon /></Button>",
      errors: [{ messageId: "missingLabel" }],
    },
  ],
});

react.run("require-icon-button-label (React)", requireIconButtonLabel, {
  valid: ['<Button size="icon" aria-label={label}><XIcon /></Button>'],
  invalid: [
    {
      code: '<Button size="icon"><XIcon /></Button>',
      errors: [{ messageId: "missingLabel", data: { size: "icon" } }],
    },
  ],
});

vue.run("require-icon-button-label (Vue)", requireIconButtonLabel, {
  valid: ['<template><Button size="icon" :aria-label="label"><XIcon /></Button></template>'],
  invalid: [
    {
      code: '<template><Button size="icon"><XIcon /></Button></template>',
      errors: [{ messageId: "missingLabel" }],
    },
  ],
});
