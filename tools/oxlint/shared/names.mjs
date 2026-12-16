const LOWER_UPPER = /([a-z0-9])([A-Z])/g;
const ACRONYM_WORD = /([A-Z]+)([A-Z][a-z])/g;
const NON_WORD = /[^A-Za-z0-9]+/;

export function splitWords(value) {
  const separated = String(value).replace(LOWER_UPPER, "$1 $2").replace(ACRONYM_WORD, "$1 $2");
  return separated
    .split(NON_WORD)
    .filter((word) => word.length > 0)
    .map((word) => word.toLowerCase());
}

export function findBannedTerm(value, terms) {
  for (const word of splitWords(value)) {
    if (terms.has(word)) return word;
  }
  return null;
}

export function nameOf(node) {
  if (node.type === "Identifier") return node.name;
  if (node.type === "PrivateIdentifier") return node.name;
  if (node.type === "Literal") return String(node.value);
  return "";
}

export function collectKeyNames(key, out) {
  if (!key) return out;
  if (key.type === "Identifier") {
    out.push(key);
    return out;
  }
  if (key.type === "PrivateIdentifier") {
    out.push(key);
    return out;
  }
  if (key.type === "Literal" && typeof key.value === "string") {
    out.push(key);
  }
  return out;
}

export function collectPatternNames(pattern, out) {
  if (!pattern) return out;
  if (pattern.type === "Identifier") {
    out.push(pattern);
    return out;
  }
  if (pattern.type === "ObjectPattern") {
    for (const property of pattern.properties) {
      if (property.type === "RestElement") {
        collectPatternNames(property.argument, out);
        continue;
      }
      if (!property.computed) collectKeyNames(property.key, out);
      collectPatternNames(property.value, out);
    }
    return out;
  }
  if (pattern.type === "ArrayPattern") {
    for (const element of pattern.elements) {
      collectPatternNames(element, out);
    }
    return out;
  }
  if (pattern.type === "RestElement") {
    collectPatternNames(pattern.argument, out);
    return out;
  }
  if (pattern.type === "AssignmentPattern") {
    collectPatternNames(pattern.left, out);
    return out;
  }
  if (pattern.type === "TSParameterProperty") {
    collectPatternNames(pattern.parameter, out);
  }
  return out;
}

function rangeKey(node) {
  if (Array.isArray(node.range)) return String(node.range[0]) + ":" + String(node.range[1]);
  if (typeof node.start === "number" && typeof node.end === "number") {
    return String(node.start) + ":" + String(node.end);
  }
  return null;
}

export function uniqueNameNodes(nodes) {
  const seen = new Set();
  const result = [];
  for (const node of nodes) {
    const key = rangeKey(node);
    if (key !== null) {
      if (seen.has(key)) continue;
      seen.add(key);
    }
    result.push(node);
  }
  return result;
}

export function createNameVisitors(callback) {
  function check(nodes) {
    for (const node of uniqueNameNodes(nodes)) callback(node);
  }

  function collectPatterns(patterns, out) {
    for (const pattern of patterns) {
      collectPatternNames(pattern, out);
    }
    return out;
  }

  return {
    VariableDeclarator(node) {
      check(collectPatternNames(node.id, []));
    },
    FunctionDeclaration(node) {
      const nodes = collectPatterns(node.params, []);
      if (node.id) nodes.push(node.id);
      check(nodes);
    },
    FunctionExpression(node) {
      const nodes = collectPatterns(node.params, []);
      if (node.id) nodes.push(node.id);
      check(nodes);
    },
    ArrowFunctionExpression(node) {
      check(collectPatterns(node.params, []));
    },
    ClassDeclaration(node) {
      if (node.id) check([node.id]);
    },
    ClassExpression(node) {
      if (node.id) check([node.id]);
    },
    Property(node) {
      if (node.parent && node.parent.type === "ObjectPattern") return;
      if (node.computed) return;
      check(collectKeyNames(node.key, []));
    },
    PropertyDefinition(node) {
      if (node.computed) return;
      check(collectKeyNames(node.key, []));
    },
    MethodDefinition(node) {
      if (node.computed) return;
      check(collectKeyNames(node.key, []));
    },
    ImportSpecifier(node) {
      const nodes = collectKeyNames(node.imported, []);
      if (node.local) nodes.push(node.local);
      check(nodes);
    },
    ImportDefaultSpecifier(node) {
      check([node.local]);
    },
    ImportNamespaceSpecifier(node) {
      check([node.local]);
    },
    ExportSpecifier(node) {
      const nodes = collectKeyNames(node.local, []);
      collectKeyNames(node.exported, nodes);
      check(nodes);
    },
    AssignmentExpression(node) {
      if (node.left.type === "ObjectPattern") {
        check(collectPatternNames(node.left, []));
        return;
      }
      if (node.left.type === "ArrayPattern") {
        check(collectPatternNames(node.left, []));
      }
    },
    TSInterfaceDeclaration(node) {
      check([node.id]);
    },
    TSTypeAliasDeclaration(node) {
      check([node.id]);
    },
    TSEnumDeclaration(node) {
      check([node.id]);
    },
    TSEnumMember(node) {
      check(collectKeyNames(node.id, []));
    },
    TSModuleDeclaration(node) {
      check(collectKeyNames(node.id, []));
    },
    TSPropertySignature(node) {
      if (node.computed) return;
      check(collectKeyNames(node.key, []));
    },
    TSMethodSignature(node) {
      if (node.computed) return;
      check(collectKeyNames(node.key, []));
    },
    TSDeclareFunction(node) {
      if (node.id) check([node.id]);
    },
    MemberExpression(node) {
      if (node.computed) return;
      check(collectKeyNames(node.property, []));
    },
  };
}
