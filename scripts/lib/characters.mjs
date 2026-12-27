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

  const windows = (x0, x1, y, w = 6, h = 4, gap = 4) => {
    let out = "";
    for (let x = x0; x + w <= x1; x += w + gap) out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${p.shipWindow}"/>`;
    return out;
  };

  const spokes = Array.from({ length: 7 }, (_, i) => {
    const a = (i * 2 * Math.PI) / 7 - Math.PI / 2;
    const c = Math.cos(a);
    const sn = Math.sin(a);
    return `<line x1="${(c * 3.5).toFixed(2)}" y1="${(sn * 3.5).toFixed(2)}" x2="${(c * 13).toFixed(2)}" y2="${(sn * 13).toFixed(2)}"/><circle cx="${(c * 15).toFixed(2)}" cy="${(sn * 15).toFixed(2)}" r="1.9" fill="#FFFFFF" stroke="none"/>`;
  }).join("");

  const smoke = still
    ? ""
    : [0, 1, 2, 3].map((i) => `<circle class="puff" cx="241" cy="-158" r="${7 + i}" fill="${p.smoke}" style="animation-delay:-${i * 1.5}s"/>`).join("");

  return `
  <defs>
    <pattern id="${id}-corr" width="3" height="16" patternUnits="userSpaceOnUse"><rect width="1" height="16" fill="#000000" fill-opacity="0.13"/></pattern>
    <linearGradient id="${id}-hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.hullTop}"/><stop offset="1" stop-color="${p.hull}"/></linearGradient>
  </defs>
  <g class="cargo">
    ${smoke}
    <!-- funnel with the Kubernetes wheel -->
    <path d="M226,${DECK} L230,-150 L254,-150 L258,${DECK} Z" fill="${p.hull}"/>
    <rect x="229" y="-140" width="26" height="30" fill="${p.k8s}"/>
    <rect x="228" y="-155" width="28" height="6" rx="1" fill="#0B1622"/>
    <g transform="translate(242,-125)">
      <g class="helm" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"><circle r="9.5"/>${spokes}<circle r="2.6" fill="#FFFFFF"/></g>
    </g>
    <!-- bridge -->
    <rect x="150" y="-62" width="72" height="26" fill="${p.shipWhite}"/>
    <rect x="154" y="-88" width="66" height="26" fill="${p.shipWhite}"/>
    <rect x="158" y="-112" width="60" height="24" fill="${p.shipWhite}"/>
    <rect x="140" y="-134" width="86" height="22" fill="${p.shipWhite}"/>
    <rect x="138" y="-137" width="90" height="4" fill="${p.shipTrim}"/>
    ${windows(156, 218, -54)}${windows(160, 216, -80)}${windows(164, 214, -104)}
    ${windows(144, 224, -127, 8, 7, 3)}
    <line x1="188" y1="-137" x2="188" y2="-176" stroke="${p.shipTrim}" stroke-width="3"/>
    <line x1="176" y1="-160" x2="200" y2="-160" stroke="${p.shipTrim}" stroke-width="2"/>
    <rect class="radar" x="176" y="-181" width="24" height="3" rx="1.5" fill="${p.shipTrim}"/>
    <circle class="navred" cx="139" cy="-130" r="2.6" fill="#E5534B"/>
    <circle class="navtop" cx="188" cy="-185" r="2.4" fill="#FFF3B0"/>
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
