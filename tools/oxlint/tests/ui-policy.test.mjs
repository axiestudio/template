import { describe, it } from "node:test";
import { RuleTester } from "oxlint/plugins-dev";
import { uiLibraryPolicy } from "../rules/ui-policy.mjs";

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { lang: "tsx" } } });
const DEFAULT_UI_DIR = "components/ui";

ruleTester.run("ui-library-policy", uiLibraryPolicy, {
  valid: [
    "import { Button } from \"@/components/ui/button\";\nexport { Button };\n",
    "import { cn } from \"@/lib/utils\";\nexport { cn };\n",
    "import { z } from \"zod\";\nexport { z };\n",
    "import { Check } from \"lucide-react\";\nexport { Check };\n",
    "import { motion } from \"motion/react\";\nexport { motion };\n",
    "import { useState } from \"react\";\nexport { useState };\n",
    {
      name: "radix primitive inside components/ui",
      filename: "src/components/ui/dialog.tsx",
      code: "import * as DialogPrimitive from \"@radix-ui/react-dialog\";\nexport { DialogPrimitive };\n",
    },
    {
      name: "base ui primitive inside components/ui",
      filename: "src/components/ui/agent-plan.tsx",
      code: "import { Collapsible } from \"@base-ui/react/collapsible\";\nexport { Collapsible };\n",
    },
    {
      name: "cmdk inside components/ui",
      filename: "src/components/ui/command.tsx",
      code: "import { Command } from \"cmdk\";\nexport { Command };\n",
    },
    {
      name: "allowed package option",
      code: "import { LineChart } from \"recharts\";\nexport { LineChart };\n",
      options: [{ allow: ["recharts"] }],
    },
    {
      name: "custom ui directory",
      filename: "src/ui/primitives/button.tsx",
      code: "import { Slot } from \"@radix-ui/react-slot\";\nexport { Slot };\n",
      options: [{ uiDirectory: "src/ui/primitives" }],
    },
  ],
  invalid: [
    {
      name: "mui",
      code: "import Button from \"@mui/material/Button\";\nexport { Button };\n",
      errors: [{ messageId: "bannedUi", data: { source: "@mui/material/Button", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "chakra",
      code: "import { Button } from \"@chakra-ui/react\";\nexport { Button };\n",
      errors: [{ messageId: "bannedUi", data: { source: "@chakra-ui/react", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "mantine",
      code: "import { AppShell } from \"@mantine/core\";\nexport { AppShell };\n",
      errors: [{ messageId: "bannedUi", data: { source: "@mantine/core", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "antd",
      code: "import { Button } from \"antd\";\nexport { Button };\n",
      errors: [{ messageId: "bannedUi", data: { source: "antd", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "heroui",
      code: "import { Button } from \"@heroui/react\";\nexport { Button };\n",
      errors: [{ messageId: "bannedUi", data: { source: "@heroui/react", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "mui inside components/ui",
      filename: "src/components/ui/button.tsx",
      code: "import Button from \"@mui/material/Button\";\nexport { Button };\n",
      errors: [{ messageId: "bannedUi", data: { source: "@mui/material/Button", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "radix in app code",
      code: "import * as Dialog from \"@radix-ui/react-dialog\";\nexport { Dialog };\n",
      errors: [{ messageId: "bannedPrimitive", data: { source: "@radix-ui/react-dialog", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "base ui in app code",
      code: "import { Dialog } from \"@base-ui/react\";\nexport { Dialog };\n",
      errors: [{ messageId: "bannedPrimitive", data: { source: "@base-ui/react", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "cmdk in app code",
      code: "import { Command } from \"cmdk\";\nexport { Command };\n",
      errors: [{ messageId: "bannedPrimitive", data: { source: "cmdk", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "sonner in app code",
      code: "import { toast } from \"sonner\";\nexport { toast };\n",
      errors: [{ messageId: "bannedPrimitive", data: { source: "sonner", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "recharts in app code",
      code: "import { LineChart } from \"recharts\";\nexport { LineChart };\n",
      errors: [{ messageId: "bannedPrimitive", data: { source: "recharts", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "stealth ui package import",
      code: "import { AgentPlan } from \"stealth-ui\";\nexport { AgentPlan };\n",
      errors: [{ messageId: "registryImport", data: { source: "stealth-ui", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "stealth registry alias import",
      code: "import { AgentPlan } from \"@stealth/agent-plan\";\nexport { AgentPlan };\n",
      errors: [{ messageId: "registryImport", data: { source: "@stealth/agent-plan", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "shadcn cli import",
      code: "import { Button } from \"shadcn\";\nexport { Button };\n",
      errors: [{ messageId: "cliImport", data: { uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "dynamic import",
      code: "const load = import(\"@mantine/core\");\nexport { load };\n",
      errors: [{ messageId: "bannedUi", data: { source: "@mantine/core", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "require",
      code: "const ui = require(\"@mui/material\");\nexport { ui };\n",
      errors: [{ messageId: "bannedUi", data: { source: "@mui/material", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "re-export from banned package",
      code: "export { Button } from \"antd\";\n",
      errors: [{ messageId: "bannedUi", data: { source: "antd", uiDirectory: DEFAULT_UI_DIR } }],
    },
    {
      name: "export all from banned package",
      code: "export * from \"@chakra-ui/react\";\n",
      errors: [{ messageId: "bannedUi", data: { source: "@chakra-ui/react", uiDirectory: DEFAULT_UI_DIR } }],
    },
  ],
});
