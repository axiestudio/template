export const noAppsDirectory = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow files under any apps/ directory. This repository uses app/ and is still in preparation.",
    },
    schema: [],
    messages: {
      forbidden: "The `apps/` directory is banned. Application code lives under `app/`; do not scaffold `apps/`.",
    },
  },
  createOnce(context) {
    return {
      Program(node) {
        const normalizedFile = String(context.filename).replaceAll("\\", "/");
        const normalizedCwd = String(context.cwd).replaceAll("\\", "/").replace(/\/+$/, "");
        let inspected = normalizedFile;
        if (normalizedFile.startsWith(normalizedCwd + "/")) {
          inspected = normalizedFile.slice(normalizedCwd.length + 1);
        }
        const segments = inspected.split("/");
        if (segments.includes("apps")) {
          context.report({ node, messageId: "forbidden" });
        }
      },
    };
  },
};
