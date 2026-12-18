import { sceneFromBodyFrames } from "./anim.mjs";
import { valueOr } from "./values.mjs";

const DT = 1 / 120;
const ITERATIONS = 12;
const PENETRATION_SLOP = 0.012;
const BAUMGARTE = 0.2;
const RESTITUTION_THRESHOLD = 1.0;

function cross(a, b) {
  return a[0] * b[1] - a[1] * b[0];
}

function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1];
}

function norm(a) {
  const len = Math.hypot(a[0], a[1]);
  if (len < 1e-12) return [0, 0];
  return [a[0] / len, a[1] / len];
}

function rotate(v, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c];
}

function polygonArea(verts) {
  let area = 0;
  for (let i = 0; i < verts.length; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % verts.length];
    area += a[0] * b[1] - a[1] * b[0];
  }
  return area / 2;
}

function polygonCentroid(verts) {
  let area = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < verts.length; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % verts.length];
    const cr = a[0] * b[1] - a[1] * b[0];
    area += cr;
    cx += (a[0] + b[0]) * cr;
    cy += (a[1] + b[1]) * cr;
  }
  area /= 2;
  if (Math.abs(area) < 1e-12) return [0, 0];
  return [cx / (6 * area), cy / (6 * area)];
}

function polygonInertia(verts, density) {
  let numerator = 0;
  let area = 0;
  for (let i = 0; i < verts.length; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % verts.length];
    const cr = Math.abs(cross(a, b));
    area += a[0] * b[1] - a[1] * b[0];
    numerator += cr * (dot(a, a) + dot(a, b) + dot(b, b));
  }
  const mass = density * Math.abs(area) / 2;
  const centroid = polygonCentroid(verts);
  const inertiaAboutOrigin = (density * numerator) / 12;
  const inertia = inertiaAboutOrigin - mass * dot(centroid, centroid);
  return { mass, inertia: Math.max(inertia, mass * 0.0001) };
}

function makeBody(def, index) {
  const id = valueOr(def.id, `body-${index}`);
  const isStatic = def.static === true;
  const density = valueOr(def.density, 1);
  const restitution = valueOr(def.restitution, 0.2);
  const friction = valueOr(def.friction, 0.45);
  const color = valueOr(def.color, "#94A3B8");
  const x = def.x;
  const y = def.y;
  const angleDeg = valueOr(def.angle, 0);
  const body = {
    id,
    index,
    shape: def.shape,
    isStatic,
    x,
    y,
    angle: (angleDeg * Math.PI) / 180,
    vx: valueOr(def.vx, 0),
    vy: valueOr(def.vy, 0),
    av: valueOr(def.av, 0),
    density,
    restitution,
    friction,
    color,
  };
  if (def.shape === "circle") {
    body.radius = def.r;
    const mass = density * Math.PI * def.r * def.r;
    body.mass = mass;
    body.inertia = 0.5 * mass * def.r * def.r;
    body.localVerts = null;
  } else if (def.shape === "box") {
    const hw = def.w / 2;
    const hh = def.h / 2;
    body.w = def.w;
    body.h = def.h;
    body.localVerts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
    const props = polygonInertia(body.localVerts, density);
    body.mass = props.mass;
    body.inertia = props.inertia;
  } else if (def.shape === "polygon") {
    let verts = def.points.map((p) => [p[0], p[1]]);
    if (polygonArea(verts) < 0) verts = verts.reverse();
    body.localVerts = verts;
    const props = polygonInertia(verts, density);
    body.mass = props.mass;
    body.inertia = props.inertia;
  } else {
    throw new Error(`Unknown body shape: ${def.shape}`);
  }
  body.invMass = isStatic ? 0 : 1 / body.mass;
  body.invInertia = isStatic ? 0 : 1 / body.inertia;
  body.worldVerts = null;
  body.worldNormals = null;
  updateWorldShape(body);
  return body;
}

function updateWorldShape(body) {
  if (body.shape === "circle") return;
  const verts = [];
  const normals = [];
  for (const local of body.localVerts) {
    const r = rotate(local, body.angle);
    verts.push([body.x + r[0], body.y + r[1]]);
  }
  for (let i = 0; i < verts.length; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % verts.length];
    const edge = [b[0] - a[0], b[1] - a[1]];
    normals.push(norm([edge[1], -edge[0]]));
  }
  body.worldVerts = verts;
  body.worldNormals = normals;
}

function support(polyBody, dir) {
  let bestVertex = polyBody.worldVerts[0];
  let bestDot = dot(bestVertex, dir);
  for (let i = 1; i < polyBody.worldVerts.length; i++) {
    const v = polyBody.worldVerts[i];
    const d = dot(v, dir);
    if (d > bestDot) {
      bestDot = d;
      bestVertex = v;
    }
  }
  return bestVertex;
}

function collideCircleCircle(A, B) {
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const r = A.radius + B.radius;
  const distSq = dx * dx + dy * dy;
  if (distSq >= r * r) return null;
  const dist = Math.sqrt(distSq);
  const normal = dist > 1e-9 ? [dx / dist, dy / dist] : [0, -1];
  const penetration = r - dist;
  const point = [A.x + normal[0] * (A.radius - penetration / 2), A.y + normal[1] * (A.radius - penetration / 2)];
  return { normal, contacts: [{ point, penetration }] };
}

function collidePolygonCircle(poly, circle) {
  const localCenter = rotate([circle.x - poly.x, circle.y - poly.y], -poly.angle);
  const verts = poly.localVerts;
  const normals = [];
  for (let i = 0; i < verts.length; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % verts.length];
    const edge = [b[0] - a[0], b[1] - a[1]];
    normals.push(norm([edge[1], -edge[0]]));
  }
  let bestSeparation = -Infinity;
  let bestIndex = 0;
  for (let i = 0; i < verts.length; i++) {
    const s = dot(normals[i], [localCenter[0] - verts[i][0], localCenter[1] - verts[i][1]]);
    if (s > circle.radius) return null;
    if (s > bestSeparation) {
      bestSeparation = s;
      bestIndex = i;
    }
  }
  const v1 = verts[bestIndex];
  const v2 = verts[(bestIndex + 1) % verts.length];
  let normalLocal;
  let closestLocal;
  let penetration;
  if (bestSeparation < 1e-9) {
    normalLocal = normals[bestIndex];
    closestLocal = [localCenter[0] - normalLocal[0] * bestSeparation, localCenter[1] - normalLocal[1] * bestSeparation];
    penetration = circle.radius - bestSeparation;
  } else {
    const d = [localCenter[0] - v1[0], localCenter[1] - v1[1]];
    const edge = [v2[0] - v1[0], v2[1] - v1[1]];
    const edgeLen = dot(edge, edge);
    const t = edgeLen > 0 ? dot(d, edge) : 0;
    if (t <= 0) {
      const delta = [localCenter[0] - v1[0], localCenter[1] - v1[1]];
      const dist = Math.hypot(delta[0], delta[1]);
      if (dist > circle.radius) return null;
      normalLocal = norm(delta);
      closestLocal = v1;
      penetration = circle.radius - dist;
    } else if (t >= edgeLen) {
      const delta = [localCenter[0] - v2[0], localCenter[1] - v2[1]];
      const dist = Math.hypot(delta[0], delta[1]);
      if (dist > circle.radius) return null;
      normalLocal = norm(delta);
      closestLocal = v2;
      penetration = circle.radius - dist;
    } else {
      normalLocal = normals[bestIndex];
      closestLocal = [localCenter[0] - normalLocal[0] * bestSeparation, localCenter[1] - normalLocal[1] * bestSeparation];
      penetration = circle.radius - bestSeparation;
    }
  }
  const normalWorld = rotate(normalLocal, poly.angle);
  const contactWorld = rotate(closestLocal, poly.angle);
  return {
    normal: normalWorld,
    contacts: [{ point: [poly.x + contactWorld[0], poly.y + contactWorld[1]], penetration }],
  };
}

function findAxisLeastPenetration(A, B) {
  let bestDistance = -Infinity;
  let bestIndex = 0;
  for (let i = 0; i < A.worldVerts.length; i++) {
    const n = A.worldNormals[i];
    const s = support(B, [-n[0], -n[1]]);
    const v = A.worldVerts[i];
    const d = dot(n, [s[0] - v[0], s[1] - v[1]]);
    if (d > bestDistance) {
      bestDistance = d;
      bestIndex = i;
    }
  }
  return { distance: bestDistance, face: bestIndex };
}

function findIncidentFace(refNormal, inc) {
  let minDot = Infinity;
  let face = 0;
  for (let i = 0; i < inc.worldNormals.length; i++) {
    const d = dot(inc.worldNormals[i], refNormal);
    if (d < minDot) {
      minDot = d;
      face = i;
    }
  }
  return face;
}

function clipSegmentToLine(points, normal, offset) {
  const out = [];
  if (points.length === 0) return out;
  const d0 = dot(points[0], normal) - offset;
  const d1 = dot(points[1], normal) - offset;
  if (d0 <= 0) out.push(points[0]);
  if (d1 <= 0) out.push(points[1]);
  if (d0 * d1 < 0) {
    const alpha = d0 / (d0 - d1);
    out.push([points[0][0] + alpha * (points[1][0] - points[0][0]), points[0][1] + alpha * (points[1][1] - points[0][1])]);
  }
  return out;
}

function collidePolygonPolygon(A, B) {
  const sepA = findAxisLeastPenetration(A, B);
  if (sepA.distance >= 0) return null;
  const sepB = findAxisLeastPenetration(B, A);
  if (sepB.distance >= 0) return null;
  let refBody = A;
  let incBody = B;
  let refFace = sepA.face;
  let flip = false;
  if (sepB.distance > sepA.distance + 0.0001) {
    refBody = B;
    incBody = A;
    refFace = sepB.face;
    flip = true;
  }
  const refNormal = refBody.worldNormals[refFace];
  const incFace = findIncidentFace(refNormal, incBody);
  const refV1 = refBody.worldVerts[refFace];
  const refV2 = refBody.worldVerts[(refFace + 1) % refBody.worldVerts.length];
  const tangent = norm([refV2[0] - refV1[0], refV2[1] - refV1[1]]);
  const incident = [
    incBody.worldVerts[incFace],
    incBody.worldVerts[(incFace + 1) % incBody.worldVerts.length],
  ];
  let clipped = clipSegmentToLine(incident, [-tangent[0], -tangent[1]], -dot(tangent, refV1));
  clipped = clipSegmentToLine(clipped, tangent, dot(tangent, refV2));
  const contacts = [];
  for (const point of clipped) {
    const separation = dot(refNormal, [point[0] - refV1[0], point[1] - refV1[1]]);
    if (separation <= 0.0001) contacts.push({ point, penetration: -separation });
  }
  if (contacts.length === 0) return null;
  const normal = flip ? [-refNormal[0], -refNormal[1]] : refNormal;
  return { normal, contacts };
}

function collide(A, B) {
  if (A.shape === "circle" && B.shape === "circle") return collideCircleCircle(A, B);
  if (A.shape !== "circle" && B.shape === "circle") return collidePolygonCircle(A, B);
  if (A.shape === "circle" && B.shape !== "circle") {
    const result = collidePolygonCircle(B, A);
    if (result === null) return null;
    return { normal: [-result.normal[0], -result.normal[1]], contacts: result.contacts };
  }
  return collidePolygonPolygon(A, B);
}

function velocityAt(body, r) {
  return [body.vx - body.av * r[1], body.vy + body.av * r[0]];
}

function applyImpulse(body, impulse, r) {
  body.vx += impulse[0] * body.invMass;
  body.vy += impulse[1] * body.invMass;
  body.av += (r[0] * impulse[1] - r[1] * impulse[0]) * body.invInertia;
}

function prepareManifold(manifold) {
  const n = manifold.normal;
  const tangent = [n[1], -n[0]];
  const A = manifold.A;
  const B = manifold.B;
  const mu = Math.sqrt(A.friction * B.friction);
  for (const contact of manifold.contacts) {
    const p = contact.point;
    contact.rA = [p[0] - A.x, p[1] - A.y];
    contact.rB = [p[0] - B.x, p[1] - B.y];
    const rnA = cross(contact.rA, n);
    const rnB = cross(contact.rB, n);
    const kNormal = A.invMass + B.invMass + A.invInertia * rnA * rnA + B.invInertia * rnB * rnB;
    contact.massN = kNormal > 0 ? 1 / kNormal : 0;
    const rtA = cross(contact.rA, tangent);
    const rtB = cross(contact.rB, tangent);
    const kTangent = A.invMass + B.invMass + A.invInertia * rtA * rtA + B.invInertia * rtB * rtB;
    contact.massT = kTangent > 0 ? 1 / kTangent : 0;
    contact.Pn = 0;
    contact.Pt = 0;
    const relVel = [
      velocityAt(B, contact.rB)[0] - velocityAt(A, contact.rA)[0],
      velocityAt(B, contact.rB)[1] - velocityAt(A, contact.rA)[1],
    ];
    const vn0 = dot(relVel, n);
    contact.e = vn0 < -RESTITUTION_THRESHOLD ? Math.min(A.restitution, B.restitution) : 0;
    contact.rest = -contact.e * vn0;
    contact.bias = (BAUMGARTE / DT) * Math.max(0, contact.penetration - PENETRATION_SLOP);
    contact.mu = mu;
    contact.tangent = tangent;
  }
}

function solveManifold(manifold) {
  const n = manifold.normal;
  const A = manifold.A;
  const B = manifold.B;
  for (const c of manifold.contacts) {
    const va = velocityAt(A, c.rA);
    const vb = velocityAt(B, c.rB);
    const rv = [vb[0] - va[0], vb[1] - va[1]];
    const vn = dot(rv, n);
    const dPn = c.massN * (-vn + c.bias + c.rest);
    const oldPn = c.Pn;
    c.Pn = Math.max(0, oldPn + dPn);
    const impulseN = c.Pn - oldPn;
    applyImpulse(A, [-n[0] * impulseN, -n[1] * impulseN], c.rA);
    applyImpulse(B, [n[0] * impulseN, n[1] * impulseN], c.rB);
    const va2 = velocityAt(A, c.rA);
    const vb2 = velocityAt(B, c.rB);
    const rv2 = [vb2[0] - va2[0], vb2[1] - va2[1]];
    const vt = dot(rv2, c.tangent);
    let dPt = c.massT * -vt;
    const maxPt = c.mu * c.Pn;
    const oldPt = c.Pt;
    let newPt = oldPt + dPt;
    if (newPt > maxPt) newPt = maxPt;
    if (newPt < -maxPt) newPt = -maxPt;
    dPt = newPt - oldPt;
    c.Pt = newPt;
    applyImpulse(A, [-c.tangent[0] * dPt, -c.tangent[1] * dPt], c.rA);
    applyImpulse(B, [c.tangent[0] * dPt, c.tangent[1] * dPt], c.rB);
  }
}

function makeJoint(def, bodiesById) {
  const A = bodiesById.get(def.a);
  const B = bodiesById.get(def.b);
  if (A === undefined || B === undefined) throw new Error(`Joint references unknown body: ${def.a} / ${def.b}`);
  const localA = valueOr(def.anchorA, [0, 0]);
  const localB = valueOr(def.anchorB, [0, 0]);
  let length = def.length;
  if (length === undefined) {
    const rA = rotate(localA, A.angle);
    const rB = rotate(localB, B.angle);
    length = Math.hypot(B.x + rB[0] - (A.x + rA[0]), B.y + rB[1] - (A.y + rA[1]));
  }
  return { A, B, localA, localB, length };
}

function solveJoint(joint) {
  const A = joint.A;
  const B = joint.B;
  const rA = rotate(joint.localA, A.angle);
  const rB = rotate(joint.localB, B.angle);
  const anchorA = [A.x + rA[0], A.y + rA[1]];
  const anchorB = [B.x + rB[0], B.y + rB[1]];
  const delta = [anchorB[0] - anchorA[0], anchorB[1] - anchorA[1]];
  const len = Math.hypot(delta[0], delta[1]);
  if (len < 1e-9) return;
  const n = [delta[0] / len, delta[1] / len];
  const C = len - joint.length;
  const va = velocityAt(A, rA);
  const vb = velocityAt(B, rB);
  const vn = dot([vb[0] - va[0], vb[1] - va[1]], n);
  const crA = cross(rA, n);
  const crB = cross(rB, n);
  const k = A.invMass + B.invMass + A.invInertia * crA * crA + B.invInertia * crB * crB;
  if (k <= 0) return;
  const lambda = -(vn + (0.25 / DT) * C) / k;
  applyImpulse(A, [-n[0] * lambda, -n[1] * lambda], rA);
  applyImpulse(B, [n[0] * lambda, n[1] * lambda], rB);
}

export function simulate(scene) {
  if (scene.gravity === undefined) throw new Error("Physics scene needs gravity");
  if (scene.worldScale === undefined) throw new Error("Physics scene needs worldScale");
  if (scene.origin === undefined) throw new Error("Physics scene needs origin");
  const bodies = scene.bodies.map((def, index) => makeBody(def, index));
  const bodiesById = new Map();
  for (const body of bodies) bodiesById.set(body.id, body);
  const joints = valueOr(scene.joints, []).map((def) => makeJoint(def, bodiesById));
  const fps = valueOr(scene.fps, 30);
  const frameCount = Math.round(scene.duration * fps);
  const totalSteps = Math.round(scene.duration / DT);
  const gravity = scene.gravity;
  const frames = [];
  const events = [];
  let frameIndex = 0;
  let lastPairSet = new Set();
  const recordFrame = (time) => {
    frames.push({
      t: Math.round(time * 10000) / 10000,
      bodies: bodies.map((b) => [Math.round(b.x * 100000) / 100000, Math.round(b.y * 100000) / 100000, Math.round(b.angle * 100000) / 100000]),
    });
  };
  recordFrame(0);
  frameIndex = 1;
  for (let step = 1; step <= totalSteps; step++) {
    for (const body of bodies) {
      if (body.isStatic) continue;
      body.vx += gravity[0] * DT;
      body.vy += gravity[1] * DT;
    }
    for (const body of bodies) updateWorldShape(body);
    const manifolds = [];
    const pairSet = new Set();
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const A = bodies[i];
        const B = bodies[j];
        if (A.isStatic && B.isStatic) continue;
        const result = collide(A, B);
        if (result === null) continue;
        const manifold = { A, B, normal: result.normal, contacts: result.contacts };
        manifolds.push(manifold);
        const key = `${A.id}|${B.id}`;
        pairSet.add(key);
        if (!lastPairSet.has(key)) {
          const c = result.contacts[0];
          const relV = [
            velocityAt(B, [c.point[0] - B.x, c.point[1] - B.y])[0] - velocityAt(A, [c.point[0] - A.x, c.point[1] - A.y])[0],
            velocityAt(B, [c.point[0] - B.x, c.point[1] - B.y])[1] - velocityAt(A, [c.point[0] - A.x, c.point[1] - A.y])[1],
          ];
          events.push({
            t: Math.round(step * DT * 10000) / 10000,
            a: A.id,
            b: B.id,
            x: Math.round(c.point[0] * 1000) / 1000,
            y: Math.round(c.point[1] * 1000) / 1000,
            speed: Math.round(Math.abs(dot(relV, result.normal)) * 1000) / 1000,
          });
        }
      }
    }
    for (const manifold of manifolds) prepareManifold(manifold);
    for (let iter = 0; iter < ITERATIONS; iter++) {
      for (const joint of joints) solveJoint(joint);
      for (const manifold of manifolds) solveManifold(manifold);
    }
    for (const body of bodies) {
      if (body.isStatic) continue;
      body.x += body.vx * DT;
      body.y += body.vy * DT;
      body.angle += body.av * DT;
    }
    for (const body of bodies) updateWorldShape(body);
    lastPairSet = pairSet;
    const nextFrameTime = frameIndex / fps;
    if (frameIndex < frameCount && step * DT >= nextFrameTime - 1e-9) {
      recordFrame(frameIndex / fps);
      frameIndex++;
    }
  }
  return {
    name: scene.name,
    dt: DT,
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
    events,
  };
}

function rot2(point, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [point[0] * c - point[1] * s, point[0] * s + point[1] * c];
}

export function trajectoryToScene(scene, trajectory) {
  const scale = scene.worldScale;
  const origin = scene.origin;
  const groups = [];
  const bodyDefs = scene.bodies.map((def, index) => ({ def, index }));
  const idToIndex = new Map();
  for (const entry of bodyDefs) idToIndex.set(entry.def.id, entry.index);
  const joints = valueOr(scene.joints, []);
  for (const joint of joints) {
    if (joint.length === undefined) continue;
    const aIndex = idToIndex.get(joint.a);
    const bIndex = idToIndex.get(joint.b);
    if (aIndex === undefined || bIndex === undefined) continue;
    const localA = valueOr(joint.anchorA, [0, 0]);
    const localB = valueOr(joint.anchorB, [0, 0]);
    const frames = [];
    for (const frame of trajectory.frames) {
      const stateA = frame.bodies[aIndex];
      const stateB = frame.bodies[bIndex];
      const rA = rot2(localA, stateA[2]);
      const rB = rot2(localB, stateB[2]);
      const ax = stateA[0] + rA[0];
      const ay = stateA[1] + rA[1];
      const bx = stateB[0] + rB[0];
      const by = stateB[1] + rB[1];
      frames.push({
        t: frame.t,
        x: origin[0] + ax * scale,
        y: origin[1] + ay * scale,
        rot: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI,
      });
    }
    groups.push({
      type: "polyline",
      stroke: "#3A4A5F",
      strokeWidth: 3,
      points: [
        [0, 0],
        [joint.length * scale, 0],
      ],
      frames,
    });
  }
  for (const entry of bodyDefs) {
    const def = entry.def;
    const index = entry.index;
    const group = {
      type: def.shape === "circle" ? "circle" : "rect",
      fill: valueOr(def.color, "#94A3B8"),
      frames: [],
    };
    if (def.shape === "circle") group.r = def.r * scale;
    else {
      group.w = def.w * scale;
      group.h = def.h * scale;
      group.rx = Math.min(4, def.w * scale * 0.08);
    }
    const worldToScreen = (x, y) => [origin[0] + (x - 0) * scale, origin[1] + (y - 0) * scale];
    for (const frame of trajectory.frames) {
      const state = frame.bodies[index];
      const pos = worldToScreen(state[0], state[1]);
      group.frames.push({ t: frame.t, x: pos[0], y: pos[1], rot: (state[2] * 180) / Math.PI });
    }
    groups.push(group);
  }
  return sceneFromBodyFrames({
    name: `${scene.name}-replay`,
    title: valueOr(scene.title, scene.name),
    width: scene.width,
    height: scene.height,
    fps: trajectory.fps,
    duration: scene.duration,
    background: valueOr(scene.background, "#07090D"),
    groups,
  });
}
