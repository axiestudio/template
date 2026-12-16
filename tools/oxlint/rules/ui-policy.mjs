const UI_DIRECTORY_DEFAULT = "components/ui";

const GLOBAL_BANNED_PACKAGES = [
  "@mui/*",
  "@chakra-ui/*",
  "@mantine/*",
  "@heroui/*",
  "@nextui-org/*",
  "@ant-design/*",
  "antd",
  "@fluentui/*",
  "@blueprintjs/*",
  "@carbon/*",
  "carbon-components-react",
  "@tremor/*",
  "tremor",
  "@geist-ui/*",
  "@aws-amplify/*",
  "@shopify/polaris",
  "@patternfly/*",
  "@vaadin/*",
  "@ariakit/*",
  "@ark-ui/*",
  "@zag-js/*",
  "react-bootstrap",
  "bootstrap",
  "reactstrap",
  "primereact",
  "semantic-ui-react",
  "grommet",
  "rebass",
  "theme-ui",
  "@theme-ui/*",
  "daisyui",
  "rsuite",
  "react-aria",
  "react-aria-components",
  "react-stately",
  "@react-aria/*",
  "@react-stately/*",
  "@react-spectrum/*",
  "@react-types/*",
];

const APP_ONLY_BANNED_PACKAGES = [
  "@radix-ui/*",
  "radix-ui",
  "@base-ui/*",
  "@base-ui-components/*",
  "@headlessui/*",
  "@floating-ui/*",
  "cmdk",
  "vaul",
  "sonner",
  "react-day-picker",
  "embla-carousel-react",
  "react-resizable-panels",
  "input-otp",
  "recharts",
];

const REGISTRY_ONLY_PACKAGES = ["stealth-ui", "@stealth/*"];

function matchesPattern(source, pattern) {
  if (pattern.endsWith("*")) {
    return source.startsWith(pattern.slice(0, -1));
  }
  if (source === pattern) return true;
  return source.startsWith(pattern + "/");
}

function matchesAny(source, patterns) {
  for (const pattern of patterns) {
    if (matchesPattern(source, pattern)) return true;
  }
  return false;
}

function normalizePath(value) {
  return String(value).replaceAll("\\", "/");
}

function isInsideDirectory(filename, directory) {
  const normalizedFile = normalizePath(filename);
  const normalizedDirectory = normalizePath(directory).replace(/^\/+/, "").replace(/\/+$/, "");
  if (!normalizedDirectory) return false;
  if (normalizedFile.startsWith(normalizedDirectory + "/")) return true;
  return normalizedFile.includes("/" + normalizedDirectory + "/");
}

function readOptions(context) {
  const options = context.options;
  if (!options) {
    return { allow: [], uiDirectory: UI_DIRECTORY_DEFAULT };
  }
  if (options.length === 0) {
    return { allow: [], uiDirectory: UI_DIRECTORY_DEFAULT };
  }
  const first = options[0];
  if (!first) {
    return { allow: [], uiDirectory: UI_DIRECTORY_DEFAULT };
  }
  const allow = Array.isArray(first.allow) ? first.allow : [];
  const uiDirectory = typeof first.uiDirectory === "string" ? first.uiDirectory : UI_DIRECTORY_DEFAULT;
  return { allow, uiDirectory };
}

export const uiLibraryPolicy = {
  meta: {
    type: "problem",
    docs: {
      description: "Only shadcn/ui and Stealth UI components may provide UI, imported from the local components/ui directory.",
    },
    schema: [
      {
        type: "object",
        properties: {
          allow: { type: "array", items: { type: "string" } },
          uiDirectory: { type: "string" },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      bannedUi:
        "`{{source}}` is banned. Use shadcn/ui components from `{{uiDirectory}}/*`; for complex components, copy the Stealth UI component into `{{uiDirectory}}/*` with `npx shadcn@latest add @stealth/<name>`.",
      bannedPrimitive:
        "`{{source}}` may only be imported inside `{{uiDirectory}}` (shadcn/Stealth UI component source). App code must import from `{{uiDirectory}}/*` instead.",
      cliImport: "`shadcn` is a CLI, not a runtime import. Import components from `{{uiDirectory}}/*`.",
      registryImport:
        "`{{source}}` is a shadcn registry alias, not an import. Add it with `npx shadcn@latest add {{source}}` and import from `{{uiDirectory}}/*`.",
    },
  },
  createOnce(context) {
    function reportSource(node) {
      if (!node) return;
      if (node.type !== "Literal") return;
      if (typeof node.value !== "string") return;
      const options = readOptions(context);
      const insideUi = isInsideDirectory(context.filename, options.uiDirectory);
      const source = node.value;
      if (matchesAny(source, options.allow)) return;
      if (matchesPattern(source, "shadcn")) {
        context.report({
          node,
          messageId: "cliImport",
          data: { source, uiDirectory: options.uiDirectory },
        });
        return;
      }
      if (matchesAny(source, REGISTRY_ONLY_PACKAGES)) {
        context.report({
          node,
          messageId: "registryImport",
          data: { source, uiDirectory: options.uiDirectory },
        });
        return;
      }
      if (matchesAny(source, GLOBAL_BANNED_PACKAGES)) {
        context.report({
          node,
          messageId: "bannedUi",
          data: { source, uiDirectory: options.uiDirectory },
        });
        return;
      }
      if (insideUi) return;
      if (matchesAny(source, APP_ONLY_BANNED_PACKAGES)) {
        context.report({
          node,
          messageId: "bannedPrimitive",
          data: { source, uiDirectory: options.uiDirectory },
        });
      }
    }

    return {
      ImportDeclaration(node) {
        reportSource(node.source);
      },
      ExportNamedDeclaration(node) {
        reportSource(node.source);
      },
      ExportAllDeclaration(node) {
        reportSource(node.source);
      },
      ImportExpression(node) {
        reportSource(node.source);
      },
      CallExpression(node) {
        if (node.callee.type !== "Identifier") return;
        if (node.callee.name !== "require") return;
        if (node.arguments.length === 0) return;
        reportSource(node.arguments[0]);
      },
    };
  },
};
