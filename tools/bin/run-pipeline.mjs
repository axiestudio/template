#!/usr/bin/env node
/**
 * Corbi dashboard benchmark pipeline.
 *
 *   node tools/bin/run-pipeline.mjs [--limit 10] [--source both|curated|discover]
 *                                   [--out tools/reports] [--offline] [--no-cache]
 *
 * Stages: discover top-starred dashboards -> fetch repo/tree/manifests ->
 * UI + API + organization heuristics -> Markdown + JSON report with a
 * Jakob's Law synthesis (majority pattern = Corbi default).
 *
 * Auth (optional): set GITHUB_TOKEN/GH_TOKEN. Without it, GitHub allows
 * ~60 core + 10 search requests/hour per IP; results are cached under
 * tools/.cache/github so repeat runs are quota-free.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getRepo, getTree, getRawText } from "../lib/github.mjs";
import { loadJson, discoverCandidates } from "../lib/discover.mjs";
import { analyzeRepo } from "../lib/analyze-repo.mjs";
import { buildMarkdown, buildJsonOutput, topDefaults } from "../lib/report.mjs";

const toolsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(toolsRoot, "..");

function parseArgs(argv) {
  const args = { limit: 10, source: "both", out: path.join(toolsRoot, "reports"), offline: false, noCache: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--offline") args.offline = true;
    else if (a === "--no-cache") args.noCache = true;
    else if (a === "--limit") args.limit = Math.max(1, parseInt(argv[++i] ?? "10", 10) || 10);
    else if (a === "--source") args.source = (argv[++i] ?? "both").toLowerCase();
    else if (a === "--out") args.out = path.resolve(argv[++i] ?? args.out);
    else if (a.startsWith("--limit=")) args.limit = Math.max(1, parseInt(a.slice(8), 10) || 10);
    else if (a.startsWith("--source=")) args.source = a.slice(9).toLowerCase();
    else if (a.startsWith("--out=")) args.out = path.resolve(a.slice(6));
    else throw new Error(`Unknown argument: ${a} (see --help)`);
  }
  if (!["both", "curated", "discover"].includes(args.source)) throw new Error(`--source must be both|curated|discover, got "${args.source}"`);
  return args;
}

const HELP = `Usage: node tools/bin/run-pipeline.mjs [options]

  --limit N        Repos to analyze (default 10)
  --source MODE    both | curated | discover (default both)
  --out DIR        Report directory (default tools/reports)
  --offline        No network: analyze the synthetic sample fixture only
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

async function analyzeLiveRepo(candidate, opts, errors) {
  const meta = await getRepo(candidate.slug, opts);
  meta.why = candidate.why;
  const { paths, truncated } = await getTree(candidate.slug, meta.defaultBranch, opts);

  // Root manifests present in the tree + up to 4 nested package.json files.
  const wanted = MANIFEST_CANDIDATES.filter((f) => paths.includes(f));
  const nestedPackages = paths
    .filter((p) => /(^|\/)package\.json$/.test(p) && p !== "package.json")
    .sort((a, b) => a.length - b.length)
    .slice(0, 4);
  const manifests = {};
  for (const file of [...wanted, ...nestedPackages]) {
    try {
      const text = await getRawText(candidate.slug, meta.defaultBranch, file, opts);
      if (text == null) continue;
      manifests[file] = file.endsWith(".json") ? safeJson(text) ?? text : text;
    } catch (err) {
      errors.push({ phase: `manifest:${candidate.slug}:${file}`, message: err.message });
    }
  }

  let readme = "";
  const readmePath = paths.find((p) => /^README(\..*)?$/i.test(p));
  if (readmePath) {
    try {
      readme = (await getRawText(candidate.slug, meta.defaultBranch, readmePath, opts)) ?? "";
    } catch (err) {
      errors.push({ phase: `readme:${candidate.slug}`, message: err.message });
    }
  }

  return analyzeRepo({ meta, paths, manifests, readme, treeTruncated: truncated });
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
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
    method.push("OFFLINE synthetic sample (tools/fixtures/sample-repo.json) — not live evidence. Re-run without --offline for real data.");
    const fixture = JSON.parse(await readFile(path.join(toolsRoot, "fixtures", "sample-repo.json"), "utf8"));
    analyses = [
      analyzeRepo({
        meta: { ...fixture.meta, why: ["synthetic fixture"] },
        paths: fixture.paths,
        manifests: fixture.manifests,
        readme: fixture.readme,
        synthetic: true,
      }),
    ];
  } else {
    const opts = { cacheDir: path.join(toolsRoot, ".cache", "github"), noCache: args.noCache };
    const queries = await loadJson(path.join(toolsRoot, "config", "queries.json"));
    const curated = await loadJson(path.join(toolsRoot, "config", "curated.json"));

    let { candidates, errors: discoverErrors } = await discoverCandidates({
      queries,
      curated,
      limit: args.limit,
      source: args.source,
      ...opts,
    });
    errors.push(...discoverErrors);
    if (discoverErrors.length) method.push(`Discovery warnings: ${discoverErrors.map((e) => e.phase).join(", ")} (see Errors).`);
    method.push(`Source: ${args.source}; limit: ${args.limit}; candidates: ${candidates.map((c) => c.slug).join(", ")}.`);

    for (const candidate of candidates) {
      try {
        const analysis = await analyzeLiveRepo(candidate, opts, errors);
        analyses.push(analysis);
        console.error(`✓ ${candidate.slug} — org ${analysis.org.score}/100, UI: ${analysis.ui.frameworks.map((f) => f.name).join("/") || "?"}`);
      } catch (err) {
        errors.push({ phase: `repo:${candidate.slug}`, message: err.message });
        console.error(`✗ ${candidate.slug}: ${err.message}`);
      }
    }
    method.push("Live GitHub API: repo metadata, recursive tree, root (+ nested) manifests, README. Detectors are heuristic and evidence-citing.");
  }

  if (analyses.length === 0) {
    console.error("Pipeline produced no analyses. See errors above; try --source curated or set GITHUB_TOKEN.");
    return 1;
  }

  await mkdir(args.out, { recursive: true });
  const suffix = args.offline ? "offline-sample" : "dashboard-benchmark";
  const mdPath = path.join(args.out, `${dateStamp}-${suffix}.md`);
  const jsonPath = path.join(args.out, `${dateStamp}-${suffix}.json`);
  const markdown = buildMarkdown({ analyses, generatedAt, method, errors });
  const json = buildJsonOutput({ analyses, generatedAt, method, errors });
  await writeFile(mdPath, markdown, "utf8");
  await writeFile(jsonPath, `${JSON.stringify(json, null, 2)}\n`, "utf8");

  const defaults = topDefaults(analyses);
  console.log(`\nAnalyzed ${analyses.length} repo(s). Reports:`);
  console.log(`  ${path.relative(repoRoot, mdPath)}`);
  console.log(`  ${path.relative(repoRoot, jsonPath)}`);
  console.log(`\nJakob's Law defaults (≥50% adoption): ${defaults.length ? defaults.map((d) => `${d.category}: ${d.name} (${d.pct}%)`).join("; ") : "none in this sample — see report"}`);
  return 0;
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(err.stack ?? err.message);
    process.exit(1);
  },
);
