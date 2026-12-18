import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const motionDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(motionDir, "..", "..");
const viewerDir = path.join(motionDir, "viewer");
const modelsDir = path.join(motionDir, "models");
const scenesDir = path.join(motionDir, "scenes");
const defaultOutFile = path.join(repoRoot, "docs", "showcase", "motion-toolkit.html");
const defaultAssetsDir = path.join(repoRoot, "docs", "showcase", "assets");
const fontsDir = path.join(repoRoot, "app", "frontend", "public", "fonts");

const HELP = `Usage: node tools/motion/bin/motion-viewer.mjs [--out file.html] [--assets dir]

Builds the self-contained Corbi Motion Studio showcase page from the generated
artifacts (docs/showcase/assets): 3D turntables + interactive canvas, animation
reels (animated SVG, GIF, sprite sheets), physics replays, tool map.

Options:
  --out <file>     Output HTML (default: docs/showcase/motion-toolkit.html)
  --assets <dir>   Generated assets dir (default: docs/showcase/assets)
  --help
`;

const MARK_RECTS = [
  [2, 26, 6, 14, 1.75],
  [9, 21, 1.5, 4, 0.75],
  [12, 15, 6, 23, 1.75],
  [19, 10, 1.5, 4, 0.75],
  [22, 8, 6, 30, 1.75],
];

function parseArgs(argv) {
  const args = { out: null, assets: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--out") args.out = argv[++i];
    else if (a.startsWith("--out=")) args.out = a.slice(6);
    else if (a === "--assets") args.assets = argv[++i];
    else if (a.startsWith("--assets=")) args.assets = a.slice(9);
    else throw new Error(`Unknown option: ${a} (see --help)`);
  }
  return args;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fileInfo(file) {
  if (!existsSync(file)) throw new Error(`Missing asset: ${file} (run the matching tool build first)`);
  return file;
}

const MODEL_ORDER = ["corbi-mark", "gear", "rocket", "torus-knot", "vase", "chess-pawn"];

function modelEntries(assetsDir) {
  const dir = path.join(assetsDir, "models");
  const names = readdirSync(modelsDir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => name.slice(0, -5))
    .sort((a, b) => {
      const ai = MODEL_ORDER.indexOf(a);
      const bi = MODEL_ORDER.indexOf(b);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });
  return names.map((name) => {
    const model = JSON.parse(readFileSync(path.join(modelsDir, `${name}.json`), "utf8"));
    const mesh = JSON.parse(readFileSync(fileInfo(path.join(dir, `${name}.mesh.json`)), "utf8"));
    fileInfo(path.join(dir, `${name}.glb`));
    fileInfo(path.join(dir, `${name}.obj`));
    fileInfo(path.join(dir, `${name}.stl`));
    fileInfo(path.join(dir, `${name}.png`));
    fileInfo(path.join(dir, `${name}.turn.gif`));
    const size = mesh.bounds.size.map((value) => Math.round(value * 100) / 100);
    return {
      id: name,
      title: model.title,
      kind: model.kind,
      mesh: {
        positions: mesh.positions,
        normals: mesh.normals,
        triangles: mesh.triangles,
        colors: mesh.colors,
        bounds: mesh.bounds,
      },
      stats: {
        vertices: mesh.positions.length,
        triangles: mesh.triangles.length,
        materials: mesh.materials.length,
        size: `${size[0]} x ${size[1]} x ${size[2]}`,
      },
      files: {
        png: `assets/models/${name}.png`,
        gif: `assets/models/${name}.turn.gif`,
        glb: `assets/models/${name}.glb`,
        obj: `assets/models/${name}.obj`,
        stl: `assets/models/${name}.stl`,
        json: `assets/models/${name}.mesh.json`,
      },
    };
  });
}

function animEntries(assetsDir) {
  const dir = path.join(assetsDir, "anim");
  const names = readdirSync(scenesDir)
    .filter((name) => name.endsWith(".anim.json"))
    .map((name) => name.slice(0, -10))
    .sort();
  return names.map((name) => {
    const scene = JSON.parse(readFileSync(path.join(scenesDir, `${name}.anim.json`), "utf8"));
    fileInfo(path.join(dir, `${name}.svg`));
    fileInfo(path.join(dir, `${name}.gif`));
    fileInfo(path.join(dir, `${name}.sprite.png`));
    fileInfo(path.join(dir, `${name}.sprite.json`));
    const easings = new Set();
    for (const layer of scene.layers) {
      for (const key of layer.keyframes) {
        if (key.ease !== undefined) easings.add(key.ease);
      }
    }
    return {
      id: name,
      title: scene.title,
      kind: scene.kind,
      width: scene.width,
      height: scene.height,
      fps: scene.fps,
      duration: scene.duration,
      layers: scene.layers.length,
      easings: [...easings].sort(),
    };
  });
}

function jointsOf(scene) {
  let count = 0;
  if (scene.joints !== undefined) count = scene.joints.length;
  return count;
}

function physicsEntries(assetsDir) {
  const dir = path.join(assetsDir, "physics");
  const names = readdirSync(scenesDir)
    .filter((name) => name.endsWith(".physics.json"))
    .map((name) => name.slice(0, -13))
    .sort();
  return names.map((name) => {
    const scene = JSON.parse(readFileSync(path.join(scenesDir, `${name}.physics.json`), "utf8"));
    fileInfo(path.join(dir, `${name}.replay.svg`));
    fileInfo(path.join(dir, `${name}.replay.gif`));
    const trajectory = JSON.parse(readFileSync(fileInfo(path.join(dir, `${name}.trajectory.json`)), "utf8"));
    return {
      id: name,
      title: scene.title,
      kind: scene.kind,
      bodies: scene.bodies.length,
      joints: jointsOf(scene),
      frames: trajectory.frames.length,
      events: trajectory.events.length,
      duration: scene.duration,
    };
  });
}

function fontFacesCss() {
  const weights = [
    ["400", "CorbiGrotesk-Regular.woff2"],
    ["500", "CorbiGrotesk-Medium.woff2"],
    ["600", "CorbiGrotesk-SemiBold.woff2"],
    ["700", "CorbiGrotesk-Bold.woff2"],
  ];
  const faces = [];
  for (const [weight, file] of weights) {
    const filePath = path.join(fontsDir, file);
    if (!existsSync(filePath)) return "";
    const base64 = readFileSync(filePath).toString("base64");
    faces.push(`@font-face{font-family:"Corbi Grotesk";font-style:normal;font-weight:${weight};font-display:swap;src:url("data:font/woff2;base64,${base64}") format("woff2");}`);
  }
  return faces.join("\n");
}

function markSvg() {
  const rects = MARK_RECTS.map(([x, y, w, h, rx]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`).join("");
  return `<svg viewBox="0 0 30 40" aria-hidden="true"><g fill="#0070F3">${rects}</g></svg>`;
}

function chipLink(href, label) {
  return `<a class="chip" href="${escapeHtml(href)}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`;
}

function modelCard(entry) {
  return `      <article class="card tile">
        <img src="${escapeHtml(entry.files.gif)}" alt="${escapeHtml(entry.title)} turntable render" width="480" height="360" loading="lazy">
        <div class="tile-body">
          <div class="tile-head"><h3>${escapeHtml(entry.title)}</h3><span class="tile-kind">${escapeHtml(entry.kind)}</span></div>
          <div class="meta"><span>${entry.stats.vertices} verts</span><span>${entry.stats.triangles} tris</span><span>${entry.stats.materials} materials</span><span>${escapeHtml(entry.stats.size)}</span></div>
          <div class="links">${chipLink(entry.files.png, "PNG")}${chipLink(entry.files.glb, "GLB")}${chipLink(entry.files.obj, "OBJ")}${chipLink(entry.files.stl, "STL")}${chipLink(entry.files.json, "mesh JSON")}</div>
        </div>
      </article>`;
}

function animCard(entry) {
  const files = {
    svg: `assets/anim/${entry.id}.svg`,
    gif: `assets/anim/${entry.id}.gif`,
    sprite: `assets/anim/${entry.id}.sprite.png`,
    spriteJson: `assets/anim/${entry.id}.sprite.json`,
  };
  return `      <article class="card tile wide">
        <img src="${escapeHtml(files.svg)}" alt="${escapeHtml(entry.title)} animated SVG" width="${entry.width}" height="${entry.height}" loading="lazy">
        <div class="tile-body">
          <div class="tile-head"><h3>${escapeHtml(entry.title)}</h3><span class="tile-kind">${escapeHtml(entry.kind)}</span></div>
          <div class="meta"><span>${entry.layers} layers</span><span>${entry.duration}s</span><span>${entry.fps} fps</span><span>${entry.width}x${entry.height}</span><span class="meta-strong">${escapeHtml(entry.easings.join(", "))}</span></div>
          <div class="links">${chipLink(files.gif, "GIF")}${chipLink(files.svg, "animated SVG")}${chipLink(files.sprite, "sprite sheet")}${chipLink(files.spriteJson, "sprite JSON")}</div>
        </div>
      </article>`;
}

function physicsCard(entry) {
  const files = {
    svg: `assets/physics/${entry.id}.replay.svg`,
    gif: `assets/physics/${entry.id}.replay.gif`,
    trajectory: `assets/physics/${entry.id}.trajectory.json`,
  };
  return `      <article class="card tile wide">
        <img src="${escapeHtml(files.svg)}" alt="${escapeHtml(entry.title)} physics replay" width="640" height="400" loading="lazy">
        <div class="tile-body">
          <div class="tile-head"><h3>${escapeHtml(entry.title)}</h3><span class="tile-kind">${escapeHtml(entry.kind)}</span></div>
          <div class="meta"><span>engine corbi</span><span>${entry.bodies} bodies</span>${entry.joints > 0 ? `<span>${entry.joints} joints</span>` : ""}<span>${entry.frames} frames</span><span>${entry.events} contacts</span><span>${entry.duration}s</span></div>
          <div class="links">${chipLink(files.gif, "GIF")}${chipLink(files.svg, "animated SVG")}${chipLink(files.trajectory, "trajectory JSON")}</div>
        </div>
      </article>`;
}

function buildHtml(assetsDir) {
  const models = modelEntries(assetsDir);
  const anims = animEntries(assetsDir);
  const physics = physicsEntries(assetsDir);
  const css = readFileSync(path.join(viewerDir, "viewer.css"), "utf8");
  const js = readFileSync(path.join(viewerDir, "viewer.js"), "utf8");
  const faces = fontFacesCss();
  const inlineData = models.map((entry) => ({
    id: entry.id,
    title: entry.title,
    kind: entry.kind,
    positions: entry.mesh.positions,
    normals: entry.mesh.normals,
    triangles: entry.mesh.triangles,
    colors: entry.mesh.colors,
    bounds: entry.mesh.bounds,
    stats: entry.stats,
    links: [
      { label: "PNG", href: entry.files.png },
      { label: "GLB", href: entry.files.glb },
      { label: "OBJ", href: entry.files.obj },
      { label: "STL", href: entry.files.stl },
      { label: "mesh JSON", href: entry.files.json },
    ],
  }));
  const assetCount = models.length * 6 + anims.length * 4 + physics.length * 3;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Corbi Motion Studio</title>
<style>
${faces}
${css}
</style>
</head>
<body>
<header class="topbar">
  <div class="brand">${markSvg()}<span>Motion Studio</span></div>
  <div class="counts">4 tools / ${assetCount} artifacts</div>
</header>
<main>
  <section aria-labelledby="page-title">
    <h1 id="page-title">Motion Studio</h1>
    <p class="sub">mesh-tool.mjs / anim-tool.mjs / physics-tool.mjs / toonz-tool.mjs</p>
    <div class="hero-grid">
      <div class="card stage">
        <canvas id="viewport" width="560" height="392" tabindex="0" role="img" aria-label="Interactive 3D model preview"></canvas>
        <div class="stage-foot">
          <div class="chips" id="model-switch" role="group" aria-label="Model"></div>
          <span class="hint">Drag to orbit / arrows rotate</span>
        </div>
      </div>
      <aside class="card inspector">
        <p class="inspector-title" id="inspector-title">corbi-mark</p>
        <dl class="stats" id="inspector-stats"></dl>
        <div class="links" id="inspector-links"></div>
      </aside>
    </div>
  </section>

  <section>
    <h2>3D studio</h2>
    <div class="grid models">
${models.map(modelCard).join("\n")}
    </div>
  </section>

  <section>
    <h2>Animation</h2>
    <div class="grid two">
${anims.map(animCard).join("\n")}
    </div>
  </section>

  <section>
    <h2>Physics</h2>
    <div class="grid two">
${physics.map(physicsCard).join("\n")}
    </div>
  </section>

  <section>
    <h2>Tool map</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Tool</th><th>Command</th><th>Output</th></tr></thead>
        <tbody>
          <tr><td class="tool-name">mesh-tool</td><td><code>node tools/motion/bin/mesh-tool.mjs build gear</code></td><td>GLB, OBJ, STL, mesh JSON, PNG, turntable GIF</td></tr>
          <tr><td class="tool-name">anim-tool</td><td><code>node tools/motion/bin/anim-tool.mjs build logo-reveal</code></td><td>animated SVG, GIF, sprite sheet PNG + JSON</td></tr>
          <tr><td class="tool-name">physics-tool</td><td><code>node tools/motion/bin/physics-tool.mjs run dominoes</code></td><td>trajectory JSON, animated replay SVG, GIF</td></tr>
          <tr><td class="tool-name">toonz-tool</td><td><code>node tools/toonz/bin/toonz-tool.mjs inspect scene.tnz</code></td><td>columns, levels, frame range, missing drawings</td></tr>
          <tr><td class="tool-name">motion-viewer</td><td><code>node tools/motion/bin/motion-viewer.mjs</code></td><td>this page</td></tr>
        </tbody>
      </table>
    </div>
    <h3 style="margin-top:20px">Engines</h3>
    <div class="engines">
      <div class="engine"><span class="engine-name"><span class="dot on"></span>corbi</span><small>built-in 2D impulse solver, 120 Hz</small></div>
      <div class="engine"><span class="engine-name"><span class="dot"></span>rapier</span><small>Dimforge / 3D / install-gated</small></div>
      <div class="engine"><span class="engine-name"><span class="dot"></span>box2d</span><small>planck JS port / install-gated</small></div>
      <div class="engine"><span class="engine-name"><span class="dot"></span>mujoco</span><small>Google DeepMind / install-gated</small></div>
    </div>
    <h3 style="margin-top:20px">Formats</h3>
    <ul class="legend">
      <li><strong>OBJ / STL / GLB</strong><span>raw + binary STL, glTF 2.0 binary with materials, normals, bounds</span></li>
      <li><strong>PNG / GIF89a</strong><span>900x675 2x SSAA hero renders, 24-frame turntables, animated replays</span></li>
      <li><strong>Animated SVG</strong><span>SMIL keyframes sampled per frame with easing (incl. spring, bounce, elastic)</span></li>
      <li><strong>Sprite sheet</strong><span>8-column PNG grid + JSON frame descriptors</span></li>
      <li><strong>Trajectory JSON</strong><span>per-frame body states + contact events, deterministic across runs</span></li>
    </ul>
  </section>
</main>
<footer>
  <span>Corbi Motion Studio / zero-dependency Node</span>
  <span>docs/showcase/motion-toolkit.html</span>
</footer>
<script>window.CORBI_MODELS = ${JSON.stringify(inlineData)};</script>
<script>
${js}
</script>
</body>
</html>
`;
  return html;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(HELP);
    return 0;
  }
  let outFile = defaultOutFile;
  if (args.out !== null) outFile = path.resolve(args.out);
  let assetsDir = defaultAssetsDir;
  if (args.assets !== null) assetsDir = path.resolve(args.assets);
  const html = buildHtml(assetsDir);
  mkdirSync(path.dirname(outFile), { recursive: true });
  writeFileSync(outFile, html, "utf8");
  const embedsFonts = html.includes("@font-face");
  console.log(`ok motion-toolkit.html ${Math.round(html.length / 1024)} KB -> ${outFile}`);
  console.log(`   assets ${assetsDir}`);
  console.log(`   fonts ${embedsFonts ? "Corbi Grotesk embedded" : "absent, system stack"}`);
  return 0;
}

try {
  const code = await main();
  process.exitCode = code;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
