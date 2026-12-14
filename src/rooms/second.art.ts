// The second floor, drawn. 1430 wide: the stairs, the help desk's door, the
// mail, the desks, a long blank wall for standing along, and the war room.
import type { View } from "../types";
import { INK, at, circ, deadCloud, g, mug, path, poly, rect, text } from "../art/kit";
import type { XY } from "../art/kit";

const W = 1430;
const BRASS = "#e0a33a", BRASS2 = "#a86f22", STEEL = "#b7c0d6", STEEL2 = "#8590b3", PAPER = "#fff6e6";
const TEAL = "#37a597", TEAL2 = "#23776d", WOOD = "#8f5a45", WOOD2 = "#7a4636", SCREEN = "#171026";
const n = (v: number) => +v.toFixed(1);
const flat = (d: string, c: string, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
const stroke = (d: string, w: number, c: string, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ""}/>`;

// ---- The floor plan ------------------------------------------------------------

function wall(): string {
  let s = rect(0, 0, W, 264, "#a594b8", { s: 0 });
  // It gets later in the day the closer you are to the war room.
  s += flat("M846,30 H1430 V264 H930Z", "#9483ab") + flat("M972,30 H1430 V264 H1030Z", "#7f6f9e");
  // Painted board, in sheets, and a rail so the chairs don't get it.
  let d = "";
  for (let x = 126; x < 1060; x += 108) d += `M${x},36 V186 `;
  s += stroke(d, 1.6, "#4d4478", 0.3) + `<path d="M0,190 H${W} V254 H0Z" fill="#4d4478" opacity=".28"/>`;
  s += rect(-4, 184, W + 8, 7, "#c3b3cf", { s: 1.8 }) + `<path d="M0,190 H${W}" stroke="#8c7ba4" stroke-width="1.6"/>`;
  s += rect(-4, 253, W + 8, 12, "#4d4478", { s: 2 }) + `<path d="M0,256.6 H${W}" stroke="#7a6ca0" stroke-width="1.6"/>`;
  return s;
}

/** A low one. You could touch it, and then you'd have to fill in a form. */
function ceiling(): string {
  const X = (x: number, y: number) => n(715 + (x - 715) * (1 + (0.3 * (34 - y)) / 34));
  let s = `<rect x="0" y="0" width="${W}" height="34" fill="#4f4579"/>`, d = "";
  for (let i = 0; i < 20; i++) if (i % 2) s += `<path d="M${X(i * 72, 34)},34 H${X(i * 72 + 72, 34)} L${X(i * 72 + 72, 0)},0 H${X(i * 72, 0)}Z" fill="#473d70"/>`;
  for (let i = 0; i <= 20; i++) d += `M${X(i * 72, 34)},34 L${X(i * 72, 0)},0 `;
  s += `<path d="${d}M0,27 H${W} M0,4 H${W}" stroke="#3b3163" stroke-width="1.6" fill="none"/>`;
  // One light, the whole way along. Two of its tubes have left the company.
  s += rect(-4, 10, W + 8, 13, "#f1f9ff", { s: 2.2 }) + `<path d="M0,12.2 H${W}" stroke="#fff" stroke-width="1.6"/>`;
  for (let i = 0; i < 24; i++) { const a = X(i * 60, 22), b = X(i * 60, 11), c = X(i * 60 + 60, 22), e = X(i * 60 + 60, 11); if (i === 9 || i === 16) s += `<path d="M${b},11 H${e} L${c},22 H${a}Z" fill="#7f86b0"/>`; s += `<path d="M${b},11 L${a},22" stroke="#8590b3" stroke-width="1.6"/>`; }
  return s + rect(-4, 32, W + 8, 5, "#4d4478", { s: 2 }) + `<path d="M0,38 H${W} V46 H0Z" fill="#4d4478" opacity=".3"/>`;
}

function column(x: number): string {
  return rect(x, 37, 26, 227, "#b7a7c8", { s: 2.2 }) + `<path d="M${x + 17},38 h8 v225 h-8z" fill="#8c7ba4"/>` + rect(x - 2, 250, 30, 15, "#5f5690", { s: 2 }) + `<path d="M${x - 1},253.4 h28" stroke="#8c7ba4" stroke-width="1.6"/>`;
}

/** Carpet tiles, laid quarter turn, so the stains look deliberate. */
function rug(v: View): string {
  const X = (x: number, y: number) => n(715 + (x - 715) * (1 + (0.34 * (y - 264)) / 96)), rows = [264, 273, 287, 308, 338, 372];
  let s = `<rect x="0" y="264" width="${W}" height="96" fill="#5d7488"/>`, d = "";
  for (let r = 0; r < 5; r++) for (let i = 0; i < 22; i++) if ((i + r) % 2) {
    const a = rows[r]!, b = rows[r + 1]!, x = i * 65;
    s += `<path d="M${X(x, a)},${a} H${X(x + 65, a)} L${X(x + 65, b)},${b} H${X(x, b)}Z" fill="#556b80"/>`;
  }
  for (let i = 0; i <= 22; i++) d += `M${X(i * 65, 264)},264 L${X(i * 65, 372)},372 `;
  s += `<path d="${d}M0,273 H${W} M0,287 H${W} M0,308 H${W} M0,338 H${W}" stroke="#4c6276" stroke-width="1.6" fill="none"/>`;
  s += `<rect x="0" y="264" width="${W}" height="8" fill="#2d2258" opacity=".3"/>`;
  // What comes out from under the meeting.
  if (!v.over) s += `<defs><linearGradient id="secondSpill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a42" stop-opacity=".85"/><stop offset=".4" stop-color="#f0303a" stop-opacity=".66"/><stop offset="1" stop-color="#c81f3a" stop-opacity=".4"/></linearGradient></defs><path d="M1066,264 H1297 L1318,360 H968Z M1308,264 H1384 L1478,360 H1342Z" fill="url(#secondSpill)"/>`;
  return g("rug", s);
}

// ---- The left half: people who aren't here -----------------------------------------

function stairs(): string {
  let s = path("M-6,120 H114 V264 L112,290 H-6Z", "#6a5d9a", { s: 2.6 });
  // It's still morning down there, and some of it's got this far.
  s += flat("M-5,288 V206 L46,240 L92,288Z", "#f2b48c", 0.5) + flat("M-5,288 V236 L30,262 L52,288Z", "#ffd9a0", 0.5);
  // The ceiling goes down with you.
  s += path("M-6,120 H114 V128 L-6,184Z", "#40366e", { s: 2.2 }) + flat("M113,129.4 L-5,185 V196 L113,141Z", "#40366e", 0.45);
  s += stroke("M111,212 L-8,250", 6.4, INK) + stroke("M111,212 L-8,250", 3, BRASS) + stroke("M84,221 v7 M36,236 v7", 2.4, INK);
  ["#5a4e87", "#7165a0", "#8d82b6"].forEach((c, k) => {
    const i = 2 - k, x = 110 - i * 27, y = 264 + i * 7.4;
    s += path(`M${n(x)},${n(y)} H${n(x - 27)} L${n(x - 25)},290 H${n(x + 2)}Z`, c, { s: 2 }) + stroke(`M${n(x - 24.2)},${n(y + 1.8)} L${n(x - 22.6)},288.4`, 2.8, BRASS);
  });
  // Rail, for people who were looking at their phones.
  s += stroke("M-6,290.6 H110", 3, INK) + stroke("M12,290 V222", 6, INK) + stroke("M12,290 V222", 2.4, STEEL) + rect(-8, 215, 116, 8, BRASS, { s: 2.2 }) + flat("M-6,220 H101 v2 H-6z", BRASS2) + rect(101, 212, 10, 80, STEEL, { s: 2.4 }) + flat("M107,213.4 h2.8 v77.4 h-2.8z", STEEL2) + circ(106, 207, 6.6, BRASS, { s: 2.2 });
  s += stroke("M30,120 V134 M88,120 V134", 2, INK) + rect(20, 131, 78, 21, "#2f8f83", { s: 2.2, x: 'rx="2"' }) + text("LOBBY", 66, 146.2, 13, PAPER, { align: "middle" }) + path("M36,136 l-8,10 M27,138.6 V146.6 H35", "none", { s: 2.4, sc: PAPER });
  return g("stairs", s);
}

/** It needs a membership. It's the only thing here with more features than staff. */
function coffee(): string {
  let s = rect(142, 232, 70, 32, WOOD, { s: 2.4 }) + flat("M177,233 H211 V263 H177Z", WOOD2) + stroke("M177,234 V262", 2, INK) + circ(171, 247, 2.2, BRASS, { s: 1.4 }) + circ(183, 247, 2.2, BRASS, { s: 1.4 }) + rect(140, 229, 74, 6, "#c3b3cf", { s: 2 });
  // Beans. You can see them. That's as close as it gets.
  s += path("M160,150 L154,136.5 H200 L194,150Z", "#cfe0ec", { s: 2.2 }) + flat("M157.4,142 q6,-3 10,0 q6,-3 11,0 q7,-3 11,0 q5,-2 7.4,0 L193.4,149 H160.6Z", "#5a3326") + stroke("M165,145.6 l3,-1 M176,146 l3,-1 M186,145.4 l3,-1", 1.4, "#8f5a45");
  s += rect(144, 149, 66, 80, "#3f8f95", { s: 2.6, x: 'rx="4"' }) + flat("M199,151 H206 Q208.6,151 208.6,154 V227.6 H199Z", "#2b6a76");
  s += rect(150, 155, 54, 33, SCREEN, { s: 2.2, x: 'rx="2"' }) + flat("M154,186 L170,157 h10 L164,186z M171,186 L187,157 h4 L175,186z", "#fff", 0.12);
  s += rect(150, 193, 32, 33, "#1d1535", { s: 2 }) + path("M159,193 h14 v5 h-3 v5 h-3 v-5 h-2 v5 h-3 v-5 h-3z", STEEL, { s: 1.6 }) + path("M159.6,209 H172.4 L171,223 H161Z", PAPER, { s: 1.7 }) + flat("M161,212.6 h10 l-.5,5 h-9z", TEAL) + stroke("M152,224.4 h28", 2, STEEL2);
  s += rect(186, 193, 18, 33, STEEL, { s: 2 }) + rect(189, 197, 12, 8, PAPER, { s: 1.4 }) + flat("M189.8,199 h10.4 v2 h-10.4z", INK) + path("M195,208 v5 M192.4,211 l2.6,3 l2.6,-3", "none", { s: 1.7 }) + rect(188.6, 217, 12.8, 4, INK, { s: 0 });
  return g("coffee", s);
}

/** Somebody's left a light on in there. */
function helpdoor(): string {
  let s = rect(230, 92, 92, 172, "#6f6699", { s: 2.6 }) + flat("M231.4,93.4 H320.6 V97.4 H231.4Z", "#9a90be") + rect(238, 101, 76, 163, WOOD, { s: 2.4 }) + flat("M304,102.4 h8.8 v160.4 h-8.8z", WOOD2);
  s += rect(246, 110, 60, 78, "#c4d3e0", { s: 2.2 }) + flat("M247.2,164 Q262,142 276,146 T304.8,158 V186.8 H247.2Z", "#f0d7a0", 0.85) + flat("M250,186 L278,112 h9 L259,186z", "#fff", 0.3);
  s += text("HELP", 276, 138, 18.5, "#2d2258", { align: "middle" }) + text("DESK", 276, 157, 17.6, "#2d2258", { align: "middle" });
  s += rect(247, 204, 50, 48, WOOD2, { s: 1.8 }) + stroke("M250,249 H294 V207", 1.6, "#a86b52") + rect(300, 190, 10, 18, BRASS2, { s: 1.6 }) + circ(305, 197, 4.6, BRASS, { s: 2 });
  return g("helpdoor", s);
}

const SLOT = { x: 345.4, y: 97, w: 22.3, h: 24 };
function slots(): string {
  let s = rect(340, 92, 100, 104, WOOD, { s: 2.6 }) + flat("M434,94 H438.6 V194.6 H342 V191 H434Z", WOOD2);
  const post: Record<string, string> = {
    "0,0": path("M2,20 l3,-9 h13 l1,9z", "#dfe6f2", { s: 1.4 }), "0,3": path("M4,20 L7,10 l11,3 l-2,7z", PAPER, { s: 1.4 }), "2,0": path("M3,20 v-6 h15 v6z", "#f2c9c0", { s: 1.4 }) + path("M3,20 l2,-9 h13 l-1,9z", PAPER, { s: 1.4 }), "3,1": path("M3,20 l1,-8 h14 v8z", "#f3dfb8", { s: 1.4 }),
  };
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const full = r === 0 && c === 2, name = full ? "WALT" : r === 3 && c === 3 ? "OTHER" : "";
    let q = rect(1.2, 8.2, 19.8, 13, "#2a1c38", { s: 1.6 }) + flat("M2,9 h18 v3 h-18z", "#150d24") + (post[`${c},${r}`] ?? "") + stroke("M1.2,21.2 H21", 1.8, INK);
    q += rect(0.6, -0.6, 21, 8.4, full ? "#ffe45e" : PAPER, { s: 1.3 }) + (name ? text(name, 11.1, 6.2, full ? 7.4 : 6.1, full ? INK : "#2d2258", { align: "middle", font: "soft" }) : stroke(`M4,4 q2,-2 4,0 t4,0 t${2 + ((r * 3 + c * 5) % 4)},0`, 1.2, "#6f6699"));
    s += at(n(SLOT.x + c * SLOT.w), n(SLOT.y + r * SLOT.h), q);
  }
  // Nine years of it. It's load bearing now.
  const wad = (d: string, c: string) => path(d, c, { s: 1.3 });
  s += at(SLOT.x + 2 * SLOT.w, SLOT.y, wad("M-4,24 L-6,18.6 L25,17.6 L27,23.4Z", "#e9dcc0") + wad("M-2,19.4 L-4,15.2 L28,14 L28,18.2Z", PAPER) + wad("M-7,16.4 L-6,12.4 L24,12.8 L25,16.4Z", "#f2a89a") + wad("M-2,13.6 L-3,9.8 L26,9 L27,12.8Z", "#9fc4d8") + wad("M-4,10.8 L-3.4,7.8 H23.4 L24,10.4Z", PAPER) +
    wad("M18,8 L22,22 L31,19 L27,7Z", "#fffdf6") + stroke("M21.4,11 l5,-1.6 M22.4,14 l5,-1.6", 1, "#8d82a8") + wad("M-4,7.4 L-8,18 L-1,21 L4,9.6Z", "#f3dfb8") + wad("M8,8 L7,14 H17 L16,8Z", "#ffe45e"));
  return g("slots", s);
}
/** One sheet, sticking out like a tongue. */
const form = () => g("form", at(392, 122.6, path("M-11,-3 Q0,-6 12,-4 Q15,12 13,31 Q0,27 -14,31 Q-10,14 -11,-3", "#fffdf6", { s: 2 }) + stroke("M-7,2 h13 M-7,6 h15 M-8,24.6 q9,-3 18,0", 1.4, "#8d82a8") +
  `<g transform="rotate(-9 0 15)">` + `<rect x="-13.4" y="9" width="27" height="11.4" rx="1.4" fill="#fffdf6" stroke="#c81f2e" stroke-width="1.8"/>` + text("DENIED", 0.1, 17.4, 6, "#c81f2e", { align: "middle" }) + "</g>", 1, 2));

/** It got as far as the name. */
function booking(): string {
  let s = rect(486, 70, 120, 53, "#2d2640", { s: 2.6, x: 'rx="3"' }) + rect(491, 75, 110, 43, "#dce9f1", { s: 1.6 }) + flat("M492,76 H600 V80 H492Z", "#2f8f83");
  s += text("DESK 14", 497, 97, 15, "#2d2258") + text("RESERVED FOR:", 497, 110, 8, "#574b84");
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - 1.2; s += `<circle cx="${n(583.4 + Math.cos(a) * 8.6)}" cy="${n(100 + Math.sin(a) * 8.6)}" r="${n(1.3 + i * 0.16)}" fill="#2d2258" opacity="${n(0.16 + i * 0.11)}"/>`; }
  return g("booking", s);
}

/** Thirteen, fourteen, fifteen. Any of them would do. */
function desks(): string {
  let s = stroke("M454,232 V266 M632,232 V266", 8, INK) + stroke("M454,232 V265 M632,232 V265", 4, STEEL2);
  const xs = [479, 543, 607];
  for (const x of xs) s += path(`M${x - 4},203 h8 l2,12 h-12z`, "#4b4566", { s: 2 }) + rect(x - 25, 172, 50, 33, "#4b4566", { s: 2.4, x: 'rx="2"' }) + rect(x - 21.4, 175.6, 42.8, 25, SCREEN, { s: 1.4 }) + flat(`M${x - 17},200 l13,-24 h8 l-13,24z`, "#fff", 0.11);
  s += poly([[452, 212], [634, 212], [640, 224], [446, 224]], "#c98f62", { s: 2.4 }) + rect(446, 224, 194, 8, "#8f5a45", { s: 2.2 });
  xs.forEach((x, i) => {
    s += stroke(`M${x},250 V262 M${x},261 L${x - 15},268 M${x},261 L${x + 15},268 M${x},261 V270`, 5.4, INK) + stroke(`M${x},250 V262 M${x},261 L${x - 15},268 M${x},261 L${x + 15},268`, 2, STEEL) + [-15, 0, 15].map((k) => circ(x + k, k ? 268.6 : 270.4, 2.6, "#2d2640", { s: 1.6 })).join("");
    s += path(`M${x - 19},243 q19,-4 38,0 q4,7 -2,9 q-17,4 -34,0 q-6,-2 -2,-9`, TEAL2, { s: 2.2 }) + path(`M${x - 17},210 q17,-6 34,0 q4,15 0,32 q-17,5 -34,0 q-4,-17 0,-32`, TEAL, { s: 2.4 }) + flat(`M${x + 8},208.6 q6,.4 8.4,2 q3,14 0,30.4 q-4,1.4 -8.4,1.8 q4,-16 0,-34.2`, TEAL2, 0.7);
    s += text(String(13 + i), x, 232, 16, PAPER, { align: "middle" });
  });
  return g("desks", s);
}

/** In a frame, with a title, like all the things they'd rather not discuss. */
function poster(): string {
  let s = rect(-53, -30, 106, 60, "#3a2f52", { s: 2.4 }) + rect(-49, -26, 98, 52, "#fffaf0", { s: 1.4 });
  s += rect(-43, -22, 86, 36, "#9bd3ea", { s: 0 }) + flat("M-43,4 q14,-6 30,-2 t34,-2 t22,0 V14 H-43Z", "#8fbf78") + flat("M-30,-12 a5,5 0 0 1 8,-3 a6,5 0 0 1 10,2 a3.6,3.6 0 0 1 0,7 h-16 a3.4,3.4 0 0 1 -2,-6z", "#fff");
  s += path("M15,6 V-4", "none", { s: 4, sc: "#8f5a45" }) + circ(15, -8, 9, "#4f9455", { s: 1.6, ry: 8 });
  s += stroke("M0,-22 V14 M-43,-5 H43", 3.6, "#e9dcc8") + path("M-43,-22 H43 V14 H-43Z", "none", { s: 1.6 });
  s += path("M-43,-22 H-24 Q-25,0 -35,13 L-43,14Z", "#e58f7a", { s: 1.6 }) + path("M43,-22 H24 Q25,0 35,13 L43,14Z", "#e58f7a", { s: 1.6 }) + stroke("M-38,-21 Q-37,0 -40,12 M-31,-21 Q-31,-4 -37,10 M38,-21 Q37,0 40,12 M31,-21 Q31,-4 37,10", 1.3, "#b85f55");
  s += text("WINDOW", 0, 23.4, 8, "#2d2258", { align: "middle", track: 22 });
  return g("window", at(753, 74, s + at(-49, -27, poly([[-9, -4], [9, -4], [9, 4], [-9, 4]], "#f0e2a8", { s: 1.4, x: 'opacity=".95"' }), 1, -42), 1, -1.6));
}

// ---- The right half: people who are -------------------------------------------------

const RED = { top: "#8d1428", side: "#b01f2e", back: "#6d1026", floor: "#a11a2c", dash: "#4a0c1c" };
const OFF = { top: "#2a2152", side: "#31285c", back: "#241b49", floor: "#333f60", dash: "#150d28" };

/** Forty ways of saying the same thing. Each one is 22 by 19 from its corner. */
function panel(i: number): string {
  const c = "#fff3e0", o = "#8c0f1c";
  switch ([0, 3, 1, 5, 2, 7, 4, 6, 1, 8, 2, 6, 4, 0, 3, 1, 7, 5, 0, 2, 5, 1, 8, 2, 6, 3, 0, 4, 1, 7, 3, 7, 0, 6, 1, 4, 5, 2, 3, 0][i]) {
    case 0: return flat("M3,16 v-9 h3 v9z M8,16 v-12 h3 v12z M13,16 v-6 h3 v6z M17,16 v-2.6 h2.6 v2.6z", c);
    case 1: return stroke("M3,4 l5,3 l3,-2 l4,7 l4,3.6", 2.2, c);
    case 2: return text("0%", 11, 14.6, 11.5, c, { align: "middle" });
    case 3: return deadCloud(10.4, 11, 0.42, o, "#fff0ea");
    case 4: return `<path d="M4,15 a7.4,7.4 0 0 1 14.4,0" fill="none" stroke="${c}" stroke-width="3"/>` + stroke("M11,15 L5.6,11", 1.8, o);
    case 5: return text("NO", 11, 14.8, 12.6, c, { align: "middle" });
    case 6: return flat("M3,4 h16 v2.6 h-16z M3,8.4 h11 v2.6 h-11z M3,12.8 h13.6 v2.6 h-13.6z", c, 0.9);
    case 7: return path("M11,2.8 L19.6,16 H2.4Z", c, { s: 0 }) + stroke("M11,7.4 v4", 2, o) + `<circle cx="11" cy="14" r="1.2" fill="${o}"/>`;
    default: return text("404", 11, 13.6, 9.4, c, { align: "middle" });
  }
}

/** The room itself, floor to ceiling, as far as the door. */
function inside(v: View): string {
  const c = v.over ? OFF : RED;
  let s = `<rect x="1062" y="72" width="324" height="191" fill="${c.back}"/>` + flat("M1062,72 H1386 L1352,96 H1098Z", c.top) + flat("M1062,72 L1098,96 V242 L1062,263Z M1386,72 L1352,96 V242 L1386,263Z", c.side) + flat("M1062,263 L1098,242 H1352 L1386,263Z", c.floor);
  s += stroke("M1062,72 L1098,96 V242 L1062,263 M1386,72 L1352,96 V242 L1386,263 M1098,242 H1352 M1098,96 H1352", 1.8, INK);
  // The wall. All of it's one screen, and it's all one colour.
  s += rect(1101, 99, 248, 98, c.dash, { s: 2.4 });
  const R = ["#ff5547", "#f0392f", "#ff6f52", "#e2302f"];
  for (let i = 0; i < 40; i++) {
    const x = 1104 + (i % 10) * 24.4, y = 106.4 + Math.floor(i / 10) * 22;
    s += v.over ? `<rect x="${n(x)}" y="${n(y)}" width="22.4" height="20" fill="#1e1638"/>` : at(n(x), n(y), `<rect width="22.4" height="20" fill="${R[(i * 7 + Math.floor(i / 10) * 3) % 4]}"/>` + panel(i));
  }
  // On: it lights the back of the room like a toaster. Off: it's a big black mirror.
  if (v.over) s += flat("M1120,196 L1166,100 h30 L1150,196z M1166,196 L1212,100 h9 L1175,196z M1290,196 L1336,100 h12 V106 L1306,196z", "#9aa4e0", 0.1) + flat("M1084,250 L1104,242 H1300 L1318,258 H1070Z", "#8fa0e0", 0.16);
  else s += `<defs><radialGradient id="secondHot"><stop offset="0" stop-color="#fff0d0" stop-opacity=".62"/><stop offset=".5" stop-color="#ffb080" stop-opacity=".3"/><stop offset="1" stop-color="#ff5547" stop-opacity="0"/></radialGradient></defs><ellipse cx="1190" cy="160" rx="130" ry="66" fill="url(#secondHot)"/>` + flat("M1104,242 H1346 L1360,252 H1088Z", "#ff5547", 0.5);
  return s;
}

function table(v: View): string {
  const a = v.over ? "#5d568a" : "#d8343a", b = v.over ? "#3a3163" : "#5a0f24";
  const [p, q] = v.over ? [1118, 1238] : [1134, 1204];
  let s = stroke(`M${p},236 V252 M${q},236 V252`, 8, INK) + stroke(`M${p},236 V251 M${q},236 V251`, 4, b);
  s += poly([[1114, 211], [1234, 211], [1250, 231], [1098, 231]], a, { s: 2.2 }) + flat(v.over ? "M1150,212.4 h44 l8,17.4 h-62z" : "M1124,212.4 h100 l7,9 h-114z", v.over ? "#7670a6" : "#ff7a58", v.over ? 0.6 : 0.8) + rect(1098, 231, 152, 7, b, { s: 2.2 });
  return s;
}

/** Six mugs, five people. Nobody's claimed it. */
const clutter = () => [[1137, 227, "#b5283a"], [1154, 220, "#d9863f"], [1200, 221, "#8a1f3a"]].map(([x, y, c]) => mug(x as number, y as number, c as string, 0.46)).join("") + poly([[1166, 221], [1184, 220], [1187, 226], [1167, 227]], "#ffc9b0", { s: 1.2 }) +
  [1107, 1231].map((x) => stroke(`M${x},244 V250 M${x},249 L${x - 12},255 M${x},249 L${x + 12},255`, 5, INK) + stroke(`M${x},244 V250 M${x},249 L${x - 12},255 M${x},249 L${x + 12},255`, 2, "#d8404a") + path(`M${x - 23},235 H${x + 23} q4,7 -3,9 H${x - 20} q-7,-2 -3,-9`, "#4a1030", { s: 2.2 })).join("");
/** How a room looks when everybody's just remembered somewhere else to be. */
function mess(v: View): string {
  const one = (x: number, y: number, k: number, flip = 1, r = 0) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${flip * k},${k})">${v.over ? seat("#336a76", "#234a5e", "#6fb0b4", "#6a7398") : seat("#8a1f3a", "#3f0c28", "#ffa070", "#d8404a")}</g>`;
  return one(1121, 241, 0.74, -1, -5) + one(1163, 240, 0.72) + one(1222, 241, 0.74, 1, 8) + table(v) +
    // One folder. It was the important one.
    path("M1176,216 h9 l2,2.4 h16 l3,9 h-28z", "#b9823f", { s: 1.6 }) + path("M1180,218.6 l20,-1.6 l4,8 h-23z", PAPER, { s: 1.2 }) + path("M1174.6,219.6 h25 l5.4,9 h-28z", "#e8b464", { s: 1.8 }) +
    one(1086, 256, 0.86, -1) + one(1180, 246, 0.8, -1, 91);
}
/** Anybody in there, from the collar. Dark, with the wall all round the edges. */
function lit(x: number, y: number, k: number, o: { hair: string; body: string; face?: string; dx?: number; eyes?: string; mouth?: string; over?: string; rim?: string; drop: number; back?: string }): string {
  const dx = o.dx ?? 0, f = o.face ?? "#b03a42";
  return at(x, y, (o.back ?? "") + path(`M-40,${o.drop} Q-41,2 -14,-6 H14 Q41,2 40,${o.drop}Z`, o.body, { s: 3.6 }) + stroke(`M-36,${o.drop - 4} Q-35,6 -15,-1 M15,-1 Q35,6 36,${o.drop - 4}`, 3, "#ff7a58") +
    path("M-8,-16 h16 v10 q-8,7 -16,0z", "#7a2030", { s: 3 }) + path("M-19,-42 Q-19,-62 0,-62 Q19,-62 19,-42 Q20,-24 10,-13 Q0,-6 -10,-13 Q-20,-24 -19,-42", f, { s: 3.6 }) + at(dx, 0, (o.eyes ?? stroke("M-13,-39 l8,3.4 l-8,3.4 M13,-39 l-8,3.4 l8,3.4", 3.4, INK)) + (o.mouth ?? stroke("M-6,-18 q6,-4 12,0", 3.2, INK))) + o.hair + (o.rim ? stroke(o.rim, 3.2, "#ff8a62") : "") + (o.over ?? ""), k);
}

const D = "#270a20", E = "#3a0f2c", F = "#561a3a", gold = "#a8482e", hand = "#c24a4a", rim = "#ff7a58", hot = "#ff8a62";
const arm = (d: string, c: string) => path(d, "none", { s: 16 }) + path(d, "none", { s: 9.6, sc: c });
const folder = (x: number, y: number, r: number) => at(x, y, path("M-22,-13 h14 l4,5 h26 v22 h-44z", "#e0913f", { s: 3.4 }) + flat("M-20.4,-5 h40.8 v5 h-40.8z", "#ffc07a"), 1, r);
const shades = path("M-19,-42 H19 L17,-32 Q10,-27 2,-37 H-2 Q-10,-27 -17,-32Z", INK, { s: 2 }) + stroke("M-13,-39 l5,0 M5,-39 l5,0", 2.4, hot);
/** The one on the near end, who does the talking. She got a good chair, and the worst of the light. */
export const spokeswoman = (talk = false): string =>
  lit(1107, 218, 0.67, { drop: 26, dx: 4, body: D, eyes: shades, mouth: talk ? path("M-6,-21 Q1,-24 9,-21 Q8,-11 1,-11 Q-5,-11 -6,-21Z", "#2a0a1a", { s: 2.6 }) : undefined, back: path("M-20,-4 Q-34,-14 -28,-44 Q-30,-74 0,-75 Q29,-74 27,-44 Q33,-14 20,-4Z", gold, { s: 3.4 }),
    hair: path("M-18,-32 Q-27,-69 0,-71 Q26,-69 21,-34 Q20,-50 9,-60 Q-2,-51 -15,-49 Q-17,-40 -18,-32", gold, { s: 3 }), rim: "M-25,-20 Q-27,-36 -25,-48 Q-24,-69 -2,-71",
    over: folder(4, -53, -12) + arm("M-29,24 Q-42,-2 -25,-39", E) + stroke("M-35.6,10 Q-39,-8 -29,-32", 2.4, rim) + path("M-29,-47 q5,-8 12,-4 q8,2 5,8 q-3,8 -11,7 q-8,-2 -6,-11", hand, { s: 3 }) });

/** Five of them. The app says it's a quick one. The same five get in the line later,
 *  so the hair, the beard and the bun have to match `queue5()` in staff.ts. */
function meeting(): string {
  let s = "";
  // Behind the table. Straight bottoms, because that's where the table is.
  s += lit(1134, 197, 0.57, { drop: 24.6, body: F, hair: "", rim: "M-17,-50 Q-13,-59.6 0,-59.6 Q13,-59.6 17,-50", eyes: shades, mouth: path("M-13,-22 Q-6,-27 0,-25 Q6,-27 13,-22 Q13,-5 0,-3 Q-13,-5 -13,-22Z", "#f0a08c", { s: 3 }) + stroke("M-5,-16 q5,-3.4 10,0", 3, INK) });
  s += lit(1204, 197, 0.57, { drop: 24.6, body: E, hair: circ(8, -72, 9, D, { s: 3.4 }) + path("M-21,-38 Q-26,-68 0,-69 Q26,-68 21,-38 Q18,-54 2,-56 Q-16,-55 -21,-38", D, { s: 3.4 }) + `<path d="M-18,-30 Q-18,-18 -10,-12 Q0,-5 10,-12 Q18,-18 18,-30 Q10,-25 0,-25 Q-10,-25 -18,-30" fill="${D}" opacity=".5"/>` + stroke("M-6,-18 q6,-4 12,0", 3.2, INK), mouth: "", rim: "M-21,-50 Q-18,-65 0,-65.6 Q18,-65 21,-50",
    over: arm("M38,22 Q48,-14 24,-40", E) + path("M27,-49 Q4,-53 -16,-46 Q-19,-41 -15,-40 Q6,-42 24,-35Z", hand, { s: 3 }) });
  // The room thinks it's empty. Somebody has to disagree with it.
  s += lit(1166, 197, 0.61, { drop: 23, body: "#6e2440", mouth: path("M-7,-21 H8 Q7,-11 0,-11 Q-7,-11 -7,-21Z", "#2a0a1a", { s: 2.6 }), hair: path("M-21,-38 Q-27,-54 -22,-62 Q-22,-75 -8,-73 Q0,-81 10,-74 Q24,-74 23,-58 Q25,-48 21,-38 Q18,-52 6,-56 Q-8,-55 -14,-54 Q-18,-48 -21,-38", gold, { s: 3.4 }), rim: "M-20,-62 Q-18,-71 -8,-69.4 Q0,-76 9,-70.4 Q19,-70 19.6,-60",
    back: path("M28,14 Q50,-18 35,-56", "none", { s: 18 }) + path("M28,14 Q50,-18 35,-56", "none", { s: 11.6, sc: "#6e2440" }) + stroke("M36,8 Q53,-18 39.4,-56", 2.6, rim) + at(1, 9, path("M26,-64 L22,-84 Q24,-88 28,-85 L30,-76 L31,-92 Q35,-95 37,-91 L37,-77 L42,-90 Q46,-92 48,-87 L43,-74 L50,-78 Q54,-76 51,-72 L41,-62Z", hand, { s: 3 })) });
  // The two on the ends are closest.
  s += spokeswoman();
  s += lit(1231, 218, 0.67, { drop: 26, dx: -3, body: F, face: "#b8404a", hair: `<path d="M-26,-44 Q-26,-72 1,-73 Q27,-72 27,-44 Q29,-20 20,-4 Q0,8 -20,-4 Q-28,-20 -26,-44 M-17,-42 Q-18,-24 -9,-14 Q0,-6 10,-14 Q19,-24 17.6,-42 Q16,-59 1,-59 Q-15,-59 -17,-42" fill="${E}" fill-rule="evenodd" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`, rim: "M-10,-69.4 Q22,-72 23.6,-44 Q25,-24 18.6,-9",
    over: folder(-7, -12, 8) + arm("M28,24 Q36,4 18,-8", F) + path("M8,-16 q8,-4 11,3 q1,8 -5,9 q-8,-1 -6,-12", hand, { s: 3 }) });
  return g("meeting", s);
}

/** Pulled out, turned round, and nobody's in it. */
function seat(a: string, b: string, rim: string, metal: string): string {
  const legs = "M0,-24 V-10 M0,-11 L-15,-2 M0,-11 L16,-2 M0,-11 L3,0";
  return stroke(legs, 5.6, INK) + stroke(legs, 2.2, metal) + [[-15, -2], [16, -2], [3, 0]].map(([x, y]) => circ(x!, y!, 2.6, "#1d1530", { s: 1.6 })).join("") +
    path("M-15,-81 Q-5,-87 3,-81 Q9,-60 6,-35 Q-3,-31 -12,-35 Q-19,-60 -15,-81", a, { s: 2.4 }) + flat("M-14,-80 q3,-3 6,-3.4 q-3,24 1.6,49.6 l-5,-2 q-6,-22 -2.6,-44.2", b) + stroke("M-12,-80.4 Q-5,-84.6 2,-80.4", 1.8, rim) +
    path("M-14,-34 Q1,-40 19,-34 Q23,-28 18,-24 Q1,-20 -12,-24 Q-17,-28 -14,-34", a, { s: 2.4 }) + flat("M-14,-28 Q1,-24 19.6,-29 Q19,-25 17,-24.6 Q1,-21.2 -11.4,-25Z", b) + path("M-9,-36 V-50 H11 V-46", "none", { s: 5 }) + path("M-9,-36 V-50 H11 V-46", "none", { s: 2, sc: rim });
}
const COOL = ["#3f8488", "#28566a", "#8fd0cc", STEEL2] as const;
/** Pulled out, turned to the door, and nobody's in it. */
const chair = (v: View) => g("chair", at(1270, 257, v.over ? seat(...COOL) : seat("#8a1f3a", "#3f0c28", "#ffa070", "#d8404a")));

/** The steel, the sign, and what the sign's covering up. */
function front(v: View): string {
  const hot = v.over ? "#8fa0d0" : "#ff7a58";
  const bar = (x: number, y: number, w: number, h: number) => rect(x, y, w, h, STEEL, { s: 2.2 }) + (w > h ? flat(`M${x + 1},${y + h - 3} h${w - 2} v2 h${2 - w}z`, STEEL2) : flat(`M${x + w - 3},${y + 1} h2 v${h - 2} h-2z`, STEEL2));
  let s = bar(1060, 69, 328, 6) + bar(1060, 89, 238, 16) + bar(1060, 257, 238, 8) + bar(1060, 69, 7, 196) + bar(1296, 69, 9, 196);
  s += stroke("M1068.4,107 V255 M1294.6,107 V255", 1.8, hot, 0.9);
  // What it was called when somebody was paid to name things.
  s += text("SYNERGY 4", 1181, 101.6, 12, "#fff", { align: "middle", track: 112 }) + text("SYNERGY 4", 1180.4, 101, 12, "#5f6a95", { align: "middle", track: 112 });
  s += `<g transform="translate(-8,0) rotate(-2 1176 99)">` + rect(1133, 91, 84, 18, PAPER, { s: 2 }) + text("WAR ROOM", 1175, 104.2, 11.6, "#2d2258", { align: "middle" }) + at(1134, 92, rect(-6, -3.6, 12, 7.2, "#f0e2a8", { s: 1.2 }), 1, -44) + at(1216, 92, rect(-6, -3.6, 12, 7.2, "#f0e2a8", { s: 1.2 }), 1, 40) + "</g>";
  return s;
}

const sensor = (v: View) => g("sensor", path("M1170,74 H1190 V79 Q1190,88 1180,89 Q1170,88 1170,79Z", "#f2f4fa", { s: 2 }) + flat("M1183,75 H1189 V79 Q1189,86 1182,88 Q1185,82 1183,75", "#b7c0d6") + stroke("M1172,79.6 H1188", 1.4, "#8590b3") + circ(1180, 84, 2, v.over ? "#6f7a9c" : "#35e08a", { s: 1 }));
const glare = (v: View) => flat("M1070,255 L1126,107 h20 L1090,255z M1098,255 L1154,107 h6 L1104,255z M1262,255 L1294,170 v46 L1280,255z", "#fff", v.over ? 0.1 : 0.12);

/** Shut, or open a crack. That's as finished as a meeting ever looks. */
const ajar = (v: View, s: string) => (v.empty && v.over ? `<g transform="matrix(.9,0,0,1,138.7,0)">${s}</g>` : s);
function roomdoor(v: View): string {
  // All the way open, for as long as it takes five people to say sorry to each other.
  if (v.empty && !v.over) return g("roomdoor", rect(1305, 82, 82, 182, "#ffb090", { s: 0, x: 'opacity=".08"' }) + poly([[1387, 82], [1361, 71], [1361, 281], [1387, 264]], STEEL, { s: 2.2 }) + poly([[1383, 92], [1366, 85], [1366, 269], [1383, 256]], "#ffd0b8", { s: 1.6, x: 'fill-opacity=".5"' }) + stroke("M1364.6,192 V230", 4.6, INK) + stroke("M1364.6,192 V230", 2, BRASS));  let s = rect(1305, 81, 82, 183, v.over ? "#8fa0e0" : "#ffb090", { s: 0, x: 'opacity=".08"' });
  const frame = "M1305,82 H1387 V264 H1305Z M1313,90 V256 H1379 V90Z";
  s += `<path d="${frame}" fill="${STEEL}" fill-rule="evenodd" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` + flat("M1384,84 h2 v179 h-80 v-2 h78z M1313,87.6 h66 v2 h-66z", STEEL2) + flat("M1318,254 L1356,92 h14 L1332,254z", "#fff", 0.12);
  s += stroke("M1320,188 V226", 7, INK) + stroke("M1320,188 V226", 3.4, BRASS) + rect(1376, 104, 8, 12, STEEL2, { s: 1.6 }) + rect(1376, 228, 8, 12, STEEL2, { s: 1.6 });
  return g("roomdoor", (v.empty ? rect(1305, 82, 12, 182, "#171026", { s: 1.6 }) : "") + ajar(v, s));
}

/** Laminated, so it's the law. */
const wrap = (v: View) => v.empty && !v.over ? g("wrap", poly([[1379, 134], [1369, 130], [1369, 178], [1379, 174]], "#fffdf4", { s: 1.6 }) + stroke("M1371.4,146 l5,1 M1371.4,153 l5,.6 M1371.4,161 l5,-.4", 1.6, "#2d2258")) : g("wrap", ajar(v, at(1345, 151, rect(-31, -21, 62, 42, "#eaf4fa", { s: 2.2, x: 'rx="3"' }) + rect(-28, -18, 56, 36, "#fffdf4", { s: 0 }) + rect(-28, -18, 56, 5, TEAL, { s: 0 }) +
  text("SOMEBODY", 0, -3.6, 7.4, "#2d2258", { align: "middle" }) + text("WAITING?", 0, 5, 7.4, "#2d2258", { align: "middle" }) + text("PLEASE WRAP UP.", 0, 14.2, 6.6, "#b3402e", { align: "middle", font: "soft" }) + stroke("M-25,-14.2 L-23,-17.4 M-20,-14.2 L-18,-17.4", 1.8, "#fff", 0.8))));

/** For whoever's in charge. Still has the creases from the packet. */
function vest(v: View): string {
  const shape = "M1401,114 Q1403,121 1408,121 Q1413,121 1415,114 L1422,117 Q1419,129 1427,137 L1427,165 H1389 L1389,137 Q1397,129 1394,117Z";
  let s = v.noVest ? flat(shape, "#c3b5d6", 0.5) : "";
  s += rect(1398, 99, 20, 7, WOOD, { s: 1.8 });
  const hook = "M1408,103 v5 q0,4 4,2.6";
  if (!v.noVest) {
    const wire = "M1408,117 V112 q4.6,-2 2.6,-5 q-2.4,-2.4 -4.6,0 M1408,113 L1396,119 M1408,113 L1420,119";
    s += path(shape, "#ff8a3a", { s: 2.4 }) + flat("M1415.6,115.6 L1420.6,117.8 Q1418,129 1425.8,137.6 V163.8 H1420 V137 Q1413,128 1415.6,115.6Z", "#d9632a");
    s += flat("M1396.4,117 L1400.6,115.2 V153 H1396.4Z M1415.4,115.2 L1419.6,117 V153 H1415.4Z M1390,153 H1426 V159 H1390Z", "#f4f08a") + stroke("M1390,153 H1426 M1390,159 H1426", 1, INK) + stroke(wire, 1.8, "#4b4566");
    s += rect(1390.4, 133.6, 35.2, 16.8, PAPER, { s: 1.3 }) + text("INCIDENT", 1408, 141, 6, INK, { align: "middle" }) + text("COMMANDER", 1408, 148.2, 5.3, INK, { align: "middle", font: "soft" });
  }
  return g("vest", s + path(hook, "none", { s: 4 }) + path(hook, "none", { s: 1.6, sc: BRASS }));
}
const toggle = () => g("switch", rect(1398, 178, 18, 24, PAPER, { s: 2.2, x: 'rx="2"' }) + rect(1403.4, 183, 7.2, 14, "#d9cfe6", { s: 1.5 }) + rect(1403.4, 183, 7.2, 7, "#fff", { s: 1.5 }));

export function draw(v: View): string {
  let s = wall() + ceiling() + g("column", column(650) + column(1024)) + rug(v);
  s += stairs() + coffee() + helpdoor() + slots() + form() + booking() + desks() + poster();
  s += g("warroom", inside(v) + (v.empty ? mess(v) : table(v) + clutter()) + front(v)) + sensor(v) + (v.empty ? "" : meeting() + (v.over ? `<rect x="1067" y="107" width="229" height="150" fill="#1b1138" opacity=".6"/>` : "")) + chair(v) + glare(v) + roomdoor(v) + wrap(v) + vest(v) + toggle();
  return s;
}

export const light = (v: View): string =>
  `<defs><radialGradient id="secondCool"><stop offset="0" stop-color="#cfeaff" stop-opacity=".3"/><stop offset="1" stop-color="#cfeaff" stop-opacity="0"/></radialGradient>` +
  // Hollow in the middle, so the people in there stay dark and everything out here doesn't.
  `<radialGradient id="secondBlaze"><stop offset="0" stop-color="#ff4a40" stop-opacity=".06"/><stop offset=".38" stop-color="#ff4a40" stop-opacity=".12"/><stop offset=".54" stop-color="#ff3b40" stop-opacity=".46"/><stop offset="1" stop-color="#ff3b4a" stop-opacity="0"/></radialGradient></defs>` +
  `<ellipse cx="${v.over ? 760 : 560}" cy="16" rx="${v.over ? 960 : 700}" ry="170" fill="url(#secondCool)"/><ellipse cx="276" cy="172" rx="60" ry="54" fill="url(#warm)" opacity=".7"/><ellipse cx="10" cy="262" rx="84" ry="52" fill="url(#warm)" opacity=".5"/>` +
  (v.over ? "" : `<ellipse cx="1225" cy="168" rx="330" ry="196" fill="url(#secondBlaze)"/><ellipse cx="1190" cy="300" rx="300" ry="54" fill="url(#glow)" opacity=".7"/><ellipse cx="1180" cy="84" rx="16" ry="12" fill="url(#green)"/>`);

export const fore = (): string =>
  `<defs><linearGradient id="secondDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1138" stop-opacity=".12"/><stop offset=".1" stop-color="#1b1138" stop-opacity="0"/><stop offset=".84" stop-color="#1b1138" stop-opacity="0"/><stop offset="1" stop-color="#1b1138" stop-opacity=".36"/></linearGradient><linearGradient id="secondWest" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2d2258" stop-opacity=".2"/><stop offset="1" stop-color="#2d2258" stop-opacity="0"/></linearGradient></defs><rect width="${W}" height="360" fill="url(#secondDusk)"/><rect width="420" height="360" fill="url(#secondWest)"/>`;
