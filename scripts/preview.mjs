// Local preview only: renders README.md twice, as GitHub dark and light,
// next to a fake profile sidebar. Writes preview.html (not published).
//   node scripts/preview.mjs
import { readFileSync, writeFileSync } from "node:fs";

const readme = readFileSync("README.md", "utf8");
const RAW = "https://raw.githubusercontent.com/TatoZhvania/TatoZhvania/output/";

function forTheme(theme) {
  // Pick the one source GitHub would show for this theme (motion allowed).
  return readme
    .replace(/<picture>([\s\S]*?)<\/picture>/g, (_, inner) => {
      const img = inner.match(/<img [^>]*>/)[0];
      if (theme === "dark") {
        const dark = inner.match(/<source media="\(prefers-color-scheme: dark\)" srcset="([^"]+)">/);
        if (dark) return img.replace(/src="[^"]+"/, `src="${dark[1]}"`);
      }
      return img;
    })
    .replaceAll(RAW, "dist/");
}

const css = `
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif; }
  .page { display: flex; gap: 32px; padding: 32px 40px; }
  .dark { background: #0d1117; color: #f0f6fc; } .light { background: #ffffff; color: #1f2328; }
  .side { width: 260px; flex: none; } .avatar { width: 260px; height: 260px; border-radius: 50%; background: #30363d; }
  .light .avatar { background: #d0d7de; } .side h2 { margin: 16px 0 0; font-size: 24px; } .side p { margin: 4px 0; opacity: .7; }
  .box { flex: 1; max-width: 900px; border: 1px solid #30363d; border-radius: 6px; padding: 24px; }
  .light .box { border-color: #d0d7de; } .box .path { font: 12px ui-monospace, monospace; opacity: .7; margin-bottom: 8px; }
  a { color: #4493f8; } .light a { color: #0969da; } h3 { font-size: 20px; } img { max-width: 100%; }`;

const block = (theme) => `<div class="page ${theme}"><div class="side"><div class="avatar"></div><h2>Tato Zhvania</h2><p>TatoZhvania</p><p>Tbilisi</p></div>
  <div class="box"><div class="path">TatoZhvania / README.md</div>${forTheme(theme)}</div></div>`;

writeFileSync("preview.html", `<!doctype html><meta charset="utf-8"><title>Profile preview</title><style>${css}</style>${block("dark")}${block("light")}`);
console.log("preview.html written");
