import { readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", "coverage", ".cache"]);
const BANNED_DIRECTORY = "apps";
const found = [];

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    if (SKIP_DIRS.has(entry.name)) continue;
    if (entry.name.startsWith(".")) continue;
    const full = join(directory, entry.name);
    if (entry.name.toLowerCase() === BANNED_DIRECTORY) {
      found.push(relative(root, full).replaceAll("\\", "/"));
      continue;
    }
    walk(full);
  }
}

walk(root);

if (found.length > 0) {
  console.error("Forbidden apps/ directory detected:");
  for (const path of found) {
    console.error("  - " + path);
  }
  console.error("Application code belongs under app/. This repository is still in preparation.");
  process.exitCode = 1;
} else {
  console.log("Structure OK: no apps/ directory. Application code stays under app/.");
}
