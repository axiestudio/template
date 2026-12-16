import { createNameVisitors, findBannedTerm, nameOf } from "../shared/names.mjs";

const BANNED_TERMS = new Set([
  "legacy",
  "legacies",
  "deprecated",
  "deprecation",
  "deprecations",
  "backcompat",
  "backwardcompat",
  "backwardscompat",
  "compat",
  "compats",
  "compatibilities",
  "compatibility",
  "compatible",
  "shim",
  "shims",
  "shimmed",
  "shimming",
  "polyfill",
  "polyfills",
  "polyfilled",
  "polyfilling",
]);

const TAG_PATTERN = /@deprecated\b/;

export const noStaleApi = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow backward-compatibility code, aliases, shims, polyfills, and @deprecated markers.",
    },
    schema: [],
    messages: {
      forbiddenTag: "@deprecated markers are banned. Delete the old API instead of keeping a backward-compatibility path.",
      bannedName: "Backward-compatibility code is banned: `{{name}}` contains `{{term}}`.",
      bannedSource: "Backward-compatibility modules are banned: `{{source}}` contains `{{term}}`.",
    },
  },
  createOnce(context) {
    function reportName(node) {
      const name = nameOf(node);
      if (!name) return;
      const term = findBannedTerm(name, BANNED_TERMS);
      if (!term) return;
      context.report({
        node,
        messageId: "bannedName",
        data: { name, term },
      });
    }

    function reportSource(node) {
      if (!node) return;
      if (node.type !== "Literal") return;
      if (typeof node.value !== "string") return;
      const source = node.value;
      const term = findBannedTerm(source, BANNED_TERMS);
      if (!term) return;
      context.report({
        node,
        messageId: "bannedSource",
        data: { source, term },
      });
    }

    const names = createNameVisitors(reportName);

    return {
      ...names,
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
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (!TAG_PATTERN.test(comment.value)) continue;
          context.report({
            loc: comment.loc,
            messageId: "forbiddenTag",
          });
        }
      },
    };
  },
};
