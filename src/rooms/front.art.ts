// Out front, drawn. 1260 wide: the news van, THE CLOUD, the truck, the doors,
// and everybody who came in early. They sell the cloud. There isn't one window.
import type { View } from "../types";
import { INK, at, circ, g, path, poly, rect, text } from "../art/kit";
import type { XY } from "../art/kit";
import { lineup } from "../art/staff";

const W = 1260;
const BRASS = "#e0a33a", BRASS2 = "#a86f22", STEEL = "#b7c0d6", STEEL2 = "#8590b3", PAPER = "#fff6e6";
const STONE = "#a49cc9", SEAM = "#6f6699", CHROME = "#d9d4de", SEAL = "#5d6a90";
const n = (v: number) => +v.toFixed(1);
const flat = (d: string, fill: string, o = 1) => `<path d="${d}" fill="${fill}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
const lines = (d: string, w: number, c = INK, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;

// ---- Outdoors, which is free ---------------------------------------------------

function sky(): string {
  let s = `<defs><linearGradient id="frontSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55b1e4"/><stop offset=".5" stop-color="#a3d9ee"/><stop offset=".86" stop-color="#ffe9b4"/></linearGradient></defs>`;
  s += `<rect x="0" y="0" width="446" height="266" fill="url(#frontSky)"/>`;
  s += `<g fill="#fff8dc" opacity=".2"><path d="M24,74 L120,-10 H190Z M24,74 L300,-10 H400Z M24,74 L446,60 V120Z M24,74 L446,190 V250Z M24,74 L200,266 H110Z"/></g>` + circ(24, 74, 34, "#fff3c4", { s: 0, x: 'opacity=".5"' }) + circ(24, 74, 21, "#fff8dc", { s: 0 });
  // Low hills. You came over those.
  s += flat("M0,266 V206 Q60,182 130,200 T270,194 T446,206 V266Z", "#a3b3e0") + flat("M0,266 V226 Q90,206 180,222 T340,216 T446,226 V266Z", "#84b79b") + flat("M0,266 V246 Q120,234 240,244 T446,240 V266Z", "#5f9a74");
  return g("sky", s);
}

/** The same one as this morning. It's doing great. */
const cloud = () => g("cloud", at(116, 52, path("M-34,12 a14,12 0 0 1 4,-23 a20,18 0 0 1 37,-6 a17,15 0 0 1 22,13 a10,9 0 0 1 -3,16z", "#fffdf8", { s: 1.9 }) + lines("M-22,6 q12,4 26,1 M10,5 q6,1 10,-1", 2.8, "#bcdcef"), 1.1));

/** Pale slabs, opening out toward you, and a kerb. */
function road(): string {
  const X = (x: number, y: number) => n(560 + (x - 560) * (1 + (0.42 * (y - 264)) / 80));
  const rows = [264, 273, 287, 309, 344];
  let s = `<rect x="0" y="264" width="${W}" height="82" fill="#dccfe0"/>`;
  for (let r = 0; r < 4; r++) for (let i = -1; i < 13; i++) if ((i * 5 + r * 3) % 4 === 0) {
    const a = rows[r]!, b = rows[r + 1]!, x = i * 112;
    s += flat(`M${X(x, a)},${a} H${X(x + 112, a)} L${X(x + 112, b)},${b} H${X(x, b)}Z`, "#e9dee6");
  }
  let d = "";
  for (let i = 0; i <= 12; i++) d += `M${X(i * 112, 264)},264 L${X(i * 112, 344)},344 `;
  s += lines(d + `M0,273 H${W} M0,287 H${W} M0,309 H${W}`, 1.8, "#b3a3c6");
  s += `<rect x="430" y="264" width="830" height="7" fill="#6f6699" opacity=".45"/>`;
  s += `<rect x="-4" y="343" width="${W + 8}" height="8" fill="#f1e6e4" stroke="${INK}" stroke-width="2"/><rect x="0" y="351" width="${W}" height="10" fill="#4b4068"/>`;
  return g("road", s);
}

// ---- Channel 6 -----------------------------------------------------------------

/** One van, one dish, one person. The dish is pointed at the weather. */
function van(): string {
  const wheel = (x: number) => path(`M${x - 18},280 a18,17 0 0 1 36,0z`, "#173a66", { s: 2.2 }) + circ(x, 282, 14, "#1d1530", { s: 2.6 }) + circ(x, 282, 6, CHROME, { s: 2.2 }) + circ(x, 282, 1.8, "#8d82a8", { s: 0 });
  let s = circ(86, 296, 92, "#57477e", { s: 0, ry: 7, x: 'opacity=".5"' });
  // The mast goes up. The dish does the talking.
  s += rect(27, 168, 26, 14, STEEL2, { s: 2.4 }) + rect(36, 142, 8, 28, STEEL, { s: 2.2 }) + rect(37.6, 124, 4.8, 20, "#dfe6f4", { s: 1.8 });
  s += at(42, 122, path("M-20,0 Q0,17 20,0Z", STEEL, { s: 2.4 }) + flat("M4,8 Q13,6 18,1 H6Z", STEEL2) + circ(0, 0, 20, "#f4f8fc", { s: 2.4, ry: 5.6 }) + lines("M-10,1 L0,-13 L10,1", 2) + circ(0, -14, 3, "#ffd166", { s: 1.8 }), 1, 32);
  s += path("M5,280 V192 Q5,181 16,181 H103 Q111,181 115,187 L134,218 L150,225 Q159,229 159,240 V280Z", "#fff1d8", { s: 2.8 });
  s += flat("M6.4,278.6 V233 Q40,247 84,238 T157.6,240 V278.6Z", "#2f72ba") + lines("M6.4,233 Q40,247 84,238 T157.6,240", 2.2) + flat("M6.4,270 H157.6 V278.6 H6.4Z", "#1f4f8c");
  s += circ(44, 212, 24.5, "#2f72ba", { s: 2.4 }) + text("6", 43.4, 229.8, 50, "#ffd166", { align: "middle", s: 2.6 });
  // In the window: an umbrella, and another umbrella. Both open. She likes her chances.
  const brolly = (x: number, y: number, w: number, h: number, c: string) => lines(`M${x},${y} v${h} q0,3 -2.4,2.2`, 1.6, "#ffe9c4") + path(`M${x - w},${y} a${w},${w} 0 0 1 ${w * 2},0 q${-w / 3},-2.4 ${n((-w * 2) / 3)},0 q${-w / 3},-2.4 ${n((-w * 2) / 3)},0 q${-w / 3},-2.4 ${n((-w * 2) / 3)},0z`, c, { s: 1.5 });
  s += path("M92,191 H104 Q108,191 110,194 L125,219 H92Z", "#23384f", { s: 2.4 }) + brolly(112.6, 211.4, 6.2, 3.4, "#e2604f") + brolly(101.2, 205.6, 7.4, 7, "#ffd166");
  s += lines("M86,184 V276", 1.8) + path("M90,230 h8", "none", { s: 4.2 }) + path("M90.6,230 h6.8", "none", { s: 1.8, sc: CHROME });
  s += text("WEATHER", 45.6, 258.6, 13.4, "#fff6e6", { align: "middle", s: 1.6 });
  s += rect(150, 246, 9, 10, "#ffe9a8", { s: 1.8, x: 'rx="2"' }) + rect(142, 270, 21, 9, STEEL, { s: 2.2, x: 'rx="2"' }) + rect(0, 270, 13, 9, STEEL, { s: 2.2, x: 'rx="2"' });
  return g("van", s + wheel(33) + wheel(126));
}

// ---- THE CLOUD -----------------------------------------------------------------

const pt = (x: number, y: number, r: number, a: number): string => `${n(x + r * Math.cos((a * Math.PI) / 180))},${n(y + r * Math.sin((a * Math.PI) / 180))}`;
/** One round plate. Sun on the left, shade on the right, and where the grinder went. */
function plate(x: number, y: number, r: number, from = 150, to = 385): string {
  const R = r - 1.4;
  // A slice across it, at a slant. Steel's only ever shiny in stripes.
  const slice = (d1: number, d2: number, fill: string) => {
    const q = (d: number) => (Math.acos(d / R) * 180) / Math.PI;
    return flat(`M${pt(x, y, R, 28 - q(d1))} A${R},${R} 0 0 1 ${pt(x, y, R, 28 - q(d2))} L${pt(x, y, R, 28 + q(d2))} A${R},${R} 0 0 1 ${pt(x, y, R, 28 + q(d1))}Z`, fill);
  };
  let s = circ(x, y, r, STEEL, { s: 0 }) + slice(-r * 0.62, -r * 0.2, "#d3dbeb") + slice(-r * 0.12, -r * 0.04, "#d3dbeb");
  s += flat(`M${pt(x, y, R, -62)} A${R},${R} 0 0 1 ${pt(x, y, R, 74)} A${n(r * 1.15)},${n(r * 1.15)} 0 0 0 ${pt(x, y, R, -62)}Z`, STEEL2) + lines(`M${pt(x, y, r - 3.6, 166)} A${r - 3.6},${r - 3.6} 0 0 1 ${pt(x, y, r - 3.6, 274)}`, 3, "#fff3d4") + circ(x, y, n(r - 0.6), "none", { s: 1.9, sc: SEAL });
  for (let a = from; a < to; a += 860 / r) { const [u, w] = pt(x, y, r - 9, a).split(",").map(Number) as [number, number]; s += circ(u, w, 1.8, "#5d6a90", { s: 0 }) + circ(u - 0.5, w - 0.6, 0.7, "#e8eef8", { s: 0 }); }
  return s;
}
function steel(): string {
  // Legs first. They've never needed to stand on anything but coins.
  const leg = (x: number, k: number) => path(`M${x - 11},160 L${x - 11 + k},253 H${x + 11 + k} L${x + 11},160Z`, STEEL, { s: 2.8 }) + flat(`M${x + 2},174 L${x + 2 + k},251.6 H${x + 9.6 + k} L${x + 9.6},174Z`, STEEL2) + flat(`M${x - 9.6},174 H${x + 9.6} V183 H${x - 9.4}Z`, "#5d6a90") + lines(`M${x - 6},190 L${x - 6 + k * 0.6},236`, 2, "#e8eef8") + lines(`M${x - 10.6 + k * 0.5},212 H${x + 10.6 + k * 0.5}`, 1.8) +
    circ(x + k, 254, 17, STEEL2, { s: 2.4, ry: 4.4 }) + [-11, -4, 4, 11].map((d) => circ(x + k + d, 254 + (Math.abs(d) < 8 ? 1.6 : 0), 1.5, "#e8eef8", { s: 1 })).join("");
  // One outline round the lot, so it's a cloud first and plates second.
  const slab = "M217,126 H389 V173 H217Z", all = (fill: string, w: number) => circ(282, 85, 62, fill, { s: w }) + circ(351, 108, 47, fill, { s: w }) + path(slab, fill, { s: w }) + circ(388, 142, 31, fill, { s: w }) + circ(218, 131, 42, fill, { s: w });
  let s = leg(240, -3) + leg(382, 3) + at(6, 4, all("#4f5a86", 5.6) + all("#4f5a86", 0)) + all(STEEL, 5.6);
  // The plates, back to front.
  s += plate(282, 85, 62) + plate(351, 108, 47, 190, 400);
  s += path(slab, STEEL, { s: 0 }) + flat("M217,161 H389 V173 H217Z", STEEL2) + flat("M270,126 h18 l-11,35 h-18z M294,126 h5 l-11,35 h-5z", "#d3dbeb") + lines("M240,126 H384 M316,126 V173", 1.9, SEAL);
  for (let x = 266; x < 356; x += 11) s += circ(x, 133, 1.8, SEAL, { s: 0 }) + circ(x, 167, 1.8, "#4f5a86", { s: 0 });
  s += plate(388, 142, 31, 200, 440) + plate(218, 131, 42, 130, 420);
  // Nozzles. It used to rain.
  for (const x of [213, 264, 284, 304, 324, 404]) s += path(`M${x - 2.4},174 h4.8 v3 l3,6 h-10.8 l3,-6z`, BRASS, { s: 1.8 });
  return g("steel", s);
}

/** Bulbs all round it, none of them lit, and one wire with a life of its own. */
function bolt(): string {
  const edge: XY[] = [[337, 151], [364, 151], [353, 181], [367, 181], [331, 234], [339, 198], [320, 198]];
  let s = poly(edge.map(([x, y]) => [x + 3.4, y + 2.6] as XY), BRASS2, { s: 2.6 }) + poly(edge, "#ffd166", { s: 2.8 }) + flat("M352,152.4 H362 L351,182.4 H364 L333,228 L343,190 H338Z", "#f0b63c");
  const bulbs: XY[] = [[341.4, 157], [350, 156.6], [358.2, 157.2], [354.8, 166], [351, 175], [357.6, 186.6], [353, 195], [348.6, 203.4], [344, 212], [339.6, 220.6], [345.6, 192.6], [336.6, 192.4], [327.6, 192.6], [331, 183.4], [334.4, 174.6], [338, 165.8]];
  for (const [x, y] of bulbs) s += circ(x, y, 2.7, "#57506e", { s: 1.5 }) + `<circle cx="${x - 0.8}" cy="${y - 0.9}" r=".8" fill="#b9b4c4"/>`;
  // The loose one.
  s += lines("M324,197 Q312,206 319,214 Q326,221 317,227", 3.4) + lines("M324,197 Q312,206 319,214 Q326,221 317,227", 1.4, "#37a597") + lines("M317,227 l-6,1 M317,227 l-4,5 M317,227 l1,6", 1.5, "#d9722e");
  return g("bolt", s);
}

/** Dry. All you can see in there is what people wanted. */
function basin(): string {
  let s = circ(318, 290, 124, "#57477e", { s: 0, ry: 8, x: 'opacity=".5"' });
  s += path("M187,251 V270 Q187,291 300,291 Q413,291 413,270 V251Z", "#8f86b4", { s: 2.8 }) + flat("M336,289.6 Q411.6,286 411.6,270 V256 Q390,266 352,267Z", "#6f6699") + lines("M222,262 V284 M258,266 V289 M346,266 V289 M382,261 V283", 1.6, "#6f6699");
  s += circ(300, 251, 113, "#c9c1e0", { s: 2.8, ry: 16 }) + circ(300, 251, 101, "#6f6699", { s: 2.2, ry: 12 }) + path("M203,254.6 Q240,244.4 300,244.4 Q360,244.4 397,254.6 Q370,262.9 300,262.9 Q230,262.9 203,254.6Z", "#b5abd2", { s: 1.4 });
  const coins = ["#ffd166", "#e8ecf6", "#d58a4a", "#ffd166", "#e0a33a"];
  for (let i = 0; i < 46; i++) {
    const a = i * 2.399, r = Math.sqrt((i + 0.5) / 46);
    s += circ(n(300 + 88 * r * Math.cos(a)), n(254 + 6.4 * r * Math.sin(a)), 3.3, coins[(i * 3) % 5]!, { s: 1.2, ry: 1.6 });
  }
  return g("basin", s);
}
const plaque = () => g("plaque", rect(267, 267.4, 66, 19, BRASS, { s: 2.4, x: 'rx="1.5"' }) + flat("M268.4,281 H331.6 V285 H268.4Z", BRASS2) + text("THE CLOUD", 300, 280.4, 9, "#3a1c08", { align: "middle" }));

// ---- The slab ------------------------------------------------------------------

function building(): string {
  let s = rect(430, -6, W, 271, STONE, { s: 3 });
  // Morning gets the left of it. The rest is waiting its turn.
  s += flat("M760,-4 H1262 V264 H890Z", "#988fbe") + flat("M1010,-4 H1262 V264 H1104Z", "#8a80b2");
  s += flat("M443,-4 H606 L642,66 H443Z", "#b9aed3") + flat("M431.5,-4 H443 V264 H431.5Z", "#e6d8e4");
  const V = [443, 570, 702, 834, 966, 1098, 1230], H = [-58, 66, 168, 270];
  s += lines(V.slice(1).map((x) => `M${x},-4 V264`).join(" ") + ` M443,66 H${W} M443,168 H${W}`, 2.2, SEAM) + lines(V.slice(1).map((x) => `M${x + 2},-4 V264`).join(" ") + ` M443,68 H${W} M443,170 H${W}`, 1.2, "#c9c1e0", 'opacity=".8"');
  for (const x of V) for (let r = 0; r < 3; r++) for (const [a, b] of [[18, 20], [111, 20], [18, 84], [111, 84]] as XY[]) {
    const px = x + a, py = H[r]! + b;
    if (py > 4 && py < 250) s += circ(px, py, 2.4, SEAM, { s: 0 }) + circ(px + 0.6, py + 0.9, 1.3, "#8f86b4", { s: 0 });
  }
  // It's been rained on. By a competitor.
  const run = (x: number, y: number, ...h: number[]) => flat(`M${x},${y} ` + h.map((d) => `V${y + d} q2,3.4 4,0 `).join("") + `V${y}Z`, SEAM, 0.26);
  s += run(952, 67, 12, 26, 58, 40, 14, 22, 8) + run(1066, 67, 18, 34, 12) + run(1238, 67, 30, 62, 24, 44, 16) + run(1012, 169, 10, 24, 14) + run(560, -4, 14, 36, 22, 10) + run(1088, -4, 16, 40, 28, 48, 12) + run(462, -4, 22, 12);
  // The letters were cast off site, by people who'd rather not be named.
  s += text("CUMULONIMBUS", 808, 59, 45, "#5f5690", { align: "middle" }) + text("CUMULONIMBUS", 805, 56, 45, BRASS, { align: "middle", s: 5 }) + text("CUMULONIMBUS", 805, 55, 45, "#ffe0a0", { align: "middle" }) + text("CUMULONIMBUS", 806, 56.4, 45, BRASS, { align: "middle" });
  s += flat("M926,250 H1262 V264 H926Z", "#5f5690") + lines(`M926,250 H${W}`, 2);
  return g("building", s);
}

const bar = (x: number, y: number, w: number, h: number) => rect(x, y, w, h, BRASS, { s: 2 }) + (w > h ? flat(`M${x + 1},${y + h - 3.4} h${w - 2} v2.4 h${2 - w}z`, BRASS2) : flat(`M${x + w - 3.4},${y + 1} h2.4 v${h - 2} h-2.4z`, BRASS2));

/** All that glass, and all it'll show you is what's behind you. */
function glass(v: View): string {
  let s = `<defs><clipPath id="frontPane"><path d="M440,80 H616 V264 H440Z M764,80 H926 V264 H764Z"/></clipPath><linearGradient id="frontBrake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff2a3a" stop-opacity=".12"/><stop offset=".5" stop-color="#ff2a3a" stop-opacity=".62"/><stop offset="1" stop-color="#ff2a3a" stop-opacity=".8"/></linearGradient></defs>`;
  s += rect(440, 78, 486, 186, "#3f6a9e", { s: 2.4 });
  s += `<g clip-path="url(#frontPane)">` + flat("M440,80 H926 V112 Q700,128 440,108Z", "#5b8dbd") + flat("M440,264 V206 Q520,186 600,202 T790,196 T926,204 V264Z", "#31527f");
  // THE CLOUD, backwards. It looks the same.
  s += at(540, 120, `<path d="M16,8 a8,8 0 0 0 -1,-16 a11,11 0 0 0 -21,-3 a9,9 0 0 0 -10,9 a6,6 0 0 0 1,10z" fill="#8fb4d4" stroke="#274468" stroke-width=".7"/>`, 2.5);
  s += flat("M452,200 L500,80 H522 L470,214Z M574,170 L606,88 V120 L584,180z", "#fff", 0.16) + "</g>";
  // It's dark in there. There's a revolving door on the way to it.
  s += flat("M616,86 H764 V264 H616Z", "#1b2046");
  if (v.brake) s += flat("M441,80 H616 V264 H441Z", "url(#frontBrake)");
  s += flat("M440,86 H926 V93 H440Z", "#14183a", 0.5);
  s += bar(448, 254, 156, 10) + bar(440, 78, 486, 8) + bar(440, 78, 8, 186) + bar(603, 86, 8, 178) + bar(769, 86, 8, 178) + bar(918, 78, 8, 186);
  // A lip of concrete over it, so it never has to get rained on.
  s += rect(434, 64, 500, 13, "#c4bbdd", { s: 2.6 }) + flat("M435.4,71.6 H932.6 V75.6 H435.4Z", "#8f86b4");
  return s;
}

/** The other door. Two leaves, two bars, room for two people and one argument. */
function swing(): string {
  const leaf = (x: number, k: number) => rect(x, 91, 63, 173, "#4a78ab", { s: 2.4 }) + flat(`M${x + 8},98 h47 v22 q-24,8 -47,2z`, "#6a9cc8") + flat(`M${x + 8},204 q24,-10 47,-2 v42 h-47z`, "#31527f") + flat(`M${x + 11},232 L${x + 42},100 h10 L${x + 24},232z`, "#fff", 0.2) +
    path(`M${x},91 h63 v173 h-63z M${x + 7},98 v146 h49 v-146z`, BRASS, { s: 2.4, x: 'fill-rule="evenodd"' }) + flat(`M${x + 2},252 h59 v9 h-59z`, BRASS2) +
    rect(x + 5, 181, 53, 9, STEEL, { s: 2.2, x: 'rx="3"' }) + lines(`M${x + 9},187.4 h45`, 2.2, STEEL2) + rect(x + (k > 0 ? 45 : 6), 177.6, 12, 16, STEEL2, { s: 2.2 });
  return g("swing", leaf(786, 1) + leaf(851, -1));
}

// ---- Merle ---------------------------------------------------------------------

/** Where he and the dog show through. */
export const windscreen = "M468,196 L477,157.4 Q478.4,152 484,152 H564 Q569.6,152 571,157.4 L580,196Z";

/** 1987. Backed in. It's the only part of a visit you can plan. */
function truck(): string {
  const body = "#c9602f", shade = "#8f3f1e", cream = "#f3dfb8";
  let s = circ(530, 299, 90, "#57477e", { s: 0, ry: 8, x: 'opacity=".55"' });
  // The day's work, sticking out over the top.
  const post = (x: number, y: number, dx: number, w = 7) => path(`M${x},${y} l${w},-1.4 l${-dx},60 h${-w}z`, "#a0764a", { s: 2.2 }) + flat(`M${x + w - 2.6},${y} l1.8,-.4 l${-dx},58 h-1.8z`, "#74522f") + path(`M${x - 0.4},${y + 0.2} l1,-3 l${w - 1},-.8 l.6,2.4z`, "#c99a62", { s: 1.6 });
  s += post(482, 126, -5) + post(495, 121, 6) + post(509, 130, 1);
  s += circ(548, 142, 19, "none", { s: 6.4 }) + circ(548, 142, 19, "none", { s: 3.2, sc: "#b9b4c4" }) + circ(548, 142, 12, "none", { s: 5 }) + circ(548, 142, 12, "none", { s: 2.4, sc: CHROME });
  // Wheels, the shady bit underneath, and the cab.
  s += rect(460, 258, 27, 42, "#1d1530", { s: 2.6, x: 'rx="7"' }) + rect(561, 258, 27, 42, "#1d1530", { s: 2.6, x: 'rx="7"' }) + lines("M466,284 h15 M466,290 h15 M567,284 h15 M567,290 h15", 1.8, "#57506e") + flat("M487,270 H561 V286 H487Z", "#1d1530");
  s += path("M460,208 L472,150 Q474,142 483,142 H565 Q574,142 576,150 L588,208Z", body, { s: 3 }) + flat("M573,154 L575,151 L586.4,207 H581Z", shade);
  s += path(windscreen, "#2a1c38", { s: 2.8 });
  // Mirrors, wide enough to see a whole fence.
  for (const k of [-1, 1]) s += path(`M${524 + k * 61},196 L${524 + k * 72},184`, "none", { s: 5 }) + path(`M${524 + k * 61},196 L${524 + k * 72},184`, "none", { s: 2, sc: CHROME }) + rect(k < 0 ? 446 : 590, 168, 12, 23, CHROME, { s: 2.4, x: 'rx="2"' }) + flat(k < 0 ? "M454,170 h2.4 v19 h-2.4z" : "M597,170 h3.4 v19 h-3.4z", "#9c97ad");
  // Hood.
  s += path("M462,203 H586 L596,226 H452Z", "#d9743f", { s: 2.8 }) + lines("M496,205 L488,224 M552,205 L560,224", 1.8, shade) + lines("M474,200 l26,-2.4 M532,200 l26,-2.4", 2.4);
  s += path("M451,230 Q451,223 458,223 H590 Q597,223 597,230 V270 H451Z", body, { s: 3 }) + flat("M588,224.4 H590 Q595.6,224.4 595.6,230 V268 H586Z", shade);
  s += flat("M452.4,255 H595.6 V265 H452.4Z", cream) + lines("M452,255 H596", 1.8);
  s += rect(486, 230, 76, 21, "#2a1c38", { s: 2.4, x: 'rx="2"' }) + lines("M490,235.4 H558 M490,240.6 H558 M490,245.8 H558", 2.4, CHROME) + lines("M524,231 V250", 2);
  for (const x of [469, 579]) s += circ(x, 240, 12.6, CHROME, { s: 2.4 }) + circ(x, 240, 9, "#ffe9a8", { s: 2 }) + flat(`M${x - 6},238 q1,-5 6,-5.4 l-1,3 q-3,0 -3,3z`, "#fff") + lines(`M${x - 3},246 v-12 M${x + 3},246 v-12`, 0.9, "#c9a86a");
  s += rect(443, 264, 162, 15, CHROME, { s: 2.8, x: 'rx="4"' }) + flat("M446,272 H602 V276.4 H446Z", "#9c97ad") + lines("M449,268 H496", 2, "#fff") + circ(474, 271, 1.8, "#57506e", { s: 0 }) + circ(574, 271, 1.8, "#57506e", { s: 0 });
  s += rect(503, 263, 42, 17, PAPER, { s: 2.2, x: 'rx="1.5"' }) + text("POSTS", 524, 275.4, 10, shade, { align: "middle", font: "soft" });
  // A light bit of glass, over nobody yet.
  s += flat("M484,194 L498,154 H508 L494,194z M500,194 L514,154 H517 L503,194z", "#fff", 0.08);
  return g("truck", s);
}

/** What his tail lights are doing to the paving. Strongest up by the glass. */
const spill = () => `<defs><linearGradient id="frontSpill" gradientUnits="userSpaceOnUse" x1="0" y1="264" x2="0" y2="336"><stop offset="0" stop-color="#ff2a3a" stop-opacity=".85"/><stop offset=".45" stop-color="#ff2a3a" stop-opacity=".5"/><stop offset="1" stop-color="#ff2a3a" stop-opacity="0"/></linearGradient></defs>` +
  flat("M444,264 H606 L664,336 H376Z", "url(#frontSpill)") + flat("M431,264 H444 L376,336 H326Z M606,264 H622 L724,336 H664Z", "url(#frontSpill)", 0.45) + flat("M431.5,150 Q436,200 443,206 V264 H431.5Z", "#ff5a5a", 0.5);

// ---- The way in, if you're not from here -----------------------------------------

const intercom = () => g("intercom", rect(931, 149, 27, 46, STEEL, { s: 2.4, x: 'rx="2"' }) + flat("M952,150.4 H956.6 V193.6 H952Z", STEEL2) + circ(944, 158, 5.4, "#2a1c38", { s: 2 }) + circ(944, 158, 2.4, "#5b8dbd", { s: 0 }) + circ(943, 157, 0.9, "#fff", { s: 0 }) + lines("M937,168 h14 M937,171.6 h14 M937,175.2 h14", 1.7) + circ(944, 185, 5, BRASS, { s: 2 }));

/** NAME, and HERE TO SEE. Channel 6 got here first. */
function clipboard(v: View): string {
  let s = path("M983,150 v6", "none", { s: 2.6 }) + rect(966, 158, 35, 47, "#8f5a45", { s: 2.4, x: 'rx="2"' }) + rect(969, 163, 29, 39, PAPER, { s: 1.6 }) + path("M976,162 v-4 h4 q0,-4 3.5,-4 q3.5,0 3.5,4 h4 v4z", STEEL, { s: 2 });
  s += text("NAME", 975.6, 171, 3.8, INK, { align: "middle", font: "soft" }) + text("TO SEE", 990.6, 171, 3.8, INK, { align: "middle", font: "soft" }) + lines("M970,173 h27 M983,164 v37", 1.1) + lines("M970,180.4 h27 M970,187.4 h27 M970,194.4 h27", 0.9, "#a9a0c4");
  s += lines("M972,178 q2,-4 3,-1 t3,-1 t3,0 M985.4,178 q2,-4 3,-1 t3,-1 t4,0", 1.2, "#57506e");
  if (v.signed) s += text("MEL", 976.2, 186.6, 6, "#1f5fc0", { align: "middle", font: "soft", r: -4 }) + text("MEL", 990.6, 186.4, 6, "#1f5fc0", { align: "middle", font: "soft", r: -4 });
  // The pen's on a string. They've been let down before.
  s += lines("M998,160 q6,14 2,26", 1.4) + path("M998,184 l4,.6 l-1.6,15 l-2,3 l-1.2,-3.4z", "#2f72ba", { s: 1.5 });
  return g("clipboard", s);
}
/** VISITOR. They're free. */
const stickers = () => g("stickers", rect(1009, 158, 18, 12, STEEL2, { s: 2.2 }) + path("M1007,176 V200 H1029 V176Z", "#fffdf8", { s: 2 }) + flat("M1008,186 H1028 V193.4 H1008Z", "#3f7fd0") + text("VISITOR", 1018, 191.5, 4.8, "#fff", { align: "middle", font: "soft" }) +
  circ(1018, 174, 10.6, "#f1ecf8", { s: 2.4 }) + lines("M1010.6,172 a7.6,7.6 0 0 1 5,-5.4", 1.4, "#cfc6e2") + circ(1018, 174, 4.8, "#a79fc6", { s: 1.8 }) + circ(1018, 174, 1.5, INK, { s: 0 }));

/** It's having a think. Somebody's badge is always in front of it. */
const reader = () => g("reader", circ(1046, 290, 15, "#57477e", { s: 0, ry: 4, x: 'opacity=".5"' }) + path("M1035,290 q0,-5 11,-5 q11,0 11,5z", STEEL2, { s: 2.2 }) + rect(1042, 206, 8, 80, STEEL, { s: 2.4 }) + flat("M1046.6,212 H1049 V285 H1046.6Z", STEEL2) +
  rect(1033, 168, 26, 40, "#3a3166", { s: 2.6, x: 'rx="4"' }) + rect(1036.6, 172, 19, 13, "#150d24", { s: 1.4 }) + flat("M1039,184 l5,-11 h3.4 l-5,11z", "#fff", 0.2) + lines("M1042,202 q4,-5 8,0 M1039.4,198.6 q6.6,-8.4 13.2,0", 1.7, STEEL));

/** It's never been so accurate. */
const days = () => g("days", rect(1090, 61, 146, 48, "#2f8f83", { s: 2.8, x: 'rx="3"' }) + rect(1093.6, 64.6, 138.8, 40.8, "none", { s: 1.6, sc: "#bfe8dc" }) + text("DAYS SINCE", 1142, 80.4, 12.2, PAPER, { align: "middle" }) + text("LAST", 1142, 89.4, 7.4, PAPER, { align: "middle" }) + text("INCIDENT", 1142, 100.8, 12.2, PAPER, { align: "middle" }) + rect(1190, 68.6, 38, 33, "#150d24", { s: 2.4 }) + flat("M1194,100 L1206,71 h8 L1202,100z", "#fff", 0.1) + "");

const line = () => g("line", at(1078, 300, lineup()));

// ---- All of it -----------------------------------------------------------------

export function draw(v: View): string {
  let s = sky() + cloud() + building() + road() + glass(v) + swing();
  if (v.brake) s += spill();
  s += basin() + steel() + plaque() + bolt() + van() + truck();
  s += days() + intercom() + clipboard(v) + stickers() + reader() + line();
  return s;
}

export const light = (v: View): string =>
  `<ellipse cx="20" cy="80" rx="620" ry="320" fill="url(#warm)" opacity=".5"/>` +
  // The shine on the windscreen goes over the top of them both.
  `<path d="M484,194 L498,154 H508 L494,194z M500,194 L514,154 H517 L503,194z M556,194 L569,160 L572,170 L564,194z" fill="#fff" opacity=".1"/>` +
  (v.brake ? `<ellipse cx="462" cy="236" rx="66" ry="70" fill="url(#glow)" opacity=".8"/><ellipse cx="598" cy="236" rx="74" ry="74" fill="url(#glow)" opacity=".8"/><ellipse cx="524" cy="286" rx="200" ry="50" fill="url(#glow)" opacity=".75"/>` : "");

export const fore = (): string =>
  `<defs><linearGradient id="frontDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1138" stop-opacity=".1"/><stop offset=".16" stop-color="#1b1138" stop-opacity="0"/><stop offset=".86" stop-color="#1b1138" stop-opacity="0"/><stop offset="1" stop-color="#1b1138" stop-opacity=".24"/></linearGradient><linearGradient id="frontFar" x1="0" y1="0" x2="1" y2="0"><stop offset=".6" stop-color="#1b1138" stop-opacity="0"/><stop offset="1" stop-color="#1b1138" stop-opacity=".16"/></linearGradient></defs><rect width="${W}" height="360" fill="url(#frontDusk)"/><rect width="${W}" height="360" fill="url(#frontFar)"/>`;
