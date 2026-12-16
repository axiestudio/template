import { describe, it } from "node:test";
import { RuleTester } from "oxlint/plugins-dev";
import { noSilentDefaults } from "../rules/no-silent-defaults.mjs";

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { lang: "tsx" } } });

ruleTester.run("no-fallbacks", noSilentDefaults, {
  valid: [
    "const value = input;\nexport { value };\n",
    "if (first || second) { run(); }\n",
    "if (first || second || third) { run(); }\n",
    "const ok = first && second;\nexport { ok };\n",
    "function pick(value) { if (!value) throw new Error(\"missing\"); return value; }\nexport { pick };\n",
    "try { run(); } catch (error) { throw error; }\n",
    "try { run(); } catch (error) { report(error); }\n",
    "const label = ready ? \"on\" : \"off\";\nexport { label };\n",
    "const defaultTab = \"overview\";\nexport { defaultTab };\n",
    "function load() { return read(); }\nexport { load };\n",
  ],
  invalid: [
    {
      name: "nullish coalescing",
      code: "const value = input ?? \"default\";\nexport { value };\n",
      errors: [{ messageId: "nullishDefault" }],
    },
    {
      name: "chained nullish coalescing reports once",
      code: "const value = first ?? second ?? third;\nexport { value };\n",
      errors: [{ messageId: "nullishDefault" }],
    },
    {
      name: "or default",
      code: "const port = env.PORT || 3000;\nexport { port };\n",
      errors: [{ messageId: "orDefault" }],
    },
    {
      name: "chained or default reports once",
      code: "const value = first || second || third;\nexport { value };\n",
      errors: [{ messageId: "orDefault" }],
    },
    {
      name: "or default in return",
      code: "function title() { return first || second; }\nexport { title };\n",
      errors: [{ messageId: "orDefault" }],
    },
    {
      name: "logical or assignment",
      code: "let value = 0;\nvalue ||= 5;\nexport { value };\n",
      errors: [{ messageId: "logicalAssignment", data: { operator: "||=" } }],
    },
    {
      name: "nullish assignment",
      code: "let value = 0;\nvalue ??= 5;\nexport { value };\n",
      errors: [{ messageId: "logicalAssignment", data: { operator: "??=" } }],
    },
    {
      name: "default parameter",
      code: "function greet(name = \"world\") { return name; }\nexport { greet };\n",
      errors: [{ messageId: "defaultValue" }],
    },
    {
      name: "destructuring default",
      code: "const { page = 1 } = query;\nexport { page };\n",
      errors: [{ messageId: "defaultValue" }],
    },
    {
      name: "nullish ternary",
      code: "const label = user == null ? \"guest\" : user.name;\nexport { label };\n",
      errors: [{ messageId: "conditionalDefault" }],
    },
    {
      name: "negated ternary",
      code: "const label = !user ? \"guest\" : user.name;\nexport { label };\n",
      errors: [{ messageId: "conditionalDefault" }],
    },
    {
      name: "typeof undefined ternary",
      code: "const side = typeof window === \"undefined\" ? \"server\" : \"client\";\nexport { side };\n",
      errors: [{ messageId: "conditionalDefault" }],
    },
    {
      name: "empty catch",
      code: "try { run(); } catch (error) {}\n",
      errors: [{ messageId: "emptyCatch" }],
    },
    {
      name: "catch returning null",
      code: "function load() { try { return read(); } catch (error) { return null; } }\nexport { load };\n",
      errors: [{ messageId: "catchDefault" }],
    },
    {
      name: "catch returning empty array",
      code: "function list() { try { return read(); } catch (error) { return []; } }\nexport { list };\n",
      errors: [{ messageId: "catchDefault" }],
    },
    {
      name: "fallback variable name",
      code: "const fallbackTitle = \"x\";\nexport { fallbackTitle };\n",
      errors: [
        { messageId: "forbiddenName", data: { name: "fallbackTitle", term: "fallback" } },
        { messageId: "forbiddenName", data: { name: "fallbackTitle", term: "fallback" } },
      ],
    },
    {
      name: "fallback property name",
      code: "const config = { fallback: true };\nexport { config };\n",
      errors: [{ messageId: "forbiddenName", data: { name: "fallback", term: "fallback" } }],
    },
    {
      name: "fallback import name",
      code: "import { withFallback } from \"./helpers\";\nexport { withFallback };\n",
      errors: [
        { messageId: "forbiddenName", data: { name: "withFallback", term: "fallback" } },
        { messageId: "forbiddenName", data: { name: "withFallback", term: "fallback" } },
      ],
    },
  ],
});
