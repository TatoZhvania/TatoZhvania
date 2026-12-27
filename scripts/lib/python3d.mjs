// Two Pythons (blue and yellow, like the logo) braided around each other,
// chasing each other round an oval under water.
//
// Built to stay light for the browser (a few dozen animated elements):
// - Each snake follows a fixed path: an oval with a sine wave on it. The two
//   waves are opposite, so the snakes cross at fixed, evenly spaced points.
// - The body is a stack of thick round-capped strokes on that path. Each
//   stroke shows one dash (stroke-dasharray) that ends at the head; thinner
//   strokes have longer dashes, which makes the tapered tail. Animating
//   stroke-dashoffset slides the whole body along the path, and the head rides
//   the same path with animateMotion, in step.
// - Round look: a dark copy shifted down-right under the body, light stripes
//   shifted up-left on top (light from the top left).
// - Over/under: the yellow snake is drawn under the blue one, then shown again
//   through a mask of small circles at every second crossing, with a soft
//   shadow on the blue one. The crossings never move, so the mask is fixed.
// - Blotches and scales are dash patterns on the same path, so they move
//   with the body.

const TAU = Math.PI * 2;
const RX = 118; // oval radius, horizontal
const RY = 50; // oval radius, vertical
const AMP = 13; // how far each snake swings off the oval
const WAVES = 6; // waves per lap -> 12 crossings
const DUR = 18; // seconds per lap
const W = 17; // body width at its widest
const BODY = 0.42; // body length as part of the lap
const N = 720; // points on each path

const f1 = (n) => (Math.round(n * 10) / 10).toString();
const f2 = (n) => (Math.round(n * 100) / 100).toString();

function pathPoints(sign) {
  const pts = [];
  for (let i = 0; i < N; i++) {
    const u = (i / N) * TAU;
    let nx = RY * Math.cos(u);
    let ny = RX * Math.sin(u);
    const nl = Math.hypot(nx, ny);
    nx /= nl;
    ny /= nl;
    const off = sign * AMP * Math.sin(WAVES * u);
    pts.push([RX * Math.cos(u) + off * nx, RY * Math.sin(u) + off * ny]);
  }
  return pts;
}

function lengthOf(pts) {
  let len = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    len += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return len;
}

// Taper: width levels, and how much of the body (from the head) each covers.
const LEVELS = [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2];
const coverage = (level) => (level >= 1 ? 0.45 : Math.min(1, 0.45 + ((1 - level) / 0.8) * 0.55));

export function python3d(p, { still = false, id = "py" } = {}) {
  const yPts = pathPoints(1);
  const bPts = pathPoints(-1);
  const P = lengthOf(yPts); // both paths have the same length
  const L = BODY * P;
  const pathD = (pts) => "M" + pts.map((q) => `${f1(q[0])},${f1(q[1])}`).join(" L") + " Z";

  const crossings = Array.from({ length: WAVES * 2 }, (_, k) => {
    const u = (k * Math.PI) / WAVES;
    return { x: RX * Math.cos(u), y: RY * Math.sin(u), yellowOver: k % 2 === 0 };
  });

  const COL = {
    blue: { hi: "#BCDDFB", base: p.pyBlue, shade: "#163A5C", blot: "#22527E", edge: "#0F2A44", iris: "#F2B233", brow: "#173E63" },
    yellow: { hi: "#FFF8D2", base: p.pyYellow, shade: "#9C6F07", blot: "#D9A01A", edge: "#6E5005", iris: "#E5532B", brow: "#A87908" },
  };

  // One stroke on the path showing dashes at [start, start+len] measured from
  // the tail (0) to the head (L). The body's tail sits at head - L.
  function slide(pathId, head, segs, attrs) {
    // The pattern starts at the first dash (a zero-length first dash would
    // draw a round dot at the tail), so the offset is moved by that start.
    const first = segs[0][0];
    const arr = [];
    let cursor = first;
    for (const [start, len] of segs) {
      if (arr.length) arr.push(Math.max(0.01, start - cursor));
      arr.push(Math.max(0.01, len));
      cursor = start + len;
    }
    arr.push(Math.max(0.01, P - (cursor - first)));
    const o = L - head - first;
    const anim = still
      ? ""
      : `<animate attributeName="stroke-dashoffset" values="${f1(o)};${f1(o - P)}" dur="${DUR}s" repeatCount="indefinite"/>`;
    return `<use href="#${pathId}" fill="none" stroke-dasharray="${arr.map(f2).join(" ")}" stroke-dashoffset="${f1(o)}" ${attrs}>${anim}</use>`;
  }

  function headEl(name, c, pathId, pts, head) {
    const eye = (k) => `
      <ellipse cx="9.5" cy="${7 * k}" rx="3.9" ry="3.3" fill="${c.edge}"/>
      <ellipse cx="9.5" cy="${7 * k}" rx="3.2" ry="2.7" fill="${c.iris}"/>
      <ellipse cx="9.8" cy="${7 * k}" rx="0.75" ry="2.5" fill="#05080B"/>
      <circle cx="8.6" cy="${6.1 * k}" r="0.55" fill="#FFFFFF" fill-opacity="0.9"/>
      <path d="M3.5,${11.6 * k} L15.5,${8.4 * k} L13.6,${5.6 * k} L5,${7.1 * k} Z" fill="${c.brow}"/>
      <path d="M5,${7.1 * k} L13.6,${5.6 * k}" stroke="${c.hi}" stroke-opacity="0.35" stroke-width="0.6"/>`;
    const tongue = still
      ? ""
      : `<animate attributeName="opacity" dur="2.4s" repeatCount="indefinite" values="0;0;1;0;1;0" keyTimes="0;0.55;0.62;0.7;0.78;1"/>`;
    const shape = `
      <path d="M22,0 L31,0 M31,0 L36,-3.5 M31,0 L36,3.5" stroke="#D93A3A" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0">${tongue}</path>
      <path d="M-10,-8 C-4,-11 2,-12.2 8,-10.6 C15,-8.6 21,-6 24,-2.6 C25.6,-1 25.6,1 24,2.6 C21,6 15,8.6 8,10.6 C2,12.2 -4,11 -10,8 C-12,4 -12,-4 -10,-8 Z" fill="url(#${id}-${name}-head)" stroke="${c.edge}" stroke-width="1"/>
      <g fill="none" stroke="${c.edge}" stroke-opacity="0.45" stroke-width="0.6">
        <path d="M-2,0 L19,0"/><path d="M16,-4.2 Q19.5,0 16,4.2"/><path d="M10,-5 Q14,0 10,5"/><path d="M3,-6.2 Q7,0 3,6.2"/><path d="M-4,-6.6 Q0,0 -4,6.6"/>
      </g>
      <path d="M-6,-6 C2,-9.5 12,-8 19,-3.4" fill="none" stroke="${c.hi}" stroke-width="1.4" stroke-linecap="round" stroke-opacity="0.55"/>
      ${[[19.5, 4.6], [16.6, 6.1], [13.6, 7.4]].map(([x, y]) => `<circle cx="${x}" cy="${-y}" r="0.55" fill="${c.edge}"/><circle cx="${x}" cy="${y}" r="0.55" fill="${c.edge}"/>`).join("")}
      <path d="M21.6,-2.4 l1.4,0.6 M21.6,2.4 l1.4,-0.6" stroke="${c.edge}" stroke-width="0.9" stroke-linecap="round"/>
      ${eye(-1)}${eye(1)}`;
    if (still) {
      const i = Math.round((head / P) * N) % N;
      const a = pts[i];
      const b = pts[(i + 2) % N];
      const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      return `<g transform="translate(${f1(a[0])},${f1(a[1])}) rotate(${f1(ang)}) scale(0.82)">${shape}</g>`;
    }
    const begin = f2((head / P) * DUR);
    return `<g><g transform="scale(0.82)">${shape}</g><animateMotion dur="${DUR}s" begin="-${begin}s" repeatCount="indefinite" rotate="auto"><mpath href="#${pathId}"/></animateMotion></g>`;
  }

  function snake(name, pathId, pts, head) {
    const c = COL[name];
    const s = (segs, attrs) => slide(pathId, head, segs, attrs);
    const layer = (level, color, dx, dy) => {
      const cov = coverage(level);
      const move = dx || dy ? ` transform="translate(${dx},${dy})"` : "";
      return s([[L * (1 - cov), L * cov]], `stroke="${color}" stroke-width="${f2(W * level)}" stroke-linecap="round"${move}`);
    };
    const shade = LEVELS.map((lv) => layer(lv, c.shade, 1.4, 2)).join("");
    const base = LEVELS.map((lv) => layer(lv, c.base, 0, 0)).join("");
    // python blotches over the thick part, irregular lengths and gaps
    const blots = [];
    for (let pos = L * 0.06, i = 0; pos < L * 0.8; i++) {
      const len = 7 + ((i * 37) % 9);
      blots.push([L - pos - len, len]);
      pos += len + 10 + ((i * 53) % 12);
    }
    blots.sort((a, b) => a[0] - b[0]);
    const blot = s(blots, `stroke="${c.blot}" stroke-opacity="0.75" stroke-width="${f2(W * 0.6)}" stroke-linecap="round"`);
    // scales: fine cross lines over the front of the body
    const scaleSegs = [];
    for (let pos = L * 0.32; pos + 1 < L - 2; pos += 3.2) scaleSegs.push([pos, 0.9]);
    const scales = s(scaleSegs, `stroke="${c.edge}" stroke-opacity="0.2" stroke-width="${f2(W * 0.78)}"`);
    const hi1 = s([[L * 0.18, L * 0.8]], `stroke="${c.hi}" stroke-opacity="0.3" stroke-width="${f2(W * 0.34)}" stroke-linecap="round" transform="translate(-1.8,-2.6)"`);
    const hi2 = s([[L * 0.26, L * 0.72]], `stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="${f2(W * 0.1)}" stroke-linecap="round" transform="translate(-2.4,-3.4)"`);
    const shadow = s([[L * 0.1, L * 0.9]], `stroke="#000000" stroke-opacity="0.28" stroke-width="${f2(W + 5)}" stroke-linecap="round" transform="translate(2,4)"`);
    return { body: `${shade}${base}${blot}${scales}${hi1}${hi2}${headEl(name, c, pathId, pts, head)}`, shadow };
  }

  // Heads about a quarter lap apart: they chase each other and never meet.
  const yellow = snake("yellow", `${id}-py`, yPts, 0.1 * P);
  const blue = snake("blue", `${id}-pb`, bPts, 0.36 * P);
  const headGrad = (name, c) => `
    <radialGradient id="${id}-${name}-head" cx="0.45" cy="0.3" r="0.8">
      <stop offset="0" stop-color="${c.hi}"/><stop offset="0.35" stop-color="${c.base}"/><stop offset="1" stop-color="${c.shade}"/>
    </radialGradient>`;

  return `
  <defs>
    <path id="${id}-py" d="${pathD(yPts)}"/>
    <path id="${id}-pb" d="${pathD(bPts)}"/>
    ${headGrad("yellow", COL.yellow)}${headGrad("blue", COL.blue)}
    <mask id="${id}-over" maskUnits="userSpaceOnUse" x="-200" y="-120" width="400" height="240">
      ${crossings.filter((q) => q.yellowOver).map((q) => `<circle cx="${f1(q.x)}" cy="${f1(q.y)}" r="18" fill="#FFFFFF"/>`).join("")}
    </mask>
    <radialGradient id="${id}-floor"><stop offset="0" stop-color="#000" stop-opacity="0.3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}-fog" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.waterNear}" stop-opacity="0.4"/><stop offset="0.5" stop-color="${p.waterNear}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <ellipse cx="0" cy="${RY + 30}" rx="${RX + 30}" ry="12" fill="url(#${id}-floor)"/>
  <g id="${id}-ys">${yellow.body}</g>
  ${blue.body}
  <g mask="url(#${id}-over)">${yellow.shadow}<use href="#${id}-ys"/></g>
  <rect x="${-RX - 40}" y="${-RY - 40}" width="${2 * RX + 80}" height="${2 * RY + 80}" fill="url(#${id}-fog)"/>`;
}
