/**
 * One-repo analysis: normalize manifests, then run the UI/API/org detectors.
 *
 * Input manifest values may be parsed objects (package.json) or raw text
 * (pyproject.toml, go.mod, requirements.txt, ...). Keyword detectors search
 * the joined text, so Python/Go/Clojure repos are covered too.
 */
import { detectUi } from "./detect-ui.mjs";
import { detectApi } from "./detect-api.mjs";
import { detectOrg } from "./detect-org.mjs";

export function collectDeps(manifests = {}) {
  const deps = {};
  const texts = [];
  for (const [file, value] of Object.entries(manifests)) {
    if (!value) continue;
    if (typeof value === "object") {
      for (const field of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) {
        if (value[field] && typeof value[field] === "object") Object.assign(deps, value[field]);
      }
      texts.push(JSON.stringify(value).slice(0, 200000));
    } else {
      texts.push(`${file}\n${String(value).slice(0, 200000)}`);
    }
  }
  return { deps, keywordText: texts.join("\n") };
}

export function analyzeRepo({ meta = {}, paths = [], manifests = {}, readme = "", treeTruncated = false, synthetic = false }) {
  const { deps, keywordText } = collectDeps(manifests);
  const rootPackage = manifests["package.json"];
  const ui = detectUi({ paths, deps, keywordText });
  const api = detectApi({ paths, deps, keywordText });
  const org = detectOrg({
    paths,
    deps,
    keywordText,
    readme,
    meta,
    hasWorkspaces: Boolean(rootPackage && typeof rootPackage === "object" && rootPackage.workspaces),
  });
  return {
    repo: {
      slug: meta.slug ?? "(unknown)",
      name: meta.name ?? "",
      description: meta.description ?? "",
      stars: meta.stars ?? null,
      forks: meta.forks ?? null,
      license: meta.license ?? null,
      language: meta.language ?? null,
      homepage: meta.homepage ?? null,
      topics: meta.topics ?? [],
      pushedAt: meta.pushedAt ?? null,
      htmlUrl: meta.htmlUrl ?? null,
      why: meta.why ?? null,
      synthetic: Boolean(synthetic),
    },
    tree: { fileCount: paths.length, truncated: Boolean(treeTruncated) },
    ui,
    api,
    org,
  };
}
