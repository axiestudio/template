import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [scenePath, trajectoryPath] = process.argv.slice(2);

function valueOr(value, replacement) {
  if (value === undefined) return replacement;
  return value;
}
if (scenePath === undefined || trajectoryPath === undefined) {
  console.error("usage: box2d.mjs <scene.json> <trajectory.json>");
  process.exit(2);
}

const scene = JSON.parse(readFileSync(scenePath, "utf8"));
if (scene.joints !== undefined && scene.joints.length > 0) {
  console.error("box2d bridge does not map 2D joints; use --engine corbi for joint scenes");
  process.exit(1);
}

const binDir = process.env.CORBI_MOTION_BIN;
if (binDir === undefined) {
  console.error("CORBI_MOTION_BIN is not set");
  process.exit(1);
}
const pkgDir = path.join(binDir, "box2d", "node_modules", "planck");
const pkg = JSON.parse(readFileSync(path.join(pkgDir, "package.json"), "utf8"));
let entryName = pkg.main;
if (pkg.module !== undefined) entryName = pkg.module;
const mod = await import(pathToFileURL(path.join(pkgDir, entryName)).href);
const pl = valueOr(mod.default, mod);

const world = new pl.World({ gravity: new pl.Vec2(scene.gravity[0], scene.gravity[1]) });
const bodies = [];
for (let i = 0; i < scene.bodies.length; i++) {
  const def = scene.bodies[i];
  const isStatic = def.static === true;
  const bodyDef = {
    type: isStatic ? "static" : "dynamic",
    position: new pl.Vec2(def.x, def.y),
    angle: (valueOr(def.angle, 0) * Math.PI) / 180,
  };
  if (!isStatic) bodyDef.linearVelocity = new pl.Vec2(valueOr(def.vx, 0), valueOr(def.vy, 0));
  const body = world.createBody(bodyDef);
  let shape;
  if (def.shape === "circle") shape = new pl.Circle(def.r);
  else if (def.shape === "box") shape = new pl.Box(def.w / 2, def.h / 2);
  else throw new Error(`box2d bridge supports circle and box bodies, got ${def.shape}`);
  body.createFixture({
    shape,
    density: valueOr(def.density, 1),
    friction: valueOr(def.friction, 0.45),
    restitution: valueOr(def.restitution, 0.2),
  });
  bodies.push(body);
}

const fps = valueOr(scene.fps, 30);
const frameCount = Math.round(scene.duration * fps);
const totalSteps = Math.round(scene.duration * 120);
const frames = [];
const readFrame = (time) => {
  const states = [];
  for (const body of bodies) {
    const p = body.getPosition();
    states.push([p.x, p.y, body.getAngle()]);
  }
  frames.push({ t: time, bodies: states });
};
readFrame(0);
let frameIndex = 1;
for (let step = 1; step <= totalSteps; step++) {
  world.step(1 / 120, 8, 3);
  if (frameIndex < frameCount && step / 120 >= frameIndex / fps - 1e-9) {
    readFrame(frameIndex / fps);
    frameIndex++;
  }
}
const trajectory = {
  name: scene.name,
  engine: "box2d",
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
console.log(`box2d: ${scene.bodies.length} bodies, ${totalSteps} steps -> ${frames.length} frames`);
