import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildAnimatedSvg, buildSceneFrames, buildSpriteSheet, sampleLayer } from "../lib/anim.mjs";
import { ease, easingNames } from "../lib/easing.mjs";
import { encodeGif } from "../lib/gif.mjs";
import { encodePng } from "../lib/png.mjs";

const motionDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(motionDir, "..", "..");
const scenesDir = path.join(motionDir, "scenes");
const defaultOutDir = path.join(repoRoot, "docs", "showcase", "assets", "anim");

const HELP = `Usage: node tools/motion/bin/anim-tool.mjs <command> [options]

Corbi animation studio: keyframe scenes -> animated SVG, GIF, sprite sheet.
Easings: linear, quad/cubic/quart/quint/sine/expo/circ/back in|out|inOut,
elasticOut, bounceOut, spring (stiffness/damping/mass).

Commands:
  check [--strict]          Report node, scene library, easing count, output dir
  list                      List animation scenes
  easing [name]             List easings or print a sampled curve
  build <scene> [--out dir] [--no-gif] [--no-sprite]
                            Build scene -> .svg (SMIL), .gif, .sprite.png + .sprite.json
                            (default out: docs/showcase/assets/anim)

Options:
  --help
`;

function parseArgs(argv) {
  const args = { command: null, positional: [], out: null, gifEnabled: true, spriteEnabled: true, strict: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--strict") args.strict = true;
    else if (a === "--no-gif") args.gifEnabled = false;
    else if (a === "--no-sprite") args.spriteEnabled = false;
    else if (a === "--out") args.out = argv[++i];
    else if (a.startsWith("--")) throw new Error(`Unknown option: ${a} (see --help)`);
    else args.positional.push(a);
  }
  args.command = args.positional[0];
  args.positional = args.positional.slice(1);
  return args;
}

function sceneNames() {
  if (!existsSync(scenesDir)) return [];
  return readdirSync(scenesDir)
    .filter((name) => name.endsWith(".anim.json"))
    .map((name) => name.slice(0, -10))
    .sort();
}

function loadScene(nameOrPath) {
  if (existsSync(nameOrPath)) return JSON.parse(readFileSync(nameOrPath, "utf8"));
  const file = path.join(scenesDir, `${nameOrPath}.anim.json`);
  if (!existsSync(file)) throw new Error(`Animation scene not found: ${nameOrPath} (run list)`);
  return JSON.parse(readFileSync(file, "utf8"));
}

function doctor(args) {
  const names = sceneNames();
  const lines = [];
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  const ok = (label, detail) => lines.push(`✓ ${label}: ${detail}`);
  const bad = (label, detail) => lines.push(`✗ ${label}: ${detail}`);
  if (nodeMajor >= 20) ok("node", `${process.version} (>=20)`);
  else bad("node", `${process.version} (need >=20)`);
  if (names.length > 0) ok("scenes", `${names.length} in ${scenesDir}: ${names.join(", ")}`);
  else bad("scenes", `none in ${scenesDir}`);
  ok("easings", `${easingNames().length} curves (incl. spring stiffness/damping/mass)`);
  ok("outputs", "animated SVG (SMIL), GIF89a, sprite sheet PNG + JSON");
  ok("output", defaultOutDir);
  console.log(lines.join("\n"));
  const usable = nodeMajor >= 20 && names.length > 0;
  if (args.strict && !usable) {
    console.error("\n--strict: anim tool is not usable.");
    return 1;
  }
  return usable ? 0 : 1;
}

function listCommand() {
  const names = sceneNames();
  for (const name of names) {
    const scene = loadScene(name);
    console.log(`${scene.name.padEnd(14)} ${String(scene.width).padStart(3)}x${String(scene.height).padEnd(3)} ${String(scene.fps).padStart(2)}fps ${String(scene.duration).padStart(4)}s ${String(scene.layers.length).padStart(2)} layers  ${scene.kind}`);
  }
  console.log(`${names.length} scenes in ${scenesDir}`);
  return 0;
}

function easingCommand(args) {
  if (args.positional.length === 0) {
    console.log(easingNames().join("\n"));
    return 0;
  }
  const name = args.positional[0];
  const samples = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    samples.push(`${t.toFixed(2)}:${ease(name, t).toFixed(3)}`);
  }
  console.log(`${name} -> ${samples.join("  ")}`);
  return 0;
}

function build(sceneName, args) {
  const scene = loadScene(sceneName);
  let outDir = defaultOutDir;
  if (args.out !== null) outDir = args.out;
  const out = path.resolve(outDir);
  mkdirSync(out, { recursive: true });
  const svg = buildAnimatedSvg(scene);
  if (svg.includes("NaN")) throw new Error(`${scene.name}: animated SVG contains NaN`);
  const svgPath = path.join(out, `${scene.name}.svg`);
  writeFileSync(svgPath, svg, "utf8");
  let gifBytes = 0;
  let spriteBytes = 0;
  if (args.gifEnabled) {
    const frames = buildSceneFrames(scene, 2);
    const gif = encodeGif(frames, { delayCentiseconds: Math.round(100 / scene.fps), loop: 0, maxColors: 96 });
    writeFileSync(path.join(out, `${scene.name}.gif`), gif);
    gifBytes = gif.length;
  }
  if (args.spriteEnabled) {
    const sheet = buildSpriteSheet(scene, 2);
    const png = encodePng(sheet.image.width, sheet.image.height, sheet.image.rgba);
    writeFileSync(path.join(out, `${scene.name}.sprite.png`), png);
    writeFileSync(path.join(out, `${scene.name}.sprite.json`), `${JSON.stringify(sheet.descriptor, null, 1)}\n`, "utf8");
    spriteBytes = png.length;
  }
  const probe = sampleLayer(scene.layers[scene.layers.length - 1], scene.duration / 2);
  console.log(`ok ${scene.name}: ${scene.layers.length} layers, ${scene.duration}s @ ${scene.fps}fps -> ${svgPath} (${svg.length} bytes)`);
  if (args.gifEnabled) console.log(`   gif ${gifBytes} bytes -> ${scene.name}.gif`);
  if (args.spriteEnabled) console.log(`   sprite ${spriteBytes} bytes -> ${scene.name}.sprite.png + .sprite.json`);
  console.log(`   probe mid-layer sample x=${Math.round(probe.x)} y=${Math.round(probe.y)} opacity=${probe.opacity.toFixed(2)}`);
  return 0;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.command) {
    console.log(HELP);
    return args.help ? 0 : 2;
  }
  if (args.command === "check") return doctor(args);
  if (args.command === "list") return listCommand();
  if (args.command === "easing") return easingCommand(args);
  if (args.command === "build") {
    if (args.positional.length === 0) throw new Error("build needs a scene name (run list)");
    return build(args.positional[0], args);
  }
  throw new Error(`Unknown command: ${args.command} (see --help)`);
}

try {
  const code = await main();
  process.exitCode = code;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
