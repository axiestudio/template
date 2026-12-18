import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { simulate, trajectoryToScene } from "../lib/physics.mjs";
import { buildAnimatedSvg } from "../lib/anim.mjs";
import { engineInfo, engineInstalled, enginesReport, installPlan } from "../lib/engines.mjs";

const motionDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function loadScene(name) {
  return JSON.parse(readFileSync(path.join(motionDir, "scenes", `${name}.physics.json`), "utf8"));
}

function bodyIndex(trajectory, id) {
  return trajectory.bodies.findIndex((body) => body.id === id);
}

test("free fall: a lone ball settles on the ground with restitution bounce events", () => {
  const scene = {
    name: "fall",
    width: 320,
    height: 200,
    fps: 30,
    duration: 2.0,
    gravity: [0, 9.8],
    worldScale: 40,
    origin: [160, 80],
    background: "#000000",
    bodies: [
      { id: "ground", shape: "box", w: 12, h: 0.5, x: 0, y: 3.25, static: true, restitution: 0.3, friction: 0.5 },
      { id: "ball", shape: "circle", r: 0.5, x: 0, y: -2.0, restitution: 0.3, friction: 0.4 },
    ],
  };
  const trajectory = simulate(scene);
  assert.equal(trajectory.frames.length, 60);
  const index = bodyIndex(trajectory, "ball");
  const last = trajectory.frames[trajectory.frames.length - 1].bodies[index];
  assert.ok(Math.abs(last[1] - (3.0 - 0.5)) < 0.08, `expected resting y near 2.5, got ${last[1]}`);
  const prev = trajectory.frames[trajectory.frames.length - 3].bodies[index];
  assert.ok(Math.abs(last[1] - prev[1]) < 0.05, "ball has come to rest");
  assert.ok(trajectory.events.some((event) => event.a === "ground"), "ground contact event recorded");
});

test("pyramid 5-4-3-2-1 stack stays stable", () => {
  const scene = loadScene("pyramid");
  const trajectory = simulate(scene);
  let maxDisplacement = 0;
  const first = trajectory.frames[0].bodies;
  const last = trajectory.frames[trajectory.frames.length - 1].bodies;
  for (let i = 0; i < last.length; i++) {
    if (trajectory.bodies[i].static) continue;
    maxDisplacement = Math.max(maxDisplacement, Math.hypot(last[i][0] - first[i][0], last[i][1] - first[i][1]));
  }
  assert.ok(maxDisplacement < 0.15, `pyramid displaced ${maxDisplacement}`);
  assert.ok(trajectory.events.length >= 20, "stack generated contact events");
});

test("dominoes chain reaction topples the row", () => {
  const scene = loadScene("dominoes");
  const trajectory = simulate(scene);
  const index = bodyIndex(trajectory, "domino-13");
  const first = trajectory.frames[0].bodies[index];
  const last = trajectory.frames[trajectory.frames.length - 1].bodies[index];
  assert.ok(Math.abs(last[2] - first[2]) > 0.4, "last domino rotates");
  assert.ok(trajectory.events.length > 30, "many contacts");
});

test("distance joints keep pendulum balls at their rod length", () => {
  const scene = loadScene("pendulum");
  const trajectory = simulate(scene);
  let worstError = 0;
  for (const joint of scene.joints) {
    const aIndex = bodyIndex(trajectory, joint.a);
    const bIndex = bodyIndex(trajectory, joint.b);
    for (const frame of trajectory.frames) {
      const a = frame.bodies[aIndex];
      const b = frame.bodies[bIndex];
      const distance = Math.hypot(b[0] - a[0], b[1] - a[1]);
      worstError = Math.max(worstError, Math.abs(distance - joint.length));
    }
  }
  assert.ok(worstError < 0.06, `rod length error ${worstError}`);
  const ballIndex = bodyIndex(trajectory, "pendulum-1");
  const xs = trajectory.frames.map((frame) => frame.bodies[ballIndex][0]);
  assert.ok(Math.max(...xs) - Math.min(...xs) > 1.5, "pendulum swings");
});

test("simulation is deterministic and replay scene converts", () => {
  const scene = loadScene("drop");
  const first = simulate(scene);
  const second = simulate(scene);
  assert.deepEqual(first.frames, second.frames);
  assert.deepEqual(first.events, second.events);
  const replay = trajectoryToScene(scene, first);
  assert.equal(replay.width, scene.width);
  const svg = buildAnimatedSvg(replay);
  assert.ok(svg.includes("<animateTransform"));
  assert.ok(!svg.includes("NaN"));
  assert.ok(replay.layers.some((layer) => layer.type === "circle"));
});

test("engines are reported and external engines fail loudly when not installed", () => {
  const report = enginesReport();
  for (const id of ["corbi", "rapier", "box2d", "mujoco"]) assert.ok(report.includes(id), id);
  assert.equal(engineInstalled("corbi"), true);
  const rapier = engineInfo("rapier");
  assert.ok(rapier.upstream.includes("dimforge/rapier"));
  assert.equal(rapier.installed, false);
  assert.ok(installPlan("rapier")[0].includes("@dimforge/rapier3d-compat"));
  assert.ok(installPlan("box2d")[0].includes("planck"));
  assert.ok(installPlan("mujoco")[0].includes("pip install"));
  assert.throws(() => engineInfo("unknown"), /Unknown engine/);
});
