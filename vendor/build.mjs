// Bundles mcp-remote and its dependencies into one file, and collects their licenses.
// Run in this folder: npm ci && npm run build
import { build } from "esbuild";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const { metafile } = await build({
  entryPoints: ["node_modules/mcp-remote/dist/proxy.js"],
  outfile: "mcp-remote.mjs",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  minifySyntax: true,
  minifyWhitespace: true,
  legalComments: "inline",
  metafile: true,
  banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
});

const dirs = new Set(
  Object.keys(metafile.inputs)
    .map((p) => p.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//)?.[1])
    .filter(Boolean),
);
const notices = [...dirs].sort().map((dir) => {
  const { name, version, license } = JSON.parse(readFileSync(`${dir}/package.json`, "utf8"));
  const file = readdirSync(dir).find((f) => /^licen[sc]e/i.test(f));
  const text = file ? readFileSync(`${dir}/${file}`, "utf8").replace(/\r\n/g, "\n").trim() : "No license file in the package.";
  return `${name}@${version} (${license})\n\n${text}\n`;
});
writeFileSync("THIRD_PARTY_LICENSES.txt", notices.join(`\n${"-".repeat(72)}\n\n`));
