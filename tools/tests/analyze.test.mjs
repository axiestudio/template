import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeRepo } from "../lib/analyze-repo.mjs";
import { buildMarkdown, aggregateAnalyses } from "../lib/report.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = JSON.parse(await readFile(path.join(here, "..", "fixtures", "sample-repo.json"), "utf8"));

const sample = () =>
  analyzeRepo({
    meta: fixture.meta,
    paths: fixture.paths,
    manifests: fixture.manifests,
    readme: fixture.readme,
    synthetic: true,
  });

test("organized sample: UI detectors find the stack", () => {
  const a = sample();
  const names = (list) => list.map((x) => x.name);
  assert.ok(names(a.ui.frameworks).includes("Next.js"));
  assert.ok(names(a.ui.frameworks).includes("React"));
  assert.ok(names(a.ui.frameworks).includes("TypeScript"));
  assert.ok(names(a.ui.uiLibraries).includes("shadcn/ui") || names(a.ui.uiLibraries).includes("Radix UI"));
  assert.ok(names(a.ui.charts).includes("Recharts"));
  assert.ok(names(a.ui.styling).includes("Tailwind CSS"));
  assert.ok(names(a.ui.dataFetching).includes("TanStack Query"));
  assert.ok(names(a.ui.layoutHints).includes("Left sidebar navigation"));
});

test("organized sample: API detectors find REST, auth, realtime, contracts", () => {
  const a = sample();
  const names = (list) => list.map((x) => x.name);
  assert.ok(names(a.api.styles).includes("REST"));
  assert.ok(names(a.api.auth).includes("NextAuth / Auth.js"));
  assert.ok(names(a.api.realtime).includes("WebSocket (Socket.IO)"));
  assert.ok(names(a.api.contracts).includes("OpenAPI / Swagger"));
});

test("organized sample: org score is high and monorepo/tooling detected", () => {
  const a = sample();
  assert.ok(a.org.score >= 70, `expected >=70, got ${a.org.score}`);
  assert.equal(a.org.packageManager, "pnpm");
  assert.equal(a.org.monorepo?.name, "pnpm workspace");
  assert.ok(a.org.ci.workflows >= 2);
  assert.ok(a.org.tests.testFiles >= 1);
});

test("every finding cites evidence", () => {
  const a = sample();
  for (const list of [a.ui.frameworks, a.ui.charts, a.api.styles, a.api.auth]) {
    for (const item of list) assert.ok(item.evidence, `${item.name} missing evidence`);
  }
});

test("noise paths (e2e/docs/testdata) never count as stack evidence", () => {
  const a = analyzeRepo({
    meta: { slug: "real/project" },
    paths: [
      "e2e/host-apps/next-16-app/next.config.mjs",
      "e2e/host-apps/angular-20-app/angular.json",
      "e2e/host-apps/angular-20-app/src/main.ts",
      "docs/components/ui/button.mdx",
      "testdata/input/migrated.table-angular.json",
      ".clj-kondo/macros/api/card_test.clj",
      "src/main.tsx",
    ],
    manifests: { "package.json": { dependencies: { react: "^19.0.0" } } },
    readme: "# Real\n\nReact only.\n",
  });
  const names = (list) => list.map((x) => x.name);
  assert.ok(names(a.ui.frameworks).includes("React"));
  assert.ok(!names(a.ui.frameworks).includes("Next.js"), "e2e host app must not claim Next.js");
  assert.ok(!names(a.ui.frameworks).includes("Angular"), "e2e/testdata must not claim Angular");
  assert.ok(!names(a.ui.uiLibraries).includes("shadcn/ui"), "docs must not claim shadcn/ui");
  assert.ok(!names(a.api.styles).includes("REST"), "hidden-config test paths must not claim REST endpoints");
});

test("minimal repo scores low instead of inflating", () => {
  const a = analyzeRepo({
    meta: { slug: "x/y" },
    paths: ["index.html"],
    manifests: {},
    readme: "",
  });
  assert.ok(a.org.score < 30, `expected <30, got ${a.org.score}`);
  assert.equal(a.ui.frameworks.length, 0);
});

test("report synthesis uses Jakob's Law framing and frequencies", () => {
  const a = sample();
  const md = buildMarkdown({ analyses: [a], generatedAt: "2026-01-01T00:00:00.000Z", method: ["test"] });
  assert.match(md, /Jakob's Law/);
  assert.match(md, /Recharts/);
  assert.match(md, /Adopt as Corbi default/);
  const agg = aggregateAnalyses([a, a]);
  assert.equal(agg.total, 2);
  const recharts = agg.categories["Chart library"].find((x) => x.name === "Recharts");
  assert.equal(recharts?.pct, 100);
});
