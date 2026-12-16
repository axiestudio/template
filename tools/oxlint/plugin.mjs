import { noComments } from "./rules/no-comments.mjs";
import { noStaleApi } from "./rules/no-bc.mjs";
import { noSilentDefaults } from "./rules/no-silent-defaults.mjs";
import { uiLibraryPolicy } from "./rules/ui-policy.mjs";
import { noAppsDirectory } from "./rules/no-apps-dir.mjs";

export default {
  meta: {
    name: "corbi",
  },
  rules: {
    ["no-comments"]: noComments,
    ["no-backward-compat"]: noStaleApi,
    ["no-fallbacks"]: noSilentDefaults,
    ["ui-library-policy"]: uiLibraryPolicy,
    ["no-apps-directory"]: noAppsDirectory,
  },
};
