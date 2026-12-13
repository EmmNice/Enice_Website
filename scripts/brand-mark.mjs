import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "brand");

const W = 1000;
const H = 713.7;

const E_PATH =
  "M0 0L444.2 0L576.8 151.6L0 149.5Z" +
  "M0 271.6L372.6 271.6L471.6 372.6L471.6 410.5L145.3 410.5L145.3 541.1L168.4 564.2L473.7 564.2L616.8 713.7L124.2 713.7L0 591.6Z";

const N_PATH = "M854.7 2.1L1000 2.1L1000 713.7L863.2 713.7L372.6 151.6L578.9 151.6L854.7 465.3Z";

const BLUE = "#0048ED";
const WHITE = "#FFFFFF";
const INK = "#05070d"; // --canvas, the app icon's ground

const svg = (viewBox, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img" aria-label="ENICE">
  <title>ENICE</title>
  ${body.trim()}
</svg>
`;

const mark = () =>
  svg(
    `0 0 ${W} ${H}`,
    `<path fill="${BLUE}" d="${E_PATH}"/>\n  <path fill="${WHITE}" d="${N_PATH}"/>`,
  );

function appicon() {
  const PAD = 0.94;
  const scale = PAD;
  const x = ((1 - PAD) / 2) * W;
  const y = H / W < 1 ? (W - H * scale) / 2 : 0;
  return svg(
    `0 0 ${W} ${W}`,
    `<rect width="${W}" height="${W}" fill="${INK}"/>
  <g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale})">
    <path fill="${BLUE}" d="${E_PATH}"/>
    <path fill="${WHITE}" d="${N_PATH}"/>
  </g>`,
  );
}

const files = {
  "enice-mark.svg": mark(),

  "enice-mark-appicon.svg": appicon(),
};

mkdirSync(OUT, { recursive: true });
for (const [name, content] of Object.entries(files)) {
  writeFileSync(join(OUT, name), content);
}
console.log(`brand-mark: wrote ${Object.keys(files).length} files to public/brand/`);
