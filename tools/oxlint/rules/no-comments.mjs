function isWhitespace(value) {
  if (value === undefined) return true;
  if (value === "") return true;
  return /\s/.test(value);
}

export const noComments = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow every comment. Intent must live in code and names.",
    },
    fixable: "code",
    schema: [],
    messages: {
      comment: "Comments are banned. Express intent through code and names instead.",
    },
  },
  createOnce(context) {
    return {
      Program() {
        const sourceCode = context.sourceCode;
        const text = sourceCode.text;
        for (const comment of sourceCode.getAllComments()) {
          context.report({
            loc: comment.loc,
            messageId: "comment",
            fix(fixer) {
              const before = text[comment.range[0] - 1];
              const after = text[comment.range[1]];
              if (!isWhitespace(before) && !isWhitespace(after)) {
                return fixer.replaceTextRange(comment.range, " ");
              }
              return fixer.remove(comment);
            },
          });
        }
      },
    };
  },
};
