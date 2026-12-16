

import path from "node:path";
import { fileURLToPath } from "node:url";
import { applyRename, planRename } from "../lib/rename.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

const HELP = `Usage: node tools/rename/bin/rename.mjs --to <name> [options]

  --to <name>        New name (any case/spacing; slugified for paths)
  --from <name>      Name to replace (default: corbi)
  --root <dir>       Scope root (default: <repo>/.agents)
  --yes              Apply the rename (default: dry-run plan only)
  --help
`;

function parseArgs(argv) {
  const args = { to: null, from: "corbi", root: path.join(repoRoot, ".agents"), yes: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--yes") args.yes = true;
    else if (a === "--to") args.to = argv[++i];
    else if (a.startsWith("--to=")) args.to = a.slice(5);
    else if (a === "--from") args.from = argv[++i];
    else if (a.startsWith("--from=")) args.from = a.slice(7);
    else if (a === "--root") args.root = path.resolve(argv[++i]);
    else if (a.startsWith("--root=")) args.root = path.resolve(a.slice(7));
    else throw new Error(`Unknown argument: ${a} (see --help)`);
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(HELP);
    return 0;
  }
  if (!args.to) {
    console.error("--to <name> is required.\n");
    console.log(HELP);
    return 2;
  }

  const plan = planRename({ rootDir: args.root, from: args.from, to: args.to });
  const rel = (p) => {
    const relative = path.relative(repoRoot, p);
    if (relative === "") return p;
    return relative;
  };
  console.log(`Scope: ${rel(args.root)}`);
  console.log(`Rename: ${plan.from.slug} (${plan.from.title}) -> ${plan.to.slug} (${plan.to.title})`);
  console.log("");

  if (plan.files.length === 0 && plan.dirRenames.length === 0) {
    console.log("Nothing to rename. Already done?");
    return 0;
  }

  let totalReplacements = 0;
  for (const f of plan.files) {
    totalReplacements += f.replacements;
    const base = f.newBasename && f.newBasename !== path.basename(f.absPath) ? ` -> file name: ${f.newBasename}` : "";
    console.log(`${f.replacements > 0 ? f.replacements : 0} replacement(s)  ${rel(f.absPath)}${base}`);
  }
  for (const d of plan.dirRenames) {
    console.log(`directory rename       ${rel(d.fromAbs)} -> ${rel(d.toAbs)}`);
  }
  console.log(`\nPlan: ${plan.files.length} file(s), ${totalReplacements} replacement(s), ${plan.dirRenames.length} directorie(s) renamed.`);

  if (!args.yes) {
    console.log("\nDry-run only. Re-run with --yes to apply.");
    console.log(`Reverse later with: --from ${plan.to.slug} --to ${plan.from.slug}`);
    return 0;
  }

  const { written, renamed } = applyRename(plan);
  console.log(`\nApplied: ${written} file(s) rewritten, ${renamed} path(s) renamed.`);
  console.log(`Return it with: node tools/rename/bin/rename.mjs --from ${plan.to.slug} --to ${plan.from.slug} --yes`);
  return 0;
}

main();
