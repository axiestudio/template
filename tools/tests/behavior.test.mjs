import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LAWS, BEHAVIORS, LAW_BY_SLUG, LAW_SOURCE_URL } from "../lib/laws-of-ux.mjs";
import { detectBehavior, selectBehaviorFiles, isBehaviorSourcePath } from "../lib/detect-behavior.mjs";
import { analyzeBehaviorRepo } from "../lib/analyze-behavior.mjs";
import { aggregateBehaviors, buildBehaviorJson, buildBehaviorMarkdown, behaviorVerdict, topBehaviorDefaults } from "../lib/behavior-report.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(await readFile(path.join(here, "..", "fixtures", "sample-behavior-repo.json"), "utf8"));

const sample = (overrides = {}) => {
  const sources = overrides.sources ?? fixture.sources;
  return analyzeBehaviorRepo({
    meta: fixture.meta,
    paths: overrides.paths ?? fixture.paths,
    manifests: overrides.manifests ?? fixture.manifests,
    readme: fixture.readme,
    treeTruncated: false,
    synthetic: true,
    sources,
    filesRequested: Object.keys(sources).length,
  });
};

test("catalog: 30 laws with unique slugs, source URLs, and behavior prompts", () => {
  assert.equal(LAWS.length, 30);
  const slugs = new Set(LAWS.map((law) => law.slug));
  assert.equal(slugs.size, 30);
  for (const law of LAWS) {
    assert.ok(law.url.startsWith(LAW_SOURCE_URL), `${law.slug} url must point at laws-of-ux.com`);
    assert.ok(law.title.length > 0);
    assert.ok(law.summary.length > 0);
    assert.ok(law.behavior.length > 0);
  }
  assert.equal(LAW_BY_SLUG["law-of-pragnanz"].url, "https://lawsofux.com/law-of-pr%C3%A4gnanz/");
});

test("catalog: every behavior maps to a known law and has a unique id", () => {
  const ids = new Set();
  for (const behavior of BEHAVIORS) {
    assert.ok(LAW_BY_SLUG[behavior.law], `${behavior.id} references unknown law ${behavior.law}`);
    assert.ok(!ids.has(behavior.id), `duplicate behavior id ${behavior.id}`);
    ids.add(behavior.id);
    assert.ok(behavior.name.length > 0);
  }
  assert.ok(BEHAVIORS.length >= 35);
});

test("source selection excludes tests, e2e, docs, fixtures, declarations, and noise dirs", () => {
  assert.equal(isBehaviorSourcePath("src/components/Toast.tsx"), true);
  assert.equal(isBehaviorSourcePath("superset-frontend/src/components/Button.tsx"), true);
  assert.equal(isBehaviorSourcePath("e2e/shortcuts.spec.ts"), false);
  assert.equal(isBehaviorSourcePath("testdata/stepper/Wizard.tsx"), false);
  assert.equal(isBehaviorSourcePath("docs/empty-state.mdx"), false);
  assert.equal(isBehaviorSourcePath("src/components/tabs.test.tsx"), false);
  assert.equal(isBehaviorSourcePath("src/components/Toast.stories.tsx"), false);
  assert.equal(isBehaviorSourcePath("node_modules/pkg/index.js"), false);
  assert.equal(isBehaviorSourcePath("src/types.d.ts"), false);
  assert.equal(isBehaviorSourcePath("backend/main.go"), false);

  const selected = selectBehaviorFiles(fixture.paths, 6);
  assert.equal(selected.length, 6);
  for (const filePath of selected) assert.equal(isBehaviorSourcePath(filePath), true);
  assert.ok(selected.some((filePath) => /CommandPalette|Sidebar|OnboardingChecklist|EmptyState|ToastProvider|FormField/.test(filePath)));
  assert.throws(() => selectBehaviorFiles(fixture.paths, 0), RangeError);
  assert.throws(() => selectBehaviorFiles(fixture.paths, 2.5), RangeError);
});

test("detectors: fixture yields evidence-citing behaviors across multiple laws", () => {
  const analysis = sample();
  const ids = new Set(analysis.behavior.behaviors.map((item) => item.id));
  for (const expected of [
    "command-palette",
    "skeleton-loading",
    "toast-feedback",
    "empty-state",
    "inline-validation",
    "grouped-navigation",
    "active-nav-indicator",
    "onboarding-checklist",
    "primary-cta-variant",
    "design-tokens",
    "shared-component-variants",
    "pagination-virtualization",
    "progressive-disclosure",
    "icon-system",
    "motion-transitions",
    "input-normalization",
    "persisted-preferences",
    "skippable-onboarding",
  ]) {
    assert.ok(ids.has(expected), `expected ${expected} in fixture detection`);
  }
  for (const item of analysis.behavior.behaviors) {
    assert.ok(item.evidence.length > 0, `${item.id} has no evidence`);
    assert.ok(LAW_BY_SLUG[item.law], `${item.id} law missing`);
    assert.ok(["dependency", "path", "source"].includes(item.kind));
  }
  const palette = analysis.behavior.behaviors.find((item) => item.id === "command-palette");
  assert.equal(palette.evidence, "dep: cmdk");
  const tokens = analysis.behavior.behaviors.find((item) => item.id === "design-tokens");
  assert.match(tokens.evidence, /src\/theme\/tokens\.css/);
});

test("detectors: noise paths and noise source entries never trigger", () => {
  const analysis = sample();
  const ids = new Set(analysis.behavior.behaviors.map((item) => item.id));
  assert.ok(!ids.has("keyboard-shortcuts"), "e2e spec shortcut must not count");
  assert.ok(!ids.has("multi-step-wizard"), "testdata wizard must not count");
  const onlyNoise = detectBehavior({
    paths: ["e2e/CommandPalette.test.tsx", "testdata/Toast.tsx", "docs/EmptyState.mdx"],
    deps: {},
    sources: {
      "e2e/CommandPalette.test.tsx": "CommandDialog useHotkeys",
      "testdata/Toast.tsx": "toast('x') Skeleton EmptyState ProgressBar",
      "docs/EmptyState.mdx": "EmptyState",
    },
  });
  assert.equal(onlyNoise.behaviors.length, 0);
  assert.equal(onlyNoise.stats.sourceFilesAnalyzed, 0);
});

test("detectors: content evidence cites file and matched token", () => {
  const analysis = detectBehavior({
    paths: ["src/components/feedback/FeedbackHost.tsx"],
    deps: {},
    sources: { "src/components/feedback/FeedbackHost.tsx": "const a = 1;\nexport const f = () => toast(\"Saved\");\n" },
  });
  const toast = analysis.behaviors.find((item) => item.id === "toast-feedback");
  assert.ok(toast);
  assert.equal(toast.kind, "source");
  assert.match(toast.evidence, /FeedbackHost\.tsx -> toast\(/);
});

test("detectors: dependency evidence wins and deps alone work without sources", () => {
  const analysis = detectBehavior({
    paths: [],
    deps: { sonner: "^1.0.0", "@radix-ui/react-accordion": "^1.0.0", "@tanstack/react-virtual": "^3.0.0" },
    sources: {},
  });
  const byId = new Map(analysis.behaviors.map((item) => [item.id, item]));
  assert.equal(byId.get("toast-feedback")?.evidence, "dep: sonner");
  assert.equal(byId.get("progressive-disclosure")?.evidence, "dep: @radix-ui/react-accordion");
  assert.equal(byId.get("pagination-virtualization")?.evidence, "dep: @tanstack/react-virtual");
});

test("thresholds match the Jakob's Law pipeline", () => {
  assert.equal(behaviorVerdict(50), "Adopt as Corbi default");
  assert.equal(behaviorVerdict(100), "Adopt as Corbi default");
  assert.equal(behaviorVerdict(49), "Common — strongly prefer");
  assert.equal(behaviorVerdict(25), "Common — strongly prefer");
  assert.equal(behaviorVerdict(24), "Deviation — needs a decision record");
  assert.equal(behaviorVerdict(0), "Deviation — needs a decision record");
});

test("aggregation: frequencies across multiple repos produce majority defaults", () => {
  const a = sample();
  const b = analyzeBehaviorRepo({
    meta: { slug: "corbi-fixture/other", stars: 10 },
    paths: ["src/components/feedback/ToastProvider.tsx"],
    manifests: { "package.json": { dependencies: { sonner: "^1.0.0" } } },
    readme: "",
    treeTruncated: false,
    synthetic: false,
    sources: { "src/components/feedback/ToastProvider.tsx": "toast('ok')" },
    filesRequested: 1,
  });
  const realA = { ...a, repo: { ...a.repo, synthetic: false, slug: "corbi-fixture/live-a" } };
  const aggregate = aggregateBehaviors([realA, b]);
  assert.equal(aggregate.total, 2);
  const peakEnd = aggregate.byLaw.find((law) => law.slug === "peak-end-rule");
  const toast = peakEnd.items.find((item) => item.id === "toast-feedback");
  assert.equal(toast.count, 2);
  assert.equal(toast.pct, 100);
  const evidenceOnly = aggregate.byLaw.find((law) => law.slug === "doherty-threshold");
  const skeleton = evidenceOnly.items.find((item) => item.id === "skeleton-loading");
  assert.equal(skeleton.pct, 50);
  const defaults = topBehaviorDefaults([realA, b]);
  assert.ok(defaults.some((item) => item.id === "toast-feedback"));
  assert.ok(!defaults.some((item) => item.id === "skeleton-loading" && item.pct < 50));
  const uncovered = aggregate.uncoveredLaws.map((law) => law.slug);
  assert.ok(uncovered.includes("cognitive-bias"));
  assert.ok(uncovered.includes("flow"));
});

test("synthetic-only runs never claim Corbi defaults", () => {
  const analysis = sample();
  assert.deepEqual(topBehaviorDefaults([analysis]), []);
  const json = buildBehaviorJson({ analyses: [analysis], generatedAt: "2026-01-01T00:00:00.000Z", method: ["test"], errors: [] });
  assert.deepEqual(json.defaults, []);
  const md = buildBehaviorMarkdown({ analyses: [analysis], generatedAt: "2026-01-01T00:00:00.000Z", method: ["test"], errors: [] });
  assert.match(md, /Offline synthetic sample/);
  assert.match(md, /no Corbi defaults are claimed from fixture data/);
  assert.match(md, /Laws of UX/);
  assert.match(md, /Source: <https:\/\/lawsofux\.com\/doherty-threshold\/>/);
  assert.match(md, /Behavior \| Adoption \| Verdict \| Example repos \| Example evidence/);
});

test("report: markdown and JSON carry catalog coverage and per-repo evidence", () => {
  const analysis = sample();
  const md = buildBehaviorMarkdown({ analyses: [analysis], generatedAt: "2026-01-01T00:00:00.000Z", method: ["test method"], errors: [{ phase: "x", message: "y" }] });
  assert.match(md, /corbi-fixture\/sample-behavior-dashboard/);
  assert.match(md, /Per-repo evidence/);
  assert.match(md, /Laws with no detected behavior in this sample/);
  assert.match(md, /Cognitive Bias/);
  const json = buildBehaviorJson({ analyses: [analysis], generatedAt: "2026-01-01T00:00:00.000Z", method: ["test method"], errors: [] });
  assert.equal(json.sampleSize, 1);
  assert.equal(json.catalog.laws.length, 30);
  assert.equal(json.catalog.behaviors.length, BEHAVIORS.length);
  assert.ok(json.aggregate.byLaw.length > 5);
  assert.ok(json.aggregate.uncoveredLaws.length > 0);
  assert.ok(json.repos[0].behavior.behaviors.length > 10);
});
