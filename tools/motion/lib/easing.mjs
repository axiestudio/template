const PI = Math.PI;

function makePower(name, exponent, kind) {
  if (kind === "in") return [name, (t) => t ** exponent];
  if (kind === "out") return [name, (t) => 1 - (1 - t) ** exponent];
  return [name, (t) => (t < 0.5 ? (2 ** (exponent - 1)) * t ** exponent : 1 - (2 ** (exponent - 1)) * (1 - t) ** exponent)];
}

function makeSine(name, kind) {
  if (kind === "in") return [name, (t) => 1 - Math.cos((t * PI) / 2)];
  if (kind === "out") return [name, (t) => Math.sin((t * PI) / 2)];
  return [name, (t) => -(Math.cos(PI * t) - 1) / 2];
}

function makeExpo(name, kind) {
  if (kind === "in") return [name, (t) => (t === 0 ? 0 : 2 ** (10 * t - 10))];
  if (kind === "out") return [name, (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t))];
  return [name, (t) => (t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2)];
}

function makeCirc(name, kind) {
  if (kind === "in") return [name, (t) => 1 - Math.sqrt(1 - t * t)];
  if (kind === "out") return [name, (t) => Math.sqrt(1 - (t - 1) ** 2)];
  return [name, (t) => (t < 0.5 ? (1 - Math.sqrt(1 - 4 * t * t)) / 2 : (Math.sqrt(1 - (2 * t - 2) ** 2) + 1) / 2)];
}

function makeBack(name, kind) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  if (kind === "in") return [name, (t) => c3 * t ** 3 - c1 * t * t];
  if (kind === "out") return [name, (t) => 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2];
  return [name, (t) => {
    const c2 = c1 * 1.525;
    if (t < 0.5) return ((2 * t) ** 2 * ((c2 + 1) * 2 * t - c2)) / 2;
    return ((2 * t - 2) ** 2 * ((c2 + 1) * (t * 2 - 2) + c2) + 2) / 2;
  }];
}

function bounceOutValue(t) {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) {
    const t2 = t - 1.5 / d1;
    return n1 * t2 * t2 + 0.75;
  }
  if (t < 2.5 / d1) {
    const t2 = t - 2.25 / d1;
    return n1 * t2 * t2 + 0.9375;
  }
  const t2 = t - 2.625 / d1;
  return n1 * t2 * t2 + 0.984375;
}

function makeElastic(name, kind) {
  const c4 = (2 * PI) / 3;
  if (kind === "in") return [name, (t) => (t === 0 ? 0 : t === 1 ? 1 : -(2 ** (10 * t - 10)) * Math.sin((t * 10 - 10.75) * c4))];
  return [name, (t) => (t === 0 ? 0 : t === 1 ? 1 : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1)];
}

const TABLE = new Map([
  ["linear", (t) => t],
  makePower("quadIn", 2, "in"),
  makePower("quadOut", 2, "out"),
  makePower("quadInOut", 2, "inOut"),
  makePower("cubicIn", 3, "in"),
  makePower("cubicOut", 3, "out"),
  makePower("cubicInOut", 3, "inOut"),
  makePower("quartIn", 4, "in"),
  makePower("quartOut", 4, "out"),
  makePower("quartInOut", 4, "inOut"),
  makePower("quintIn", 5, "in"),
  makePower("quintOut", 5, "out"),
  makePower("quintInOut", 5, "inOut"),
  makeSine("sineIn", "in"),
  makeSine("sineOut", "out"),
  makeSine("sineInOut", "inOut"),
  makeExpo("expoIn", "in"),
  makeExpo("expoOut", "out"),
  makeExpo("expoInOut", "inOut"),
  makeCirc("circIn", "in"),
  makeCirc("circOut", "out"),
  makeCirc("circInOut", "inOut"),
  makeBack("backIn", "in"),
  makeBack("backOut", "out"),
  makeBack("backInOut", "inOut"),
  ["bounceOut", bounceOutValue],
  ["bounceIn", (t) => 1 - bounceOutValue(1 - t)],
  makeElastic("elasticIn", "in"),
  makeElastic("elasticOut", "out"),
]);

export function springValue(t, stiffness, damping, mass) {
  const k = stiffness;
  const c = damping;
  const m = mass;
  if (t <= 0) return 0;
  const omega0 = Math.sqrt(k / m);
  const zeta = c / (2 * Math.sqrt(k * m));
  if (zeta < 1) {
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    const decay = Math.exp(-zeta * omega0 * t);
    return 1 - decay * (Math.cos(omegaD * t) + ((zeta * omega0) / omegaD) * Math.sin(omegaD * t));
  }
  if (zeta === 1) return 1 - Math.exp(-omega0 * t) * (1 + omega0 * t);
  const root = Math.sqrt(zeta * zeta - 1);
  const r1 = -omega0 * (zeta - root);
  const r2 = -omega0 * (zeta + root);
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}

export function easingNames() {
  return [...TABLE.keys(), "spring"].sort();
}

export function ease(name, t, options) {
  const clamped = t < 0 ? 0 : t > 1 ? 1 : t;
  if (name === "spring") {
    let stiffness = 180;
    let damping = 14;
    let mass = 1;
    if (options !== undefined) {
      if (options.stiffness !== undefined) stiffness = options.stiffness;
      if (options.damping !== undefined) damping = options.damping;
      if (options.mass !== undefined) mass = options.mass;
    }
    return springValue(clamped, stiffness, damping, mass);
  }
  const fn = TABLE.get(name);
  if (fn === undefined) throw new Error(`Unknown easing: ${name} (known: ${easingNames().join(", ")})`);
  return fn(clamped);
}
