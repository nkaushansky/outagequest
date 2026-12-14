// The lobby, drawn. 1440 wide: the doors, the front desk, the stairs and the
// lift, and the television corner. Forty yards of cold marble, one warm end.
import type { View } from "../types";
import { INK, at, circ, g, path, poly, rect, text } from "../art/kit";
import type { XY } from "../art/kit";

const W = 1440;
const BRASS = "#e0a33a", BRASS2 = "#a86f22", STEEL = "#b7c0d6", STEEL2 = "#8590b3", PAPER = "#fff6e6";
/** The company cloud, in good health, the way they like to remember it. */
const CLOUD = "M-16,8 a8,8 0 0 1 1,-16 a11,11 0 0 1 21,-3 a9,9 0 0 1 10,9 a6,6 0 0 1 -1,10z";
const n = (v: number) => +v.toFixed(1);

// ---- The building ------------------------------------------------------------

function wall(): string {
  // Four tones, further from the doors each time.
  let s = rect(0, 0, W, 264, "#8f86b4", { s: 0 });
  s += `<path d="M690,20 H1440 V264 H800Z" fill="#8078a8"/><path d="M900,20 H1440 V264 H1010Z" fill="#6f6699"/><path d="M1150,20 H1440 V264 H1215Z" fill="#5f5690"/>`;
  // Slabs, and the veins they charge extra for.
  const joint = (d: string) => `<path d="${d}" stroke="#4d4478" stroke-width="1.8" opacity=".42" fill="none"/>`;
  s += joint("M446,118 H1440 M446,186 H1440");
  for (let i = 0; i < 9; i++) s += joint(`M${500 + i * 118},56 V118 M${558 + i * 118},118 V186 M${500 + i * 118},186 V250`);
  s += `<path d="M452,96 q30,6 46,30 t58,30 M498,126 q4,18 -8,30 M704,60 q14,24 44,30 t50,44 M748,90 q20,-2 32,-16 M806,192 q26,4 36,22 t26,24 M1012,44 q22,20 54,24 M1042,62 q0,12 10,22 M1168,92 q10,30 30,42 t20,50 M1198,134 q14,-2 22,-12 M1404,30 q-8,20 10,34" stroke="#d6cfee" stroke-width="1.3" fill="none" opacity=".3" stroke-linecap="round"/>`;
  // Where the television light lands.
  s += `<path d="M1178,250 Q1150,40 1306,34 Q1462,40 1434,250Z" fill="#ffe9d0" opacity=".13"/><path d="M1206,250 Q1190,62 1306,58 Q1422,62 1406,250Z" fill="#ffe9d0" opacity=".16"/>`;
  // Cornice, with a brass line round it that somebody polishes.
  s += rect(-4, -4, W + 8, 24, "#332a60", { s: 2.2 }) + rect(-4, 19, W + 8, 6, BRASS, { s: 1.8 }) + `<path d="M0,25 H${W} V31 H0Z" fill="#332a60" opacity=".3"/>`;
  s += rect(444, 250, W, 14, "#4d4478", { s: 2 }) + `<path d="M446,254 H${W}" stroke="#8078a8" stroke-width="1.6"/>`;
  return s;
}

/** Marble. The tiles open out toward you and the morning lies on the left of them. */
function floor(v: View): string {
  const X = (x: number, y: number) => n(720 + (x - 720) * (1 + (0.34 * (y - 264)) / 96));
  const rows = [264, 273, 287, 308, 338, 372];
  let s = `<rect x="0" y="264" width="${W}" height="96" fill="#b9aed0"/>`;
  for (let r = 0; r < 5; r++) for (let i = 0; i < 20; i++) if ((i + r) % 2) {
    const a = rows[r]!, b = rows[r + 1]!, x = i * 72;
    s += `<path d="M${X(x, a)},${a} H${X(x + 72, a)} L${X(x + 72, b)},${b} H${X(x, b)}Z" fill="#a99dc4"/>`;
  }
  let d = "";
  for (let i = 0; i <= 20; i++) d += `M${X(i * 72, 264)},264 L${X(i * 72, 372)},372 `;
  s += `<path d="${d}M0,273 H${W} M0,287 H${W} M0,308 H${W} M0,338 H${W}" stroke="#9385b5" stroke-width="1.8" fill="none"/>`;
  s += `<rect x="0" y="264" width="${W}" height="7" fill="#6f6699" opacity=".4"/>`;
  // One patch of sun per pane. The truck's standing in one of them.
  for (const [a, b] of [[4, 28], [42, 92], [100, 150], [184, 234], [246, 298]] as XY[]) s += `<path d="M${a},264 H${b} L${n(b * 1.12 + 158)},360 H${n(a * 1.12 + 158)}Z" fill="#fff1c9" opacity=".74"/>`;
  if (v.brake) s += `<path d="M322,264 H441 L${n(441 * 1.12 + 158)},360 H${n(322 * 1.12 + 158)}Z" fill="#ff3340" opacity=".5"/>`;
  // Channel 6 brought its own.
  s += `<ellipse cx="1306" cy="310" rx="158" ry="34" fill="#fff6e6" opacity=".28"/><ellipse cx="1306" cy="310" rx="112" ry="22" fill="#fff6e6" opacity=".42"/>`;
  return g("rug", s);
}

/** What's out there. Paler than in here, the way outdoors is. */
function outdoors(): string {
  const thin = { s: 1.5, sc: "#6f7199" };
  let s = `<defs><linearGradient id="lobbySky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3ea"/><stop offset=".6" stop-color="#d9eeee"/><stop offset="1" stop-color="#fff0c4"/></linearGradient></defs>`;
  s += `<rect x="0" y="54" width="446" height="136" fill="url(#lobbySky)"/>`;
  s += `<path d="M0,190 V166 Q50,146 110,160 T230,156 T360,164 T446,154 V190Z" fill="#b3bfe0"/><path d="M0,190 V178 Q70,164 130,174 T270,170 T446,176 V190Z" fill="#93bfa4"/>`;
  // Main Street's water tower. He walked here.
  s += at(-19, -4, path("M76,160 l-3,14 M88,160 l3,14 M82,162 v12", "none", thin) + path("M73,148 q0,-7 9,-9 q9,2 9,9 v11 q-9,5 -18,0z", "#f2f6fb", thin) + path("M78,139.5 l4,-4.5 l4,4.5z", "#e58f8a", thin));
  s += `<rect x="0" y="188" width="446" height="76" fill="#f1e6da"/><path d="M0,192 H446 V201 H0Z" fill="#a9a3c4"/><path d="M8,196.5 H440" stroke="#fff6e6" stroke-width="1.6" stroke-dasharray="12 10"/>`;
  s += `<path d="M0,214 H446 M0,234 H446 M20,201 L-26,264 M76,201 L46,264 M132,201 L120,264 M188,201 L192,264 M244,201 L266,264 M300,201 L340,264 M356,201 L414,264" stroke="#cbbcc6" stroke-width="1.5" fill="none"/>`;
  // THE CLOUD, from behind, which is how the staff know it.
  const legs = "M396,122 L393,196 M421,122 L427,196";
  s += path(legs, "none", { s: 6, sc: "#6f7199" }) + path(legs, "none", { s: 3.2, sc: STEEL }) + path("M410,124 l-8,15 h6 l-5,14 l15,-19 h-7 l5,-10z", "#ffd166", { s: 1.4, sc: "#6f7199" }) +
    at(407, 114, `<path d="${CLOUD}" fill="${STEEL}" stroke="#6f7199" stroke-width="1.1" stroke-linejoin="round"/><path d="M-20,8 q22,-7 37,0z" fill="${STEEL2}" opacity=".8"/><path d="M-9,-8 l3,16 M5,-13 l1,21 M-20,1 h36" stroke="#6f7199" stroke-width=".7"/>`, 1.5);
  return s;
}

/** The back of Merle's truck, as close as he could get it, which is close. */
function taillights(v: View): string {
  const lamp = (x: number) => v.brake
    ? rect(x, 196, 17, 38, "#ff2a1f", { s: 2.4 }) + `<path d="M${x + 4},201 h9 v21 h-9z" fill="#ff8a66"/><path d="M${x + 6},205 h5 v13 h-5z" fill="#fff0e0"/>` + rect(x + 2, 227, 13, 5, "#ffd9d0", { s: 1 })
    : rect(x, 196, 17, 38, "#5a1f2c", { s: 2.4 }) + `<path d="M${x + 2},198 h13 v6 h-13z" fill="#7a3040"/>` + rect(x + 2, 227, 13, 5, "#b9b4c4", { s: 1 });
  return g("taillights",
    rect(334, 242, 19, 22, "#1d1530", { s: 2.2, x: 'rx="4"' }) + rect(413, 242, 19, 22, "#1d1530", { s: 2.2, x: 'rx="4"' }) +
    path("M343,202 L350,162 Q351,155 359,155 H407 Q415,155 416,162 L423,202Z", "#c9602f", { s: 2.6 }) + path("M354,194 L359,164 H407 L412,194Z", "#2a1c38", { s: 2.2 }) + `<path d="M366,192 L376,166 h9 L374,192z" fill="#fff" opacity=".16"/>` +
    path("M350,206 l-11,-58 l5.5,-1.5 l12,58z M364,206 l-6,-66 l6,0 l6,66z M380,206 l1,-58 l5.5,0 l-1,58z", "#a0764a", { s: 2 }) +
    circ(405, 193, 14, "none", { s: 6 }) + circ(405, 193, 14, "none", { s: 3, sc: "#b9b4c4" }) + circ(405, 193, 7.5, "none", { s: 5 }) + circ(405, 193, 7.5, "none", { s: 2.4, sc: "#d9d4de" }) +
    path("M328,196 H438 V240 H328Z", "#c9602f", { s: 2.6 }) + `<path d="M346,232 H420 V239 H346Z" fill="#8f3f1e"/>` + rect(346, 211, 74, 11, "#f3dfb8", { s: 1.8 }) + path("M376,203.5 h14", "none", { s: 4.6 }) + path("M377,203.5 h12", "none", { s: 2, sc: "#d9d4de" }) +
    lamp(327.5) + lamp(421.5) +
    rect(325, 238, 116, 12, "#d9d4de", { s: 2.4 }) + `<path d="M327,245 h112 v4 h-112z" fill="#9c97ad"/>` + rect(367, 236.5, 32, 13, PAPER, { s: 1.8 }) + text("FENCES", 383, 246, 7.6, "#8f3f1e", { align: "middle", font: "soft" })) +
    // Red on everything near him: the glass, the paving, the paintwork.
    (v.brake ? `<defs><linearGradient id="lobbyBrake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff2a3a" stop-opacity="0"/><stop offset=".6" stop-color="#ff2a3a" stop-opacity=".34"/><stop offset="1" stop-color="#ff2a3a" stop-opacity=".5"/></linearGradient></defs><path d="M320,120 H441 V254 H320Z" fill="url(#lobbyBrake)"/><ellipse cx="336" cy="214" rx="36" ry="44" fill="url(#glow)"/><ellipse cx="430" cy="214" rx="36" ry="44" fill="url(#glow)"/>` : "");
}

/** The front of the building, from the side that gets the sun. */
function glassWall(): string {
  const bar = (x: number, y: number, w: number, h: number) => rect(x, y, w, h, BRASS, { s: 2 }) + (w > h ? `<path d="M${x + 1},${y + h - 2.2} h${w - 2}" stroke="${BRASS2}" stroke-width="2.4"/>` : `<path d="M${x + w - 2.2},${y + 1} v${h - 2}" stroke="${BRASS2}" stroke-width="2.4"/>`);
  let s = `<path d="M4,250 L28,170 V212 L14,250z M330,92 h26 L322,186 V116z M372,92 h10 L322,252 V226z M180,88 h34 L170,196 V120z M286,88 h22 V96 L250,256 h-26z M210,62 h22 l-10,20 h-22z M390,62 h30 l-10,20 h-30z" fill="#fff" opacity=".3"/>`;
  s += bar(-4, 82, 452, 6) + bar(27, 56, 8, 208) + bar(158, 56, 8, 208) + bar(312, 56, 8, 208) + bar(-4, 254, 32, 11) + bar(319, 254, 124, 11) + bar(-4, 52, 452, 8) + bar(441, 52, 9, 212);
  return s;
}

const exit = () => g("exit", path("M82,52 v11 M110,52 v11", "none", { s: 2.6 }) + rect(70, 61, 52, 20, "#0e5c3c", { s: 2.4, x: 'rx="2"' }) + rect(73.5, 64.5, 45, 13, "#1c9c5e", { s: 0 }) + text("EXIT", 96, 76.3, 15, "#d9ffe6", { align: "middle", track: 8 }));

/** One leaf each way. Wide enough for two people to insist. */
function swing(): string {
  const leaf = (x: number, k: number) => rect(x, 90, 60, 174, "#dff1f4", { s: 2.4, x: 'fill-opacity=".2"' }) + `<path d="M${x + 12},236 L${x + 44},104 h9 L${x + 24},236z" fill="#fff" opacity=".34"/>` +
    path(`M${x},90 h60 v174 h-60z M${x + 7},97 v146 h46 v-146z`, BRASS, { s: 2.2, x: 'fill-rule="evenodd"' }) + `<path d="M${x + 2},245 h56 v5 h-56z" fill="${BRASS2}" opacity=".7"/>` +
    rect(x + 5, 178, 50, 9, STEEL, { s: 2.2, x: 'rx="3"' }) + `<path d="M${x + 8},184.5 h44" stroke="${STEEL2}" stroke-width="2.4"/>` + rect(x + (k > 0 ? 44 : 6), 175, 10, 15, STEEL2, { s: 2 });
  return g("swing", leaf(36, 1) + leaf(97, -1));
}

// ---- The socket, and everything it's holding up --------------------------------

/** The plug, prongs to the left of wherever its cord goes. Orange, honest, overworked. */
const plugHead = (x: number, y: number, r = 0) => at(x, y, path("M-6,-5 h9 q4,0 5,3 v4 q-1,3 -5,3 h-9z", "#ff8a3a", { s: 2 }) + path("M-2,-5 v10", "none", { s: 1.4, sc: "#c95f1c" }), 1, r);
function outlet(v: View): string {
  let s = rect(457, 222, 23, 29, PAPER, { s: 2.2, x: 'rx="2"' }) + path("M464,228 v5 M472.5,228 v5", "none", { s: 2.2 }) + circ(468.3, 236, 1.3, INK, { s: 0 });
  const strip = (x: number, y: number, w: number, r: number) => `<g transform="translate(${x},${y}) rotate(${r})">` + path(`M${-w / 2},-4 l2,2 l-2,2 l2,2 l-2,2 H${w / 2} l-2,-2 l2,-2 l-2,-2 l2,-2z`, "#d5dbe8", { s: 1.8 }) + `<path d="M${-w / 2 + 4},2 h${w - 8}" stroke="#9aa4c0" stroke-width="1.8"/></g>`;
  if (v.loose) {
    // Out, and a bit of whatever was meant to stop that.
    s += path("M464,240 v4.5 M472.5,240 v4.5", "none", { s: 2.2 });
    if (v.tape || v.tape2) s += strip(459, 241, 13, 74);
    if (v.tape2) s += strip(479, 238, 14, 100) + strip(466, 225, 18, -8);
    return g("outlet", s + at(471, 273, path("M-6,-3 h-7 M-6,3 h-7", "none", { s: 2.4, sc: INK }) + path("M-6,-3 h-6 M-6,3 h-6", "none", { s: 1, sc: "#d9d4de" }), 1, 8) + plugHead(471, 273, 8));
  }
  s += rect(461.5, 235.5, 14, 12, "#ff8a3a", { s: 2, x: 'rx="3"' }) + path("M466,239 v5 M471,239 v5", "none", { s: 1.4, sc: "#c95f1c" });
  if (v.tape2) s += strip(468, 226, 34, 12) + strip(466, 247, 36, -7) + strip(468, 238, 38, -30) + strip(469, 239, 38, 27) + strip(468, 232, 34, -4) + strip(462, 238, 34, 84) + strip(475, 238, 32, 97) + strip(469, 241, 36, 4);
  else if (v.tape) s += strip(468.5, 241, 32, -5);
  return g("outlet", s);
}

function cord(v: View): string {
  const run = (d: string) => path(d, "none", { s: 5.4 }) + path(d, "none", { s: 3, sc: "#ff8a3a" });
  // Tied to a revolving door. He'd like it noted that it was already there.
  if (v.tied) return g("cord", run("M468,247 Q467,266 452,269 Q390,274 326,278") + run("M318,272 q-9,0 -9,6 q0,6 9,6 q7,0 7,-6 q0,-6 -7,-6") + run("M322,283 l10,6"));
  const start = v.loose ? "M478,274 C486,276 488,288 504,288" : "M468,247 C466,272 478,288 504,288";
  const d = start + " Q560,291 620,288 T730,288 Q790,290 812,279 Q836,268 862,276 Q892,285 930,278 Q980,269 1022,277 Q1070,286 1112,278";
  // The last of it's hers, so it goes wherever she does. Unless it's fallen out.
  return g("cord", v.loose ? run(d + " Q1150,270 1176,279") + path("M1174,274.5 l10,2.5 l-2,8.5 l-10,-2.5z", "#ff8a3a", { s: 2 }) : run(d));
}

// ---- The front desk ------------------------------------------------------------

function desk(): string {
  let s = `<path d="M486,282 H800 L812,294 H492Z" fill="#4d4478" opacity=".35"/>`;
  // The counter's a counter. The front of it is the desk.
  s += g("desk", rect(492, 234, 298, 50, "#4d4478", { s: 2.6 }) + `<path d="M760,235 H789 V283 H742Z" fill="#3a3166"/><path d="M494,236 h7 v46 h-7z" fill="#6f6699"/>` + rect(492, 277, 298, 7, BRASS2, { s: 2 }) +
    at(535, 257, `<path d="${CLOUD}" fill="${BRASS}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>`, 1.05) + text("CUMULONIMBUS", 563, 264, 20, BRASS, { s: 1.6 }));
  s += rect(485, 222, 312, 9, "#d8d1ea", { s: 2.4 }) + `<path d="M487,227.5 H796" stroke="#a99dc4" stroke-width="2.4"/>` + rect(490, 231, 302, 4, BRASS, { s: 1.6 });
  return s;
}

/** Where Loretta's been since before the building. */
const seat = () => path("M575,222 V154 Q575,140 589,140 H623 Q637,140 637,154 V222Z", "#3f4f78", { s: 2.6 }) + `<path d="M622,142 Q635,142 635,154 V221 H624Z" fill="#2d3a5e"/>`;

const tv = () => g("tv", path("M524,176 L508,154 M528,176 L546,152", "none", { s: 2.4 }) + circ(508, 154, 2, BRASS, { s: 1.4 }) + circ(546, 152, 2, BRASS, { s: 1.4 }) + path("M504,214 l-2,8 M548,214 l2,8", "none", { s: 4 }) +
  path("M496,180 q0,-6 6,-6 h49 q6,0 6,6 v31 q0,6 -6,6 h-49 q-6,0 -6,-6z", "#37a597", { s: 2.6 }) + `<path d="M549,175.5 q6.5,0 6.5,5 v30 q0,5 -6.5,5z" fill="#2a7f75"/>` + rect(499.5, 177.5, 49, 37, "#1f5f5a", { s: 1.6, x: 'rx="3"' }) + rect(502, 180, 44, 32, "#171026", { s: 1.6 }) + `<path d="M506,208 L520,183 h7 L513,208z" fill="#fff" opacity=".1"/>` +
  circ(552.7, 184, 2, PAPER, { s: 1.2 }) + circ(552.7, 191.5, 2, PAPER, { s: 1.2 }) + path("M551,199 h3.6 M551,203 h3.6 M551,207 h3.6", "none", { s: 1.4 }));

/** Nine coffees, oldest on the left. He's been about to pick them up. */
function cups(fewer = false, turned = false): string {
  let s = "";
  // Somebody took the oldest one. It left a ring.
  if (fewer) s += `<ellipse cx="667" cy="222" rx="5.4" ry="1.7" fill="none" stroke="#5a3320" stroke-width="1.5" opacity=".7"/>`;
  for (let i = fewer ? 1 : 0; i < 9; i++) {
    const x = n(667 + i * 13.8), old = 8 - i;
    s += at(x, 222, path("M-6.2,-18 H6.2 L4.8,0 Q0,1.5 -4.8,0Z", old > 5 ? "#e6d8bd" : old > 2 ? "#f3e7cf" : PAPER, { s: 1.7 }) + `<path d="M2.6,-17 H5.4 L4.2,-0.6 H2.2Z" fill="#c9a98c" opacity=".55"/>` +
      (turned ? "" : `<g transform="translate(0,-5) scale(1,1.65)">${text("WALT", 0.2, 0, 2.6, "#2b3f7a", { align: "middle" })}</g>`) +
      circ(0, -18, 6.2, old > 5 ? "#7a5540" : "#3a1a12", { ry: 2, s: 1.5 }));
  }
  // The first one's grown a lid.
  if (!fewer) s += path("M662.4,203.6 q2,-1.6 4,-.4 t5,-.6", "none", { s: 1.3, sc: "#d9b79a" });
  s += path("M774,198 q-4,-4 0,-8 t0,-8 M780,199 q-4,-4 0,-8 t0,-7", "none", { s: 2.2, sc: "#fff", x: 'opacity=".75"' });
  return g("cups", s);
}

/** It's 6:47 everywhere. It isn't, but nobody's told the clocks. */
function clocks(): string {
  const one = (x: number, name: string) => {
    const hand = (deg: number, r: number) => `M${x},86 L${n(x + r * Math.sin((deg * Math.PI) / 180))},${n(86 - r * Math.cos((deg * Math.PI) / 180))}`;
    return rect(x - 23, 49, 46, 13, "#332a60", { s: 2 }) + text(name, x, 58.6, 8.6, "#ffd98a", { align: "middle", font: "soft" }) +
      circ(x, 86, 18, BRASS, { s: 2.4 }) + circ(x, 86, 14, PAPER, { s: 1.8 }) + `<path d="M${x + 6},74.5 a13,13 0 0 1 0,23 a16,16 0 0 0 0,-23" fill="#d9cbb0"/>` +
      path(`M${x},74.5 v2.5 M${x},97.5 v-2.5 M${x - 11.5},86 h2 M${x + 11.5},86 h-2`, "none", { s: 1.8 }) + path(hand(203.5, 7), "none", { s: 3 }) + path(hand(282, 10.5), "none", { s: 2 }) + circ(x, 86, 1.8, INK, { s: 0 });
  };
  return g("clocks", one(540, "NEW YORK") + one(606, "LONDON") + one(672, "TOKYO"));
}

/** A hook for a key. The key's shape is still on the plate. */
const hook = () => g("hook", rect(728, 113, 34, 16, STEEL, { s: 2.2, x: 'rx="2"' }) + circ(732, 117, 1.1, INK, { s: 0 }) + circ(758, 117, 1.1, INK, { s: 0 }) + path("M745,132 l0,8", "none", { s: 1.4 }) + path("M745,117 v10 q0,5 4,4 q3,-1 2,-4", "none", { s: 4.8 }) + path("M745,117 v10 q0,5 4,4 q3,-1 2,-4", "none", { s: 2.2, sc: BRASS }) +
  `<g transform="rotate(4 745 138)">` + path("M733,136 h24 l6,6 v29 h-36 v-29z", PAPER, { s: 2 }) + `<path d="M728,165 h34 v5 h-34z" fill="#e6d8bd"/>` + circ(745, 139.6, 1.7, "#6f6699", { s: 1.2 }) + text("SPARE", 745, 149.8, 7.8, INK, { align: "middle" }) + text("KEY:", 745, 157.8, 7.8, INK, { align: "middle" }) + text("ASK IT", 745, 167, 7.8, "#c83a4a", { align: "middle" }) + `</g>`);

function directory(): string {
  let s = rect(802, 98, 64, 90, BRASS, { s: 2.6 }) + `<path d="M856,99.5 H864.5 V186.5 H836Z" fill="#c98a2c"/>`;
  const row = (y: number, k: string, name: string) => text(k, 807.5, y, 11, "#3a1f10") + text(name, 818, y - 0.4, 7.7, "#3a1f10", { font: "soft" });
  s += row(114, "2", "HELP DESK") + row(131.5, "2", "WAR ROOM") + row(149, "1", "YOU") + path("M808,118.5 h52 M808,136 h52 M808,153.5 h52", "none", { s: 1, sc: BRASS2 });
  // There's no B. There's paint where B was. Then there's B.
  s += path("M808,162 l20,-2 l24,1 l7,-1 l-1,9 l2,8 l-9,3 l-18,-1 l-22,2 l1,-9z", "#d9c48e", { s: 0 }) + `<path d="M812,165 h40 M810,171 h46 M814,176 h36" stroke="#c9b174" stroke-width="1.6"/>`;
  s += path("M829,164 q1,8 0,15 M828,164.5 q10,-3 10,3 q0,4 -8,4 q11,-1 10,4 q-1,6 -12,3.5", "none", { s: 2.6 });
  return g("directory", s);
}

// ---- The stairs, the window, the ficus, the lift ----------------------------------

function stairs(): string {
  const X = (i: number) => n(886 + i * 9.1), Y = (i: number) => 254 - i * 10;
  // The side of it: one flat slab of stone under ten treads.
  let edge = "M886,272 ", treads = "";
  for (let i = 0; i < 10; i++) {
    const a = X(i), b = i === 9 ? 1012 : X(i + 1), y = Y(i);
    edge += `L${a},${y + 7} L${b},${y + 7} `;
    treads += path(`M${a},${y} H${b} V${y + 7} H${a}Z`, "#d8d1ea", { s: 1.8 }) + `<path d="M${a + 1},${y + 5.2} H${b - 1}" stroke="#a99dc4" stroke-width="2"/>`;
  }
  let s = rect(963, 78, 51, 88, "#a79dc8", { s: 2.4 }) + rect(969, 84, 41, 80, "#1a1236", { s: 2.2 }) + `<path d="M970,163 V148 H980 V139 H990 V130 H1000 V121 H1009 V163Z" fill="#2d2454"/>` + circ(988.5, 66, 9, BRASS, { s: 2 }) + text("2", 988.5, 71, 14, "#3a1f10", { align: "middle" });
  s += path(edge + "V272Z", "#8078a8", { s: 2.6 }) + `<path d="M1010,173 V271 H900 L976,186 V173Z" fill="#5f5690" opacity=".75"/>` + treads;
  // The rail.
  const rail = "M888,218 L894,212 L962,132";
  s += path("M896,212 V250 M929,172 V211 M960,136 V174", "none", { s: 4.2 }) + path("M896,212 V250 M929,172 V211 M960,136 V174", "none", { s: 1.8, sc: BRASS }) + path(rail, "none", { s: 6.4 }) + path(rail, "none", { s: 3, sc: BRASS });
  return g("stairs", s);
}

function redwindow(v: View): string {
  let s = rect(880, 30, 76, 48, STEEL, { s: 2.6 });
  if (v.dark) s += rect(885, 35, 66, 37, "#251b48", { s: 2 }) + `<path d="M890,71 L908,36 h12 L902,71z M926,71 l10,-20 h5 l-10,20z" fill="#fff" opacity=".1"/>`;
  else {
    s += rect(885, 35, 66, 37, "#e8382f", { s: 2 });
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) s += `<path d="M${888.5 + i * 9},${38 + j * 8} h6.5 v5 h-6.5z" fill="${(i * 3 + j * 5) % 4 ? "#ff6a50" : "#ffb08a"}"/>`;
    // Three people who'd love to be told what it means.
    s += `<g fill="${INK}"><circle cx="897" cy="50" r="5"/><path d="M887,71 q0,-15 10,-15 q10,0 10,15z"/><path d="M888,62 L892,47 L897,45 M906,62 L902,47 L897,45" stroke="${INK}" stroke-width="3" fill="none" stroke-linejoin="round"/><circle cx="919" cy="53" r="4.8"/><path d="M909,71 q0,-13 10,-13 q10,0 10,13z"/><circle cx="938" cy="48" r="5"/><path d="M928,71 q0,-17 10,-17 q10,0 10,17z"/><path d="M930,62 L926,48 L928,40" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/></g>`;
  }
  return (v.dark ? "" : `<ellipse cx="918" cy="56" rx="84" ry="66" fill="url(#glow)"/>`) + g("redwindow", s + rect(876, 74, 84, 6, STEEL2, { s: 2 }));
}

/** The only other thing in here that's alive, and it's reconsidering. */
function ficus(): string {
  const leaf = (x: number, y: number, r: number, c: string, k = 1) => at(x, y, path("M0,0 Q6,-5 14,0 Q6,5 0,0", c, { s: 1.6 }) + `<path d="M2,0 h8" stroke="${INK}" stroke-width=".8" opacity=".5"/>`, k, r);
  const G = "#6f9a52", D = "#4c7a4e", Y = "#d9b84a";
  let s = leaf(1008, 285, 8, Y) + leaf(1042, 291, -14, "#b98a3a") + leaf(1050, 283, 20, Y, 0.9);
  s += path("M1029,262 Q1024,246 1032,234 Q1038,224 1030,210 M1034,262 Q1039,248 1030,236 Q1025,226 1033,212", "none", { s: 5.4 }) + path("M1029,262 Q1024,246 1032,234 Q1038,224 1030,210 M1034,262 Q1039,248 1030,236 Q1025,226 1033,212", "none", { s: 2.6, sc: "#8f5a45" });
  // Everything that can point down is pointing down.
  s += path("M1024,184 L1017,171 M1037,182 L1043,172", "none", { s: 4 }) + path("M1024,184 L1017,171 M1037,182 L1043,172", "none", { s: 1.6, sc: "#8f5a45" });
  s += path("M1017,217 Q1006,213 1010,202 Q1003,194 1013,188 Q1014,179 1024,181 Q1031,174 1038,181 Q1049,180 1049,190 Q1058,196 1051,205 Q1055,215 1046,219 Q1040,208 1037,213 Q1032,221 1027,212 Q1022,207 1017,217", D, { s: 2.4 });
  s += `<path d="M1040,184 Q1048,184 1047,192 Q1054,198 1049,205 Q1051,212 1046,215 Q1040,200 1040,184" fill="#33543c" opacity=".7"/>`;
  for (const [x, y, r, c] of [[1017, 172, 100, Y], [1030, 182, 60, G], [1021, 187, 118, G], [1040, 187, 78, G], [1030, 196, 96, G], [1015, 198, 100, G], [1048, 197, 84, G], [1039, 200, 70, Y], [1022, 203, 108, G], [1012, 209, 98, Y], [1031, 209, 84, G], [1047, 211, 88, G]] as [number, number, number, string][]) s += leaf(x, y, r, c);
  return g("ficus", s + path("M1016,262 h30 l-4,22 h-22z", "#37a597", { s: 2.4 }) + `<path d="M1036,263 h8.5 l-3.6,20 h-7z" fill="#2a7f75"/>` + rect(1013, 257, 36, 7, "#37a597", { s: 2.2 }));
}

/** The same plant, nine days of coffee later. */
const LEAF = (x: number, y: number, r: number, c: string, k = 1) => at(x, y, path("M0,0 Q6,-5 14,0 Q6,5 0,0", c, { s: 1.6 }) + `<path d="M2,0 h8" stroke="${INK}" stroke-width=".8" opacity=".5"/>`, k, r);
function perked(): string {
  const G = "#7fb35a", D = "#4f8a4f", H = "#a5cf6a";
  const trunk = "M1029,262 Q1026,244 1031,228 Q1034,212 1030,190 M1034,262 Q1037,244 1031,228 Q1028,212 1034,190";
  let s = path(trunk, "none", { s: 5.4 }) + path(trunk, "none", { s: 2.6, sc: "#8f5a45" });
  // Everything that can point up is pointing up.
  s += path("M1012,208 Q998,200 1004,188 Q996,176 1008,168 Q1008,154 1021,155 Q1031,145 1042,154 Q1055,153 1056,167 Q1068,176 1059,188 Q1065,201 1051,208 Q1040,214 1031,208 Q1021,214 1012,208", D, { s: 2.4 });
  s += `<path d="M1043,156 Q1054,156 1053,169 Q1064,177 1056,188 Q1061,199 1050,205 Q1040,186 1043,156" fill="#376b42" opacity=".75"/>`;
  for (const [x, y, r, c, k] of [[1013, 206, -118, G], [1050, 206, -62, G], [1022, 208, -100, H], [1041, 208, -80, G], [1007, 189, -132, G], [1057, 189, -48, G], [1017, 190, -112, G], [1047, 190, -68, H], [1027, 194, -96, G], [1038, 194, -84, G], [1010, 171, -128, H], [1053, 171, -52, G], [1021, 173, -108, G], [1044, 173, -72, G], [1024, 157, -104, G], [1040, 157, -76, H]] as [number, number, number, string, number?][]) s += LEAF(x, y, r, c, k ?? 1);
  return g("ficus", s + path("M1016,262 h30 l-4,22 h-22z", "#37a597", { s: 2.4 }) + `<path d="M1036,263 h8.5 l-3.6,20 h-7z" fill="#2a7f75"/>` + rect(1013, 257, 36, 7, "#37a597", { s: 2.2 }));
}
/** It's had more than its share. */
export const buzzing = (): string => LEAF(0, 0, -90, "#c3e07a", 1.5);

/** Nearly shut. The car's half a floor up and so is Dennis. */
function elevator(v: View): string {
  // Sometimes there's somebody's fingers in it.
  const open = v.prised ? 14 : 0;
  const leaf = (x: number) => open ? rect(x, 120, 38 - open, 144, STEEL, { s: 2.4 }) + `<path d="M${x + 1.5},234 L${x + 22.5},188 V220 L${x + 1.5},253z" fill="#e6ebf6" opacity=".8"/>` : rect(x, 120, 38, 144, STEEL, { s: 2.4 }) + `<path d="M${x + 1.5},244 L${x + 36.5},168 V200 L${x + 1.5},263z M${x + 1.5},150 L${x + 20},121.5 h7 L${x + 1.5},164z" fill="#e6ebf6" opacity=".8"/>`;
  let s = rect(1058, 112, 98, 152, "#4d4478", { s: 2.6 }) + `<path d="M1061,115 h92 v3 h-92z" fill="#8078a8"/>`;
  s += rect(1066, 120, 82, 144, "#0c0618", { s: 2 }) + rect(1086, 121, 42, 64, "#2a1f4a", { s: 0 }) + rect(1086, 184, 42, 5, STEEL2, { s: 1.4 });
  s += leaf(1065) + leaf(1111 + open) + `<path d="M${1098 - open},121 h4 v142 h-4z M1144,121 h4 v142 h-4z" fill="${STEEL2}"/>`;
  if (v.calm) {
    const foot = (r: number, hole: boolean) => `<g transform="translate(1107,188) rotate(${r})">` + path("M-5,0 Q-6.5,-8 -6,-15 Q-6.5,-26 1,-26.5 Q8,-26 7,-15 Q6,-8 5,0 Q0,4.5 -5,0", "#37a597", { s: 2.2 }) + `<path d="M-5.6,-10 H5.8 M-5.9,-15 H6.7" stroke="#ffe9b0" stroke-width="2.4"/>` + path("M-5.8,-19 Q-5,-26 1,-26.5 Q7,-26 7,-19 Q0,-16.5 -5.8,-19", "#ff8a3a", { s: 1.6 }) + path("M-4.7,-4 Q0,-7 4.9,-4 Q5,0 4,1 Q0,3.5 -4,1z", "#ff8a3a", { s: 1.6 }) + (hole ? circ(3.2, -23, 2.8, "#eeb48c", { s: 1.4 }) : "") + `</g>`;
    s += foot(25, false) + foot(-21, true);
  }
  return g("elevator", s + rect(1159.5, 186, 9, 20, BRASS, { s: 1.8 }) + circ(1164, 192, 2, "#332a60", { s: 1.2 }) + circ(1164, 200, 2, "#332a60", { s: 1.2 }));
}

/** Two eyes. The gap's only wide enough for half of each. `hand`: he'd like it back the way it was. */
export const peeking = (o: { blink?: boolean; hand?: boolean } = {}): string =>
  [-5, 5].map((x) => (o.blink ? path(`M${x - 4},0 h8`, "none", { s: 2.2, sc: "#e9a981" }) : circ(x, 0, 4.6, "#fff6ea", { s: 1.4 }) + circ(x * 0.62, 0.8, 1.9, INK, { s: 0 }))).join("") +
  (o.hand ? [0, 1, 2, 3].map((i) => rect(-19.4, 2 + i * 3.8, 9.4, 3.8, "#e9a981", { s: 1.3, x: 'rx="1.9"' })).join("") : "");

const alarm = (v: View) => (v.calm ? "" : `<ellipse cx="1107" cy="94" rx="50" ry="46" fill="url(#glow)"/>`) + g("alarm", circ(1107, 94, 14, BRASS, { s: 2.4 }) + circ(1107, 94, 10, v.calm ? "#4a2138" : "#ff3b30", { s: 2 }) +
  (v.calm ? `<path d="M1101,90 q3,-5 8,-4" stroke="#8a6a86" stroke-width="2" fill="none" stroke-linecap="round"/>` : circ(1106, 92.5, 5.6, "#ffb49a", { s: 0 }) + circ(1105, 91, 2.6, "#fff", { s: 0 })));

// ---- The television corner -----------------------------------------------------

/** Hand painted, and planned as far as the S. */
const sign = () => g("sign", `<g transform="rotate(-.8 1338 76)">` + rect(1271, 63, 135, 26, "#f3dfb8", { s: 2.6 }) + `<path d="M1273,83.5 h131 v4 h-131z" fill="#d6b987"/>` + text("BASE", 1277, 84, 21, "#8f3f1e", { track: 4 }) + text("MENT", 1343, 82.5, 17.6, "#8f3f1e") + circ(1274.5, 67, 1, INK, { s: 0 }) + circ(1402.5, 67, 1, INK, { s: 0 }) + `</g>`);

/** Wood. Waxed this month. Nothing else in the building can say that. */
function basement(v: View): string {
  let s = rect(1288, 92, 96, 172, "#6a3d30", { s: 2.6 }) + `<path d="M1291,95 h90 v4 h-90z" fill="#8f5a45"/>`;
  // A mat. Nobody told him he could have a mat.
  s += path("M1300,265 h74 l6,10 h-86z", "#2f8f83", { s: 2 }) + path("M1303,270 h70", "none", { s: 2, sc: "#8fd6c8" });
  if (v.open) {
    // Everything in there leans down and away, toward a point under the floor.
    s += rect(1296, 100, 80, 164, "#0c0618", { s: 2.4 }) + `<path d="M1297,101 L1323,206 V263 H1297Z" fill="#3a2f66"/><path d="M1375,101 L1349,206 V263 H1375Z" fill="#2d2454"/><path d="M1297,101 H1375 L1349,206 H1323Z" fill="#221a42"/><path d="M1297,101 L1323,206 V263 M1375,101 L1349,206 V263 M1323,206 H1349 M1303,126 H1369 M1310,154 H1362 M1317,182 H1355" stroke="#0c0618" stroke-width="1.5" fill="none"/>`;
    const rail = "M1297,176 L1323,243 M1375,176 L1349,243";
    s += path(rail, "none", { s: 6 }) + path(rail, "none", { s: 2.8, sc: "#b5775a" });
    s += path("M1297,254 H1375 V263 H1297Z", "#8f5a45", { s: 2 }) + path("M1311,247 H1361 V254 H1311Z", "#4a2f3c", { s: 1.6 });
    s += path("M1336,101 V138", "none", { s: 1.6, sc: "#8d82a8" }) + (v.lit ? circ(1336, 152, 34, "#ffe9a0", { s: 0, x: 'opacity=".28"' }) + circ(1336, 152, 20, "#fff2c0", { s: 0, x: 'opacity=".4"' }) : "") + rect(1332.5, 137, 7, 7, "#4b4566", { s: 1.6 }) + path("M1333,144 q-6,6 -3,12 q6,6 12,0 q3,-6 -3,-12z", v.lit ? "#ffe27a" : "#b9aed0", { s: 1.8 }) + path("M1333.5,151 l2.5,-3 l2.5,3", "none", { s: 1.2 });
    // The back of it, and its knob.
    s += path("M1296,100 L1262,91 V273 L1296,264Z", "#7a4636", { s: 2.6 }) + path("M1290,108 L1268,103 V132 L1290,134Z M1290,146 L1268,145 V200 L1290,198Z M1290,210 L1268,212 V257 L1290,251Z", "#63382b", { s: 1.8 }) + circ(1266, 188, 4.4, "#ffd166", { s: 2, ry: 5 });
    return g("basement", s);
  }
  s += rect(1296, 100, 80, 164, "#9a6048", { s: 2.4 }) + `<path d="M1366,101 h9 v162 h-9z" fill="#7a4636"/>`;
  const panel = (x: number, y: number, h: number) => rect(x, y, 29, h, "#83503c", { s: 2 }) + `<path d="M${x + 1.5},${y + h - 4} h26 v-${h - 6}" stroke="#b5775a" stroke-width="2" fill="none"/>`;
  s += panel(1304, 109, 62) + panel(1339, 109, 62) + panel(1304, 196, 46) + panel(1339, 196, 46) + rect(1300, 250, 72, 10, BRASS, { s: 1.8 }) + `<path d="M1304,253 h40" stroke="#ffe0a0" stroke-width="1.8"/>`;
  s += circ(1369, 184, 5, "#ffd166", { s: 2 }) + circ(1367.6, 182.5, 1.5, "#fff6e6", { s: 0 });
  s += `<g transform="rotate(-1.5 1318 146)">` + rect(1298.5, 126, 39, 39, PAPER, { s: 1.8 }) + `<path d="M1300,133 h36" stroke="#e58f8a" stroke-width="1.2"/>` + text("KNOCK", 1318, 142.5, 9.2, "#2b3f7a", { align: "middle", font: "soft" }) + text("FIRST.", 1318, 151, 9.2, "#2b3f7a", { align: "middle", font: "soft" }) + text("I STARTLE.", 1318, 161.5, 7.6, "#2b3f7a", { align: "middle", font: "soft" }) + circ(1318, 128, 2.2, "#ffd166", { s: 1.3 }) + `</g>`;
  return g("basement", s);
}

/** It says TRANSPARENCY. You can't see a thing through it. */
function banner(v: View): string {
  const base = rect(1232, 262, 110, 11, STEEL, { s: 2.4, x: 'rx="2"' }) + `<path d="M1234,268.5 h106 v3 h-106z" fill="${STEEL2}"/>` + path("M1240,273 h14 l3,4 h-20z M1320,273 h14 l3,4 h-20z", "#4b4566", { s: 1.8 });
  if (v.up) return g("banner", path("M1238,262 v-3 q49,-3 98,0 v3z", "#2f6bd0", { s: 2 }) + base);
  return g("banner", rect(1235, 44, 105, 220, "#2f6bd0", { s: 2.6 }) + `<path d="M1236.3,200 Q1290,176 1338.7,118 V262 H1236.3Z" fill="#2450a8"/><path d="M1236.3,236 Q1300,214 1338.7,166 V262 H1236.3Z" fill="#1c3d86"/>` +
    // Set by somebody who'd been told it had to be big.
    ["TRANS", "PAREN", "CY"].map((w, k) => text(w, 1240.5, 71.5 + k * 21.5, 24.8, "#fff", { s: 1.6, sc: "#16306e" })).join("") + at(1300, 108.2, `<path d="${CLOUD}" fill="#fff" stroke="#16306e" stroke-width="1.9" stroke-linejoin="round"/>`, 0.82) + rect(1232, 41, 111, 6, STEEL, { s: 2.2, x: 'rx="2"' }) + base);
}

const monitor = () => g("monitor", path("M1413,204 L1397,290 M1413,204 V286 M1413,204 L1431,290 M1404,252 H1422", "none", { s: 5 }) + path("M1413,204 L1397,290 M1413,204 V286 M1413,204 L1431,290 M1404,252 H1422", "none", { s: 2, sc: STEEL }) +
  path("M1388,151 q0,-5 5,-5 h40 q5,0 5,5 v42 q0,5 -5,5 h-40 q-5,0 -5,-5z", "#4b4566", { s: 2.6 }) + `<path d="M1390,190 h46 v3 q0,3 -3,3 h-40 q-3,0 -3,-3z" fill="#332d4a"/>` + rect(1394, 152, 38, 28, "#171026", { s: 1.6 }) + `<path d="M1398,178 L1408,154 h6 L1404,178z" fill="#fff" opacity=".1"/>` + circ(1398, 188, 2.4, BRASS, { s: 1.4 }) + circ(1406, 188, 2.4, BRASS, { s: 1.4 }) + path("M1416,186 h14 M1416,190 h14", "none", { s: 1.6, sc: "#8d95b5" }) + rect(1406, 197, 14, 8, STEEL2, { s: 2 }));

/** Brayden's podium. Feet at (0, 0). He brought it down himself. */
export const podium = (): string =>
  circ(0, 1, 42, INK, { ry: 6, s: 0, x: 'opacity=".4"' }) +
  // One microphone, craning.
  path("M6,-96 Q8,-112 0,-118 Q-8,-123 -14,-121", "none", { s: 5 }) + path("M6,-96 Q8,-112 0,-118 Q-8,-123 -14,-121", "none", { s: 2, sc: STEEL }) + `<g transform="translate(-17,-121) rotate(-14)">` + rect(-9, -5, 13, 10, "#2d2640", { s: 2.2, x: 'rx="5"' }) + path("M2,-5 v10", "none", { s: 1.8, sc: STEEL }) + `</g>` +
  path("M-30,-86 H30 L33,0 H-33Z", STEEL, { s: 2.8 }) + `<path d="M18,-84.5 H28.7 L31.6,-1.5 H20Z" fill="${STEEL2}"/>` + path("M-37,-7 H37 V0 H-37Z", "#4b4566", { s: 2.4 }) +
  path("M-36,-84 L-31,-100 H31 L36,-84Z", "#e6ebf6", { s: 2.6 }) + path("M-37,-84 H37 V-77 H-37Z", STEEL2, { s: 2.4 }) +
  // Where the logo was until about ten past seven.
  rect(-19, -62, 34, 27, "#dbe2f0", { s: 0 }) + [[-15, -58], [11, -58], [-15, -39], [11, -39]].map(([x, y]) => circ(x!, y!, 1.3, "#6a7196", { s: 0 })).join("");

// ---- All of it -----------------------------------------------------------------

export function draw(v: View): string {
  let s = wall() + outdoors() + floor(v) + taillights(v) + glassWall() + swing() + exit();
  s += clocks() + hook() + directory() + stairs() + redwindow(v) + elevator(v) + alarm(v);
  s += seat() + tv() + cups(v.fewer, v.turned) + desk() + cord(v) + outlet(v) + (v.fed ? perked() : ficus());
  s += sign() + basement(v) + banner(v) + monitor();
  return s;
}

export const light = (v: View): string =>
  `<defs><radialGradient id="lobbyTv"><stop offset="0" stop-color="#eef6ff" stop-opacity=".55"/><stop offset=".45" stop-color="#cfe0ff" stop-opacity=".22"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient></defs>` +
  // Morning.
  `<ellipse cx="150" cy="190" rx="440" ry="230" fill="url(#warm)" opacity=".7"/><path d="M40,90 H150 L420,360 H200Z M180,90 H300 L600,360 H400Z" fill="#fff1c9" opacity=".06"/><ellipse cx="96" cy="71" rx="54" ry="34" fill="url(#green)"/>` +
  // Channel 6.
  `<ellipse cx="1300" cy="170" rx="180" ry="190" fill="url(#lobbyTv)" opacity=".5"/>` +
  (v.calm ? "" : `<ellipse cx="1107" cy="94" rx="72" ry="66" fill="url(#glow)" opacity=".5"/>`) +
  (v.dark ? "" : `<ellipse cx="918" cy="54" rx="120" ry="92" fill="url(#glow)" opacity=".42"/>`) +
  (v.lit ? `<ellipse cx="1336" cy="160" rx="120" ry="120" fill="url(#warm)"/><ellipse cx="1330" cy="300" rx="150" ry="46" fill="url(#warm)"/><path d="M1297,262 H1375 L1420,330 H1262Z" fill="#ffe9a0" opacity=".2"/>` : "") +
  (v.brake ? `<ellipse cx="336" cy="215" rx="62" ry="62" fill="url(#glow)" opacity=".7"/><ellipse cx="430" cy="215" rx="62" ry="62" fill="url(#glow)" opacity=".7"/><ellipse cx="460" cy="290" rx="190" ry="60" fill="url(#glow)" opacity=".7"/>` : "");

export const fore = (): string =>
  `<defs><linearGradient id="lobbyDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1138" stop-opacity=".32"/><stop offset=".2" stop-color="#1b1138" stop-opacity="0"/><stop offset=".84" stop-color="#1b1138" stop-opacity="0"/><stop offset="1" stop-color="#1b1138" stop-opacity=".34"/></linearGradient><linearGradient id="lobbyDeep" x1="0" y1="0" x2="1" y2="0"><stop offset=".34" stop-color="#1b1138" stop-opacity="0"/><stop offset=".74" stop-color="#1b1138" stop-opacity=".1"/><stop offset=".85" stop-color="#1b1138" stop-opacity="0"/></linearGradient></defs><rect width="${W}" height="360" fill="url(#lobbyDusk)"/><rect width="${W}" height="360" fill="url(#lobbyDeep)"/>`;
