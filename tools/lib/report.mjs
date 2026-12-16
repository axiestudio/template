/**
 * Aggregation + report rendering.
 *
 * The synthesis is the Jakob's Law step: a pattern is a "Corbi default"
 * only when a majority of top-starred dashboards already do it — because
 * that is what users arrive having learned. Everything rarer is treated
 * as a deviation that needs a recorded reason.
 */

const CATEGORIES = [
  ["UI framework", ["ui", "frameworks"]],
  ["UI library", ["ui", "uiLibraries"]],
  ["Chart library", ["ui", "charts"]],
  ["Styling", ["ui", "styling"]],
  ["Data fetching / state", ["ui", "dataFetching"]],
  ["Forms", ["ui", "forms"]],
  ["Layout pattern", ["ui", "layoutHints"]],
  ["API style", ["api", "styles"]],
  ["Auth approach", ["api", "auth"]],
  ["Realtime", ["api", "realtime"]],
  ["API contract", ["api", "contracts"]],
  ["Validation", ["api", "validation"]],
];

function get(obj, pathArr) {
  return pathArr.reduce((o, k) => (o == null ? undefined : o[k]), obj) ?? [];
}

const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");

export function aggregateAnalyses(analyses) {
  const total = analyses.length;
  const aggregate = {};
  for (const [label, pathArr] of CATEGORIES) {
    const counts = new Map();
    for (const a of analyses) {
      for (const item of get(a, pathArr)) {
        const entry = counts.get(item.name) ?? { name: item.name, count: 0, examples: [], evidence: [] };
        entry.count += 1;
        entry.examples.push(a.repo.slug);
        entry.evidence.push(item.evidence);
        counts.set(item.name, entry);
      }
    }
    aggregate[label] = [...counts.values()]
      .map((e) => ({ ...e, pct: total ? Math.round((e.count / total) * 100) : 0 }))
      .sort((x, y) => y.pct - x.pct || x.name.localeCompare(y.name));
  }
  // Organization signals (strings with thresholds baked in)
  const orgSignals = new Map();
  let medianScore = null;
  if (total) {
    const scores = analyses.map((a) => a.org.score).sort((x, y) => x - y);
    medianScore = scores[Math.floor(scores.length / 2)];
    for (const a of analyses) {
      for (const s of a.org.signals) {
        orgSignals.set(s, (orgSignals.get(s) ?? 0) + 1);
      }
    }
  }
  aggregate["Organization"] = {
    medianScore,
    signals: [...orgSignals.entries()]
      .map(([name, count]) => ({ name, count, pct: total ? Math.round((count / total) * 100) : 0 }))
      .sort((x, y) => y.pct - x.pct),
  };
  return { total, categories: aggregate };
}

function verdict(pct) {
  if (pct >= 50) return "Adopt as Corbi default";
  if (pct >= 25) return "Common — strongly prefer";
  return "Deviation — needs a decision record";
}

export function topDefaults(analyses) {
  const { categories } = aggregateAnalyses(analyses);
  const defaults = [];
  for (const [label, items] of Object.entries(categories)) {
    if (label === "Organization") continue;
    for (const item of items) {
      if (item.pct >= 50) defaults.push({ category: label, name: item.name, pct: item.pct, count: item.count });
    }
  }
  return defaults.sort((a, b) => b.pct - a.pct);
}

function itemLine(item) {
  return `**${item.name}** — ${item.evidence}`;
}

export function buildMarkdown({ analyses, generatedAt, method = [], errors = [] }) {
  const { total, categories } = aggregateAnalyses(analyses);
  const defaults = topDefaults(analyses);
  const lines = [];

  lines.push("# Corbi dashboard benchmark — top open-source dashboards");
  lines.push("");
  lines.push(`> Generated ${generatedAt} by \`tools/bin/run-pipeline.mjs\`.`);
  lines.push(`> Jakob's Law: *users spend most of their time on other sites, so they prefer yours to work the same way as the ones they already know.*`);
  lines.push("> Patterns below are **observed** in top-starred dashboards, not assumed. Majority patterns are Corbi defaults; rarer ones need a decision record (see `.agents/skills/jakobs-law/`).");
  lines.push("");
  if (method.length) {
    lines.push("## Method");
    lines.push("");
    for (const m of method) lines.push(`- ${m}`);
    lines.push("");
  }
  if (errors.length) {
    lines.push("## Errors / fallbacks hit during this run");
    lines.push("");
    for (const e of errors) lines.push(`- ${esc(e.phase ?? "run")}: ${esc(e.message)}`);
    lines.push("");
  }

  lines.push("## Shortlist");
  lines.push("");
  lines.push("| Repo | ★ | Lang | License | Pushed | Org score | Why sampled |");
  lines.push("| --- | --- | --- | --- | --- | --- | --- |");
  for (const a of analyses) {
    const r = a.repo;
    lines.push(
      `| [${esc(r.slug)}](${r.htmlUrl ?? ""}) | ${r.stars ?? "?"} | ${esc(r.language)} | ${esc(r.license)} | ${esc((r.pushedAt ?? "").slice(0, 10))} | ${a.org.score}/100 | ${esc([r.why].flat().filter(Boolean).join(", "))} |`,
    );
  }
  lines.push("");

  lines.push("## Per-repo evidence");
  lines.push("");
  for (const a of analyses) {
    lines.push(`### ${a.repo.slug}${a.repo.synthetic ? " _(synthetic sample)_" : ""}`);
    lines.push("");
    lines.push(`Tree: ${a.tree.fileCount} files${a.tree.truncated ? " (GitHub tree truncated — very large repo)" : ""}. Top level: ${a.org.topLevel.slice(0, 12).join(", ") || "—"}.`);
    lines.push("");
    lines.push(`**UI:** ${a.ui.frameworks.map(itemLine).join(" · ") || "—"}`);
    if (a.ui.uiLibraries.length) lines.push(`**UI libraries:** ${a.ui.uiLibraries.map(itemLine).join(" · ")}`);
    if (a.ui.charts.length) lines.push(`**Charts:** ${a.ui.charts.map(itemLine).join(" · ")}`);
    if (a.ui.styling.length) lines.push(`**Styling:** ${a.ui.styling.map(itemLine).join(" · ")}`);
    if (a.ui.dataFetching.length) lines.push(`**Data/state:** ${a.ui.dataFetching.map(itemLine).join(" · ")}`);
    if (a.ui.layoutHints.length) lines.push(`**Layout:** ${a.ui.layoutHints.map(itemLine).join(" · ")}`);
    lines.push(`**API:** ${a.api.styles.map(itemLine).join(" · ") || "—"}`);
    if (a.api.auth.length) lines.push(`**Auth:** ${a.api.auth.map(itemLine).join(" · ")}`);
    if (a.api.realtime.length) lines.push(`**Realtime:** ${a.api.realtime.map(itemLine).join(" · ")}`);
    if (a.api.contracts.length) lines.push(`**Contracts:** ${a.api.contracts.map(itemLine).join(" · ")}`);
    lines.push(`**Organization (${a.org.score}/100):** ${a.org.signals.join(" · ") || "no strong signals"} — breakdown: ${Object.entries(a.org.breakdown).map(([k, v]) => `${k} ${v.score}/${v.max}`).join(", ")}`);
    if (a.api.endpointHints.length) lines.push(`_Endpoint-ish paths:_ \`${a.api.endpointHints.join("`, `")}\``);
    lines.push("");
  }

  lines.push("## Jakob's Law synthesis — what to copy");
  lines.push("");
  lines.push(`Sample size N=${total}. Frequencies are across the shortlist above.`);
  lines.push("");
  for (const [label, items] of Object.entries(categories)) {
    if (label === "Organization") continue;
    if (!items.length) continue;
    lines.push(`### ${label}`);
    lines.push("");
    lines.push("| Pattern | Adoption | Verdict | Example repos |");
    lines.push("| --- | --- | --- | --- |");
    for (const item of items) {
      lines.push(`| ${esc(item.name)} | ${item.count}/${total} (${item.pct}%) | ${verdict(item.pct)} | ${esc(item.examples.slice(0, 4).join(", "))} |`);
    }
    lines.push("");
  }
  const org = categories["Organization"];
  lines.push("### Organization");
  lines.push("");
  lines.push(`Median organization score: **${org.medianScore ?? "—"}/100**. Signals:`);
  lines.push("");
  for (const s of org.signals) lines.push(`- ${esc(s.name)} — ${s.count}/${total} (${s.pct}%)`);
  lines.push("");

  lines.push("## Corbi starter defaults (majority patterns only)");
  lines.push("");
  if (defaults.length === 0) {
    lines.push("_No pattern reached 50% in this (possibly tiny/offline) sample — do not treat this run as evidence. Re-run with a larger live sample._");
  } else {
    for (const d of defaults) lines.push(`- **${d.category}: ${d.name}** (${d.pct}% of dashboards)`);
  }
  lines.push("");
  lines.push("## Recommended Corbi layout (from the evidence)");
  lines.push("");
  lines.push("1. Adopt every ≥50% pattern above as the default; record anything else in `.agents/skills/jakobs-law/templates/decision-record.md`.");
  lines.push("2. Before finalizing any screen, open the live demo/homepage of the top 2–3 most similar repos in the shortlist — frequencies say *what* is common, demos show *how it feels*.");
  lines.push("3. Keep root manifests + README explaining stack/run in one pass, tests + CI committed — the organization patterns above are what top repos converge on.");
  lines.push("");
  lines.push("## Limitations");
  lines.push("");
  lines.push("- Heuristics read the file tree, manifests, and README only — no screenshots, no interaction testing. Visual parity still needs a human/demo pass.");
  lines.push("- Very large monorepos may have truncated trees (noted per repo); framework/library detection then relies on root manifests.");
  lines.push("- Star counts reward age and marketing as well as design quality; that is the point for Jakob's Law (what users have *seen* most), but re-check with your own product judgement.");
  lines.push("");

  return lines.join("\n");
}

export function buildJsonOutput({ analyses, generatedAt, method = [], errors = [], defaults } = {}) {
  const { total, categories } = aggregateAnalyses(analyses);
  return {
    generatedAt,
    law: "Jakob's Law — users prefer your product to work like the others they already know (jakob nielsen, via lawsofux.com/jakobs-law)",
    method,
    errors,
    sampleSize: total,
    defaults: defaults ?? topDefaults(analyses),
    aggregate: categories,
    repos: analyses,
  };
}
