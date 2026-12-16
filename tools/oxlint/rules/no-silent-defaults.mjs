import { createNameVisitors, findBannedTerm, nameOf } from "../shared/names.mjs";

const BANNED_TERMS = new Set(["fallback", "fallbacks"]);

const COMPARISON_OPERATORS = new Set(["==", "===", "!=", "!=="]);
const LOGICAL_ASSIGNMENT_OPERATORS = new Set(["||=", "??="]);

function isNullishOperand(node) {
  if (!node) return false;
  if (node.type === "Literal") return node.value === null;
  if (node.type === "Identifier") return node.name === "undefined";
  if (node.type === "UnaryExpression") return node.operator === "void";
  return false;
}

function isAbsenceTest(test) {
  if (!test) return false;
  if (test.type === "UnaryExpression") return test.operator === "!";
  if (test.type !== "BinaryExpression") return false;
  if (!COMPARISON_OPERATORS.has(test.operator)) return false;
  if (isNullishOperand(test.left)) return true;
  if (isNullishOperand(test.right)) return true;
  if (test.left.type === "UnaryExpression" && test.left.operator === "typeof") {
    if (test.right.type === "Literal" && test.right.value === "undefined") return true;
  }
  if (test.right.type === "UnaryExpression" && test.right.operator === "typeof") {
    if (test.left.type === "Literal" && test.left.value === "undefined") return true;
  }
  return false;
}

function isBooleanPosition(node) {
  let current = node;
  let parent = current.parent;
  while (parent) {
    if (parent.type === "LogicalExpression") {
      if (parent.operator === "??") return false;
      current = parent;
      parent = parent.parent;
      continue;
    }
    if (parent.type === "UnaryExpression") return parent.operator === "!";
    if (parent.type === "IfStatement") return parent.test === current;
    if (parent.type === "WhileStatement") return parent.test === current;
    if (parent.type === "DoWhileStatement") return parent.test === current;
    if (parent.type === "ForStatement") return parent.test === current;
    if (parent.type === "ConditionalExpression") return parent.test === current;
    return false;
  }
  return false;
}

function isSameOperatorChild(node) {
  const parent = node.parent;
  if (!parent) return false;
  if (parent.type !== "LogicalExpression") return false;
  return parent.operator === node.operator;
}

function isDefaultValue(argument) {
  if (!argument) return true;
  if (argument.type === "Literal") return true;
  if (argument.type === "Identifier") return argument.name === "undefined";
  if (argument.type === "ArrayExpression") return true;
  if (argument.type === "ObjectExpression") return true;
  if (argument.type === "TemplateLiteral") return true;
  if (argument.type === "UnaryExpression") return argument.operator === "void";
  return false;
}

export const noSilentDefaults = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow fallback values, silent defaults, and swallowed errors.",
    },
    schema: [],
    messages: {
      forbiddenName: "Fallback code is banned: `{{name}}` contains `{{term}}`.",
      nullishDefault: "`??` silently substitutes a default. Fail loudly or handle absence explicitly.",
      orDefault: "`||` as a value fallback silently substitutes a default. Fail loudly or handle absence explicitly.",
      logicalAssignment: "`{{operator}}` is a fallback assignment. Fail loudly or handle absence explicitly.",
      defaultValue: "Default values are fallbacks. Require the value or fail when it is missing.",
      emptyCatch: "Empty catch blocks swallow errors. Rethrow or handle the failure explicitly.",
      catchDefault: "Catch blocks must not return fallback values. Rethrow or handle the failure explicitly.",
      conditionalDefault: "Nullish ternaries are fallbacks. Fail loudly or handle absence explicitly.",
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
        messageId: "forbiddenName",
        data: { name, term },
      });
    }

    const names = createNameVisitors(reportName);

    return {
      ...names,
      AssignmentExpression(node) {
        names.AssignmentExpression(node);
        if (!LOGICAL_ASSIGNMENT_OPERATORS.has(node.operator)) return;
        context.report({
          node,
          messageId: "logicalAssignment",
          data: { operator: node.operator },
        });
      },
      LogicalExpression(node) {
        if (node.operator === "??") {
          if (isSameOperatorChild(node)) return;
          context.report({ node, messageId: "nullishDefault" });
          return;
        }
        if (node.operator !== "||") return;
        if (isBooleanPosition(node)) return;
        if (isSameOperatorChild(node)) return;
        context.report({ node, messageId: "orDefault" });
      },
      AssignmentPattern(node) {
        context.report({ node, messageId: "defaultValue" });
      },
      CatchClause(node) {
        const statements = node.body.body;
        if (statements.length === 0) {
          context.report({ node, messageId: "emptyCatch" });
          return;
        }
        let hasThrow = false;
        let hasDefaultReturn = false;
        for (const statement of statements) {
          if (statement.type === "ThrowStatement") hasThrow = true;
          if (statement.type === "ReturnStatement" && isDefaultValue(statement.argument)) {
            hasDefaultReturn = true;
          }
        }
        if (!hasThrow && hasDefaultReturn) {
          context.report({ node, messageId: "catchDefault" });
        }
      },
      ConditionalExpression(node) {
        if (!isAbsenceTest(node.test)) return;
        context.report({ node, messageId: "conditionalDefault" });
      },
    };
  },
};
