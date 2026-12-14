// The help desk, drawn. 780 wide. It was built for eleven. There's a door, a
// lamp, two desks back to back, and then it goes dark for quite a long way.
import type { View } from "../types";
import { INK, at, circ, g, path, poly, rect, text } from "../art/kit";

const W = 780;
const BRASS = "#e0a33a", BRASS2 = "#a86f22", STEEL = "#b7c0d6", STEEL2 = "#8590b3", PAPER = "#fff6e6";
const TEAL = "#37a597", TEAL2 = "#23776d", SCREEN = "#171026", NAVY = "#2d2258", BEIGE = "#ecdcb6", BEIGE2 = "#c9b288";
const n = (v: number) => +v.toFixed(1);
const flat = (d: string, c: string, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
const stroke = (d: string, w: number, c: string, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ""}/>`;
const oval = (x: number, y: number, rx: number, ry: number, c: string, o: number) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}"/>`;
/** Part of the way from one colour to another. For things that go off into the dark. */
const mix = (a: string, b: string, t: number) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

// ---- The room ------------------------------------------------------------------

const LAMP = { x: 460, y: 196 };
/** The same wall as the rest of the floor, with the lights off. */
function wall(): string {
  let s = rect(0, 0, W, 264, "#6a5d94", { s: 0 }), d = "";
  for (let x = 108; x < 590; x += 112) d += `M${x},36 V186 `;
  s += stroke(d, 1.6, "#33295c", 0.35) + flat("M0,190 H600 V254 H0Z", "#33295c", 0.3);
  s += rect(-4, 184, 606, 7, "#8d7cab", { s: 1.8 }) + rect(-4, 253, 606, 12, "#3a3063", { s: 2 }) + stroke("M0,256.6 H596", 1.6, "#5a4d86");
  // One lamp's worth of morning.
  return s + oval(LAMP.x, LAMP.y - 6, 236, 152, "#ffbe86", 0.14) + oval(LAMP.x, LAMP.y - 4, 168, 112, "#ffc88a", 0.17) + oval(LAMP.x, LAMP.y - 2, 98, 72, "#ffd79a", 0.24);
}

/** The long light's still up there. Facilities turned it off to be polite. */
function ceiling(): string {
  const X = (x: number, y: number) => n(390 + (x - 390) * (1 + (0.3 * (34 - y)) / 34));
  let s = `<rect x="0" y="0" width="${W}" height="34" fill="#332a5b"/>`, d = "";
  for (let i = 0; i < 12; i++) if (i % 2) s += `<path d="M${X(i * 72, 34)},34 H${X(i * 72 + 72, 34)} L${X(i * 72 + 72, 0)},0 H${X(i * 72, 0)}Z" fill="#2d2451"/>`;
  for (let i = 0; i <= 11; i++) d += `M${X(i * 72, 34)},34 L${X(i * 72, 0)},0 `;
  s += `<path d="${d}M0,27 H${W} M0,4 H${W}" stroke="#241b49" stroke-width="1.6" fill="none"/>`;
  s += rect(-4, 10, W + 8, 13, "#5b5788", { s: 2.2 }) + `<path d="M0,12.2 H${W}" stroke="#7a78a6" stroke-width="1.4"/>`;
  for (let i = 0; i < 14; i++) s += `<path d="M${X(i * 60, 11)},11 L${X(i * 60, 22)},22" stroke="#3f3970" stroke-width="1.6"/>`;
  return s + rect(-4, 32, W + 8, 5, "#33295c", { s: 2 }) + `<path d="M0,38 H604 V45 H0Z" fill="#241b49" opacity=".35"/>`;
}

/** The same carpet, too. */
function rug(v: View): string {
  const X = (x: number, y: number) => n(390 + (x - 390) * (1 + (0.34 * (y - 264)) / 96)), rows = [264, 273, 287, 308, 338, 372];
  let s = `<rect x="0" y="264" width="${W}" height="96" fill="#3f4f68"/>`, d = "";
  for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) if ((i + r) % 2) {
    const a = rows[r]!, b = rows[r + 1]!, x = i * 65;
    s += `<path d="M${X(x, a)},${a} H${X(x + 65, a)} L${X(x + 65, b)},${b} H${X(x, b)}Z" fill="#394860"/>`;
  }
  for (let i = 0; i <= 12; i++) d += `M${X(i * 65, 264)},264 L${X(i * 65, 372)},372 `;
  s += `<path d="${d}M0,273 H${W} M0,287 H${W} M0,308 H${W} M0,338 H${W}" stroke="#303d55" stroke-width="1.6" fill="none"/>`;
  s += `<rect x="0" y="264" width="${W}" height="8" fill="#1d1440" opacity=".35"/>`;
  // What gets in through the door, and what gets out from the lamp.
  s += flat("M22,264 H80 L104,318 H2Z", "#cfe0f4", 0.17) + oval(LAMP.x, 310, 262, 45, "#ffbe86", 0.13) + oval(LAMP.x, 302, 176, 32, "#ffc88a", 0.15);
  if (v.warm) s += oval(248, 296, 96, 26, "#ff8f3f", 0.24) + oval(248, 291, 58, 14, "#ffb45e", 0.34);
  return g("rug", s);
}

// ---- The far end ------------------------------------------------------------------

/** Two by five. Count them, if you were wondering what happened to the rest of
 *  the department. Everything back here is squeezed towards one point, and then it's black. */
const VX = 738, VY = 46, DEEP = [1, 0.8, 0.645, 0.525, 0.43, 0.355], NIGHT = "#140c2b";
const px = (x: number, k: number) => n(VX + (x - VX) * k), py = (y: number, k: number) => n(VY + (y - VY) * k);
function cubes(): string {
  let s = `<rect x="594" y="37" width="190" height="228" fill="${NIGHT}"/>`;
  // The ceiling goes back there too. So do its lights.
  [[594, 38, 46], [598, 51, 57], [624, 61.5, 66], [646, 69.6, 73]].forEach(([x, a, b], i) => (s += `<path d="M${x},${a} H${1476 - x!} L${1464 - x!},${b} H${x! + 12}Z" fill="${mix("#4a4480", NIGHT, 0.3 + i * 0.18)}"/>`));
  const X = [614, 708, 802], TOP = 196;
  for (let i = 4; i >= 0; i--) {
    const k = DEEP[i]!, q = DEEP[i + 1]!, m = (k + q) / 2, t = i / 5, w = n(1 + k * 1.3), ink = { s: w };
    const cloth = mix("#6a6098", NIGHT, 0.12 + t * 0.78), inner = mix("#574d86", NIGHT, 0.2 + t * 0.7), cap = mix("#cbb2b4", "#40366e", Math.min(1, t * 1.25));
    const A = py(TOP, k), B = py(TOP, q);
    // The inside: the back of the next one along, and the sides.
    if (i === 4) s += `<path d="M${px(X[0]!, q)},${B} H786 V${A} H${px(X[0]!, q)}Z" fill="${inner}" stroke="${INK}" stroke-width="${w}"/>`;
    for (const x of X) s += `<path d="M${px(x, k)},${A} L${px(x, q)},${B} V${A}Z" fill="${mix("#8478b0", NIGHT, 0.15 + t * 0.82)}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>` + stroke(`M${px(x, k)},${A} L${px(x, q)},${B}`, n(k * 4.6), INK) + stroke(`M${px(x, k)},${A} L${px(x, q)},${B}`, n(k * 2.2), cap);
    // What they left: one monitor each, and a chair.
    for (const j of [0, 1]) {
      const c = px(X[j]! + 43, m), mw = 36 * m, my = py(181, m), case_ = mix("#6d6590", NIGHT, t * 0.84);
      s += path(`M${n(c + 23 * m)},${A} V${n(my + 11 * m)} q${n(9 * m)},${n(-7 * m)} ${n(18 * m)},0 V${A}Z`, mix("#2f7f86", NIGHT, 0.1 + t * 0.84), ink);
      s += rect(n(c - mw / 2), my, n(mw), n(30 * m), case_, { ...ink, x: 'rx="1.5"' }) + rect(n(c - mw / 2 + 3 * m), n(my + 3 * m), n(mw - 6 * m), n(26 * m), "#0d0820", { s: 0 }) + flat(`M${n(c - 9 * m)},${n(my + 24 * m)} L${n(c + 1 * m)},${n(my + 3 * m)} h${n(5 * m)} L${n(c - 3 * m)},${n(my + 24 * m)}Z`, "#b9b4ff", n(0.16 * (1 - t) + 0.02));
    }
    s += `<path d="M${px(X[0]!, k)},${A} H786 V${py(264, k)} H${px(X[0]!, k)}Z" fill="${cloth}" stroke="${INK}" stroke-width="${w}"/>`;
    if (!i) {
      // Nameplates come off with a thumbnail. There's always a clean bit after.
      s += rect(746, 208, 24, 9, "#8d84b4", { s: 1.2 }) + flat("M615.4,250 H784 V262 H615.4Z", "#40366c");
    }
    s += rect(n(px(X[0]!, k) - 2 * k), n(A - 2.6 * k), n(792 - px(X[0]!, k)), n(6 * k), cap, { s: w });
  }
  // Somebody's last day. It's still trying.
  s += stroke("M766,190 Q761,178 764,168", 1.5, "#cbb2b4") + path("M764,168 Q755,163 756,154 Q758,146 766,147 Q774,149 773,158 Q771,166 764,168", "#b8566e", { s: 1.8 }) + stroke("M760,157 q1,-5 4,-6", 1.4, "#e59aa6");
  return g("cubes", s);
}

/** Where the wall gives up. */
const corner = () => rect(588, 37, 18, 228, "#8a78a6", { s: 2.2 }) + flat("M599,38 h6 v226 h-6z", "#4d4178") + rect(586, 250, 22, 15, "#3a3063", { s: 2 });

// ---- The wall --------------------------------------------------------------------

function door(): string {
  let s = rect(10, 92, 82, 172, "#564b82", { s: 2.6 }) + flat("M11.4,93.4 H90.6 V97.4 H11.4Z", "#7a6ea6") + rect(17, 101, 68, 163, "#7d4f48", { s: 2.4 }) + flat("M76,102.4 h7.8 v160.4 h-7.8z", "#613a3a");
  s += rect(25, 110, 50, 78, "#dcebf5", { s: 2.2 }) + flat("M26.2,162 Q40,152 52,155 T73.8,150 V186.8 H26.2Z", "#bfd2e6") + flat("M30,187 L56,111 h9 L39,187z", "#fff", 0.35);
  // It's still for the other side.
  s += `<g transform="translate(50,0) scale(-1,1)">` + text("HELP", 0, 138, 15.6, "#5f6f9c", { align: "middle" }) + text("DESK", 0, 154, 14.8, "#5f6f9c", { align: "middle" }) + "</g>";
  s += rect(30, 204, 42, 48, "#6d423e", { s: 1.8 }) + stroke("M33,249 H69 V207", 1.6, "#95635a") + rect(19, 190, 10, 18, BRASS2, { s: 1.6 }) + circ(24, 197, 4.6, BRASS, { s: 2 });
  return g("door", s);
}

/** It's got three more digits than it's ever needed. */
function serving(v: View): string {
  let s = stroke("M128,34 V42 M198,34 V42", 5, INK) + stroke("M128,34 V42 M198,34 V42", 2, STEEL2) + rect(112, 40, 102, 47, "#2f8f83", { s: 2.6, x: 'rx="4"' }) + flat("M206,42 h3 q3.4,0 3.4,3.4 v36 q0,3.6 -3.4,3.6 h-3z", TEAL2);
  s += text("NOW SERVING", 163, 54, 11, PAPER, { align: "middle" });
  (v.next ? "000417" : "000416").split("").forEach((c, i) => {
    const x = 118 + i * 15.2;
    s += rect(x, 59, 14, 23, "#231a3c", { s: 1.8, x: 'rx="1.5"' }) + flat(`M${x + 1},60 h12 v10 h-12z`, "#3b3058") + text(c, x + 7, 77, 18, i < 3 ? "#b9aecb" : PAPER, { align: "middle" }) + stroke(`M${x + 0.6},70.4 h12.8`, 1.2, INK);
  });
  return g("serving", s);
}

/** Take one. There's no rush. */
function numbers(): string {
  let s = path("M129,158 L127,184 Q134,180 141,185 L143,158Z", "#fffdf4", { s: 1.8 }) + text("14", 135.4, 177.4, 8.4, NAVY, { align: "middle" }) + stroke("M129.6,168.4 h11", 1, "#b9aecb");
  s += path("M121,146 Q120,128 136,128 Q152,128 152,146 V158 Q152,164 146,164 H126 Q121,164 121,158Z", TEAL, { s: 2.4 }) + flat("M143,130.4 Q150.6,134 150.6,146 V157.6 Q150.6,162.6 146,162.6 H141 Q146,146 143,130.4Z", TEAL2) + rect(125.4, 159.4, 21, 4, INK, { s: 0 });
  s += circ(135.4, 144.6, 11.8, PAPER, { s: 1.7 }) + text("TAKE", 135.4, 143.6, 6.4, NAVY, { align: "middle" }) + text("ONE", 135.4, 150.6, 6.8, NAVY, { align: "middle" });
  return g("numbers", s);
}

/** The best number in the building, until you got here. */
function board(v: View): string {
  let s = rect(232, 44, 124, 82, STEEL2, { s: 2.6, x: 'rx="2"' }) + rect(237, 49, 114, 72, "#ece7f4", { s: 1.6 }) + flat("M330,120 L350,90 V120Z", "#cfc6e0", 0.8);
  s += text("OPEN TICKETS:", 294, 61.4, 12, "#2b3f7a", { align: "middle" }) + stroke("M247,65 q40,2 94,-.6", 1.5, "#2b3f7a");
  // Right over her head, like a halo. Whichever way she's facing, her pencil misses it.
  const pen = "#23776d";
  if (v.next) s += stroke("M295,79 Q312,71 324,77 Q304,84 294,92 Q312,85 326,89 Q308,96 297,103 Q312,99 322,101", 6.6, "#8fc0bb", 0.5) + stroke("M301,81 L311.6,73 L310,105", 6.2, pen);
  else s += `<ellipse cx="310" cy="89" rx="12" ry="15.4" fill="none" stroke="${pen}" stroke-width="7.4" transform="rotate(5 310 89)"/>` + stroke("M286,77 l-7,-4 M283,88 h-8.6 M334,77 l7,-4 M337,88 h8.6", 2.4, pen);
  // The day she got it there.
  s += text("3.2021", 242, 117, 6.6, "#2b3f7a", { font: "soft", r: -3 });
  s += rect(254, 123.6, 72, 5.4, STEEL, { s: 1.8 }) + rect(260, 120.4, 14, 3.6, pen, { s: 1.3 }) + rect(278, 120.4, 14, 3.6, "#2b3f7a", { s: 1.3 });
  return g("board", s);
}

/** Every stitch of it by hand. She did it during a system upgrade. */
function sampler(): string {
  let s = path("M500,71 L526,58 L552,71", "none", { s: 2 }) + circ(526, 58, 2, BRASS, { s: 1.4 }) + rect(474, 70, 104, 68, "#8f5a45", { s: 2.6 }) + flat("M475.4,132 H572 V71.4 H576.6 V136.6 H475.4Z", "#6b3d33") + rect(480, 76, 92, 56, "#fff3dc", { s: 1.8 });
  let a = "", b = "";
  for (let i = 0; i < 17; i++) for (const y of [80.4, 127.6]) { const q = `M${n(483.6 + i * 5.3 - 1.4)},${y - 1.4} l2.8,2.8 m0,-2.8 l-2.8,2.8 `; if (i % 2) a += q; else b += q; }
  for (let i = 1; i < 9; i++) for (const x of [483.6, 568.4]) { const q = `M${x - 1.4},${n(80.4 + i * 5.3 - 1.4)} l2.8,2.8 m0,-2.8 l-2.8,2.8 `; if (i % 2) a += q; else b += q; }
  s += stroke(a, 1.2, "#c8536a") + stroke(b, 1.2, TEAL);
  s += text("IT HAPPENS", 526, 98.4, 11.4, "#86538a", { align: "middle" }) + text("TO EVERYBODY.", 526, 109, 8.2, "#86538a", { align: "middle" }) + text("IT, over the phone", 526, 121, 6.6, "#4c6a48", { align: "middle", font: "soft" });
  // Flowers. She ran out of wall before she ran out of thread.
  for (const x of [492, 560]) {
    const x1 = (px: number, py: number) => `M${n(x + px - 1.2)},${n(118 + py - 1.2)} l2.4,2.4 m0,-2.4 l-2.4,2.4 `;
    s += stroke(x1(0, -3.6) + x1(3.6, 0) + x1(-3.6, 0) + x1(0, 3.6), 1.2, "#c8536a") + stroke(x1(0, 0), 1.2, "#e0a33a");
  }
  return g("sampler", s);
}

// ---- Her desk --------------------------------------------------------------------

/** Two phones, one model. `x` is the middle, `y` is the desk. */
function phone(x: number, y: number, off = false): string {
  let s = path("M-14,0 L-16,-3 L-12,-17 H12 L16,-3 L14,0Z", BEIGE, { s: 2.2 }) + flat("M7,-16 H11.4 L14.8,-3.2 L13.4,-1.2 H8Z", BEIGE2) + rect(-7.6, -12.6, 15, 9.6, "#fffaf0", { s: 1.2 });
  for (let i = 0; i < 6; i++) s += rect(-5.8 + (i % 3) * 4.2, -11 + Math.floor(i / 3) * 3.8, 2.8, 2.4, NAVY, { s: 0 });
  s += off ? path("M-12,-17 v-3 h5 v3 M7,-17 v-3 h5 v3", BEIGE2, { s: 1.6 }) : path("M-17,-15 Q-18,-24 -10,-24 H10 Q18,-24 17,-15 H8 Q8,-19 5,-19 H-5 Q-8,-19 -8,-15Z", BEIGE, { s: 2.2 }) + flat("M10,-22.8 Q16.6,-22.6 15.8,-16.2 H9.4 Q9.6,-20 6,-20.2Z", BEIGE2);
  return at(x, y, s);
}

/** Two coats cold, behind a desk built for July. */
const shadow = () => flat("M218,283 H394 L408,295 H226Z", "#1d1440", 0.4);
function hers(): string {
  // The old screen. It's facing her. It hasn't got anything to say.
  let s = path("M246,218 h14 l2,6 h-18z", "#3b3558", { s: 2 }) + poly([[238, 180], [262, 174], [264, 216], [239, 213]], "#4b4566", { s: 2.4 }) + poly([[243, 183.6], [259, 179.4], [260.6, 211], [244, 209]], SCREEN, { s: 1.4 });
  s += stroke("M229,210 L226,194 M232,210 L233,190 M235,210 L239,196", 4.4, INK) + stroke("M229,210 L226.4,195", 2, "#ffc94f") + stroke("M232,210 L233,191.4", 2, TEAL) + stroke("M235,210 L238.6,197", 2, "#ff8fa3") + path("M226,208 H238 L237,224 H227Z", "#86538a", { s: 2 });
  s += poly([[231, 221], [385, 221], [392, 230], [224, 230]], "#b97f5c", { s: 2.4 });
  return s;
}
const hersFront = () => rect(236, 236, 144, 36, "#6f4038", { s: 2.2 }) + flat("M237,237 H379 V242 H237Z", "#4a2834") + rect(236, 272, 144, 11, "#1d1535", { s: 0 }) + rect(230, 235, 12, 48, "#8a5544", { s: 2.2 }) + rect(376, 235, 12, 49, "#8a5544", { s: 2.2 }) + flat("M382,236 h5 v47 h-5z", "#6f4038") + rect(224, 230, 168, 6, "#8f5a45", { s: 2.2 });

/** `offHook` is a spare switch, for when the other half of it is in her hand. */
const hphone = (v: View) => g("hphone", phone(370, 226, v.calling));

/** 1974. It's got one job, and a light for when it isn't allowed. */
function heater(v: View): string {
  let s = path("M238,236 v-4 q0,-3 3,-3 h12 q3,0 3,3 v4", "none", { s: 4 }) + stroke("M238,236 v-4 q0,-3 3,-3 h12 q3,0 3,3 v4", 1.6, STEEL) + stroke("M234,282 v5 M260,282 v5", 5, INK);
  s += rect(228, 235, 38, 49, "#d9cfb4", { s: 2.6, x: 'rx="6"' }) + flat("M259,237 q5.4,.4 5.4,5 v35 q0,5 -5.4,5.4z", "#a99a86") + rect(232, 240, 28, 28, v.warm ? "#8f2f14" : "#3b3350", { s: 2, x: 'rx="3"' });
  for (const y of [246, 254, 262]) s += v.warm ? stroke(`M236,${y} H256`, 6, "#ff7a1f") + stroke(`M236.6,${y} H255.4`, 2.8, "#ffe08a") : stroke(`M236,${y} H256`, 4.6, "#1d1530") + stroke(`M236.6,${y - 0.6} H255.4`, 1.6, "#756b92");
  s += stroke("M240,240.6 V267.4 M246,240.6 V267.4 M252,240.6 V267.4", 1.3, v.warm ? "#5a1c12" : "#8d82a8") + circ(237, 276, 3, "#5d5478", { s: 1.5 }) + circ(255, 276, 2.6, v.warm ? "#ffc45a" : "#4a3f5c", { s: 1.4 });
  if (!v.warm) s += at(255, 287, path("M-12,0 L-13,-22 L-3,-23 L-1,-20 L10,-21 L11,0Z", "#b9823f", { s: 1.8 }) + path("M-10,-1 L-11,-18 L9,-19 L10,-1Z", PAPER, { s: 1.2 }) + path("M-13,1 L-12,-15 L12,-16 L12,1Z", "#e8b464", { s: 2 }), 1, 4);
  return g("heater", s);
}

// ---- The other desk ------------------------------------------------------------------

/** The chair's still in its plastic. They didn't want to wear it in for him. */
function seat(): string {
  return g("mychair", rect(501, 180, 10, 40, "#57506e", { s: 2 }) + path("M482,222 v-7 Q506,207 530,215 v7z", TEAL2, { s: 2.2 }) +
    // Arms. That's what makes it a chair and not a jug.
    path("M474,186 q0,-4 4,-4 h9 q4,0 4,4 v2 h-5 v24 h-6 v-24 h-6z M521,188 v-2 q0,-4 4,-4 h9 q4,0 4,4 v2 h-6 v24 h-6 v-24z", "#4b4566", { s: 2.2 }) +
    path("M489,187 Q484,172 487,160 Q506,151 525,160 Q528,172 523,187 Q506,192 489,187Z", TEAL, { s: 2.4 }) + flat("M515,157 Q521,158.4 524,161 Q526.8,172 522,186.4 L512,188 Q518.6,172 515,157Z", TEAL2) + stroke("M490,169 Q506,174 522,169 M490,178.6 Q506,183.6 521,178.6", 1.5, "#1f5f5a") +
    path("M471,224 Q465,186 477,162 Q486,152 500,151 Q498,146 493,143 Q500,144 502,141 L506,145 L510,141 Q512,144 519,143 Q514,146 512,151 Q526,152 535,162 Q547,186 541,224 Q520,219 506,223 Q492,219 471,224Z", "#e4f3fb", { s: 1.6, x: 'fill-opacity=".34"' }) + stroke("M500,151.6 H512", 3.4, INK) + stroke("M500,151.6 H512", 1.4, "#ff9d8a") +
    stroke("M487,170 Q483,188 487,208 M494,163 Q490,172 491,180 M501,157 Q498,163 492,164 M511,157 Q514,163 521,163 M525,174 Q528,190 524,206", 2, "#fff", 0.75));
}

function lamp(): string {
  let s = circ(460, 221, 13, BRASS2, { s: 2.2, ry: 4.6 }) + path("M448,219 Q449,211 460,211 Q471,211 472,219 Q460,224 448,219", BRASS, { s: 2 }) + stroke("M460,212 V184", 5.6, INK) + stroke("M460,212 V184", 2.2, BRASS) + stroke("M470,186 V199", 1.4, INK) + circ(470, 200.6, 1.8, PAPER, { s: 1.2 });
  s += path("M443,186 Q445,166 460,165 Q475,166 477,186 Q460,191 443,186", BRASS, { s: 2.4 }) + flat("M465,167.2 Q474,170 475.6,185 Q470,187.4 463.6,187.8 Q468,176 465,167.2", BRASS2) + stroke("M448.4,180 Q449.6,172 454,170", 2, "#ffe7a8") + circ(460, 187, 15.4, "#fff4c4", { s: 1.8, ry: 2.6 }) + path("M457,165 v-3 h6 v3", BRASS2, { s: 1.8 });
  return g("lamp", s);
}

const top = () => poly([[443, 221], [637, 221], [644, 230], [436, 230]], "#d39a66", { s: 2.4 }) + flat("M444,222.4 Q470,220.6 496,223 Q506,226 490,229 H441 Q438,227 444,222.4", "#ffe9b0", 0.7);

/** Two letters. It took facilities nine years to not change it. */
function mydesk(): string {
  let s = rect(440, 235, 200, 49, "#9a5f48", { s: 2.4 }) + flat("M441.4,236.4 H638.6 V241 H441.4Z", "#5f3338") + flat("M628,241 h10.6 v41.6 h-10.6z", "#7a4636");
  for (const x of [448, 576]) s += rect(x, 245, 56, 32, "#8a523f", { s: 1.8 }) + stroke(`M${x + 3},274 h50 v-26`, 1.6, "#b87a5c");
  s += rect(512, 245, 56, 25, BRASS, { s: 2.2, x: 'rx="2"' }) + flat("M514,264 h52 v4.6 h-52z", BRASS2) + stroke("M515.6,248.4 H545", 1.8, "#ffe7a8") + text("IT", 540, 264.6, 20, INK, { align: "middle", track: 6 }) + [516.4, 563.6].map((x) => circ(x, 257.4, 1.3, BRASS2, { s: 1 })).join("");
  s += rect(436, 230, 208, 6, "#a96f4e", { s: 2.2 });
  return g("mydesk", s);
}

/** Not a fingerprint on it. Somebody's been round with a cloth. */
const myphone = (v: View) => g("myphone", phone(504, 226, v.offHook) + path("M518,196 q1,5 5,6 q-4,1 -5,6 q-1,-5 -5,-6 q4,-1 5,-6", "#fff", { s: 1.2 }));

/** Nine birthdays. Somebody panicked one year. */
function cards(): string {
  const card = (x: number, y: number, w: number, h: number, c: string, pic: string, r = 0) => at(x, y, rect(-w / 2, -h, w, h, c, { s: 1.7 }) + pic, 1, r);
  const cake = flat("M-4,-5 h8 v-5 h-8z", "#c8536a") + stroke("M0,-11 v-3", 1.4, NAVY), balloon = `<ellipse cx="0" cy="-15" rx="3.6" ry="4.4" fill="#c8536a"/>` + stroke("M0,-10.4 q2,3 0,6", 1.1, NAVY), star = flat("M0,-18 l1.6,3.8 l4,.4 l-3,2.8 l.9,4 l-3.5,-2.1 l-3.5,2.1 l.9,-4 l-3,-2.8 l4,-.4z", "#fff6e6");
  let s = card(535, 222, 13, 30, "#ffd166", balloon, -3) + card(547, 221, 13, 33, "#8fd0cc", at(0, -8, star), 2) + card(560, 221, 13, 31, "#ff9d8a", at(0, -6, flat("M-4,-5 h8 v-5 h-8z", PAPER) + stroke("M0,-11 v-3", 1.4, NAVY)), -2) + card(573, 221, 13, 34, "#b7a0e0", at(0, -8, star), 3) + card(585, 222, 12, 30, "#9fd08a", at(0, -5, balloon), -2);
  s += card(540, 225, 13, 20, PAPER, cake, 2) + card(554, 225, 13, 19, "#7fb4e0", at(0, 3, star), -3) + card(583, 224.6, 13, 20, "#ffb0c4", at(0, 1, cake), -2) + card(567.6, 225.8, 24, 21.4, "#fffdf4", text("GET", 0, -12, 6.4, "#2f8f83", { align: "middle" }) + text("WELL", 0, -5, 6.4, "#2f8f83", { align: "middle" }), 1);
  return g("cards", s);
}

/** Nine years of memos about the printer. One of these isn't. */
function envelope(v: View): string {
  const sheet = (x: number, y: number, w: number, r: number, c: string) => at(x, y, poly([[-w / 2, -2], [w / 2, -2.6], [w / 2 + 1, 1], [-w / 2 - 1, 1.4]], c, { s: 1.4 }), 1, r);
  let s = "";
  if (!v.noEnvelope) s += path("M596,213 L634,207 L641,221 L603,230Z", "#8a5a32", { s: 2 }) + path("M594,209 L632,203 L640,218 L601,226.4Z", "#b98548", { s: 2.2 }) + text("TO: IT", 602, 221, 8.4, INK, { r: -8.6 });
  const y = v.noEnvelope ? 223 : 207.6;
  [["#e9dcc0", 0, 34], [PAPER, 2, 32], ["#f2c9c0", -1, 33], [PAPER, 1, 30], ["#cfe0ec", -2, 31]].forEach(([c, r, w], i) => (s += sheet(616, y - i * 3.2, w as number, r as number, c as string)));
  return g("envelope", s);
}

/** It's the most comfortable chair in the building. It's never come up. */
function chair(): string {
  let s = rect(664, 92, 80, 29, PAPER, { s: 2.4, x: 'rx="2"' }) + flat("M665.4,93.4 H742.6 V97 H665.4Z", TEAL) + text("WAITING", 704, 107.4, 9.6, NAVY, { align: "middle" }) + text("TO SEE IT", 704, 117.4, 9.6, NAVY, { align: "middle" });
  s += flat("M672,283 H736 L746,291 H680Z", "#0c0618", 0.45) + stroke("M683,240 V285 M725,240 V285 M690,240 V276 M718,240 V276", 6, INK) + stroke("M683,240 V284 M725,240 V284", 2.6, STEEL) + stroke("M690,240 V275 M718,240 V275", 2, STEEL2);
  s += path("M681,180 Q704,172 727,180 Q731,204 726,230 H682 Q677,204 681,180", "#d99a4a", { s: 2.6 }) + flat("M718,177.6 Q724,179 725.8,181 Q729.4,204 725,229 H716 Q721,204 718,177.6", "#a86a38") + stroke("M687,186 Q700,181 712,182", 2, "#ffd79a");
  s += path("M679,230 Q704,224 729,230 L733,243 Q704,250 675,243Z", "#e0a556", { s: 2.6 }) + flat("M676.6,240 Q704,246.4 731.8,240 L732.4,242.4 Q704,249 676,242.4Z", "#a86a38");
  return stroke("M678,38 V94 M730,38 V94", 1.6, "#7a6ea6") + g("chair", s);
}

export function draw(v: View): string {
  let s = wall() + cubes() + ceiling() + corner() + rug(v);
  s += door() + serving(v) + numbers() + board(v) + sampler();
  s += shadow() + g("hdesk", hers() + hersFront()) + hphone(v) + heater(v);
  s += flat("M430,283 H646 L662,295 H440Z", "#1d1440", 0.4) + seat() + top() + mydesk() + flat("M444,188 H476 L496,225 H436Z", "#fff0b0", 0.34) + lamp() + myphone(v) + cards() + envelope(v) + chair();
  return s;
}

export const light = (v: View): string =>
  `<defs><radialGradient id="deskEmber"><stop offset="0" stop-color="#ff9a3c" stop-opacity=".7"/><stop offset=".4" stop-color="#ff7a2a" stop-opacity=".28"/><stop offset="1" stop-color="#ff7a2a" stop-opacity="0"/></radialGradient></defs>` +
  `<ellipse cx="460" cy="200" rx="300" ry="190" fill="url(#warm)" opacity=".66"/><ellipse cx="460" cy="204" rx="70" ry="48" fill="url(#warm)" opacity=".8"/>` +
  (v.warm ? `<rect width="${W}" height="360" fill="#ff9a5a" opacity=".06"/><ellipse cx="247" cy="262" rx="170" ry="120" fill="url(#deskEmber)" opacity=".8"/>` : "");

export const fore = (): string =>
  `<defs><linearGradient id="deskDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1138" stop-opacity=".3"/><stop offset=".2" stop-color="#1b1138" stop-opacity="0"/><stop offset=".82" stop-color="#1b1138" stop-opacity="0"/><stop offset="1" stop-color="#1b1138" stop-opacity=".42"/></linearGradient><linearGradient id="deskEast" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#150d2c" stop-opacity=".22"/><stop offset=".3" stop-color="#150d2c" stop-opacity="0"/><stop offset=".74" stop-color="#150d2c" stop-opacity="0"/><stop offset="1" stop-color="#150d2c" stop-opacity=".4"/></linearGradient></defs><rect width="${W}" height="360" fill="url(#deskDusk)"/><rect width="${W}" height="360" fill="url(#deskEast)"/>`;
