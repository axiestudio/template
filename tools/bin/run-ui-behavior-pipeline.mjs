#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getRepo, getTree, getRawText } from "../lib/github.mjs";
import { loadJson, discoverCandidates } from "../lib/discover.mjs";
import { analyzeBehaviorRepo } from "../lib/analyze-behavior.mjs";
import { selectBehaviorFiles } from "../lib/detect-behavior.mjs";
import { buildBehaviorMarkdown, buildBehaviorJson, topBehaviorDefaults } from "../lib/behavior-report.mjs";

const toolsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(toolsRoot, "..");

function parseArgs(argv) {
  const args = { limit: 10, source: "both", out: path.join(toolsRoot, "reports"), offline: false, noCache: false, files: 28, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") args.help = true;
    else if (arg === "--offline") args.offline = true;
    else if (arg === "--no-cache") args.noCache = true;
    else if (arg === "--limit") args.limit = Math.max(1, parseInt(argv[++i], 10) || 10);
    else if (arg === "--source") args.source = String(argv[++i]).toLowerCase();
    else if (arg === "--out") args.out = path.resolve(argv[++i]);
    else if (arg === "--files") args.files = Math.max(1, parseInt(argv[++i], 10) || 28);
    else if (arg.startsWith("--limit=")) args.limit = Math.max(1, parseInt(arg.slice(8), 10) || 10);
    else if (arg.startsWith("--source=")) args.source = arg.slice(9).toLowerCase();
    else if (arg.startsWith("--out=")) args.out = path.resolve(arg.slice(6));
    else if (arg.startsWith("--files=")) args.files = Math.max(1, parseInt(arg.slice(8), 10) || 28);
    else throw new Error(`Unknown argument: ${arg} (see --help)`);
  }
  if (!["both", "curated", "discover"].includes(args.source)) {
    throw new Error(`--source must be both|curated|discover, got "${args.source}"`);
  }
  return args;
}

const HELP = `Usage: node tools/bin/run-ui-behavior-pipeline.mjs [options]

  --limit N        Repos to analyze (default 10)
  --source MODE    both | curated | discover (default both)
  --files N        Behavior source files to fetch per repo (default 28)
  --out DIR        Report directory (default tools/reports)
  --offline        No network: analyze the synthetic behavior fixture only
  --no-cache       Ignore tools/.cache/github and refetch
  --help           Show this help

Env: GITHUB_TOKEN or GH_TOKEN raises GitHub API limits. Never commit a token.
`;

const MANIFEST_CANDIDATES = [
  "package.json",
  "pnpm-workspace.yaml",
  "turbo.json",
  "nx.json",
  "pyproject.toml",
  "requirements.txt",
  "Pipfile",
  "go.mod",
  "composer.json",
  "pom.xml",
  "build.gradle",
  "Gemfile",
  "Cargo.toml",
];

const NON_PRODUCT_PACKAGE_DIR = /(^|\/)(docs?|examples?|e2e|tests?|fixtures?|storybook|playwright|cypress|scripts)\//i;

function nestedPackageRank(filePath) {
  if (/(frontend|web|ui|client|design-system|grafana-ui)/i.test(filePath)) return 0;
  return 1;
}

async function fetchManifests(slug, branch, paths, opts, errors) {
  const manifests = {};
  const wanted = MANIFEST_CANDIDATES.filter((name) => {
    if (name === "package.json") return false;
    return paths.includes(name);
  });
  const nestedPackages = paths
    .filter((filePath) => /(^|\/)package\.json$/.test(filePath) && filePath !== "package.json" && !NON_PRODUCT_PACKAGE_DIR.test(filePath))
    .sort((a, b) => nestedPackageRank(a) - nestedPackageRank(b) || a.length - b.length || a.localeCompare(b))
    .slice(0, 5);
  const files = new Set();
  if (paths.includes("package.json")) files.add("package.json");
  for (const name of wanted) files.add(name);
  for (const name of nestedPackages) files.add(name);
  for (const file of files) {
    try {
      const text = await getRawText(slug, branch, file, opts);
      if (text === null) continue;
      if (file.endsWith(".json")) {
        try {
          manifests[file] = JSON.parse(text);
        } catch (err) {
          errors.push({ phase: `manifest-parse:${slug}:${file}`, message: err.message });
        }
      } else {
        manifests[file] = text;
      }
    } catch (err) {
      errors.push({ phase: `manifest:${slug}:${file}`, message: err.message });
    }
  }
  return manifests;
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function run() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index], index);
    }
  }
  const workers = [];
  for (let i = 0; i < Math.min(limit, items.length); i += 1) workers.push(run());
  await Promise.all(workers);
  return results;
}

async function fetchBehaviorSources(slug, branch, files, opts, errors) {
  const sources = {};
  await mapLimit(files, 6, async (file) => {
    try {
      const text = await getRawText(slug, branch, file, opts);
      if (text !== null) sources[file] = text;
    } catch (err) {
      errors.push({ phase: `source:${slug}:${file}`, message: err.message });
    }
  });
  return sources;
}

async function analyzeLiveRepo(candidate, opts, filesLimit, errors) {
  const meta = await getRepo(candidate.slug, opts);
  meta.why = candidate.why;
  const { paths, truncated } = await getTree(candidate.slug, meta.defaultBranch, opts);
  const manifests = await fetchManifests(candidate.slug, meta.defaultBranch, paths, opts, errors);

  let readme = "";
  const readmePath = paths.find((filePath) => /^README(\..*)?$/i.test(filePath));
  if (readmePath) {
    try {
      const text = await getRawText(candidate.slug, meta.defaultBranch, readmePath, opts);
      if (text !== null) readme = text;
    } catch (err) {
      errors.push({ phase: `readme:${candidate.slug}`, message: err.message });
    }
  }

  const wantedFiles = selectBehaviorFiles(paths, filesLimit);
  const sources = await fetchBehaviorSources(candidate.slug, meta.defaultBranch, wantedFiles, opts, errors);
  return analyzeBehaviorRepo({
    meta,
    paths,
    manifests,
    readme,
    treeTruncated: truncated,
    synthetic: false,
    sources,
    filesRequested: wantedFiles.length,
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(HELP);
    return 0;
  }

  const generatedAt = new Date().toISOString();
  const dateStamp = generatedAt.slice(0, 10);
  const method = [];
  const errors = [];
  let analyses = [];

  if (args.offline) {
    method.push("OFFLINE synthetic sample (tools/fixtures/sample-behavior-repo.json) — mechanics only, not live evidence. Re-run without --offline for real data.");
    const fixture = JSON.parse(await readFile(path.join(toolsRoot, "fixtures", "sample-behavior-repo.json"), "utf8"));
    const sources = fixture.sources;
    analyses = [
      analyzeBehaviorRepo({
        meta: { ...fixture.meta, why: ["synthetic fixture"] },
        paths: fixture.paths,
        manifests: fixture.manifests,
        readme: fixture.readme,
        treeTruncated: false,
        synthetic: true,
        sources,
        filesRequested: Object.keys(sources).length,
      }),
    ];
  } else {
    const opts = { cacheDir: path.join(toolsRoot, ".cache", "github"), noCache: args.noCache };
    const queries = await loadJson(path.join(toolsRoot, "config", "queries.json"));
    const curated = await loadJson(path.join(toolsRoot, "config", "curated.json"));
    const discovered = await discoverCandidates({
      queries,
      curated,
      limit: args.limit,
      source: args.source,
      ...opts,
    });
    errors.push(...discovered.errors);
    if (discovered.errors.length > 0) {
      method.push(`Discovery warnings: ${discovered.errors.map((entry) => entry.phase).join(", ")} (see Errors).`);
    }
    method.push(`Source: ${args.source}; limit: ${args.limit}; candidates: ${discovered.candidates.map((entry) => entry.slug).join(", ")}.`);
    method.push(`Per repo: repo metadata, recursive tree, root + nested manifests, README, and up to ${args.files} behavior-prioritized UI source files fetched raw and cached under tools/.cache/github.`);
    method.push("Detectors read dependency manifests, UI path names, and fetched source content. Every behavior finding cites a dependency, path, or source match.");

    for (const candidate of discovered.candidates) {
      try {
        const analysis = await analyzeLiveRepo(candidate, opts, args.files, errors);
        analyses.push(analysis);
        const stats = analysis.behavior.stats;
        console.error(`✓ ${candidate.slug} — ${analysis.behavior.behaviors.length} behaviors, ${stats.filesFetched}/${stats.filesRequested} source files`);
      } catch (err) {
        errors.push({ phase: `repo:${candidate.slug}`, message: err.message });
        console.error(`✗ ${candidate.slug}: ${err.message}`);
      }
    }
  }

  if (analyses.length === 0) {
    console.error("Pipeline produced no analyses. See errors above; try --source curated or set GITHUB_TOKEN.");
    return 1;
  }

  await mkdir(args.out, { recursive: true });
  const suffix = args.offline ? "ui-behavior-offline-sample" : "ui-behavior-benchmark";
  const mdPath = path.join(args.out, `${dateStamp}-${suffix}.md`);
  const jsonPath = path.join(args.out, `${dateStamp}-${suffix}.json`);
  const markdown = buildBehaviorMarkdown({ analyses, generatedAt, method, errors });
  const json = buildBehaviorJson({ analyses, generatedAt, method, errors });
  await writeFile(mdPath, markdown, "utf8");
  await writeFile(jsonPath, `${JSON.stringify(json, null, 2)}\n`, "utf8");

  const defaults = topBehaviorDefaults(analyses);
  console.log(`\nAnalyzed ${analyses.length} repo(s). Reports:`);
  console.log(`  ${path.relative(repoRoot, mdPath)}`);
  console.log(`  ${path.relative(repoRoot, jsonPath)}`);
  console.log(`\nLaws of UX defaults (>=50% adoption): ${defaults.length > 0 ? defaults.map((entry) => `${entry.lawTitle}: ${entry.name} (${entry.pct}%)`).join("; ") : args.offline ? "none in synthetic sample — see report" : "none in this sample — see report"}`);
  return 0;
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(err.stack ?? err.message);
    process.exit(1);
  },
);
