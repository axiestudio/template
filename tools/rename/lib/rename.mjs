
import { existsSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

export const TEXT_EXTS = new Set([".md", ".txt", ".json", ".yml", ".yaml", ".toml"]);
const SKIP_DIRS = new Set([".git", "node_modules"]);

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const capitalize = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function slugifyName(raw) {
  if (typeof raw !== "string") throw new Error(`Name must be a string, got: ${JSON.stringify(raw)}`);
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function nameVariants(raw) {
  const slug = slugifyName(raw);
  const title = slug.split("-").filter(Boolean).map(capitalize).join(" ");
  return { slug, title, upper: slug.toUpperCase() };
}


export function replaceName(text, fromRaw, toRaw) {
  if (typeof text !== "string") throw new Error("replaceName requires text as a string");
  const from = nameVariants(fromRaw);
  const to = nameVariants(toRaw);
  if (!from.slug) throw new Error(`Invalid --from name: ${JSON.stringify(fromRaw)}`);
  if (!to.slug) throw new Error(`Invalid --to name: ${JSON.stringify(toRaw)} (needs at least one letter/digit)`);
  if (to.slug === from.slug) throw new Error(`--to "${toRaw}" is the same name as --from "${fromRaw}" — nothing to rename`);

  let result = String(text);
  let count = 0;
  const passes = [
    { pattern: from.upper, replacement: to.upper },
    { pattern: from.title, replacement: to.title },
    { pattern: from.slug, replacement: to.slug },
  ];
  for (const { pattern, replacement } of passes) {
    const re = new RegExp(`\\b${escapeRegExp(pattern)}\\b`, "g");
    const hits = result.match(re);
    if (hits) count += hits.length;
    result = result.replace(re, replacement);
  }
  return { text: result, count };
}


export function collectFiles(rootDir) {
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".") && entry.isDirectory() && SKIP_DIRS.has(entry.name)) continue;
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(path.join(dir, entry.name));
      } else if (entry.isFile() && TEXT_EXTS.has(path.extname(entry.name).toLowerCase())) {
        out.push(path.join(dir, entry.name));
      }
    }
  };
  walk(rootDir);
  return out.sort();
}

function renamedBasename(name, fromRaw, toRaw) {
  const { text, count } = replaceName(name, fromRaw, toRaw);
  return count > 0 ? text : null;
}


export function planRename(options) {
  const rootDir = options.rootDir;
  const from = options.from;
  const to = options.to;
  if (!rootDir) throw new Error("planRename requires rootDir");
  if (!from) throw new Error("planRename requires from");
  if (!to) throw new Error("planRename requires to");
  if (!existsSync(rootDir)) throw new Error(`Root does not exist: ${rootDir}`);
  const files = [];
  for (const absPath of collectFiles(rootDir)) {
    const original = readFileSync(absPath, "utf8");
    const { text, count } = replaceName(original, from, to);
    const relPath = path.relative(rootDir, absPath);
    const newBasename = renamedBasename(path.basename(absPath), from, to);
    if (count > 0 || newBasename) {
      files.push({ absPath, relPath, replacements: count, newText: text, newBasename });
    }
  }

  const dirRenames = [];
  const walkDirs = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory() || SKIP_DIRS.has(entry.name)) continue;
      const abs = path.join(dir, entry.name);
      const nb = renamedBasename(entry.name, from, to);
      if (nb && nb !== entry.name) {
        dirRenames.push({ fromAbs: abs, toAbs: path.join(dir, nb), relPath: path.relative(rootDir, abs), newSegment: nb });
      } else {
        walkDirs(abs);
      }
    }
  };
  walkDirs(rootDir);

  
  dirRenames.sort((a, b) => b.fromAbs.length - a.fromAbs.length);
  for (const d of dirRenames) {
    if (existsSync(d.toAbs)) throw new Error(`Rename target already exists: ${d.toAbs} (refusing to overwrite)`);
  }
  return { rootDir, from: nameVariants(from), to: nameVariants(to), files, dirRenames };
}


export function applyRename(plan) {
  let written = 0;
  let renamed = 0;
  const fileRenames = [];
  for (const f of plan.files) {
    if (f.replacements > 0) {
      writeFileSync(f.absPath, f.newText, "utf8");
      written++;
    }
    if (f.newBasename && f.newBasename !== path.basename(f.absPath)) fileRenames.push(f);
  }
  fileRenames.sort((a, b) => b.absPath.length - a.absPath.length);
  for (const f of fileRenames) {
    const target = path.join(path.dirname(f.absPath), f.newBasename);
    if (existsSync(target)) throw new Error(`Rename target already exists: ${target} (refusing to overwrite)`);
    renameSync(f.absPath, target);
    renamed++;
  }
  for (const d of plan.dirRenames) {
    if (existsSync(d.fromAbs)) {
      renameSync(d.fromAbs, d.toAbs);
      renamed++;
    }
  }
  return { written, renamed };
}
