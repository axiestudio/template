import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildModel, edgeStats, surfaceArea, validateMesh } from "../lib/mesh.mjs";
import { readMeshFile, writeGlb, writeMeshJson, writeObj, writeStlBinary } from "../lib/formats.mjs";
import { encodePng } from "../lib/png.mjs";
import { encodeGif } from "../lib/gif.mjs";
import { renderDefaults, renderMesh } from "../lib/raster3d.mjs";

const motionDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(motionDir, "..", "..");
const modelsDir = path.join(motionDir, "models");
const defaultOutDir = path.join(repoRoot, "docs", "showcase", "assets", "models");

const HELP = `Usage: node tools/motion/bin/mesh-tool.mjs <command> [options]

Corbi 3D mesh studio: parametric models -> OBJ / STL / GLB + PNG / GIF renders.
Zero-dependency software rasterizer (z-buffer, shadow map, 2x SSAA).

Commands:
  check [--strict]          Report node, model library, output dirs
  list                      List the model library
  build <model> [--out dir] [--set k=v,...] [--frames N] [--no-gif]
                            Build model -> .glb .obj .stl .mesh.json .png .turn.gif
                            (default out: docs/showcase/assets/models)
  render <file> [--out png] [--width N] [--height N] [--yaw deg] [--pitch deg]
         [--zoom f] [--bg hex] [--fov deg] [--ssaa N] [--no-shadow] [--no-ground]
         [--turntable N --gif out.gif]
  info <file>               Vertices, triangles, bounds, area, edges
  validate <file>           Exit 1 on non-finite vertices, bad indices, degenerate tris
  convert <file> --to glb|obj|stl [--out file]

Options:
  --help
`;

function parseArgs(argv) {
  const args = {
    command: null,
    positional: [],
    out: null,
    to: null,
    gif: null,
    width: null,
    height: null,
    yaw: null,
    pitch: null,
    zoom: null,
    bg: null,
    fov: null,
    ssaa: null,
    frames: null,
    turntable: null,
    sets: [],
    shadow: true,
    ground: true,
    gifEnabled: true,
    strict: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--strict") args.strict = true;
    else if (a === "--no-shadow") args.shadow = false;
    else if (a === "--no-ground") args.ground = false;
    else if (a === "--no-gif") args.gifEnabled = false;
    else if (a === "--out") args.out = argv[++i];
    else if (a === "--to") args.to = argv[++i];
    else if (a === "--gif") args.gif = argv[++i];
    else if (a === "--width") args.width = Number(argv[++i]);
    else if (a === "--height") args.height = Number(argv[++i]);
    else if (a === "--yaw") args.yaw = Number(argv[++i]);
    else if (a === "--pitch") args.pitch = Number(argv[++i]);
    else if (a === "--zoom") args.zoom = Number(argv[++i]);
    else if (a === "--bg") args.bg = argv[++i];
    else if (a === "--fov") args.fov = Number(argv[++i]);
    else if (a === "--ssaa") args.ssaa = Number(argv[++i]);
    else if (a === "--frames") args.frames = Number(argv[++i]);
    else if (a === "--turntable") args.turntable = Number(argv[++i]);
    else if (a === "--set") args.sets.push(argv[++i]);
    else if (a.startsWith("--")) throw new Error(`Unknown option: ${a} (see --help)`);
    else args.positional.push(a);
  }
  args.command = args.positional[0];
  args.positional = args.positional.slice(1);
  return args;
}

function modelNames() {
  if (!existsSync(modelsDir)) return [];
  return readdirSync(modelsDir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => name.slice(0, -5))
    .sort();
}

function loadModel(nameOrPath) {
  if (existsSync(nameOrPath)) return JSON.parse(readFileSync(nameOrPath, "utf8"));
  const file = path.join(modelsDir, `${nameOrPath}.json`);
  if (!existsSync(file)) throw new Error(`Model not found: ${nameOrPath} (run list)`);
  return JSON.parse(readFileSync(file, "utf8"));
}

function parseSets(list) {
  const out = {};
  for (const entry of list) {
    for (const pair of entry.split(",")) {
      const parts = pair.split("=");
      if (parts.length !== 2) throw new Error(`--set needs key=value pairs, got: ${pair}`);
      const numeric = Number(parts[1]);
      out[parts[0].trim()] = Number.isFinite(numeric) && parts[1].trim() !== "" ? numeric : parts[1];
    }
  }
  return out;
}

function renderSettings(args, defaults) {
  const settings = {
    width: 900,
    height: 675,
    yaw: defaults.yaw,
    pitch: defaults.pitch,
    zoom: defaults.zoom,
    fovDeg: defaults.fovDeg,
    background: defaults.background,
    shadow: args.shadow,
    ground: args.ground,
    ssaa: defaults.ssaa,
  };
  if (args.width !== null) settings.width = args.width;
  if (args.height !== null) settings.height = args.height;
  if (args.yaw !== null) settings.yaw = args.yaw;
  if (args.pitch !== null) settings.pitch = args.pitch;
  if (args.zoom !== null) settings.zoom = args.zoom;
  if (args.fov !== null) settings.fovDeg = args.fov;
  if (args.bg !== null) settings.background = args.bg;
  if (args.ssaa !== null) settings.ssaa = args.ssaa;
  return settings;
}

function writePng(file, frame) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, encodePng(frame.width, frame.height, frame.rgba));
}

function renderTurntable(mesh, args, settings, frames, gifPath) {
  const list = [];
  for (let i = 0; i < frames; i++) {
    const frameSettings = { ...settings, yaw: settings.yaw + (i * 360) / frames };
    const frame = renderMesh(mesh, frameSettings);
    list.push({ width: frame.width, height: frame.height, rgba: frame.rgba });
  }
  const gif = encodeGif(list, { delayCentiseconds: 5, loop: 0, maxColors: 128 });
  mkdirSync(path.dirname(gifPath), { recursive: true });
  writeFileSync(gifPath, gif);
  return gif.length;
}

function doctor(args) {
  const names = modelNames();
  const lines = [];
  const nodeMajor = Number(process.versions.node.split(".")[0]);
  const ok = (label, detail) => lines.push(`✓ ${label}: ${detail}`);
  const bad = (label, detail) => lines.push(`✗ ${label}: ${detail}`);
  if (nodeMajor >= 20) ok("node", `${process.version} (>=20)`);
  else bad("node", `${process.version} (need >=20)`);
  if (names.length > 0) ok("models", `${names.length} in ${modelsDir}: ${names.join(", ")}`);
  else bad("models", `none in ${modelsDir}`);
  ok("renderer", "software z-buffer + shadow map + 2x SSAA (zero dependencies)");
  ok("formats", "OBJ, STL (binary), GLB (glTF 2.0), mesh JSON, PNG, GIF");
  ok("output", defaultOutDir);
  console.log(lines.join("\n"));
  const usable = nodeMajor >= 20 && names.length > 0;
  if (args.strict && !usable) {
    console.error("\n--strict: mesh tool is not usable.");
    return 1;
  }
  return usable ? 0 : 1;
}

function build(modelName, args) {
  const model = loadModel(modelName);
  const mesh = buildModel(model, parseSets(args.sets));
  const problems = validateMesh(mesh);
  if (problems.length > 0) throw new Error(`${model.name}: ${problems.join(", ")}`);
  let outDir = defaultOutDir;
  if (args.out !== null) outDir = args.out;
  const out = path.resolve(outDir);
  mkdirSync(out, { recursive: true });
  const base = path.join(out, model.name);
  const glb = writeGlb(mesh, { generator: "corbi-motion mesh-tool", kind: model.kind });
  writeFileSync(`${base}.glb`, glb);
  writeFileSync(`${base}.obj`, writeObj(mesh));
  writeFileSync(`${base}.stl`, writeStlBinary(mesh));
  writeFileSync(`${base}.mesh.json`, writeMeshJson(mesh, { title: model.title, kind: model.kind }));
  const defaults = renderDefaults();
  const settings = renderSettings(args, defaults);
  const hero = renderMesh(mesh, settings);
  writePng(`${base}.png`, hero);
  let gifBytes = 0;
  if (args.gifEnabled) {
    let frames = 24;
    if (args.frames !== null) frames = args.frames;
    const gifSettings = { ...settings, width: 480, height: 360, yaw: 24, pitch: 20, ssaa: 2 };
    gifBytes = renderTurntable(mesh, args, gifSettings, frames, `${base}.turn.gif`);
  }
  const stats = edgeStats(mesh);
  console.log(`ok ${model.name}: ${mesh.positions.length} verts, ${mesh.triangles.length} tris, ${mesh.materials.length} materials`);
  console.log(`   glb ${glb.length} bytes -> ${base}.glb`);
  console.log(`   obj / stl / mesh.json -> ${base}.{obj,stl,mesh.json}`);
  console.log(`   png ${hero.width}x${hero.height} -> ${base}.png`);
  if (args.gifEnabled) console.log(`   gif turntable ${gifBytes} bytes -> ${base}.turn.gif`);
  console.log(`   bounds ${mesh.bounds.size.map((v) => Math.round(v * 100) / 100).join(" x ")}, area ${Math.round(surfaceArea(mesh) * 100) / 100}, edges boundary ${stats.boundary} non-manifold ${stats.nonManifold}`);
  return 0;
}

function renderCommand(args) {
  if (args.positional.length === 0) throw new Error("render needs an input mesh (.obj, .stl, .mesh.json)");
  const mesh = readMeshFile(args.positional[0]);
  const defaults = renderDefaults();
  const settings = renderSettings(args, defaults);
  if (args.turntable !== null) {
    if (args.gif === null) throw new Error("--turntable needs --gif <out.gif>");
    const gifSettings = { ...settings, width: 480, height: 360 };
    if (args.width !== null) gifSettings.width = args.width;
    if (args.height !== null) gifSettings.height = args.height;
    const bytes = renderTurntable(mesh, args, gifSettings, args.turntable, path.resolve(args.gif));
    console.log(`ok turntable ${args.turntable} frames -> ${args.gif} (${bytes} bytes)`);
    return 0;
  }
  if (args.out === null) throw new Error("render needs --out <file.png>");
  const frame = renderMesh(mesh, settings);
  writePng(path.resolve(args.out), frame);
  console.log(`ok render ${frame.width}x${frame.height} -> ${args.out}`);
  return 0;
}

function infoCommand(args) {
  if (args.positional.length === 0) throw new Error("info needs a mesh file");
  const mesh = readMeshFile(args.positional[0]);
  const stats = edgeStats(mesh);
  const watertight = stats.boundary === 0 && stats.nonManifold === 0;
  console.log(`name       ${mesh.name}`);
  console.log(`vertices   ${mesh.positions.length}`);
  console.log(`triangles  ${mesh.triangles.length}`);
  console.log(`materials  ${mesh.materials.length}`);
  console.log(`size       ${mesh.bounds.size.map((v) => Math.round(v * 1000) / 1000).join(" x ")}`);
  console.log(`center     ${mesh.bounds.center.map((v) => Math.round(v * 1000) / 1000).join(", ")}`);
  console.log(`area       ${Math.round(surfaceArea(mesh) * 1000) / 1000}`);
  console.log(`edges      ${stats.edges} (boundary ${stats.boundary}, non-manifold ${stats.nonManifold})`);
  console.log(`watertight ${watertight}`);
  return 0;
}

function validateCommand(args) {
  if (args.positional.length === 0) throw new Error("validate needs a mesh file");
  const mesh = readMeshFile(args.positional[0]);
  const problems = validateMesh(mesh);
  if (problems.length > 0) {
    console.error(`FAIL ${mesh.name}: ${problems.join(", ")}`);
    return 1;
  }
  console.log(`ok ${mesh.name}: ${mesh.positions.length} verts, ${mesh.triangles.length} tris, finite, non-degenerate`);
  return 0;
}

function convertCommand(args) {
  if (args.positional.length === 0) throw new Error("convert needs an input mesh file");
  if (args.to === null) throw new Error("convert needs --to obj|stl|glb");
  const source = args.positional[0];
  const mesh = readMeshFile(source);
  let out = args.out;
  const base = path.join(path.dirname(source), mesh.name);
  if (args.to === "glb") {
    if (out === null) out = `${base}.glb`;
    writeFileSync(out, writeGlb(mesh));
  } else if (args.to === "obj") {
    if (out === null) out = `${base}.obj`;
    writeFileSync(out, writeObj(mesh));
  } else if (args.to === "stl") {
    if (out === null) out = `${base}.stl`;
    writeFileSync(out, writeStlBinary(mesh));
  } else {
    throw new Error(`Unsupported --to: ${args.to}`);
  }
  console.log(`ok convert ${source} -> ${out}`);
  return 0;
}

function listCommand() {
  const names = modelNames();
  for (const name of names) {
    const model = loadModel(name);
    const ops = model.ops.length;
    console.log(`${model.name.padEnd(14)} ${String(ops).padStart(2)} ops  ${model.kind}`);
  }
  console.log(`${names.length} models in ${modelsDir}`);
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
  if (args.command === "build") {
    if (args.positional.length === 0) throw new Error("build needs a model name (run list)");
    return build(args.positional[0], args);
  }
  if (args.command === "render") return renderCommand(args);
  if (args.command === "info") return infoCommand(args);
  if (args.command === "validate") return validateCommand(args);
  if (args.command === "convert") return convertCommand(args);
  throw new Error(`Unknown command: ${args.command} (see --help)`);
}

try {
  const code = await main();
  process.exitCode = code;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
