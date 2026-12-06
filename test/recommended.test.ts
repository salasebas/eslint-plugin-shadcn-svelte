import tsParser from "@typescript-eslint/parser";
import { ESLint } from "eslint";
import { defineConfig } from "eslint/config";
import { expect, it } from "vitest";
import { plugin } from "../src";

it("recommended reports a second primary Button, a Button label over 24 characters, a tab label over 20 characters, a loose SelectItem, and an icon Button without a label", async () => {
  const eslint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: defineConfig([
      {
        files: ["**/*.tsx"],
        languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } },
        extends: [plugin.configs.recommended],
      },
    ]),
  });

  const [result] = await eslint.lintText(
    `import { SelectContent, SelectItem } from "@/components/ui/select";
export const App = () => (
  <>
    <Button>Save</Button>
    <Button>Send</Button>
    <Button variant="ghost">Download all the chapter</Button>
    <Button variant="ghost">Download all the chapters</Button>
    <SelectContent><SelectItem value="a" /></SelectContent>
    <TabsTrigger value="a">Reading preferences</TabsTrigger>
    <TabsTrigger value="b">Translation preferences</TabsTrigger>
    <Tabs.Trigger value="c">Translation preferences</Tabs.Trigger>
    <Button size="icon" variant="ghost"><XIcon /></Button>
  </>
);
`,
    { filePath: "App.tsx" },
  );

  expect(result?.messages.map(({ ruleId, line }) => ({ ruleId, line }))).toEqual([
    { ruleId: "shadcn-extra/max-variant-uses", line: 5 },
    { ruleId: "shadcn-extra/max-text-length", line: 7 },
    { ruleId: "shadcn-extra/require-item-group", line: 8 },
    { ruleId: "shadcn-extra/max-text-length", line: 10 },
    { ruleId: "shadcn-extra/max-text-length", line: 11 },
    { ruleId: "shadcn-extra/require-icon-button-label", line: 12 },
  ]);
});
