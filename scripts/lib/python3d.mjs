// Two 3D-looking Pythons (blue and yellow, like the logo) curling around each
// other as a double helix that travels around a tilted ring under water.
//
// How the 3D look is made, with plain SVG that GitHub can show in an <img>:
// - The path is a real 3D curve (a helix wound around a ring), projected with a
//   tilted camera. Each snake body is a chain of overlapping spheres.
// - Each sphere is a circle with a radial gradient lit from the top left, so
//   the chain reads as a round, shaded body.
// - Every sphere follows the projected path with SMIL <animateMotion>, each one
//   a little behind the one before, so the body slithers along the helix.
// - Depth: spheres grow when the path comes towards the camera and shrink when
//   it goes away (<animateTransform type="scale">).
// - Over/under: the yellow snake is drawn behind the blue one, then shown again
//   with <use> through a fixed mask: the parts of the screen where the yellow
//   helix passes in front of the blue helix.
// The still version (reduced motion) places every sphere at its start point.

const TAU = Math.PI * 2;
const RING = 78; // ring radius
const WRAP = 15; // how far each snake winds out from the ring
const TWISTS = 5; // helix turns per lap
const TILT = (62 * Math.PI) / 180; // camera tilt
const DUR = 16; // seconds per lap
const DEFAULT_SEGMENTS = 92; // spheres per snake
const LENGTH = 0.56; // part of the lap each snake covers
const PATH_POINTS = 200; // points in the motion path
const STEPS = 24; // samples per lap for the depth scale

function point(u, phase) {
  const off = WRAP * Math.cos(TWISTS * u + phase);
  const z = WRAP * Math.sin(TWISTS * u + phase);
  const x = (RING + off) * Math.cos(u);
  const y = (RING + off) * Math.sin(u);
  return {
    X: x,
    Y: y * Math.cos(TILT) - z * Math.sin(TILT),
    D: y * Math.sin(TILT) + z * Math.cos(TILT), // bigger = nearer the camera
    u,
  };
}

// The projected curve, resampled so equal steps are equal screen distance.
// SMIL animateMotion moves at constant screen speed (calcMode "paced"), so the
// samples line up with where each sphere really is.
function curve(phase) {
  const N = 1440;
  const raw = [];
  for (let i = 0; i <= N; i++) raw.push(point((i / N) * TAU, phase));
  const cum = [0];
  for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + Math.hypot(raw[i].X - raw[i - 1].X, raw[i].Y - raw[i - 1].Y));
  const total = cum[N];
  const at = (f) => {
    const target = (((f % 1) + 1) % 1) * total;
    let lo = 0;
    let hi = N;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= target) lo = mid;
      else hi = mid;
    }
    const t = (target - cum[lo]) / Math.max(1e-9, cum[hi] - cum[lo]);
    const a = raw[lo];
    const b = raw[hi];
    return { X: a.X + (b.X - a.X) * t, Y: a.Y + (b.Y - a.Y) * t, D: a.D + (b.D - a.D) * t, u: a.u + (b.u - a.u) * t };
  };
  // fraction along this curve where the ring angle is u
  const fracOfU = (u) => {
    let lo = 0;
    let hi = N;
    const uu = ((u % TAU) + TAU) % TAU;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (raw[mid].u <= uu) lo = mid;
      else hi = mid;
    }
    return cum[lo] / total;
  };
  const pts = Array.from({ length: PATH_POINTS }, (_, i) => at(i / PATH_POINTS));
  const d = "M" + pts.map((q) => `${q.X.toFixed(1)},${q.Y.toFixed(1)}`).join(" L") + " Z";
  return { at, fracOfU, d };
}

const f2 = (n) => (Math.round(n * 100) / 100).toString();

export function python3d(p, { still = false, id = "py", segments = DEFAULT_SEGMENTS } = {}) {
  const SEGMENTS = segments;
  const blue = { phase: 0, c: curve(0) };
  const yellow = { phase: Math.PI, c: curve(Math.PI) };
  const maxD = RING + WRAP;

  const scaleAt = (c, f) => 1 + 0.2 * (c.at(f).D / maxD);
  const scaleVals = (c) => Array.from({ length: STEPS + 1 }, (_, i) => f2(scaleAt(c, i / STEPS))).join(";");
  // Static mask: the parts of the screen where the yellow helix passes in
  // front of the blue one. The helix never moves (the snakes move through
  // it), so one fixed mask over a <use> copy of the yellow snake is enough.
  const MS = 900;
  const ys = Array.from({ length: MS }, (_, i) => point((i / MS) * TAU, yellow.phase));
  const bs = Array.from({ length: MS }, (_, i) => point((i / MS) * TAU, blue.phase));
  const inFront = ys.map((q) => {
    let best = null;
    let bestD = 26 * 26;
    for (const b of bs) {
      const dd = (b.X - q.X) ** 2 + (b.Y - q.Y) ** 2;
      if (dd < bestD) {
        bestD = dd;
        best = b;
      }
    }
    return best !== null && q.D > best.D;
  });
  let maskPaths = "";
  let run = [];
  const flush = () => {
    if (run.length > 1) maskPaths += `<path d="M${run.map((q) => `${f2(q.X)},${f2(q.Y)}`).join(" L")}"/>`;
    run = [];
  };
  for (let i = 0; i <= MS; i++) {
    const j = i % MS;
    if (inFront[j]) run.push(ys[j]);
    else flush();
  }
  flush();
  const blueScale = scaleVals(blue.c);
  const yellowScale = scaleVals(yellow.c);

  // Both heads start at the same ring angle, side by side.
  const headU = 1.1;
  const startBlue = blue.c.fracOfU(headU);
  const startYellow = yellow.c.fracOfU(headU);

  const radius = (k) => {
    const t = k / (SEGMENTS - 1);
    const rMax = 10.5;
    if (t < 0.07) return rMax * (0.74 + (t / 0.07) * 0.26);
    if (t < 0.45) return rMax;
    return rMax * Math.max(0.26, 1 - ((t - 0.45) / 0.55) * 0.74);
  };
  // Python-like blotches that travel with the body.
  const blotch = (k) => Math.sin(k * 0.85) + 0.6 * Math.sin(k * 0.31 + 1.3) > 0.85;

  const begin = (start, k) => {
    const frac = (((start - k * (LENGTH / SEGMENTS)) % 1) + 1) % 1;
    return { frac, sec: f2(frac * DUR) };
  };

  function sphere(snake, name, k, start, scaleStr, front) {
    const b = begin(start, k);
    const fill = `url(#${id}-${name}${blotch(k) ? "-b" : ""})`;
    const r = f2(radius(k));
    if (still) {
      const q = snake.c.at(b.frac);
      return `<circle r="${r}" fill="${fill}" transform="translate(${f2(q.X)},${f2(q.Y)}) scale(${f2(scaleAt(snake.c, b.frac))})"/>`;
    }
    const timing = `dur="${DUR}s" begin="-${b.sec}s" repeatCount="indefinite"`;
    return (
      `<circle r="${r}" fill="${fill}">` +
      `<animateMotion ${timing}><mpath href="#${id}-path-${name}" xlink:href="#${id}-path-${name}"/></animateMotion>` +
      `<animateTransform attributeName="transform" type="scale" ${timing} values="${scaleStr}"/>` +
      `</circle>`
    );
  }

  function head(snake, name, start, scaleStr, front, col) {
    const b = begin(start, -2.2);
    const tongue = still
      ? ""
      : `<animate attributeName="opacity" dur="2.4s" repeatCount="indefinite" values="0;0;1;0;1;0" keyTimes="0;0.55;0.62;0.7;0.78;1"/>`;
    const shape = `
      <path d="M18,0 L28,0 M28,0 L33,-4 M28,0 L33,4" stroke="#E5534B" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0">${tongue}</path>
      <path d="M-10,-9 C2,-13 16,-9 20,-2 C21,0 21,0 20,2 C16,9 2,13 -10,9 C-14,5 -14,-5 -10,-9 Z" fill="url(#${id}-${name}-head)" stroke="${col.edge}" stroke-width="1.2"/>
      <path d="M-4,-5 C4,-7.5 11,-6 15,-2" fill="none" stroke="${col.hi}" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.75"/>
      <ellipse cx="7" cy="-6.8" rx="3.4" ry="2.9" fill="#F7F3E3"/><circle cx="8" cy="-6.9" r="1.8" fill="#0B1622"/><circle cx="7.3" cy="-7.6" r="0.6" fill="#FFFFFF"/>
      <ellipse cx="7" cy="6.8" rx="3.4" ry="2.9" fill="#F7F3E3"/><circle cx="8" cy="6.9" r="1.8" fill="#0B1622"/><circle cx="7.3" cy="6.2" r="0.6" fill="#FFFFFF"/>
      <circle cx="17.2" cy="-2.2" r="0.8" fill="${col.edge}"/><circle cx="17.2" cy="2.2" r="0.8" fill="${col.edge}"/>`;
    if (still) {
      const q = snake.c.at(b.frac);
      const n = snake.c.at(b.frac + 0.004);
      const ang = (Math.atan2(n.Y - q.Y, n.X - q.X) * 180) / Math.PI;
      return `<g transform="translate(${f2(q.X)},${f2(q.Y)}) rotate(${f2(ang)}) scale(${f2(scaleAt(snake.c, b.frac) * 0.72)})">${shape}</g>`;
    }
    const timing = `dur="${DUR}s" begin="-${b.sec}s" repeatCount="indefinite"`;
    return (
      `<g><g transform="scale(0.72)">${shape}</g>` +
      `<animateMotion ${timing} rotate="auto"><mpath href="#${id}-path-${name}" xlink:href="#${id}-path-${name}"/></animateMotion>` +
      `<animateTransform attributeName="transform" type="scale" ${timing} values="${scaleStr}"/>` +
      `</g>`
    );
  }

  const COL = {
    blue: { hi: "#B7DAFA", base: p.pyBlue, shade: "#24557F", edge: "#0F2A44", bBase: "#22507C", bShade: "#163A5C" },
    yellow: { hi: "#FFF7CC", base: p.pyYellow, shade: "#D6A316", edge: "#7A5A06", bBase: "#C98E14", bShade: "#94650A" },
  };
  const grad = (name, c) => `
    <radialGradient id="${id}-${name}" cx="0.36" cy="0.3" r="0.72">
      <stop offset="0" stop-color="${c.hi}"/><stop offset="0.3" stop-color="${c.base}"/><stop offset="0.86" stop-color="${c.shade}"/><stop offset="1" stop-color="${c.shade}"/>
    </radialGradient>
    <radialGradient id="${id}-${name}-b" cx="0.36" cy="0.3" r="0.72">
      <stop offset="0" stop-color="${c.hi}" stop-opacity="0.7"/><stop offset="0.3" stop-color="${c.bBase}"/><stop offset="0.86" stop-color="${c.bShade}"/><stop offset="1" stop-color="${c.bShade}"/>
    </radialGradient>
    <radialGradient id="${id}-${name}-head" cx="0.45" cy="0.3" r="0.8">
      <stop offset="0" stop-color="${c.hi}"/><stop offset="0.35" stop-color="${c.base}"/><stop offset="1" stop-color="${c.shade}"/>
    </radialGradient>`;

  const chain = (snake, name, start, scaleStr, front) => {
    let out = "";
    for (let k = SEGMENTS - 1; k >= 0; k--) out += sphere(snake, name, k, start, scaleStr, front);
    return out + head(snake, name, start, scaleStr, front, COL[name]);
  };

  return `
  <defs>
    ${grad("blue", COL.blue)}
    ${grad("yellow", COL.yellow)}
    <path id="${id}-path-blue" d="${blue.c.d}"/>
    <path id="${id}-path-yellow" d="${yellow.c.d}"/>
    <mask id="${id}-front" maskUnits="userSpaceOnUse" x="-200" y="-150" width="400" height="300">
      <g fill="none" stroke="#FFFFFF" stroke-width="30" stroke-linecap="round" stroke-linejoin="round">${maskPaths}</g>
    </mask>
    <radialGradient id="${id}-shadow"><stop offset="0" stop-color="#000" stop-opacity="0.35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="0" cy="72" rx="${RING + 40}" ry="14" fill="url(#${id}-shadow)"/>
  <g id="${id}-yellow-snake">${chain(yellow, "yellow", startYellow, yellowScale, false)}</g>
  ${chain(blue, "blue", startBlue, blueScale, false)}
  <use href="#${id}-yellow-snake" xlink:href="#${id}-yellow-snake" mask="url(#${id}-front)"/>`;
}
