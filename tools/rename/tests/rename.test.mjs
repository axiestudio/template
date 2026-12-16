import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { applyRename, planRename, replaceName, slugifyName } from "../lib/rename.mjs";

test("slugify + word variants: prose, title, upper, slugs, possessives", () => {
  assert.equal(slugifyName("Test App"), "test-app");
  assert.equal(slugifyName("  My_App!! "), "my-app");

  const input = [
    "# Corbi UI",
    "Corbi does it this way; corbi is lowercase here.",
    "CORBI in caps. Corbi's deviation and the corbi-ui skill.",
    "Paths: .agents/skills/corbi-ui and session corbi-browser.",
    "Unrelated words stay: corbillon, scorched.",
  ].join("\n");
  const { text, count } = replaceName(input, "corbi", "testapp");
  assert.match(text, /^# Testapp UI/m);
  assert.match(text, /Testapp does it this way; testapp is lowercase/);
  assert.match(text, /TESTAPP in caps\. Testapp's deviation and the testapp-ui skill\./);
  assert.match(text, /\.agents\/skills\/testapp-ui and session testapp-browser\./);
  assert.match(text, /corbillon, scorched/);
  assert.ok(count >= 8, `expected >=8 replacements, got ${count}`);
  
  const multi = replaceName("Corbi UI uses corbi-ui", "corbi", "Nova Dash");
  assert.match(multi.text, /Nova Dash UI uses nova-dash-ui/);
});

test("guards: same name and empty names are errors", () => {
  assert.throws(() => replaceName("corbi", "corbi", "Corbi"), /same name/);
  assert.throws(() => replaceName("corbi", "corbi", "!!!"), /Invalid --to/);
});

test("round-trip on disk: rename content + directory, then back byte-identical", () => {
  const root = mkdtempSync(path.join(tmpdir(), "corbi-rename-"));
  const skillDir = path.join(root, ".agents", "skills", "corbi-ui");
  mkdirSync(skillDir, { recursive: true });
  const original = "# Corbi UI\n\nUse the corbi-ui skill. CORBI forever.\n";
  writeFileSync(path.join(skillDir, "SKILL.md"), original, "utf8");
  writeFileSync(path.join(root, ".agents", "skills", "corbi-ui", "notes.md"), "corbi-browser session\n", "utf8");

  const fwd = planRename({ rootDir: path.join(root, ".agents"), from: "corbi", to: "testapp" });
  assert.ok(fwd.files.length >= 2);
  assert.ok(fwd.dirRenames.some((d) => d.toAbs.endsWith(path.join("testapp-ui"))));
  applyRename(fwd);

  const renamedPath = path.join(root, ".agents", "skills", "testapp-ui", "SKILL.md");
  assert.ok(existsSync(renamedPath));
  assert.match(readFileSync(renamedPath, "utf8"), /# Testapp UI/);
  assert.ok(!existsSync(path.join(root, ".agents", "skills", "corbi-ui")));

  const back = planRename({ rootDir: path.join(root, ".agents"), from: "testapp", to: "corbi" });
  applyRename(back);
  const restored = readFileSync(path.join(root, ".agents", "skills", "corbi-ui", "SKILL.md"), "utf8");
  assert.equal(restored, original);
  assert.match(readFileSync(path.join(root, ".agents", "skills", "corbi-ui", "notes.md"), "utf8"), /corbi-browser/);
  assert.deepEqual(readdirSync(path.join(root, ".agents", "skills")), ["corbi-ui"]);
});
