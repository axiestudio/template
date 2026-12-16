import { describe, it } from "node:test";
import { RuleTester } from "oxlint/plugins-dev";
import { noAppsDirectory } from "../rules/no-apps-dir.mjs";

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { lang: "tsx" } } });

ruleTester.run("no-apps-directory", noAppsDirectory, {
  valid: [
    {
      filename: "app/frontend/src/page.tsx",
      code: "export const page = 1;\n",
    },
    {
      filename: "src/app/page.tsx",
      code: "export const page = 1;\n",
    },
    {
      filename: "src/apps-view/feature.ts",
      code: "export const feature = 1;\n",
    },
    {
      filename: "tools/oxlint/plugin.mjs",
      code: "export const plugin = 1;\n",
    },
  ],
  invalid: [
    {
      name: "apps at repo root",
      filename: "apps/web/src/page.tsx",
      code: "export const page = 1;\n",
      errors: [{ messageId: "forbidden" }],
    },
    {
      name: "nested apps directory",
      filename: "src/apps/worker/index.ts",
      code: "export const worker = 1;\n",
      errors: [{ messageId: "forbidden" }],
    },
    {
      name: "windows separators",
      filename: "apps\\desktop\\main.ts",
      code: "export const main = 1;\n",
      errors: [{ messageId: "forbidden" }],
    },
  ],
});
