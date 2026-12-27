// Builds the static images in assets/: the hero (dark, light, and still
// versions for reduced motion). Node built-ins only.
//   node scripts/build-assets.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { PALETTE, FONT_DISPLAY, seeded } from "./lib/palette.mjs";
import { wavePath, cargoShip, helmWheel, craneDock } from "./lib/characters.mjs";
import { python3d } from "./lib/python3d.mjs";

const W = 1200;
const H = 560;
const HORIZON = 262;


function hero(theme, { still = false } = {}) {
  const p = PALETTE[theme];
  const rnd = seeded(7);
  const SEA = HORIZON + 64; // below this line we are under water
  const FLOOR = H - 36;

  const stars =
    theme === "dark"
      ? Array.from({ length: 52 }, () => {
          const x = (rnd() * W).toFixed(1);
          const y = (8 + rnd() * (HORIZON - 60)).toFixed(1);
          const r = (0.6 + rnd() * 1.3).toFixed(2);
          const delay = (rnd() * 6).toFixed(2);
          return `<circle class="star" cx="${x}" cy="${y}" r="${r}" style="animation-delay:-${delay}s"/>`;
        }).join("")
      : "";

  const wave = (y, amp, period, fill, cls, bottom) =>
    `<path class="wave ${cls}" fill="${fill}" d="${wavePath({ y, amp, period, width: W, bottom })}"/>`;
  const crest = (y, amp, period, cls, op) =>
    `<path class="wave ${cls}" fill="none" stroke="${p.foam}" stroke-opacity="${op}" stroke-width="2" d="${wavePath({ y, amp, period, width: W, bottom: y }).replace(/ L[^Z]*Z$/, "")}"/>`;

  // Moon path on the water: short shimmering streaks under the moon.
  const streaks = Array.from({ length: 9 }, (_, i) => {
    const y = HORIZON + 6 + i * 5;
    const half = 26 - i * 1.8 + rnd() * 10;
    const x = 1150 + (rnd() - 0.5) * 18;
    return `<line class="shimmer" x1="${(x - half).toFixed(1)}" y1="${y}" x2="${(x + half).toFixed(1)}" y2="${y}" stroke="${p.moon}" stroke-width="2.2" stroke-linecap="round" style="animation-delay:-${(rnd() * 3).toFixed(2)}s"/>`;
  }).join("");

  // Light rays from the surface, swaying slowly.
  const rays = [140, 330, 560, 800, 1010].map((x, i) => {
    const w = 40 + (i % 3) * 18;
    return `<polygon class="ray" points="${x},${SEA} ${x + w},${SEA} ${x + w * 2.6},${FLOOR} ${x - w * 0.6},${FLOOR}" fill="url(#rayg)" style="animation-delay:-${i * 1.7}s"/>`;
  }).join("");

  // Sea floor: sand, rocks, seaweed.
  const sand = `<path fill="${p.sand}" d="M0,${FLOOR} Q150,${FLOOR - 16} 300,${FLOOR - 2} T600,${FLOOR - 4} T900,${FLOOR} T1200,${FLOOR - 6} L1200,${H} L0,${H} Z"/>`;
  const rocks = [
    [96, 12, 9], [118, 8, 6], [690, 16, 11], [714, 9, 7], [1120, 14, 10],
  ].map(([x, rx, ry]) => `<ellipse cx="${x}" cy="${FLOOR + 4}" rx="${rx}" ry="${ry}" fill="${p.rock}"/>`).join("");
  const weeds = [
    [60, 90], [78, 120], [96, 70], [250, 80], [268, 110], [470, 60], [740, 100], [760, 76], [930, 96], [948, 130], [966, 84], [1150, 110], [1168, 80],
  ].map(([x, h], i) => {
    const c = p.weed[i % 3];
    const k = i % 2 ? 1 : -1;
    const d = `M${x},${FLOOR + 6} C${x + 12 * k},${FLOOR - h / 3} ${x - 12 * k},${FLOOR - (2 * h) / 3} ${x + 4 * k},${FLOOR - h}`;
    return `<path class="weed" d="${d}" fill="none" stroke="${c}" stroke-width="${5 + (i % 3)}" stroke-linecap="round" style="animation-delay:-${(i * 0.7).toFixed(1)}s"/>`;
  }).join("");

  // Bubbles rising from the floor and from the dancing snakes.
  const bubbles = Array.from({ length: 16 }, (_, i) => {
    const x = i < 6 ? 560 + rnd() * 80 : rnd() * W;
    const y = i < 6 ? 430 + rnd() * 20 : FLOOR - 4;
    const r = (1.8 + rnd() * 3.2).toFixed(1);
    return `<circle class="bubble" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="none" stroke="${p.bubble}" stroke-width="1.2" style="animation-delay:-${(rnd() * 7).toFixed(2)}s;animation-duration:${(5 + rnd() * 4).toFixed(1)}s"/>`;
  }).join("");

  const style = `
    .star { fill: ${p.star}; animation: twinkle 6s ease-in-out infinite; }
    @keyframes twinkle { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
    .wave { animation: drift linear infinite; }
    .w1 { animation-duration: 26s; --p: -240px; }
    .w2 { animation-duration: 17s; --p: -300px; }
    .w3 { animation-duration: 12s; --p: -360px; }
    @keyframes drift { to { transform: translateX(var(--p)); } }
    .shimmer { opacity: .5; animation: shimmer 3s ease-in-out infinite; }
    @keyframes shimmer { 0%,100% { opacity: .15 } 50% { opacity: .8 } }
    .ray { transform-box: fill-box; transform-origin: 50% 0; animation: ray 9s ease-in-out infinite; }
    @keyframes ray { 0%,100% { transform: skewX(-6deg); opacity: .6 } 50% { transform: skewX(6deg); opacity: 1 } }
    .weed { transform-box: fill-box; transform-origin: 50% 100%; animation: sway 5s ease-in-out infinite; }
    @keyframes sway { 0%,100% { transform: rotate(-5deg) } 50% { transform: rotate(5deg) } }
    .rockbig { animation: rockbig 7s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 80%; }
    @keyframes rockbig { 0%,100% { transform: rotate(-0.9deg) translateY(0) } 50% { transform: rotate(0.9deg) translateY(3px) } }
    .puff { opacity: 0; transform-box: fill-box; transform-origin: center; animation: puff 6s ease-out infinite; }
    @keyframes puff { 0% { opacity: 0; transform: translate(0,0) scale(.6) } 10% { opacity: .55 } 100% { opacity: 0; transform: translate(-60px,-70px) scale(2.2) } }
    .radar { transform-box: fill-box; transform-origin: center; animation: radar 2.4s linear infinite; }
    @keyframes radar { 0%,100% { transform: scaleX(1) } 25%,75% { transform: scaleX(.15) } 50% { transform: scaleX(1) } }
    .navred, .navtop { animation: navblink 2s steps(1) infinite; }
    .navtop { animation-delay: -1s; }
    @keyframes navblink { 50% { opacity: .15 } }
    .bowwave { transform-box: fill-box; transform-origin: 100% 50%; animation: bowwave 2.2s ease-in-out infinite; }
    @keyframes bowwave { 0%,100% { transform: scaleX(.8); opacity: .5 } 50% { transform: scaleX(1.15); opacity: .9 } }
    .bubble { opacity: 0; transform-box: fill-box; animation: rise 7s ease-in infinite; }
    @keyframes rise { 0% { opacity: 0; transform: translate(0,0) } 10% { opacity: .9 } 50% { transform: translate(6px,-110px) } 100% { opacity: 0; transform: translate(-4px,-220px) } }
    .rock { animation: rock 6s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
    @keyframes rock { 0%,100% { transform: rotate(-2.5deg) translateY(0) } 50% { transform: rotate(2.5deg) translateY(4px) } }
    .helm { animation: spin 14s linear infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes spin { to { transform: rotate(360deg) } }
    .spinwheel { animation: spin 16s linear infinite; }
    .navtop { animation: navblink 2s steps(1) infinite; }
    @keyframes navblink { 50% { opacity: .15 } }
    .bob { animation: bob 5s ease-in-out infinite; }
    @keyframes bob { 0%,100% { transform: translate(0,0) } 50% { transform: translate(-14px,5px) } }
    .drop { opacity: 0; animation: spout 4s ease-out infinite; transform-box: fill-box; }
    .d2 { animation-delay: .15s } .d3 { animation-delay: .3s }
    @keyframes spout { 0% { opacity: 0; transform: translateY(0) } 8% { opacity: 1 } 40% { opacity: 0; transform: translateY(-42px) } 100% { opacity: 0 } }
    .moonglow { animation: glow 8s ease-in-out infinite; }
    @keyframes glow { 0%,100% { opacity: .18 } 50% { opacity: .3 } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .bubble { opacity: .5; } }
    ${still ? "* { animation: none !important; } .bubble { opacity: .5; }" : ""}`;


  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
  <title id="t">Tato Zhvania</title>
  <desc id="d">A night harbour: a big container ship full of Docker containers, with a Kubernetes helm wheel on its funnel, rocks on moving waves. Under the water a blue and a yellow Python curl around each other in a circle among seaweed and bubbles.</desc>
  <style>${style}</style>
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.skyTop}"/>
      <stop offset="1" stop-color="${p.skyBottom}"/>
    </linearGradient>
    <linearGradient id="deep" gradientUnits="userSpaceOnUse" x1="0" y1="${HORIZON + 40}" x2="0" y2="${H}">
      <stop offset="0" stop-color="${p.waterNear}"/>
      <stop offset="1" stop-color="${p.deep}"/>
    </linearGradient>
    <linearGradient id="rayg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.ray}" stop-opacity="${p.rayOpacity}"/>
      <stop offset="1" stop-color="${p.ray}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="glow">
      <stop offset="0" stop-color="${p.moonGlow}" stop-opacity="1"/>
      <stop offset="1" stop-color="${p.moonGlow}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="spot">
      <stop offset="0" stop-color="${p.ray}" stop-opacity="${p.rayOpacity * 1.6}"/>
      <stop offset="1" stop-color="${p.ray}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="18"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    ${stars}
    <circle class="moonglow" cx="1150" cy="62" r="110" fill="url(#glow)"/>
    <circle cx="1150" cy="62" r="28" fill="${p.moon}"/>
    ${theme === "dark" ? `<circle cx="1140" cy="55" r="5" fill="#000" opacity="0.06"/><circle cx="1160" cy="72" r="3.5" fill="#000" opacity="0.06"/>` : ""}


    ${wave(HORIZON, 5, 240, p.waterFar, "w1", SEA + 20)}
    ${streaks}
    ${crest(HORIZON, 5, 240, "w1", 0.18)}
    <g transform="translate(866,${HORIZON + 14}) scale(0.95)"><g class="rockbig">${cargoShip(p, { still, id: `cargo-${theme}` })}</g></g>
    ${wave(HORIZON + 22, 8, 300, p.waterMid, "w2", SEA + 20)}
    ${crest(HORIZON + 22, 8, 300, "w2", 0.22)}
    ${wave(HORIZON + 50, 11, 360, "url(#deep)", "w3", H + 10)}
    ${crest(HORIZON + 50, 11, 360, "w3", 0.4)}

    ${rays}
    ${sand}
    ${rocks}
    ${weeds}
    <circle cx="600" cy="430" r="150" fill="url(#spot)"/>
    <g transform="translate(600,432) scale(1.32)">${python3d(p, { still, id: `py-${theme}` })}</g>
    ${bubbles}
  </g>
</svg>
`;
}

const CARDS = [
  {
    key: "kubernetes",
    title: "Kubernetes",
    tools: ["Helm", "Traefik", "Prometheus", "Grafana", "Gateway API", "Envoy Gateway", "HAProxy"],
    draw: () => "",
    front: (p) => `<g transform="translate(180,92) scale(0.78)"><g class="spinwheel">${helmWheel(p)}</g></g>`,
  },
  {
    key: "docker",
    title: "Docker",
    tools: ["Compose", "Buildx", "GHCR", "multi-stage", "Docker Hub", "Nexus"],
    draw: (p, still) => `<g transform="translate(0,6)">${craneDock(p, { still })}</g>`,
  },
  {
    key: "python",
    title: "Python",
    tools: ["FastAPI", "pytest", "asyncio", "LangChain", "LlamaIndex", "Transformers", "automation"],
    under: true,
    draw: (p, still, theme) => `<g transform="translate(176,86) scale(0.84)">${python3d(p, { still, id: `pyc-${theme}`, segments: 60 })}</g>`,
  },
];

function card(c, theme, { still = false } = {}) {
  const p = PALETTE[theme];
  const CW = 360;
  const CH = 304;
  // chips: wrap by a simple width estimate (12px mono ~ 7.3px per char)
  let x = 24;
  let y = 210;
  const chips = c.tools
    .map((t) => {
      const w = Math.round(t.length * 7.3 + 22);
      if (x + w > CW - 24) {
        x = 24;
        y += 30;
      }
      const out = `<g transform="translate(${x},${y})"><rect width="${w}" height="22" rx="11" fill="${p.waterFar}" fill-opacity="${theme === "dark" ? 0.55 : 0.28}"/><text x="${w / 2}" y="15" text-anchor="middle" font-size="12" fill="${p.text}">${t}</text></g>`;
      x += w + 8;
      return out;
    })
    .join("");
  const style = `
    .wave { animation: drift linear infinite; }
    .w1 { animation-duration: 14s; --p: -120px; } .w2 { animation-duration: 9s; --p: -160px; }
    @keyframes drift { to { transform: translateX(var(--p)); } }
    .rock { animation: rock 6s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
    @keyframes rock { 0%,100% { transform: rotate(-3deg) } 50% { transform: rotate(3deg) translateY(4px) } }
    .helm { animation: spin 14s linear infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes spin { to { transform: rotate(360deg) } }
    .bob { animation: bob 5s ease-in-out infinite; }
    @keyframes bob { 0%,100% { transform: translate(0,0) } 50% { transform: translate(-10px,6px) } }
    .drop { opacity: 0; animation: spout 4s ease-out infinite; transform-box: fill-box; }
    .d2 { animation-delay: .15s } .d3 { animation-delay: .3s }
    @keyframes spout { 0% { opacity: 0; transform: translateY(0) } 8% { opacity: 1 } 40% { opacity: 0; transform: translateY(-36px) } 100% { opacity: 0 } }
    .spinwheel { animation: spin 16s linear infinite; }
    .navtop { animation: navblink 2s steps(1) infinite; }
    @keyframes navblink { 50% { opacity: .15 } }
    .weed { transform-box: fill-box; transform-origin: 50% 100%; animation: sway 5s ease-in-out infinite; }
    @keyframes sway { 0%,100% { transform: rotate(-6deg) } 50% { transform: rotate(6deg) } }
    .swim { animation: swim 7s ease-in-out infinite; }
    @keyframes swim { 0%,100% { transform: translateX(0) } 50% { transform: translateX(-18px) } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
    ${still ? "* { animation: none !important; }" : ""}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${CW} ${CH}" width="${CW}" height="${CH}" role="img" aria-labelledby="t">
  <title id="t">${c.title}: ${c.tools.join(", ")}</title>
  <style>${style}</style>
  <defs><clipPath id="c"><rect x="1" y="1" width="${CW - 2}" height="${CH - 2}" rx="16"/></clipPath>
    <linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.skyTop}"/><stop offset="1" stop-color="${p.skyBottom}"/></linearGradient></defs>
  <g clip-path="url(#c)">
    <rect width="${CW}" height="${CH}" fill="${p.card}"/>
    <rect width="${CW}" height="160" fill="url(#s)"/>
    ${c.under ? `
    <linearGradient id="u" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="160"><stop offset="0" stop-color="${p.waterNear}"/><stop offset="1" stop-color="${p.deep}"/></linearGradient>
    <path class="wave w1" fill="${p.waterMid}" d="${wavePath({ y: 14, amp: 4, period: 120, width: CW, bottom: 160 })}"/>
    <path class="wave w2" fill="url(#u)" d="${wavePath({ y: 24, amp: 5, period: 160, width: CW, bottom: 160 })}"/>
    <path fill="${p.sand}" d="M0,152 Q90,144 180,150 T360,148 L360,160 L0,160 Z"/>
    <path d="M40,156 C48,140 32,128 42,112" class="weed" fill="none" stroke="${p.weed[1]}" stroke-width="4" stroke-linecap="round"/>
    <path d="M318,156 C308,138 326,126 314,106" class="weed" fill="none" stroke="${p.weed[2]}" stroke-width="4" stroke-linecap="round"/>
    ${c.draw(p, still, theme)}` : `
    <path class="wave w1" fill="${p.waterMid}" d="${wavePath({ y: 128, amp: 5, period: 120, width: CW, bottom: 160 })}"/>
    ${c.draw(p, still, theme)}
    ${c.front ? c.front(p) : ""}
    <path class="wave w2" fill="${p.waterNear}" d="${wavePath({ y: 140, amp: 6, period: 160, width: CW, bottom: 160 })}"/>`}
    <g font-family="${FONT_DISPLAY}">
      <text x="24" y="196" font-size="24" font-weight="700" fill="${p.text}">${c.title}</text>
      ${chips}
    </g>
  </g>
  <rect x="1" y="1" width="${CW - 2}" height="${CH - 2}" rx="16" fill="none" stroke="${p.cardEdge}" stroke-width="1.5"/>
</svg>
`;
}

mkdirSync("assets", { recursive: true });
for (const theme of ["dark", "light"]) {
  writeFileSync(`assets/hero-${theme}.svg`, hero(theme));
  writeFileSync(`assets/hero-${theme}-still.svg`, hero(theme, { still: true }));
  for (const c of CARDS) {
    writeFileSync(`assets/card-${c.key}-${theme}.svg`, card(c, theme));
    writeFileSync(`assets/card-${c.key}-${theme}-still.svg`, card(c, theme, { still: true }));
  }
}
console.log("assets written");
