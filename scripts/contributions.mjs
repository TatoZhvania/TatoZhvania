// Draws the last year of contributions as a sea of bubbles, with a small
// ship sailing across. Run by the daily workflow; output goes to dist/.
//   GITHUB_TOKEN=... node scripts/contributions.mjs <login> <outDir>
import { mkdirSync, writeFileSync } from "node:fs";
import { PALETTE, FONT_DISPLAY } from "./lib/palette.mjs";
import { cargoShip } from "./lib/characters.mjs";

const [login, outDir = "dist"] = process.argv.slice(2);
const token = process.env.GITHUB_TOKEN;
if (!login || !token) {
  console.error("usage: GITHUB_TOKEN=... node scripts/contributions.mjs <login> [outDir]");
  process.exit(2);
}

const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    Authorization: `bearer ${token}`,
    "Content-Type": "application/json",
    "User-Agent": "profile-readme",
  },
  body: JSON.stringify({ query, variables: { login } }),
});
if (!res.ok) {
  console.error(`GitHub API answered ${res.status}`);
  process.exit(1);
}
const body = await res.json();
const cal = body?.data?.user?.contributionsCollection?.contributionCalendar;
if (!cal) {
  console.error("no contribution calendar in the answer");
  process.exit(1);
}

const weeks = cal.weeks;
const counts = weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount));
const max = Math.max(1, ...counts);
// Level 0-4 like GitHub's own graph, but on a square-root scale so a few busy
// days do not wash out the rest.
const level = (n) => (n === 0 ? 0 : 1 + Math.min(3, Math.floor((Math.sqrt(n) / Math.sqrt(max)) * 3.999)));

function draw(theme) {
  const p = PALETTE[theme];
  const W = 900;
  const H = 230;
  const step = 15.2;
  const left = (W - weeks.length * step) / 2 + step / 2;
  const top = 92;
  const fills = [p.waterFar, p.waterMid, p.k8s, p.docker, p.pyYellow];
  const opac = theme === "dark" ? [0.35, 1, 1, 1, 1] : [0.25, 0.9, 1, 1, 1];
  const radius = [2.2, 3.4, 4.6, 5.6, 6.4];

  let bubbles = "";
  weeks.forEach((w, wi) => {
    w.contributionDays.forEach((d, di) => {
      const l = level(d.contributionCount);
      const cx = (left + wi * step).toFixed(1);
      const cy = (top + di * step).toFixed(1);
      const delay = ((wi * 0.08 + di * 0.15) % 4).toFixed(2);
      bubbles += `<circle class="b${l ? " on" : ""}" cx="${cx}" cy="${cy}" r="${radius[l]}" fill="${fills[l]}" fill-opacity="${opac[l]}" style="animation-delay:-${delay}s"><title>${d.date}: ${d.contributionCount}</title></circle>`;
    });
  });

  const style = `
    .on { animation: float 4s ease-in-out infinite; }
    @keyframes float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-1.5px) } }
    .sail { animation: sail 30s linear infinite; }
    @keyframes sail { from { transform: translateX(-80px) } to { transform: translateX(${W + 80}px) } }
    .rock { animation: rock 4s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
    @keyframes rock { 0%,100% { transform: rotate(-3deg) } 50% { transform: rotate(3deg) } }
    .helm { animation: spin 10s linear infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes spin { to { transform: rotate(360deg) } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .sail { transform: translateX(${W - 70}px); } }`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t">
  <title id="t">${cal.totalContributions} contributions in the last year, one bubble per day</title>
  <style>${style}</style>
  <g font-family="${FONT_DISPLAY}">
    <text x="${left - 6}" y="30" font-size="15" fill="${p.textSoft}">$ git log --since="1 year ago" | wc -l</text>
    <text x="${left - 6}" y="56" font-size="22" font-weight="700" fill="${p.text}">${cal.totalContributions}<tspan font-size="15" font-weight="400" fill="${p.textSoft}" dx="10">contributions, one bubble per day</tspan></text>
  </g>
  <line x1="${left - 6}" y1="76" x2="${W - left + 6}" y2="76" stroke="${p.waterFar}" stroke-width="2" stroke-dasharray="6 6"/>
  <g class="sail"><g transform="translate(0,76) scale(0.13)"><g class="rock">${cargoShip(p, { still: true, id: `act-${theme}` })}</g></g></g>
  ${bubbles}
</svg>
`;
}

mkdirSync(outDir, { recursive: true });
for (const theme of ["dark", "light"]) writeFileSync(`${outDir}/activity-${theme}.svg`, draw(theme));
console.log(`activity written: ${cal.totalContributions} contributions`);
