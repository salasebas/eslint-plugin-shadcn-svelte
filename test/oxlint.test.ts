import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");

it("runs the built plugin under Oxlint with shadcn-extra rule IDs", () => {
  const dir = mkdtempSync(join(tmpdir(), "shadcn-extra-oxlint-"));
  writeFileSync(
    join(dir, ".oxlintrc.json"),
    JSON.stringify({
      plugins: [],
      jsPlugins: [join(root, "dist/index.mjs")],
      rules: {
        "shadcn-extra/items-in-group": "error",
        "shadcn-extra/component-limits": ["error", { Button: { maxPerVariant: { default: 1 } } }],
      },
    }),
  );
  writeFileSync(
    join(dir, "App.tsx"),
    `import { SelectContent, SelectItem } from "@/components/ui/select";
export const App = () => (
  <>
    <Button>Save</Button>
    <Button>Send</Button>
    <SelectContent><SelectItem value="a" /></SelectContent>
  </>
);
`,
  );

  const result = spawnSync(
    join(root, "node_modules/.bin/oxlint"),
    ["-c", ".oxlintrc.json", "-f", "json", "App.tsx"],
    { cwd: dir, encoding: "utf8" },
  );

  const { diagnostics } = JSON.parse(result.stdout) as { diagnostics: { code: string }[] };
  expect(diagnostics.map((diagnostic) => diagnostic.code).sort()).toEqual([
    "shadcn-extra(component-limits)",
    "shadcn-extra(items-in-group)",
  ]);
});
