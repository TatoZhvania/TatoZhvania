// The three characters, drawn once and reused by the hero and the cards.
// Every function returns an SVG fragment in local coordinates:
// origin = the point that sits on the waterline.

// A seamless wave band: a sine-like path repeated so that moving it left by
// exactly one period looks continuous.
export function wavePath({ y, amp, period, width, bottom }) {
  const half = period / 2;
  let d = `M${-period},${y}`;
  for (let x = -period; x < width + period * 2; x += period) {
    d += ` Q${x + half / 2},${y - amp} ${x + half},${y}`;
    d += ` Q${x + half + half / 2},${y + amp} ${x + period},${y}`;
  }
  d += ` L${width + period * 2},${bottom} L${-period},${bottom} Z`;
  return d;
}

// Kubernetes: a sailing ship with a seven-spoke helm wheel on the sail.
export function ship(p, { still = false } = {}) {
  const spokes = Array.from({ length: 7 }, (_, i) => {
    const a = (i * 2 * Math.PI) / 7 - Math.PI / 2;
    const x1 = (Math.cos(a) * 6).toFixed(2);
    const y1 = (Math.sin(a) * 6).toFixed(2);
    const x2 = (Math.cos(a) * 21).toFixed(2);
    const y2 = (Math.sin(a) * 21).toFixed(2);
    const kx = (Math.cos(a) * 24).toFixed(2);
    const ky = (Math.sin(a) * 24).toFixed(2);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle cx="${kx}" cy="${ky}" r="2.6" fill="${p.k8s}" stroke="none"/>`;
  }).join("");
  const flagA = "M0,-128 Q12,-133 24,-128 Q14,-123 24,-118 Q12,-113 0,-118 Z";
  const flagB = "M0,-128 Q12,-123 24,-126 Q14,-121 24,-116 Q12,-121 0,-118 Z";
  const flagAnim = still
    ? ""
    : `<animate attributeName="d" dur="1.6s" repeatCount="indefinite" values="${flagA};${flagB};${flagA}" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/>`;
  return `
  <g class="ship">
    <path d="${flagA}" fill="${p.k8s}">${flagAnim}</path>
    <line x1="0" y1="-130" x2="0" y2="0" stroke="${p.hull}" stroke-width="4" stroke-linecap="round"/>
    <path d="M5,-114 Q72,-74 62,-14 L5,-14 Z" fill="${p.sail}"/>
    <path d="M-5,-100 Q-50,-62 -64,-14 L-5,-14 Z" fill="${p.sail}" opacity="0.92"/>
    <g transform="translate(33,-58)">
      <g class="helm" fill="none" stroke="${p.k8s}" stroke-width="3" stroke-linecap="round">
        <circle r="17"/>${spokes}<circle r="5" fill="${p.k8s}"/>
      </g>
    </g>
    <path d="M-92,-6 L96,-6 L74,26 L-70,26 Z" fill="${p.hull}"/>
    <path d="M-88,2 L92,2 L88,8 L-84,8 Z" fill="${p.k8s}"/>
    <circle cx="-40" cy="16" r="3.2" fill="${p.foam}" opacity="0.8"/>
    <circle cx="0" cy="16" r="3.2" fill="${p.foam}" opacity="0.8"/>
    <circle cx="40" cy="16" r="3.2" fill="${p.foam}" opacity="0.8"/>
  </g>`;
}

// Docker: a whale with a stack of containers on its back and a water spout.
export function whale(p) {
  const box = (x, y, i) =>
    `<rect x="${x}" y="${y}" width="24" height="17" rx="2" fill="${p.container[i % 3]}" stroke="${p.hull}" stroke-opacity="0.35" stroke-width="1.5"/>` +
    `<line x1="${x + 6}" y1="${y + 4}" x2="${x + 6}" y2="${y + 13}" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>` +
    `<line x1="${x + 12}" y1="${y + 4}" x2="${x + 12}" y2="${y + 13}" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>` +
    `<line x1="${x + 18}" y1="${y + 4}" x2="${x + 18}" y2="${y + 13}" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"/>`;
  const rows = [
    { y: -69, xs: [-62, -35, -8, 19, 46] },
    { y: -89, xs: [-35, -8, 19] },
    { y: -109, xs: [-8] },
  ];
  let i = 0;
  const boxes = rows.map((r) => r.xs.map((x) => box(x, r.y, i++)).join("")).join("");
  return `
  <g class="whale">
    <g class="spout" fill="${p.foam}">
      <circle class="drop d1" cx="-96" cy="-60" r="4"/>
      <circle class="drop d2" cx="-90" cy="-60" r="3"/>
      <circle class="drop d3" cx="-102" cy="-60" r="3"/>
    </g>
    ${boxes}
    <path fill="${p.docker}" d="M-128,-14 C-128,-46 -92,-52 -40,-52 L80,-52 C100,-52 112,-58 120,-72 C114,-82 116,-92 124,-98 C130,-88 134,-80 136,-72 C144,-78 154,-80 164,-76 C156,-66 146,-58 136,-52 C124,-36 112,-22 100,-12 C84,14 32,24 -32,24 C-86,24 -128,12 -128,-14 Z"/>
    <path fill="#FFFFFF" fill-opacity="0.16" d="M-118,-2 C-100,14 -40,18 20,12 C-30,24 -96,20 -118,-2 Z"/>
    <circle cx="-96" cy="-26" r="4.5" fill="${p.hull}"/>
    <circle cx="-94.5" cy="-27.5" r="1.4" fill="#FFFFFF"/>
  </g>`;
}

// Python: a two-colour sea snake. Endpoints stay fixed, the body waves (SMIL).
export function snake(p, { still = false, id = "snake" } = {}) {
  const a = "M0,0 C30,-26 58,-26 82,0 S134,26 158,0 S210,-26 234,0";
  const b = "M0,0 C30,22 58,22 82,0 S134,-22 158,0 S210,22 234,0";
  const anim = still
    ? ""
    : `<animate attributeName="d" dur="2.4s" repeatCount="indefinite" values="${a};${b};${a}" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/>`;
  const tongue = still
    ? ""
    : `<animate attributeName="opacity" dur="3s" repeatCount="indefinite" values="0;0;1;0;1;0" keyTimes="0;0.6;0.66;0.72;0.78;1"/>`;
  return `
  <defs>
    <linearGradient id="${id}-body" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${p.pyBlue}"/>
      <stop offset="0.5" stop-color="${p.pyBlue}"/>
      <stop offset="0.5" stop-color="${p.pyYellow}"/>
      <stop offset="1" stop-color="${p.pyYellow}"/>
    </linearGradient>
  </defs>
  <g class="snake">
    <path d="${a}" fill="none" stroke="${p.foam}" stroke-opacity="${p.snakeEdge}" stroke-width="19" stroke-linecap="round">${anim}</path>
    <path d="${a}" fill="none" stroke="url(#${id}-body)" stroke-width="15" stroke-linecap="round">${anim}</path>
    <path d="M-27,1 L-38,-3 M-27,1 L-38,5" stroke="#E5534B" stroke-width="2" stroke-linecap="round" opacity="0">${tongue}</path>
    <ellipse cx="-10" cy="0" rx="19" ry="12" fill="${p.pyBlue}"/>
    <circle cx="-16" cy="-4" r="3.2" fill="#FFFFFF"/>
    <circle cx="-16.8" cy="-4.2" r="1.6" fill="${p.hull}"/>
  </g>`;
}

// Python: two snakes, blue and yellow like the Python logo, dancing in a circle
// under water. Each body is an arc that waves (SMIL on `d`), tapered by three
// stacked strokes; the whole pair spins around the centre (CSS class "dance").
function smooth(pts) {
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

function arcBody(R, th0, th1, phase, amp) {
  const N = 18;
  const pts = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const th = th0 + (th1 - th0) * t;
    const r = R + amp * Math.sin(t * Math.PI * 3 + phase) * Math.sin(Math.PI * t);
    pts.push([r * Math.cos(th), r * Math.sin(th)]);
  }
  return smooth(pts);
}

export function pythonDance(p, { still = false, R = 62 } = {}) {
  const rad = (deg) => (deg * Math.PI) / 180;
  const snakes = [
    { th0: rad(10), th1: rad(160), body: p.pyBlue, edge: "#1E4A70", shine: "#7FB4E3", spot: "#163A59" },
    { th0: rad(190), th1: rad(340), body: p.pyYellow, edge: "#B8890C", shine: "#FFF0A8", spot: "#C99A17" },
  ];
  const one = (s) => {
    const a = arcBody(R, s.th0, s.th1, 0, 10);
    const b = arcBody(R, s.th0, s.th1, Math.PI, 10);
    const anim = still
      ? ""
      : `<animate attributeName="d" dur="1.8s" repeatCount="indefinite" values="${a};${b};${a}" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/>`;
    const path = (attrs) => `<path d="${a}" fill="none" stroke-linecap="round" pathLength="100" ${attrs}>${anim}</path>`;
    const taper = (w, color) =>
      path(`stroke="${color}" stroke-width="${w}"`) +
      path(`stroke="${color}" stroke-width="${w + 4}" stroke-dasharray="85 100" stroke-dashoffset="-15"`) +
      path(`stroke="${color}" stroke-width="${w + 8}" stroke-dasharray="65 100" stroke-dashoffset="-35"`) +
      path(`stroke="${color}" stroke-width="${w + 11}" stroke-dasharray="42 100" stroke-dashoffset="-58"`);
    const hx = R * Math.cos(s.th1);
    const hy = R * Math.sin(s.th1);
    const hdeg = (s.th1 * 180) / Math.PI + 90;
    const tongue = still
      ? ""
      : `<animate attributeName="opacity" dur="2.6s" repeatCount="indefinite" values="0;0;1;0;1;0" keyTimes="0;0.55;0.62;0.7;0.78;1"/>`;
    return `
      <g>
        ${taper(6, s.edge)}
        ${taper(3.5, s.body)}
        ${path(`stroke="${s.spot}" stroke-width="5" stroke-dasharray="1.2 4.2" stroke-opacity="0.55"`)}
        ${path(`stroke="${s.shine}" stroke-width="2.4" stroke-dasharray="64 100" stroke-dashoffset="-30" stroke-opacity="0.8"`)}
        <g transform="translate(${hx.toFixed(1)},${hy.toFixed(1)}) rotate(${hdeg.toFixed(1)})">
          <path d="M20,0 L30,0 M30,0 L35,-4 M30,0 L35,4" stroke="#E5534B" stroke-width="2" stroke-linecap="round" fill="none" opacity="0">${tongue}</path>
          <path d="M-8,-10 C6,-13 20,-7 21,0 C20,7 6,13 -8,10 C-12,6 -12,-6 -8,-10 Z" fill="${s.body}" stroke="${s.edge}" stroke-width="2.5"/>
          <path d="M-2,-6 C6,-7 13,-4 15,0 C13,4 6,7 -2,6" fill="none" stroke="${s.shine}" stroke-width="1.6" stroke-opacity="0.7"/>
          <circle cx="7" cy="-6.5" r="3.6" fill="#FFFFFF"/><circle cx="8.2" cy="-6.5" r="1.9" fill="#0B1622"/>
          <circle cx="7" cy="6.5" r="3.6" fill="#FFFFFF"/><circle cx="8.2" cy="6.5" r="1.9" fill="#0B1622"/>
          <circle cx="17.5" cy="-2.4" r="0.9" fill="${s.edge}"/><circle cx="17.5" cy="2.4" r="0.9" fill="${s.edge}"/>
        </g>
      </g>`;
  };
  return `<g class="dance">${snakes.map(one).join("")}</g>`;
}

// Docker + Kubernetes: one big container ship. Containers fill the deck, the
// Kubernetes helm wheel turns on the funnel. Bow points left.
// Local coordinates: origin on the waterline at the middle of the hull.
export const CARGO_TIERS = [3, 3, 4, 4, 5, 4, 5, 5, 4, 4, 3, 3, 2];
export const CARGO_COUNT = CARGO_TIERS.reduce((a, b) => a + b, 0);

export function cargoShip(p, { still = false, id = "cargo", seed = 11 } = {}) {
  let s = seed >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const colors = ["#2496ED", "#1D7FC9", "#5DB3F2", "#0E5A8A", "#E8EEF3", "#7CC3F5", "#1565A8"];
  const DECK = -36;
  const CW = 26;
  const CH = 16;

  let boxes = "";
  CARGO_TIERS.forEach((tiers, bay) => {
    const x = -226 + bay * 28;
    for (let t = 0; t < tiers; t++) {
      const y = DECK - (t + 1) * CH;
      const c = colors[Math.floor(rnd() * colors.length)];
      boxes +=
        `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" fill="${c}"/>` +
        `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" fill="url(#${id}-corr)"/>` +
        `<rect x="${x}" y="${y}" width="${CW}" height="2" fill="#FFFFFF" fill-opacity="0.28"/>` +
        `<rect x="${x + 0.5}" y="${y + 0.5}" width="${CW - 1}" height="${CH - 1}" fill="none" stroke="#06223A" stroke-opacity="0.45" stroke-width="1"/>`;
    }
  });

  // Cabin windows: glass with a small reflection; at night a few are lit.
  const LIT = [1, 4, 6, 9, 13, 15];
  const cabinRow = (x0, x1, y, row) => {
    let out = "";
    let n = 0;
    for (let x = x0; x + 6 <= x1; x += 10) {
      if (row === 0 && x + 6 > 201 && x < 214) continue; // the door
      const lit = p.litWindow && LIT.includes(row * 7 + n);
      out += `<rect x="${x}" y="${y}" width="6" height="5" rx="1" fill="${lit ? p.litWindow : `url(#${id}-glass)`}"/>`;
      if (!lit) out += `<path d="M${x + 0.8},${y + 4} L${x + 3},${y + 0.8} L${x + 4.2},${y + 0.8} L${x + 2},${y + 4} Z" fill="#FFFFFF" fill-opacity="0.18"/>`;
      out += `<rect x="${x - 0.6}" y="${y + 5}" width="7.2" height="0.9" fill="#000000" fill-opacity="0.18"/>`;
      n++;
    }
    return out;
  };
  const railing = (x0, x1, y) => {
    let out = `<line x1="${x0}" y1="${y - 4}" x2="${x1}" y2="${y - 4}"/><line x1="${x0}" y1="${y - 2}" x2="${x1}" y2="${y - 2}" stroke-opacity="0.6"/>`;
    for (let x = x0; x <= x1; x += 3) out += `<line x1="${x}" y1="${y - 4}" x2="${x}" y2="${y}"/>`;
    return out;
  };

  // Funnel: raked back, round (cylinder shading), white band with the
  // Kubernetes heptagon logo, soot cap, three exhaust pipes, ladder, panels.
  const FB = DECK; // funnel base
  const FT = -152; // funnel top
  const lx = (y) => 222 + ((FB - y) / (FB - FT)) * 11; // front (left) edge
  const rx = (y) => 262 + ((FB - y) / (FB - FT)) * 6; // back (right) edge
  const band = (y0, y1) => `M${lx(y0).toFixed(1)},${y0} L${rx(y0).toFixed(1)},${y0} L${rx(y1).toFixed(1)},${y1} L${lx(y1).toFixed(1)},${y1} Z`;
  const shape = `M${lx(FB)},${FB} L${lx(FT).toFixed(1)},${FT + 3} Q${lx(FT).toFixed(1)},${FT} ${(lx(FT) + 4).toFixed(1)},${FT} L${(rx(FT) - 3).toFixed(1)},${FT} Q${rx(FT).toFixed(1)},${FT} ${rx(FT).toFixed(1)},${FT + 3} L${rx(FB)},${FB} Z`;
  const BAND0 = -140;
  const BAND1 = -104;
  const cy = (BAND0 + BAND1) / 2;
  const cx = (lx(cy) + rx(cy)) / 2 + 1;
  const hept = Array.from({ length: 7 }, (_, i) => {
    const a = (i * 2 * Math.PI) / 7 - Math.PI / 2;
    return `${(Math.cos(a) * 13).toFixed(2)},${(Math.sin(a) * 13).toFixed(2)}`;
  }).join(" ");
  const spokes = Array.from({ length: 7 }, (_, i) => {
    const a = (i * 2 * Math.PI) / 7 - Math.PI / 2;
    const c = Math.cos(a);
    const sn = Math.sin(a);
    return `<line x1="${(c * 2.6).toFixed(2)}" y1="${(sn * 2.6).toFixed(2)}" x2="${(c * 8.6).toFixed(2)}" y2="${(sn * 8.6).toFixed(2)}"/><circle cx="${(c * 9.6).toFixed(2)}" cy="${(sn * 9.6).toFixed(2)}" r="1.3" fill="#FFFFFF" stroke="none"/>`;
  }).join("");
  const panels = [-50, -64, -78, -92, -146]
    .map((y) => `<line x1="${lx(y).toFixed(1)}" y1="${y}" x2="${rx(y).toFixed(1)}" y2="${y}" stroke="#000000" stroke-opacity="0.22" stroke-width="0.8"/>`)
    .join("");
  const rivets = [-50, -64, -78, -92]
    .map((y) => [0.2, 0.4, 0.6, 0.8].map((t) => `<circle cx="${(lx(y) + (rx(y) - lx(y)) * t).toFixed(1)}" cy="${y - 2}" r="0.45" fill="#FFFFFF" fill-opacity="0.25"/>`).join(""))
    .join("");
  const rungs = Array.from({ length: 13 }, (_, i) => {
    const y = -44 - i * 7.6;
    const x = lx(y) + 3;
    return `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + 4).toFixed(1)}" y2="${y.toFixed(1)}"/>`;
  }).join("");
  const pipes = [
    { x: 236, h: 13, w: 6 },
    { x: 246, h: 17, w: 7 },
    { x: 257, h: 11, w: 5 },
  ];
  const pipeSvg = pipes
    .map((q) => `<rect x="${q.x}" y="${FT - q.h}" width="${q.w}" height="${q.h + 2}" fill="url(#${id}-pipe)"/><ellipse cx="${q.x + q.w / 2}" cy="${FT - q.h}" rx="${q.w / 2}" ry="1.2" fill="#05090D"/>`)
    .join("");
  const smoke = still
    ? ""
    : [0, 1, 2, 3, 4, 5].map((i) => {
        const q = pipes[i % 3];
        return `<circle class="puff" cx="${q.x + q.w / 2}" cy="${FT - q.h - 4}" r="${5 + (i % 3) * 1.5}" fill="url(#${id}-smoke)" style="animation-delay:-${(i * 1.05).toFixed(2)}s"/>`;
      }).join("");

  return `
  <defs>
    <pattern id="${id}-corr" width="3" height="16" patternUnits="userSpaceOnUse"><rect width="1" height="16" fill="#000000" fill-opacity="0.13"/></pattern>
    <linearGradient id="${id}-hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.hullTop}"/><stop offset="1" stop-color="${p.hull}"/></linearGradient>
    <linearGradient id="${id}-cyl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000000" stop-opacity="0.45"/><stop offset="0.22" stop-color="#000000" stop-opacity="0.05"/>
      <stop offset="0.34" stop-color="#FFFFFF" stop-opacity="0.22"/><stop offset="0.46" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="0.8" stop-color="#000000" stop-opacity="0.25"/><stop offset="1" stop-color="#000000" stop-opacity="0.55"/>
    </linearGradient>
    <linearGradient id="${id}-wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000000" stop-opacity="0.1"/><stop offset="0.5" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0.12"/></linearGradient>
    <linearGradient id="${id}-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.glassTop}"/><stop offset="1" stop-color="${p.shipWindow}"/></linearGradient>
    <linearGradient id="${id}-pipe" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A232C"/><stop offset="0.35" stop-color="#4A5866"/><stop offset="1" stop-color="#11181F"/></linearGradient>
    <radialGradient id="${id}-smoke"><stop offset="0" stop-color="${p.smoke}" stop-opacity="0.85"/><stop offset="0.6" stop-color="${p.smoke}" stop-opacity="0.45"/><stop offset="1" stop-color="${p.smoke}" stop-opacity="0"/></radialGradient>
  </defs>
  <g class="cargo">
    <!-- funnel with the Kubernetes wheel -->
    ${pipeSvg}
    <path d="${shape}" fill="${p.funnel}"/>
    ${panels}${rivets}
    <path d="${band(BAND0, BAND1)}" fill="${p.funnelBand}"/>
    <path d="${band(BAND0 - 3, BAND0)}" fill="${p.k8s}"/>
    <path d="${band(BAND1, BAND1 + 3)}" fill="${p.k8s}"/>
    <g transform="translate(${cx.toFixed(1)},${cy})">
      <polygon points="${hept}" fill="${p.k8s}" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round"/>
      <g class="helm" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"><circle r="6.8"/>${spokes}<circle r="1.9" fill="#FFFFFF"/></g>
    </g>
    <path d="${band(FT, FT + 9)}" fill="#0A0F14"/>
    <path d="${shape}" fill="url(#${id}-cyl)"/>
    <g stroke="${p.shipTrim}" stroke-opacity="0.8" stroke-width="0.9" fill="none">
      <line x1="${(lx(-44) + 3).toFixed(1)}" y1="-44" x2="${(lx(-142) + 3).toFixed(1)}" y2="-142"/>
      <line x1="${(lx(-44) + 7).toFixed(1)}" y1="-44" x2="${(lx(-142) + 7).toFixed(1)}" y2="-142"/>
      ${rungs}
    </g>
    <path d="M${(lx(FT) - 2).toFixed(1)},${FT + 12} l-5,-2 l0,-4 l5,1 Z" fill="${p.shipTrim}"/>
    <g stroke="${p.shipTrim}" stroke-width="0.8" fill="none">
      <line x1="${(lx(FT) - 1).toFixed(1)}" y1="${FT - 4}" x2="${(rx(FT) + 1).toFixed(1)}" y2="${FT - 4}"/>
      ${[0, 0.25, 0.5, 0.75, 1].map((t) => `<line x1="${(lx(FT) - 1 + (rx(FT) - lx(FT) + 2) * t).toFixed(1)}" y1="${FT - 4}" x2="${(lx(FT) - 1 + (rx(FT) - lx(FT) + 2) * t).toFixed(1)}" y2="${FT}"/>`).join("")}
    </g>
    <circle class="navtop" cx="${(rx(FT) - 2).toFixed(1)}" cy="${FT - 6}" r="1.6" fill="#E5534B"/>
    ${smoke}
    <!-- superstructure: three accommodation decks + wheelhouse -->
    ${[
      { x0: 144, x1: 222, y0: -60, y1: -36 },
      { x0: 150, x1: 221, y0: -84, y1: -60 },
      { x0: 156, x1: 220, y0: -108, y1: -84 },
    ].map((t, i) => `
    <rect x="${t.x0}" y="${t.y0}" width="${t.x1 - t.x0}" height="${t.y1 - t.y0}" fill="${p.shipWhite}"/>
    <rect x="${t.x0}" y="${t.y0}" width="${t.x1 - t.x0}" height="${t.y1 - t.y0}" fill="url(#${id}-wall)"/>
    <rect x="${t.x0}" y="${t.y0}" width="${t.x1 - t.x0}" height="2.2" fill="#000000" fill-opacity="0.2"/>
    <rect x="${t.x0 - 2}" y="${t.y1 - 1.6}" width="${t.x1 - t.x0 + 2}" height="1.6" fill="${p.shipTrim}"/>
    ${cabinRow(t.x0 + 6, t.x1 - 4, t.y0 + 9, i)}`).join("")}
    <!-- railings on the open ledges in front of each deck -->
    <g stroke="${p.shipTrim}" stroke-width="0.8" fill="none">
      ${railing(144, 150, -60)}${railing(150, 156, -84)}${railing(132, 150, -110)}
    </g>
    <!-- door with a porthole -->
    <rect x="204" y="-55" width="8" height="17" rx="1" fill="${p.shipTrim}"/>
    <circle cx="208" cy="-49" r="1.8" fill="url(#${id}-glass)"/>
    <!-- lifeboat on its davits -->
    <g>
      <path d="M163,-84 C162,-80 163,-78 166,-77 M192,-84 C193,-80 192,-78 189,-77" stroke="${p.shipTrim}" stroke-width="2" fill="none"/>
      <path d="M158,-70 C158,-76 164,-79 177,-79 C190,-79 197,-76 197,-70 L194,-64 C186,-62 168,-62 161,-64 Z" fill="${p.lifeboat}"/>
      <path d="M161,-74 C167,-77 188,-77 194,-74 L194,-72 L161,-72 Z" fill="#FFFFFF" fill-opacity="0.85"/>
      ${[166, 172, 178, 184, 190].map((x) => `<rect x="${x - 1.5}" y="-71" width="3" height="2" rx="0.6" fill="#1B2A3A"/>`).join("")}
      <path d="M158,-70 C158,-76 164,-79 177,-79 C190,-79 197,-76 197,-70 L194,-64 C186,-62 168,-62 161,-64 Z" fill="url(#${id}-wall)"/>
    </g>
    <!-- wheelhouse with raked front windows and bridge wing -->
    <path d="M152,-108 L147,-130 L224,-130 L224,-108 Z" fill="${p.shipWhite}"/>
    <path d="M152,-108 L147,-130 L224,-130 L224,-108 Z" fill="url(#${id}-wall)"/>
    <path d="M150.5,-114 L148,-125 L222,-125 L222,-114 Z" fill="url(#${id}-glass)"/>
    ${Array.from({ length: 9 }, (_, i) => `<line x1="${156 + i * 8}" y1="-125" x2="${156 + i * 8}" y2="-114" stroke="${p.shipWhite}" stroke-width="1.2"/>`).join("")}
    <path d="M154,-125 L162,-125 L156,-114 L150.5,-114 Z" fill="#FFFFFF" fill-opacity="0.12"/>
    <path d="M186,-125 L196,-125 L190,-114 L180,-114 Z" fill="#FFFFFF" fill-opacity="0.08"/>
    <rect x="132" y="-110" width="20" height="2" fill="${p.shipTrim}"/>
    <path d="M138,-108 L148,-100" stroke="${p.shipTrim}" stroke-width="1.4"/>
    <rect x="143" y="-134" width="84" height="4" fill="${p.shipTrim}"/>
    <rect x="145" y="-130" width="80" height="2" fill="#000000" fill-opacity="0.22"/>
    <circle class="navgreen" cx="134" cy="-113" r="2.2" fill="#3FD07A"/>
    <!-- roof: compass deck railing, mast, radars, antennas, domes -->
    <g stroke="${p.shipTrim}" stroke-width="0.8" fill="none">${railing(146, 224, -134)}</g>
    <path d="M184,-134 L185.5,-184 L187.5,-184 L189,-134 Z" fill="${p.shipTrim}"/>
    <rect x="174" y="-168" width="26" height="2" fill="${p.shipTrim}"/>
    <circle class="navtop" cx="175" cy="-165" r="1.3" fill="#FFF3B0"/>
    <circle class="navtop" cx="199" cy="-165" r="1.3" fill="#E5534B"/>
    <rect x="179" y="-154" width="16" height="2" fill="${p.shipTrim}"/>
    <rect x="185" y="-158" width="3" height="4" fill="${p.shipTrim}"/>
    <rect class="radar" x="175" y="-161" width="24" height="2.6" rx="1.3" fill="${p.shipTrim}"/>
    <rect x="164" y="-140" width="4" height="6" fill="${p.shipTrim}"/>
    <rect class="radar r2" x="155" y="-143" width="22" height="2.4" rx="1.2" fill="${p.shipTrim}"/>
    <line x1="206" y1="-134" x2="206" y2="-162" stroke="${p.shipTrim}" stroke-width="0.8"/>
    <line x1="212" y1="-134" x2="212" y2="-154" stroke="${p.shipTrim}" stroke-width="0.8"/>
    <path d="M216,-134 a3.2,3.2 0 0 1 6.4,0 Z" fill="${p.shipWhite}"/>
    <path d="M198,-134 a2.4,2.4 0 0 1 4.8,0 Z" fill="${p.shipWhite}"/>
    <circle class="navtop" cx="186.5" cy="-187" r="2.2" fill="#FFF3B0"/>
    <!-- containers -->
    ${boxes}
    <!-- forecastle and bow mast -->
    <path d="M-284,${DECK - 10} L-232,${DECK - 10} L-232,${DECK} L-280,${DECK} Z" fill="${p.hullTop}"/>
    <line x1="-246" y1="${DECK - 10}" x2="-246" y2="${DECK - 52}" stroke="${p.shipTrim}" stroke-width="2.5"/>
    <circle class="navtop" cx="-246" cy="${DECK - 55}" r="2.4" fill="#FFF3B0"/>
    <path d="M-282,${DECK - 18} L-234,${DECK - 18}" stroke="${p.shipTrim}" stroke-width="1.2"/>
    <!-- hull -->
    <path d="M-288,${DECK - 10} L262,${DECK} L268,${DECK} C266,-20 262,-4 256,6 L250,30 L-214,30 C-246,30 -272,6 -288,${DECK - 10} Z" fill="url(#${id}-hull)"/>
    <path d="M-262,6 L256,6 L250,30 L-214,30 C-238,30 -254,20 -262,6 Z" fill="${p.antifoul}"/>
    <path d="M-284,${DECK - 4} L264,${DECK + 2}" stroke="${p.k8s}" stroke-width="3.5"/>
    <text x="-236" y="-12" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="13" font-weight="700" letter-spacing="3" fill="#FFFFFF" fill-opacity="0.85">K8S</text>
    <g fill="none" stroke="#FFFFFF" stroke-opacity="0.75" stroke-width="1.6" stroke-linecap="round">
      <circle cx="-262" cy="-27" r="2"/><path d="M-262,-25 L-262,-16 M-266,-19 Q-262,-14 -258,-19"/>
    </g>
    ${[...Array(9)].map((_, i) => `<circle cx="${-150 + i * 34}" cy="-20" r="1.6" fill="#FFFFFF" fill-opacity="0.35"/>`).join("")}
    <!-- bow wave -->
    <path class="bowwave" d="M-268,2 Q-282,-4 -296,4 Q-284,8 -270,8 Z" fill="${p.foam}" fill-opacity="0.7"/>
  </g>`;
}

// Kubernetes card: a detailed ship's helm wheel with seven handles.
export function helmWheel(p) {
  const parts = Array.from({ length: 7 }, (_, i) => {
    const deg = (i * 360) / 7;
    return `<g transform="rotate(${deg.toFixed(2)})">
      <rect x="-3.2" y="-62" width="6.4" height="50" rx="3" fill="${p.k8s}"/>
      <rect x="-1.2" y="-60" width="2.4" height="46" rx="1.2" fill="#FFFFFF" fill-opacity="0.25"/>
      <path d="M-4.5,-62 C-6,-70 -6,-76 -3.5,-80 L3.5,-80 C6,-76 6,-70 4.5,-62 Z" fill="${p.k8s}"/>
      <ellipse cx="0" cy="-78" rx="4.6" ry="3.6" fill="#7FA6F0"/>
    </g>`;
  }).join("");
  return `<g class="wheel">
    ${parts}
    <circle r="46" fill="none" stroke="#1E4FB8" stroke-width="12"/>
    <circle r="46" fill="none" stroke="${p.k8s}" stroke-width="9"/>
    <circle r="46" fill="none" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="2" stroke-dasharray="10 14"/>
    <circle r="15" fill="#1E4FB8"/><circle r="12" fill="${p.k8s}"/><circle r="5" fill="#FFFFFF"/>
    ${Array.from({ length: 7 }, (_, i) => {
      const a = (i * 2 * Math.PI) / 7;
      return `<circle cx="${(Math.sin(a) * 9).toFixed(2)}" cy="${(-Math.cos(a) * 9).toFixed(2)}" r="1.4" fill="#FFFFFF" fill-opacity="0.8"/>`;
    }).join("")}
  </g>`;
}

// Docker card: a crane lowering one more container onto a stack on a barge.
export function craneDock(p, { still = false } = {}) {
  let s = 5;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const colors = ["#2496ED", "#1D7FC9", "#5DB3F2", "#0E5A8A", "#E8EEF3", "#7CC3F5"];
  const tiers = [2, 3, 3, 2, 3, 1];
  let boxes = "";
  const box = (x, y, c, cls = "") =>
    `<g class="${cls}"><rect x="${x}" y="${y}" width="30" height="17" fill="${c}"/><rect x="${x}" y="${y}" width="30" height="17" fill="url(#dock-corr)"/><rect x="${x}" y="${y}" width="30" height="2" fill="#FFFFFF" fill-opacity="0.3"/><rect x="${x + 0.5}" y="${y + 0.5}" width="29" height="16" fill="none" stroke="#06223A" stroke-opacity="0.45"/></g>`;
  tiers.forEach((t, i) => {
    for (let k = 0; k < t; k++) boxes += box(40 + i * 32, 104 - (k + 1) * 17, colors[Math.floor(rnd() * colors.length)]);
  });
  // the moving container drops onto bay 3 (index 3, two high -> lands at y 53)
  const landX = 40 + 3 * 32;
  const landY = 104 - 3 * 17;
  const cable = still
    ? `<line x1="${landX + 15}" y1="28" x2="${landX + 15}" y2="${landY - 4}" stroke="${p.shipTrim}" stroke-width="1.5"/>`
    : `<line x1="${landX + 15}" y1="28" x2="${landX + 15}" y2="${landY - 4}" stroke="${p.shipTrim}" stroke-width="1.5"><animate attributeName="y2" dur="5s" repeatCount="indefinite" values="${landY - 44};${landY - 4};${landY - 4};${landY - 44}" keyTimes="0;0.45;0.7;1" calcMode="spline" keySplines="0.4 0 0.6 1;0 0 1 1;0.4 0 0.6 1"/></line>`;
  const hanging = still
    ? box(landX, landY, "#2496ED")
    : `<g>${box(landX, landY, "#2496ED")}<rect x="${landX - 2}" y="${landY - 4}" width="34" height="4" fill="${p.shipTrim}"/><animateTransform attributeName="transform" type="translate" dur="5s" repeatCount="indefinite" values="0,-40;0,0;0,0;0,-40" keyTimes="0;0.45;0.7;1" calcMode="spline" keySplines="0.4 0 0.6 1;0 0 1 1;0.4 0 0.6 1"/></g>`;
  return `
    <defs><pattern id="dock-corr" width="3" height="17" patternUnits="userSpaceOnUse"><rect width="1" height="17" fill="#000" fill-opacity="0.13"/></pattern></defs>
    <path d="M28,104 L238,104 L230,124 L36,124 Z" fill="${p.hull}"/>
    <path d="M28,104 L238,104 L236,108 L30,108 Z" fill="${p.k8s}"/>
    ${boxes}
    <!-- crane -->
    <rect x="276" y="22" width="10" height="104" fill="${p.shipTrim}"/>
    <path d="M276,30 L286,40 M286,40 L276,50 M276,50 L286,60 M286,60 L276,70 M276,70 L286,80 M286,80 L276,90 M276,90 L286,100" stroke="${p.hull}" stroke-width="1.5" fill="none"/>
    <rect x="120" y="20" width="190" height="8" fill="${p.shipTrim}"/>
    <rect x="292" y="28" width="16" height="12" fill="${p.hull}"/>
    <rect x="${landX + 8}" y="17" width="14" height="13" rx="2" fill="${p.hull}"/>
    <circle class="navtop" cx="281" cy="18" r="2.4" fill="#E5534B"/>
    ${cable}
    ${hanging}`;
}
