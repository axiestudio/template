import { cleanPaths, isNoisePath } from "./detect-ui.mjs";
import { BEHAVIORS } from "./laws-of-ux.mjs";

const SOURCE_EXT = /\.(tsx?|jsx?|vue|svelte|css|scss|less|html|cljs)$/i;
const GENERATED_DIR = /(^|\/)(dist|build|node_modules|vendor|__generated__|generated)\//i;
const TEST_FILE = /\.(test|spec|stories|story)\.[a-z]+$/i;
const MOCK_DIR = /(^|\/)(__mocks__|__tests__|__snapshots__|testutils|test[-_]?utils?|mocks?|tests?|testing|data-testing|test-types|test-harness)\//i;
const NON_UI_DIR = /(^|\/)(\.storybook|playwright|cypress|emails|cli|snippets|scripts|custom-lint-rules|lint-rules|test-harness)\//i;
const DECLARATION = /\.d\.ts$/i;

export function isBehaviorSourcePath(filePath) {
  if (isNoisePath(filePath)) return false;
  if (GENERATED_DIR.test(filePath)) return false;
  if (MOCK_DIR.test(filePath)) return false;
  if (NON_UI_DIR.test(filePath)) return false;
  if (TEST_FILE.test(filePath)) return false;
  if (DECLARATION.test(filePath)) return false;
  return SOURCE_EXT.test(filePath);
}

const PRIORITY = [
  /(command[-_]?palette|command[-_]?menu|quick[-_]?switcher|spotlight)/i,
  /(shortcut|hotkey|keybinding|keymap)/i,
  /(skeleton|shimmer)/i,
  /(spinner|loading[-_]?bar)/i,
  /(toast|snackbar|notification)/i,
  /(empty[-_]?state|no[-_]?data|no[-_]?results|zero[-_]?state)/i,
  /(confirm|alert[-_]?dialog|danger)/i,
  /(stepper|wizard|onboarding|checklist|tour)/i,
  /(dialog|modal|drawer|sheet|popover|dropdown|menu)/i,
  /(sidebar|sidenav|navigation|nav[-_]?item|nav[-_]?menu|breadcrumb|tabs?)/i,
  /(table|datagrid|pagination|filter|search|toolbar)/i,
  /(form|field|input|select|combobox)/i,
  /(button|badge|chip|card|panel|tooltip)/i,
  /(theme|tokens?|palette|design[-_]?system)/i,
  /(progress|stepper)/i,
  /(layout|shell|header|topbar|footer)/i,
];

export function selectBehaviorFiles(paths, limit) {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError(`selectBehaviorFiles limit must be a positive integer, got ${limit}`);
  }
  const candidates = paths.filter(isBehaviorSourcePath);
  const scored = candidates.map((filePath) => {
    let score = 0;
    for (let i = 0; i < PRIORITY.length; i += 1) {
      if (PRIORITY[i].test(filePath)) score += PRIORITY.length - i;
    }
    if (/(^|\/)(components?|ui|features?|views?|pages?|app|src)\//i.test(filePath)) score += 4;
    const depth = filePath.split("/").length;
    return { filePath, score, depth };
  });
  scored.sort((a, b) => b.score - a.score || a.depth - b.depth || a.filePath.localeCompare(b.filePath));
  return scored.slice(0, limit).map((entry) => entry.filePath);
}

function depEvidence(deps, candidates) {
  const keys = Object.keys(deps);
  const lower = new Map(keys.map((key) => [key.toLowerCase(), key]));
  for (const candidate of candidates) {
    const needle = candidate.toLowerCase();
    if (needle.endsWith("/")) {
      for (const [key, original] of lower) {
        if (key.startsWith(needle)) return original;
      }
      continue;
    }
    if (lower.has(needle)) return lower.get(needle);
  }
  return null;
}

function pathEvidence(sourcePaths, patterns) {
  for (const filePath of sourcePaths) {
    for (const pattern of patterns) {
      if (pattern.test(filePath)) return filePath;
    }
  }
  return null;
}

function compactMatch(value) {
  return value.replace(/\s+/g, " ").trim().slice(0, 48);
}

function contentEvidence(entries, behavior) {
  for (const [filePath, text] of entries) {
    if (behavior.contentPath && !behavior.contentPath.test(filePath)) continue;
    if (typeof text !== "string") continue;
    const match = behavior.content.exec(text);
    if (match) return `${filePath} -> ${compactMatch(match[0])}`;
  }
  return null;
}

export function detectBehavior({ paths, deps, sources }) {
  const clean = cleanPaths(paths);
  const sourcePaths = clean.filter(isBehaviorSourcePath);
  const entries = Object.entries(sources).filter(([filePath]) => isBehaviorSourcePath(filePath));
  const behaviors = [];

  for (const behavior of BEHAVIORS) {
    let evidence = null;
    let kind = null;

    if (behavior.deps) {
      const hit = depEvidence(deps, behavior.deps);
      if (hit) {
        evidence = `dep: ${hit}`;
        kind = "dependency";
      }
    }
    if (!evidence && behavior.paths) {
      const hit = pathEvidence(sourcePaths, behavior.paths);
      if (hit) {
        evidence = hit;
        kind = "path";
      }
    }
    if (!evidence && behavior.content) {
      const hit = contentEvidence(entries, behavior);
      if (hit) {
        evidence = hit;
        kind = "source";
      }
    }

    if (evidence) {
      behaviors.push({
        id: behavior.id,
        law: behavior.law,
        name: behavior.name,
        evidence,
        kind,
      });
    }
  }

  return {
    behaviors,
    stats: {
      sourceFilesAnalyzed: entries.length,
      behaviorSourcePaths: sourcePaths.length,
    },
  };
}
