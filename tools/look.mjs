// See a drawing without starting the game.
//   node tools/look.mjs out.png 1300 700 "kit.at(100,300,cast.craig({run:.2}))"
// The expression can use: kit, cast, mel, title, street, office. It returns SVG.
import { build } from "vite";
import { createRequire } from "node:module";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const [out, w, h, expr, scale = "1"] = process.argv.slice(2);
const dir = mkdtempSync(join(tmpdir(), "look-"));
await build({ logLevel: "error", configFile: false, build: { outDir: dir, minify: false, lib: { entry: new URL("./look-entry.ts", import.meta.url).pathname, formats: ["es"], fileName: () => "m.mjs" } } });
const m = await import(pathToFileURL(join(dir, "m.mjs")).href);
const svg = new Function(...Object.keys(m), `return ${expr}`)(...Object.values(m));
const { chromium } = createRequire(import.meta.url)("playwright-core");
const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/opt/pw-browsers/chromium" });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +scale });
await p.setContent(`<body style="margin:0;background:#d98aa8"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block">${m.kit.DEFS}${svg}</svg>`);
await p.screenshot({ path: out });
await b.close();
