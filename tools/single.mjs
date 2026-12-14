// The whole game in one HTML file: dist/outage-quest.html
import { build } from "vite";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "oq-single-"));
await build({ logLevel: "error", build: { outDir: dir, emptyOutDir: true, assetsInlineLimit: 1e9, cssCodeSplit: false } });
const read = (ext) => readdirSync(join(dir, "assets")).filter((f) => f.endsWith(ext)).map((f) => readFileSync(join(dir, "assets", f), "utf8")).join("\n");
const js = read(".js").replace(/<\/script/g, "<\\/script");
const css = read(".css");
let html = readFileSync(join(dir, "index.html"), "utf8")
  .replace(/\s*<script type="module"[^>]*><\/script>/, "")
  .replace(/\s*<link rel="stylesheet"[^>]*>/, "");
html = html.replace("</head>", () => `<style>${css}</style>\n</head>`).replace("</body>", () => `<script type="module">${js}</script>\n</body>`);
mkdirSync("dist", { recursive: true });
writeFileSync("dist/outage-quest.html", html);
const left = html.match(/(?:src|href)="(?!data:)[^"]+"/g) ?? [];
if (left.length) throw new Error("still points outside: " + left.join(", "));
console.log(`dist/outage-quest.html, ${Math.round(html.length / 1024)} KB`);
