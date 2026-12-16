import { describe, it } from "node:test";
import { RuleTester } from "oxlint/plugins-dev";
import { noComments } from "../rules/no-comments.mjs";

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { lang: "tsx" } } });

ruleTester.run("no-comments", noComments, {
  valid: [
    "const value = 1;\nexport { value };\n",
    "const text = \"// not a comment\";\nexport { text };\n",
    "const url = \"https://example.com\";\nexport { url };\n",
  ],
  invalid: [
    {
      name: "line comment",
      code: "// explain\nconst value = 1;\n",
      output: "\nconst value = 1;\n",
      errors: [{ messageId: "comment", line: 1 }],
    },
    {
      name: "inline block comment",
      code: "const /* inline */ value = 1;\n",
      output: "const  value = 1;\n",
      errors: [{ messageId: "comment", line: 1 }],
    },
    {
      name: "block comment between tokens keeps separation",
      code: "const/*x*/value = 1;\n",
      output: "const value = 1;\n",
      errors: [{ messageId: "comment", line: 1 }],
    },
    {
      name: "jsdoc block",
      code: "/**\n * docs\n */\nconst value = 1;\n",
      output: "\nconst value = 1;\n",
      errors: [{ messageId: "comment", line: 1 }],
    },
    {
      name: "jsx comment",
      code: "const view = <div>{/* hidden */}</div>;\nexport { view };\n",
      output: "const view = <div>{ }</div>;\nexport { view };\n",
      errors: [{ messageId: "comment", line: 1 }],
    },
    {
      name: "multiple comments",
      code: "// one\nconst value = 1; // two\nexport { value };\n",
      output: "\nconst value = 1; \nexport { value };\n",
      errors: [
        { messageId: "comment", line: 1 },
        { messageId: "comment", line: 2 },
      ],
    },
  ],
});
