// One palette for every image, so the profile reads as one system.
// dark = GitHub dark mode, light = GitHub light mode (also the mobile apps).

export const PALETTE = {
  dark: {
    skyTop: "#070F18",
    skyBottom: "#123047",
    star: "#E8EEF3",
    moon: "#F3F0DC",
    moonGlow: "#F3F0DC",
    waterFar: "#16405E",
    waterMid: "#0F3049",
    waterNear: "#0A2033",
    foam: "#9FC3DC",
    text: "#E8EEF3",
    textSoft: "#8FA9BD",
    card: "#0E1D2B",
    cardEdge: "#1E3A52",
    k8s: "#326CE5",
    docker: "#2496ED",
    pyBlue: "#3776AB",
    pyYellow: "#FFD43B",
    hull: "#1B2A3A",
    sail: "#E8EEF3",
    container: ["#2496ED", "#1D7FC9", "#5DB3F2"],
    snakeEdge: 0.35,
    hullTop: "#22374B",
    antifoul: "#8E2F2A",
    shipWhite: "#D9E3EA",
    shipTrim: "#9FB3C3",
    shipWindow: "#0B1A27",
    smoke: "#8FA3B3",
    funnel: "#2A3E52",
    funnelBand: "#E8EEF3",
    litWindow: "#FFC970",
    glassTop: "#2C4A63",
    lifeboat: "#F07F23",
    deep: "#020910",
    sand: "#0F2131",
    rock: "#14293A",
    weed: ["#1C6B58", "#24806A", "#2F9479"],
    ray: "#BFE3FF",
    rayOpacity: 0.09,
    fish: "#6FA3C8",
    bubble: "#9FC3DC",
  },
  light: {
    skyTop: "#DCEAF5",
    skyBottom: "#F6EEE2",
    star: "#FFFFFF",
    moon: "#FFF6DA",
    moonGlow: "#FFD9A0",
    waterFar: "#8FBAD6",
    waterMid: "#5F9CC4",
    waterNear: "#3B7CA8",
    foam: "#FFFFFF",
    text: "#0B1622",
    textSoft: "#3D5A70",
    card: "#F4F8FB",
    cardEdge: "#C9DEEC",
    k8s: "#326CE5",
    docker: "#1D7FC9",
    pyBlue: "#3776AB",
    pyYellow: "#F2C230",
    hull: "#24384C",
    sail: "#FFFFFF",
    container: ["#2496ED", "#1D7FC9", "#5DB3F2"],
    snakeEdge: 0.85,
    hullTop: "#2E4A63",
    antifoul: "#B03A33",
    shipWhite: "#FFFFFF",
    shipTrim: "#7D93A6",
    shipWindow: "#1E3A52",
    smoke: "#C7D3DC",
    funnel: "#2E4A63",
    funnelBand: "#FFFFFF",
    litWindow: null,
    glassTop: "#4F7A9A",
    lifeboat: "#F07F23",
    deep: "#0E3554",
    sand: "#C8B286",
    rock: "#8A9AA6",
    weed: ["#2E8B6E", "#37A07F", "#4DB38F"],
    ray: "#FFFFFF",
    rayOpacity: 0.16,
    fish: "#E3F1FA",
    bubble: "#FFFFFF",
  },
};

// System font stacks: an <img> SVG cannot load web fonts on GitHub (camo CSP).
export const FONT_DISPLAY =
  "ui-monospace, 'SF Mono', 'Cascadia Code', 'JetBrains Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace";
export const FONT_BODY =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";

// Small deterministic random, so the stars sit in the same place on every build.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
