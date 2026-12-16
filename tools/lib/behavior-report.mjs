import { BEHAVIORS, LAWS, LAW_BY_SLUG, LAW_SOURCE_URL } from "./laws-of-ux.mjs";

const esc = (value) => {
  const text = value === null || value === undefined ? "" : String(value);
  return text.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
};

export function behaviorVerdict(pct) {
  if (pct >= 50) return "Adopt as Corbi default";
  if (pct >= 25) return "Common — strongly prefer";
  return "Deviation — needs a decision record";
}

const isSyntheticOnly = (analyses) => analyses.length > 0 && analyses.every((analysis) => analysis.repo.synthetic);

export function aggregateBehaviors(analyses) {
  const total = analyses.length;
  const collected = new Map();
  for (const analysis of analyses) {
    for (const item of analysis.behavior.behaviors) {
      if (!collected.has(item.id)) collected.set(item.id, { id: item.id, law: item.law, name: item.name, count: 0, examples: [] });
      const entry = collected.get(item.id);
      entry.count += 1;
      entry.examples.push({ slug: analysis.repo.slug, evidence: item.evidence, kind: item.kind });
    }
  }

  const byLaw = [];
  for (const law of LAWS) {
    const items = [...collected.values()]
      .filter((item) => item.law === law.slug)
      .map((item) => ({ ...item, pct: total === 0 ? 0 : Math.round((item.count / total) * 100) }))
      .sort((a, b) => b.pct - a.pct || a.name.localeCompare(b.name));
    if (items.length === 0) continue;
    byLaw.push({
      slug: law.slug,
      title: law.title,
      url: law.url,
      summary: law.summary,
      items,
    });
  }

  const covered = new Set(byLaw.map((entry) => entry.slug));
  const uncoveredLaws = LAWS.filter((law) => !covered.has(law.slug)).map((law) => ({
    slug: law.slug,
    title: law.title,
    url: law.url,
    behavior: law.behavior,
    detectorCount: BEHAVIORS.filter((behavior) => behavior.law === law.slug).length,
  }));

  return { total, byLaw, uncoveredLaws };
}

export function topBehaviorDefaults(analyses) {
  if (isSyntheticOnly(analyses)) return [];
  const { byLaw } = aggregateBehaviors(analyses);
  const defaults = [];
  for (const law of byLaw) {
    for (const item of law.items) {
      if (item.pct >= 50) {
        defaults.push({ id: item.id, law: law.slug, lawTitle: law.title, name: item.name, count: item.count, pct: item.pct });
      }
    }
  }
  return defaults.sort((a, b) => b.pct - a.pct || a.name.localeCompare(b.name));
}

export function buildBehaviorMarkdown({ analyses, generatedAt, method, errors }) {
  const aggregate = aggregateBehaviors(analyses);
  const defaults = topBehaviorDefaults(analyses);
  const syntheticOnly = isSyntheticOnly(analyses);
  const lines = [];

  lines.push("# Corbi UI behavior benchmark — top open-source dashboards through Laws of UX");
  lines.push("");
  lines.push(`> Generated ${generatedAt} by \`tools/bin/run-ui-behavior-pipeline.mjs\`.`);
  lines.push(`> Grounded in [Laws of UX](${LAW_SOURCE_URL}) and the repository's Jakob's Law benchmark.`);
  lines.push("> Behaviors below are **observed** in real source files/dependencies of top-starred open-source dashboards, not assumed. >=50% = Corbi default; 25-49% = common / strongly prefer; <25% = deviation needing a decision record.");
  lines.push("");
  if (method.length > 0) {
    lines.push("## Method");
    lines.push("");
    for (const entry of method) lines.push(`- ${entry}`);
    lines.push("");
  }
  if (errors.length > 0) {
    lines.push("## Errors recorded during this run");
    lines.push("");
    for (const error of errors) lines.push(`- ${esc(error.phase)}: ${esc(error.message)}`);
    lines.push("");
  }

  lines.push("## Shortlist");
  lines.push("");
  lines.push("| Repo | ★ | Lang | License | Pushed | Behavior source files | Why sampled |");
  lines.push("| --- | --- | --- | --- | --- | --- | --- |");
  for (const analysis of analyses) {
    const repo = analysis.repo;
    const stats = analysis.behavior.stats;
    lines.push(
      `| [${esc(repo.slug)}](${esc(repo.htmlUrl)}) | ${repo.stars ?? "?"} | ${esc(repo.language)} | ${esc(repo.license)} | ${esc(String(repo.pushedAt ?? "").slice(0, 10))} | ${stats.filesFetched}/${stats.filesRequested} fetched (${stats.behaviorSourcePaths} candidate paths) | ${esc([repo.why].flat().filter(Boolean).join(", "))} |`,
    );
  }
  lines.push("");

  lines.push("## Laws of UX synthesis — observed behavior patterns");
  lines.push("");
  lines.push(`Sample size N=${aggregate.total}.${syntheticOnly ? " **Offline synthetic sample — verdicts illustrate the format and are not evidence.**" : ""}`);
  lines.push("");
  for (const law of aggregate.byLaw) {
    lines.push(`### ${law.title}`);
    lines.push("");
    lines.push(`Source: <${law.url}> — ${law.summary}`);
    lines.push("");
    lines.push("| Behavior | Adoption | Verdict | Example repos | Example evidence |");
    lines.push("| --- | --- | --- | --- | --- |");
    for (const item of law.items) {
      const first = item.examples[0];
      lines.push(
        `| ${esc(item.name)} | ${item.count}/${aggregate.total} (${item.pct}%) | ${behaviorVerdict(item.pct)} | ${esc(item.examples.slice(0, 4).map((example) => example.slug).join(", "))} | ${esc(`${first.slug}: ${first.evidence}`)} |`,
      );
    }
    lines.push("");
  }

  lines.push("## Laws with no detected behavior in this sample");
  lines.push("");
  if (aggregate.uncoveredLaws.length === 0) {
    lines.push("_Every catalogued law had at least one code-observable match in this run._");
  } else {
    for (const law of aggregate.uncoveredLaws) {
      const status = law.detectorCount === 0 ? "no code detector — manual audit only" : `${law.detectorCount} code detector(s), no match in sample`;
      lines.push(`- [${law.title}](${law.url}) — ${status}. Audit prompt: ${law.behavior}`);
    }
  }
  lines.push("");

  lines.push("## Per-repo evidence");
  lines.push("");
  for (const analysis of analyses) {
    const repo = analysis.repo;
    const stats = analysis.behavior.stats;
    lines.push(`### ${repo.slug}${repo.synthetic ? " _(synthetic sample)_" : ""}`);
    lines.push("");
    const stack = analysis.ui.frameworks.map((item) => item.name).join(", ");
    lines.push(`Tree: ${analysis.tree.fileCount} files; behavior source files scanned: ${stats.filesFetched}/${stats.filesRequested}; candidate UI source paths: ${stats.behaviorSourcePaths}; UI stack: ${stack || "—"}.`);
    lines.push("");
    if (analysis.behavior.behaviors.length === 0) {
      lines.push("_No code-observable behavior patterns matched._");
    } else {
      for (const item of analysis.behavior.behaviors) {
        const law = LAW_BY_SLUG[item.law];
        lines.push(`- **${law.title} · ${item.name}** — \`${esc(item.evidence)}\` (${item.kind})`);
      }
    }
    lines.push("");
  }

  lines.push("## Corbi behavior defaults (majority patterns only)");
  lines.push("");
  if (syntheticOnly) {
    lines.push("_Offline synthetic sample — no Corbi defaults are claimed from fixture data._");
  } else if (defaults.length === 0) {
    lines.push("_No behavior reached 50% in this sample — do not treat this run as default-setting evidence. Re-run with a larger live sample._");
  } else {
    for (const item of defaults) lines.push(`- **${item.lawTitle}: ${item.name}** (${item.pct}% — ${item.count}/${aggregate.total} dashboards)`);
  }
  lines.push("");

  lines.push("## How to apply this report");
  lines.push("");
  lines.push("1. Load the `ui-behavior` skill and fill its compare/contrast template for the surface being designed.");
  lines.push("2. Adopt every >=50% behavior above by default; for 25-49% behaviors prefer them and state the local trade-off; record any <25% choice in `.agents/skills/jakobs-law/templates/decision-record.md`.");
  lines.push("3. Open the live demo/homepage of the top 2-3 most similar repos (`tools/browser/`) to confirm how the behavior actually feels; code proxies say *what* exists, demos show *how* it lands.");
  lines.push("4. Cite the law URL + this report file whenever a UI/UX rule is applied; never cite the offline synthetic sample as evidence.");
  lines.push("");

  lines.push("## Limitations");
  lines.push("");
  lines.push("- Static code proxies only: selected source files plus dependency names. No screenshots, runtime timing (Doherty <400ms is not measured), or usability testing.");
  lines.push("- Content matching reads a bounded set of prioritized files per repo (`--files`, default 28); patterns may exist in files not selected.");
  lines.push("- Regex heuristics can miss framework-specific idioms or match a token without the intended behavior; verify the cited file before relying on a single observation.");
  lines.push("- Star counts reflect age and exposure as well as craft; with a small sample, frequencies are directional. Discovery mode and a GitHub token widen the sample.");
  lines.push("");

  return lines.join("\n");
}

export function buildBehaviorJson({ analyses, generatedAt, method, errors }) {
  const aggregate = aggregateBehaviors(analyses);
  return {
    generatedAt,
    law: `Laws of UX — ${LAW_SOURCE_URL}`,
    method,
    errors,
    sampleSize: aggregate.total,
    defaults: topBehaviorDefaults(analyses),
    aggregate,
    catalog: {
      laws: LAWS,
      behaviors: BEHAVIORS.map((behavior) => ({ id: behavior.id, law: behavior.law, name: behavior.name })),
    },
    repos: analyses,
  };
}
