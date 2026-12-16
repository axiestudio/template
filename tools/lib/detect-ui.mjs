/**
 * UI heuristics. Every finding carries evidence (a dep name or a file path)
 * so a human can verify it in seconds. Nothing is guessed from a repo name.
 */

function add(list, name, evidence) {
  if (!evidence) return;
  if (!list.some((x) => x.name === name)) list.push({ name, evidence: String(evidence) });
}

function depEvidence(deps, candidates) {
  const keys = Object.keys(deps).map((k) => k.toLowerCase());
  for (const c of candidates) {
    const needle = c.toLowerCase();
    const hit = keys.find((k) => k === needle || k.startsWith(`${needle}/`) || k.startsWith(`@${needle}/`));
    if (hit) return hit;
    // scoped packages like @radix-ui/react-switch match a "@radix-ui/" prefix
    const scoped = keys.find((k) => k.startsWith(`${needle}/`) || k === needle);
    if (scoped) return scoped;
  }
  return null;
}

function depPrefix(deps, prefix) {
  const needle = prefix.toLowerCase();
  return Object.keys(deps).find((k) => k.toLowerCase().startsWith(needle)) ?? null;
}

function firstPath(paths, re) {
  return paths.find((p) => re.test(p)) ?? null;
}

/**
 * Paths that must never be used as stack/layout evidence: e2e suites,
 * testdata, docs sites, fixtures, and example host apps routinely embed
 * other frameworks (Metabase's e2e Next/Angular host apps taught us this
 * the hard way). Dependency evidence is unaffected — this only filters
 * path-based claims.
 */
const NOISE_RE = /(^|\/)(e2e[^/]*|testdata|__tests__|fixtures?|examples?|docs?|host-apps?|node_modules|vendor)\//i;
export const isNoisePath = (p) => NOISE_RE.test(p);
export const cleanPaths = (paths = []) => paths.filter((p) => !isNoisePath(p));

function extCounts(paths) {
  const counts = {};
  for (const p of paths) {
    const m = p.match(/\.([a-z0-9]+)$/i);
    if (m) counts[m[1].toLowerCase()] = (counts[m[1].toLowerCase()] ?? 0) + 1;
  }
  return counts;
}

const CHART_LIBS = [
  ["ECharts", ["echarts", "apache-echarts", "echarts-for-react", "vue-echarts"]],
  ["Recharts", ["recharts"]],
  ["Chart.js", ["chart.js", "react-chartjs-2", "vue-chartjs"]],
  ["D3.js", ["d3"]],
  ["ApexCharts", ["apexcharts", "react-apexcharts", "vue-apexcharts"]],
  ["Nivo", ["@nivo/core", "@nivo/"]],
  ["Highcharts", ["highcharts", "highcharts-react-official"]],
  ["Plotly", ["plotly.js", "react-plotly.js"]],
  ["Victory", ["victory"]],
  ["Visx", ["@visx/shape", "@visx/"]],
  ["AntV G2 / X6", ["@antv/g2", "@antv/x6"]],
];

const UI_LIBS = [
  ["shadcn/ui", ["components.json"], [/components\/ui\//, /(^|\/)components\.json$/]],
  ["Radix UI", ["@radix-ui/"], null],
  ["Material UI", ["@mui/material", "@material-ui/core", "@mui/x-data-grid"], null],
  ["Ant Design", ["antd", "@ant-design/icons"], null],
  ["Chakra UI", ["@chakra-ui/react"], null],
  ["Mantine", ["@mantine/core"], null],
  ["Bootstrap", ["bootstrap", "react-bootstrap"], null],
  ["Element Plus / Element UI", ["element-plus", "element-ui"], null],
  ["Vuetify", ["vuetify"], null],
  ["PrimeVue / PrimeReact", ["primevue", "primereact"], null],
  ["Angular Material", ["@angular/material"], null],
  ["React Admin", ["react-admin", "@react-admin/core"], null],
  ["Refine", ["@refinedev/core"], null],
];

export function detectUi({ paths: allPaths = [], deps = {}, keywordText = "" }) {
  const paths = cleanPaths(allPaths);
  const text = keywordText.toLowerCase();
  const ext = extCounts(paths);
  const frameworks = [];
  const uiLibraries = [];
  const charts = [];
  const styling = [];
  const dataFetching = [];
  const forms = [];
  const languages = [];

  // Frameworks
  if (depEvidence(deps, ["next"])) add(frameworks, "Next.js", "dep: next");
  else if (firstPath(paths, /(^|\/)next\.config\./)) add(frameworks, "Next.js", firstPath(paths, /(^|\/)next\.config\./));
  if (depEvidence(deps, ["react"]) || (ext.tsx ?? 0) + (ext.jsx ?? 0) >= 3) {
    add(frameworks, "React", depEvidence(deps, ["react"]) ?? firstPath(paths, /\.(tsx|jsx)$/));
  }
  if (depEvidence(deps, ["vue"]) || ext.vue >= 3) add(frameworks, "Vue", depEvidence(deps, ["vue"]) ?? firstPath(paths, /\.vue$/));
  if (depEvidence(deps, ["nuxt"]) || firstPath(paths, /nuxt\.config\./)) add(frameworks, "Nuxt", depEvidence(deps, ["nuxt"]) ?? firstPath(paths, /nuxt\.config\./));
  if (depEvidence(deps, ["@angular/core"]) || firstPath(paths, /(^|\/)angular\.json$/)) add(frameworks, "Angular", depEvidence(deps, ["@angular/core"]) ?? firstPath(paths, /(^|\/)angular\.json$/));
  if (depEvidence(deps, ["svelte"]) || ext.svelte >= 3) add(frameworks, "Svelte", depEvidence(deps, ["svelte"]) ?? firstPath(paths, /\.svelte$/));
  if (firstPath(paths, /(^|\/)tsconfig(\..*)?\.json$/)) add(frameworks, "TypeScript", firstPath(paths, /tsconfig.*\.json$/));
  if (firstPath(paths, /(^|\/)manage\.py$/) || text.includes("django")) add(frameworks, "Django", firstPath(paths, /manage\.py$/) ?? "keyword: django");
  if (text.includes("flask") && !frameworks.some((f) => f.name === "Django")) add(frameworks, "Flask", "keyword: flask");
  if (text.includes("streamlit") || firstPath(paths, /streamlit/)) add(frameworks, "Streamlit", "keyword: streamlit");
  if (firstPath(paths, /app\/layout\.tsx$/) && !frameworks.some((f) => f.name === "Next.js")) add(frameworks, "Next.js", firstPath(paths, /app\/layout\.tsx$/));

  // Languages (backend + frontend mix explains Grafana/Metabase/Superset)
  const langMap = [
    ["Python", ext.py, /\.py$/],
    ["Go", ext.go, /\.go$/],
    ["Clojure", (ext.clj ?? 0) + (ext.cljs ?? 0), /\.clj(s)?$/],
    ["Ruby", ext.rb, /\.rb$/],
    ["Java", ext.java, /\.java$/],
    ["Rust", ext.rs, /\.rs$/],
    ["PHP", ext.php, /\.php$/],
  ];
  for (const [name, count, re] of langMap) {
    if (count >= 5) add(languages, name, firstPath(paths, re) ?? `${count} files`);
  }

  // UI libraries
  for (const [name, depsList, pathRes] of UI_LIBS) {
    let evidence = null;
    for (const d of depsList) {
      evidence = d.endsWith("/") ? depPrefix(deps, d) : depEvidence(deps, [d]);
      if (evidence) break;
    }
    if (!evidence && pathRes) {
      for (const re of pathRes) {
        evidence = firstPath(paths, re);
        if (evidence) break;
      }
    }
    if (name === "shadcn/ui" && !evidence) {
      const cva = depEvidence(deps, ["class-variance-authority"]);
      const radix = depPrefix(deps, "@radix-ui/");
      if (cva && radix) evidence = `deps: ${cva} + ${radix}`;
    }
    if (evidence) add(uiLibraries, name, evidence);
  }
  if (!uiLibraries.some((u) => u.name === "shadcn/ui") && (ext.tsx ?? 0) > 0 && firstPath(paths, /components\/ui\//)) {
    add(uiLibraries, "shadcn/ui", firstPath(paths, /components\/ui\//));
  }

  // Charts
  for (const [name, candidates] of CHART_LIBS) {
    let evidence = null;
    for (const c of candidates) {
      evidence = c.endsWith("/") ? depPrefix(deps, c) : depEvidence(deps, [c]);
      if (evidence) break;
    }
    if (evidence) add(charts, name, `dep: ${evidence}`);
  }
  const chartPath = firstPath(paths, /(^|\/)(charts?|viz|visualizations?)\//i);
  if (chartPath && charts.length === 0) add(charts, "Custom chart components", chartPath);

  // Styling
  if (depEvidence(deps, ["tailwindcss"]) || firstPath(paths, /tailwind\.config\./)) add(styling, "Tailwind CSS", depEvidence(deps, ["tailwindcss"]) ?? firstPath(paths, /tailwind\.config\./));
  if (depEvidence(deps, ["styled-components"])) add(styling, "styled-components", "dep: styled-components");
  if (depPrefix(deps, "@emotion/")) add(styling, "Emotion", depPrefix(deps, "@emotion/"));
  if (ext.scss > 0) add(styling, "Sass/SCSS", firstPath(paths, /\.scss$/));
  if (firstPath(paths, /\.module\.css$/)) add(styling, "CSS Modules", firstPath(paths, /\.module\.css$/));

  // Data fetching / state (what users feel as instant, cached navigations)
  const fetchMap = [
    ["TanStack Query", ["@tanstack/react-query", "react-query"]],
    ["SWR", ["swr"]],
    ["Apollo Client", ["@apollo/client", "apollo-client"]],
    ["URQL", ["urql"]],
    ["Redux Toolkit", ["@reduxjs/toolkit", "redux"]],
    ["Zustand", ["zustand"]],
    ["MobX", ["mobx"]],
    ["Pinia", ["pinia"]],
    ["Vuex", ["vuex"]],
    ["Axios (HTTP client)", ["axios"]],
  ];
  for (const [name, candidates] of fetchMap) {
    const e = depEvidence(deps, candidates);
    if (e) add(dataFetching, name, `dep: ${e}`);
  }

  // Forms
  const formMap = [
    ["React Hook Form", ["react-hook-form"]],
    ["Formik", ["formik"]],
    ["Zod (schema validation)", ["zod"]],
  ];
  for (const [name, candidates] of formMap) {
    const e = depEvidence(deps, candidates);
    if (e) add(forms, name, `dep: ${e}`);
  }

  // Layout hints (Jakob's Law surface: where users expect things).
  // Require real UI files — a Go file named settings/service.go or an
  // e2e "navbar" scenario is not a layout pattern.
  const layoutHints = [];
  const uiFiles = paths.filter((p) => !/\.(test|spec)\./i.test(p) && /\.(tsx|jsx|vue|svelte|mts|ts|js)$/i.test(p));
  const hint = (name, re) => {
    const p = firstPath(uiFiles, re);
    if (p) layoutHints.push({ name, evidence: p });
  };
  hint("Left sidebar navigation", /(sidebar|side-nav|left-nav)[^/]*\.(tsx|jsx|vue|svelte)$/i);
  hint("Top bar / header shell", /(topbar|top-bar|navbar|app-header|header)[^/]*\.(tsx|jsx|vue|svelte)$/i);
  hint("Dashboard route / page", /((^|\/)dashboard[^/]*\/(page|index|view)\.|(^|\/)pages?\/dashboard\.|(^|\/)dashboard\.(tsx|jsx|vue)$)/i);
  hint("Route-group shell (e.g. (dashboard))", /\([a-z-]+\)\/(layout|page)\.(tsx|jsx|vue|svelte)$/i);
  hint("Settings pages", /(settings?[^/]*\/(page|index|view)\.|settings?page\.(tsx|jsx|vue|svelte)$)/i);
  hint("Auth pages (login/signup)", /((login|sign-?in|sign-?up|auth)[^/]*\/(page|index|view)\.|(login|sign-?in|sign-?up)page\.(tsx|jsx|vue|svelte)$)/i);

  return { frameworks, uiLibraries, charts, styling, dataFetching, forms, languages, layoutHints, extensionMix: ext };
}
