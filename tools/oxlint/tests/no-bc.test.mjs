import { describe, it } from "node:test";
import { RuleTester } from "oxlint/plugins-dev";
import { noStaleApi } from "../rules/no-bc.mjs";

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { lang: "tsx" } } });

ruleTester.run("no-backward-compat", noStaleApi, {
  valid: [
    "const user = { name: \"a\" };\nexport { user };\n",
    "import { readFile } from \"node:fs\";\nexport { readFile };\n",
    "const label = \"legacy\";\nexport { label };\n",
    "const compression = 1;\nexport { compression };\n",
    "const backstage = 1;\nexport { backstage };\n",
    "const prompt = \"@deprecated\";\nexport { prompt };\n",
    "type User = { name: string };\nexport type { User };\n",
  ],
  invalid: [
    {
      name: "legacy variable",
      code: "const legacyUser = 1;\nexport { legacyUser };\n",
      errors: [
        { messageId: "bannedName", data: { name: "legacyUser", term: "legacy" } },
        { messageId: "bannedName", data: { name: "legacyUser", term: "legacy" } },
      ],
    },
    {
      name: "deprecated function",
      code: "function deprecatedRead() { return 1; }\nexport { deprecatedRead };\n",
      errors: [
        { messageId: "bannedName", data: { name: "deprecatedRead", term: "deprecated" } },
        { messageId: "bannedName", data: { name: "deprecatedRead", term: "deprecated" } },
      ],
    },
    {
      name: "object pattern shorthand",
      code: "const { compatMode } = config;\nexport { compatMode };\n",
      errors: [
        { messageId: "bannedName", data: { name: "compatMode", term: "compat" } },
        { messageId: "bannedName", data: { name: "compatMode", term: "compat" } },
      ],
    },
    {
      name: "object pattern renamed key",
      code: "const { polyfill: fill } = globalThis;\nexport { fill };\n",
      errors: [{ messageId: "bannedName", data: { name: "polyfill", term: "polyfill" } }],
    },
    {
      name: "import alias",
      code: "import { oldApi as legacyApi } from \"./api\";\nexport { legacyApi };\n",
      errors: [
        { messageId: "bannedName", data: { name: "legacyApi", term: "legacy" } },
        { messageId: "bannedName", data: { name: "legacyApi", term: "legacy" } },
      ],
    },
    {
      name: "import default local name",
      code: "import legacy from \"./api\";\nexport { legacy };\n",
      errors: [
        { messageId: "bannedName", data: { name: "legacy", term: "legacy" } },
        { messageId: "bannedName", data: { name: "legacy", term: "legacy" } },
      ],
    },
    {
      name: "import from banned path",
      code: "import { read } from \"./legacy-client\";\nexport { read };\n",
      errors: [{ messageId: "bannedSource", data: { source: "./legacy-client", term: "legacy" } }],
    },
    {
      name: "export alias",
      code: "export { run as runLegacy } from \"./api\";\n",
      errors: [{ messageId: "bannedName", data: { name: "runLegacy", term: "legacy" } }],
    },
    {
      name: "member access",
      code: "const value = client.legacyCall();\nexport { value };\n",
      errors: [{ messageId: "bannedName", data: { name: "legacyCall", term: "legacy" } }],
    },
    {
      name: "type alias",
      code: "type CompatMode = string;\nexport type { CompatMode };\n",
      errors: [
        { messageId: "bannedName", data: { name: "CompatMode", term: "compat" } },
        { messageId: "bannedName", data: { name: "CompatMode", term: "compat" } },
      ],
    },
    {
      name: "interface",
      code: "interface ShimConfig { enabled: boolean }\nexport type { ShimConfig };\n",
      errors: [
        { messageId: "bannedName", data: { name: "ShimConfig", term: "shim" } },
        { messageId: "bannedName", data: { name: "ShimConfig", term: "shim" } },
      ],
    },
    {
      name: "class declaration",
      code: "class LegacyStore {}\nexport { LegacyStore };\n",
      errors: [
        { messageId: "bannedName", data: { name: "LegacyStore", term: "legacy" } },
        { messageId: "bannedName", data: { name: "LegacyStore", term: "legacy" } },
      ],
    },
    {
      name: "enum member",
      code: "enum Mode { Legacy = 1 }\nexport { Mode };\n",
      errors: [{ messageId: "bannedName", data: { name: "Legacy", term: "legacy" } }],
    },
    {
      name: "object literal property",
      code: "const config = { deprecated: true };\nexport { config };\n",
      errors: [{ messageId: "bannedName", data: { name: "deprecated", term: "deprecated" } }],
    },
    {
      name: "jsdoc deprecated tag",
      code: "/** @deprecated use newApi */\nconst current = 1;\nexport { current };\n",
      errors: [{ messageId: "forbiddenTag", line: 1 }],
    },
    {
      name: "dynamic import",
      code: "const load = import(\"./compat/loader\");\nexport { load };\n",
      errors: [{ messageId: "bannedSource", data: { source: "./compat/loader", term: "compat" } }],
    },
    {
      name: "require",
      code: "const data = require(\"./shim\");\nexport { data };\n",
      errors: [{ messageId: "bannedSource", data: { source: "./shim", term: "shim" } }],
    },
    {
      name: "export all from banned path",
      code: "export * from \"./legacy\";\n",
      errors: [{ messageId: "bannedSource", data: { source: "./legacy", term: "legacy" } }],
    },
  ],
});
