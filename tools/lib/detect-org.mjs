/**
 * Organization heuristics — "ultra organization" scored transparently.
 * Score is out of 100 with a per-area breakdown; every point traces to a
 * file that exists in the tree (or a manifest keyword).
 */

function has(paths, re) {
  return paths.some((p) => re.test(p));
}
function first(paths, re) {
  return paths.find((p) => re.test(p)) ?? null;
}
function count(paths, re) {
  return paths.filter((p) => re.test(p)).length;
}

export function detectOrg({ paths = [], deps = {}, keywordText = "", readme = "", meta = {}, hasWorkspaces = false }) {
  const breakdown = {
    layout: { score: 0, max: 20, evidence: [] },
    tooling: { score: 0, max: 20, evidence: [] },
    quality: { score: 0, max: 25, evidence: [] },
    docs: { score: 0, max: 20, evidence: [] },
    hygiene: { score: 0, max: 15, evidence: [] },
  };
  const award = (area, points, evidence) => {
    breakdown[area].score += points;
    if (evidence) breakdown[area].evidence.push(evidence);
  };

  const topLevel = [...new Set(paths.filter((p) => p.includes("/")).map((p) => p.split("/")[0]).filter(Boolean))].sort();
  const maxDepth = paths.reduce((m, p) => Math.max(m, p.split("/").length), 0);
  const signals = [];

  // --- Layout (20)
  if (has(paths, /(^|\/)src\//) || has(paths, /(^|\/)app\//)) award("layout", 8, first(paths, /(^|\/)src\//) ?? first(paths, /app\//));
  if (has(paths, /(^|\/)apps\//) || has(paths, /(^|\/)packages\//)) award("layout", 4, first(paths, /(^|\/)(apps|packages)\//));
  if (has(paths, /components?\//) && has(paths, /(pages?|routes?|views?|features?|screens?)\//)) award("layout", 4, first(paths, /components?\//));
  else if (has(paths, /components?\//) || has(paths, /(pages?|features?)\//)) award("layout", 2, first(paths, /components?\//) ?? first(paths, /(pages?|features?)\//));
  if (maxDepth > 0 && maxDepth <= 9) award("layout", 2, `max depth ${maxDepth}`);
  if (has(paths, /^package\.json$/) || has(paths, /^pyproject\.toml$/) || has(paths, /^go\.mod$/) || has(paths, /^composer\.json$/) || has(paths, /^pom\.xml$/)) {
    award("layout", 2, first(paths, /^(package\.json|pyproject\.toml|go\.mod)$/));
  }

  // --- Tooling (20)
  const lock = first(paths, /(pnpm-lock\.yaml|yarn\.lock|package-lock\.json|bun\.lock|poetry\.lock|uv\.lock|Cargo\.lock|Gemfile\.lock|composer\.lock)$/);
  if (lock) award("tooling", 6, lock);
  const monorepoMarkers = [
    ["pnpm-workspace.yaml", "pnpm workspace"],
    ["turbo.json", "Turborepo"],
    ["nx.json", "Nx"],
    ["lerna.json", "Lerna"],
    ["rush.json", "Rush"],
  ];
  let monorepo = null;
  for (const [file, label] of monorepoMarkers) {
    if (paths.includes(file)) {
      monorepo = { name: label, evidence: file };
      break;
    }
  }
  if (!monorepo && hasWorkspaces) monorepo = { name: "npm/yarn workspaces", evidence: "package.json:workspaces" };
  if (monorepo) {
    award("tooling", 4, monorepo.evidence);
    signals.push(`Monorepo (${monorepo.name})`);
  }
  const lintConfigs = count(paths, /(^|\/)(\.eslintrc.*|eslint\.config\..*|\.prettierrc.*|prettier\.config\..*|\.editorconfig|ruff\.toml|pyproject\.toml)$/);
  if (lintConfigs >= 2) award("tooling", 5, first(paths, /eslint|prettier|editorconfig/i));
  else if (lintConfigs === 1) award("tooling", 2, first(paths, /eslint|prettier|editorconfig/i));
  if (has(paths, /(^|\/)tsconfig.*\.json$/)) award("tooling", 3, first(paths, /tsconfig.*\.json$/));
  if (has(paths, /\.env\.example$/) || has(paths, /\.env\.sample$/)) award("tooling", 2, first(paths, /\.env\.(example|sample)$/));

  const packageManager = lock
    ? lock.includes("pnpm") ? "pnpm" : lock.includes("yarn") ? "yarn" : lock.includes("bun") ? "bun" : lock.includes("package-lock") ? "npm" : "other (see lockfile)"
    : null;
  if (packageManager) signals.push(`Package manager: ${packageManager}`);

  // --- Quality (25)
  const testFiles = count(paths, /(\.(test|spec)\.(ts|tsx|js|jsx|py|go|rb)$|_test\.go$|test_[^/]*\.py$)/);
  const testDirs = has(paths, /(^|\/)(tests?|__tests__|spec)\//);
  if (testFiles >= 10) award("quality", 8, `${testFiles} test files`);
  else if (testFiles >= 1) award("quality", 4, `${testFiles} test files`);
  if (testDirs) award("quality", 4, first(paths, /(^|\/)(tests?|__tests__|spec)\//));
  const testRunner = Object.keys(deps).find((d) => /^(vitest|jest|@testing-library\/|playwright|cypress|mocha|ava|pytest|rspec)$/.test(d) || d.includes("testing-library") || d.startsWith("@playwright/"));
  if (testRunner) award("quality", 5, `dep: ${testRunner}`);
  const workflows = paths.filter((p) => /^\.github\/workflows\//.test(p));
  if (workflows.length >= 2) award("quality", 8, `${workflows.length} workflows, e.g. ${workflows[0]}`);
  else if (workflows.length === 1) award("quality", 4, workflows[0]);
  if (testFiles > 0) signals.push(testFiles >= 10 ? "Tests present (10+ files)" : "Tests present");

  // --- Docs (20)
  const readmePath = first(paths, /^README(\..*)?$/i);
  const readmeLen = readme.length;
  const readmeSections = (readme.match(/^#{1,3}\s+/gm) ?? []).length;
  if (readmePath) award("docs", 4, readmePath);
  if (readmeLen >= 2000) award("docs", 4, `README ${readmeLen} chars`);
  else if (readmeLen >= 500) award("docs", 2, `README ${readmeLen} chars`);
  if (readmeSections >= 4) award("docs", 2, `${readmeSections} README headings`);
  if (has(paths, /(^|\/)docs?\//)) award("docs", 5, first(paths, /(^|\/)docs?\//));
  for (const [re, label, pts] of [
    [/CONTRIBUTING/, "CONTRIBUTING guide", 2],
    [/CHANGELOG/, "CHANGELOG", 1],
    [/CODE_OF_CONDUCT/, "Code of conduct", 1],
    [/SECURITY/, "Security policy", 1],
  ]) {
    if (has(paths, re)) award("docs", pts, first(paths, re));
  }

  // --- Hygiene (15)
  if (has(paths, /(^|\/)LICENSE(\..*)?$/i) || meta.license) award("hygiene", 5, first(paths, /LICENSE/i) ?? `license: ${meta.license}`);
  if (has(paths, /(^|\/)\.gitignore$/)) award("hygiene", 4, ".gitignore");
  if (has(paths, /^\.github\/(ISSUE_TEMPLATE|PULL_REQUEST_TEMPLATE)/)) award("hygiene", 3, first(paths, /^\.github\/(ISSUE_TEMPLATE|PULL_REQUEST_TEMPLATE)/));
  if (meta.homepage) award("hygiene", 2, `homepage: ${meta.homepage}`);
  if ((meta.topics ?? []).length >= 3) award("hygiene", 1, `topics: ${(meta.topics ?? []).slice(0, 5).join(", ")}`);

  const score = Object.values(breakdown).reduce((s, b) => s + b.score, 0);
  if (score >= 75) signals.push("Highly organized (score ≥75)");
  else if (score >= 50) signals.push("Well organized (score ≥50)");

  return {
    score,
    breakdown,
    signals,
    topLevel,
    maxDepth,
    fileCount: paths.length,
    packageManager,
    monorepo,
    ci: { workflows: workflows.length, examples: workflows.slice(0, 3) },
    tests: { testFiles, hasTestDir: testDirs, runner: testRunner ?? null },
    docs: { readme: readmePath ?? null, readmeChars: readmeLen, readmeHeadings: readmeSections },
  };
}
