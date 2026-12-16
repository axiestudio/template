import { analyzeRepo, collectDeps } from "./analyze-repo.mjs";
import { detectBehavior } from "./detect-behavior.mjs";

export function analyzeBehaviorRepo({
  meta,
  paths,
  manifests,
  readme,
  treeTruncated,
  synthetic,
  sources,
  filesRequested,
}) {
  const base = analyzeRepo({
    meta,
    paths,
    manifests,
    readme,
    treeTruncated,
    synthetic,
  });
  const { deps } = collectDeps(manifests);
  const behavior = detectBehavior({ paths, deps, sources });
  return {
    ...base,
    behavior: {
      ...behavior,
      stats: {
        ...behavior.stats,
        filesRequested,
        filesFetched: Object.keys(sources).length,
      },
    },
  };
}
