import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [scenePath, trajectoryPath] = process.argv.slice(2);

function valueOr(value, replacement) {
  if (value === undefined) return replacement;
  return value;
}
if (scenePath === undefined || trajectoryPath === undefined) {
  console.error("usage: rapier.mjs <scene.json> <trajectory.json>");
  process.exit(2);
}

const scene = JSON.parse(readFileSync(scenePath, "utf8"));
if (scene.joints !== undefined && scene.joints.length > 0) {
  console.error("rapier bridge does not map 2D joints; use --engine corbi for joint scenes");
  process.exit(1);
}

const binDir = process.env.CORBI_MOTION_BIN;
if (binDir === undefined) {
  console.error("CORBI_MOTION_BIN is not set");
  process.exit(1);
}
const pkgDir = path.join(binDir, "rapier", "node_modules", "@dimforge", "rapier3d-compat");
const pkg = JSON.parse(readFileSync(path.join(pkgDir, "package.json"), "utf8"));
let entryName = pkg.main;
if (pkg.module !== undefined) entryName = pkg.module;
if (pkg.exports !== undefined) {
  const root = pkg.exports["."];
  if (typeof root === "string") entryName = root;
}
const mod = await import(pathToFileURL(path.join(pkgDir, entryName)).href);
const RAPIER = valueOr(mod.default, mod);
await RAPIER.init();

const gravity = { x: scene.gravity[0], y: scene.gravity[1], z: 0 };
const world = new RAPIER.World(gravity);
world.timestep = 1 / 120;

const handles = [];
for (let i = 0; i < scene.bodies.length; i++) {
  const def = scene.bodies[i];
  const isStatic = def.static === true;
  const angle = (valueOr(def.angle, 0) * Math.PI) / 180;
  const quat = { x: 0, y: 0, z: Math.sin(angle / 2), w: Math.cos(angle / 2) };
  let bodyDesc;
  if (isStatic) {
    bodyDesc = RAPIER.RigidBodyDesc.fixed().setTranslation(def.x, def.y, 0).setRotation(quat);
  } else {
    bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(def.x, def.y, 0)
      .setRotation(quat)
      .setLinvel(valueOr(def.vx, 0), valueOr(def.vy, 0), 0)
      .enabledRotations(false, false, true);
  }
  const body = world.createBody(bodyDesc);
  let colliderDesc;
  if (def.shape === "circle") colliderDesc = RAPIER.ColliderDesc.ball(def.r);
  else if (def.shape === "box") colliderDesc = RAPIER.ColliderDesc.cuboid(def.w / 2, def.h / 2, Math.min(def.w, def.h) / 2);
  else throw new Error(`rapier bridge supports circle and box bodies, got ${def.shape}`);
  if (!isStatic) {
    colliderDesc.setDensity(valueOr(def.density, 1));
  }
  colliderDesc.setRestitution(valueOr(def.restitution, 0.2));
  colliderDesc.setFriction(valueOr(def.friction, 0.45));
  world.createCollider(colliderDesc, body);
  handles.push(body);
}

const fps = valueOr(scene.fps, 30);
const frameCount = Math.round(scene.duration * fps);
const totalSteps = Math.round(scene.duration * 120);
const frames = [];
const readFrame = (time) => {
  const states = [];
  for (const body of handles) {
    const t = body.translation();
    const q = body.rotation();
    let angle = 2 * Math.atan2(q.z, q.w);
    if (q.w < 0) angle = 2 * Math.atan2(-q.z, -q.w);
    states.push([t.x, t.y, angle]);
  }
  frames.push({ t: time, bodies: states });
};
readFrame(0);
let frameIndex = 1;
for (let step = 1; step <= totalSteps; step++) {
  world.step();
  if (frameIndex < frameCount && step / 120 >= frameIndex / fps - 1e-9) {
    readFrame(frameIndex / fps);
    frameIndex++;
  }
}
const trajectory = {
  name: scene.name,
  engine: "rapier",
  dt: 1 / 120,
  fps,
  duration: scene.duration,
  frames,
  bodies: scene.bodies.map((def, index) => ({
    id: valueOr(def.id, `body-${index}`),
    shape: def.shape,
    r: def.r,
    w: def.w,
    h: def.h,
    static: def.static === true,
    color: def.color,
  })),
  events: [],
};
writeFileSync(trajectoryPath, JSON.stringify(trajectory));
console.log(`rapier: ${scene.bodies.length} bodies, ${totalSteps} steps -> ${frames.length} frames`);
