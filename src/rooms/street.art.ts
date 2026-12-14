// Main Street, drawn. 1470 wide: home, Walt's, the mattress store, the
// crosswalk, the gas station. Split from street.ts only because it's long.
import type { View } from "../types";
import { INK, at, circ, g, path, poly, rect, text } from "../art/kit";
import { pigeon } from "../art/cast";

const brick = (x: number, y: number, w: number, h: number, c: string) => {
  let s = "";
  for (let r = 0; r * 11 < h; r++) for (let i = (r % 2) * 0.5; i * 26 < w; i += 1) if ((r * 7 + Math.floor(i) * 5) % 4 === 0) {
    const bx = x + i * 26, bw = Math.min(22, x + w - bx - 2);
    if (bw > 5) s += `<rect x="${bx + 2}" y="${y + r * 11 + 2}" width="${bw}" height="7" fill="${c}" opacity=".35"/>`;
  }
  return s;
};

function sky(): string {
  let s = g("sky", `<rect x="0" y="0" width="1470" height="290" fill="url(#sky)"/>`);
  s += `<circle cx="944" cy="206" r="150" fill="url(#warm)"/><circle cx="944" cy="206" r="30" fill="#fff3cf"/>`;
  s += `<g fill="#fff3cf" opacity=".13"><path d="M944,206 L700,-10 L780,-10Z M944,206 L880,-10 L930,-10Z M944,206 L1030,-10 L1110,-10Z M944,206 L1240,20 L1300,60Z"/></g>`;
  // Hills, then smaller hills pretending to be further away.
  s += `<path d="M180,262 V196 Q240,168 300,186 T420,180 V262Z M840,262 V214 Q880,196 930,210 T1060,196 Q1200,170 1470,190 V262Z" fill="#a8628c"/><path d="M180,262 V222 Q230,204 290,216 T420,212 V262Z M860,262 V234 Q910,220 960,232 T1080,222 T1470,226 V262Z" fill="#6f4878"/>`;
  return s;
}
const cloud = () => g("cloud", `<g transform="translate(362,44) scale(.9)"><path d="M-34,12 a14,12 0 0 1 4,-23 a20,18 0 0 1 37,-6 a17,15 0 0 1 22,13 a10,9 0 0 1 -3,16z" fill="#fff0ea" stroke="${INK}" stroke-width="2"/><path d="M-22,6 q12,4 26,1" stroke="#e7b6b8" stroke-width="3" fill="none" stroke-linecap="round"/></g>`);
const tower = () => g("tower", path("M248,134 L238,232 M296,134 L306,232 M272,138 V232 M244,176 L300,204 M300,176 L244,204", "none", { s: 4.4, sc: "#4a3360" }) + path("M234,92 Q234,66 272,62 Q310,66 310,92 V126 Q272,144 234,126Z", "#e8eef6", { s: 2.6 }) + path("M234,92 Q272,104 310,92", "none", { s: 2 }) + `<path d="M292,66 Q310,70 309,92 V126 Q300,132 290,134 Q298,100 292,66" fill="#9fb3d6" opacity=".7"/>` + path("M262,62 L272,48 L282,62Z", "#c83a4a", { s: 2 }) + text("UPTIME", 272, 121, 14, "#c83a4a", { align: "middle" }));

function home(): string {
  let s = poly([[-4, 60], [214, 60], [214, 264], [-4, 264]], "#6f7fb4", { s: 2.6 });
  for (let y = 74; y < 262; y += 13) s += `<path d="M0,${y}H213" stroke="#4d5a90" stroke-width="1.8" opacity=".7"/>`;
  s += poly([[-10, 66], [232, 66], [206, 20], [-10, 8]], "#4a3360", { s: 2.8 }) + `<path d="M-6,30 L214,38 M-6,48 L222,54" stroke="#33245c" stroke-width="2.4"/>`;
  // His office window. It's still red in there.
  s += rect(142, 106, 54, 66, "#f4eadc", { s: 2.6 }) + rect(148, 112, 42, 54, "#e2433c", { s: 1.8 }) + `<path d="M148,112h42v8h-42z M148,124h42v5h-42z M148,133h42v5h-42z M148,142h42v5h-42z" fill="#ffd0a0" opacity=".75"/>` + rect(138, 170, 62, 7, "#f4eadc", { s: 2.2 });
  return s;
}
const homeDoor = () => g("home", rect(44, 92, 80, 172, "#f4eadc", { s: 2.6 }) + rect(52, 100, 64, 164, "#a55a3c", { s: 2.4 }) + rect(62, 112, 44, 52, "#8a4631", { s: 1.8 }) + rect(62, 182, 44, 64, "#8a4631", { s: 1.8 }) + circ(106, 178, 4, "#ffd166", { s: 1.8 }) +
  rect(94, 134, 18, 30, "#e9f1fb", { s: 2 }) + rect(97, 137, 12, 14, "#173a4a", { s: 1 }) + `<circle cx="100.6" cy="142" r="1.4" fill="#7df3e1"/><circle cx="105.6" cy="142" r="1.4" fill="#7df3e1"/><path d="M100,146q3,3 6,0" stroke="#7df3e1" stroke-width="1.4" fill="none"/>` + poly([[34, 264], [134, 264], [142, 276], [26, 276]], "#b9a8c8", { s: 2.4 }) + rect(58, 266, 52, 7, "#6d8f5a", { s: 1.6 }));
const mailbox = () => g("mailbox", rect(191, 214, 8, 66, "#7a4a3c", { s: 2.2 }) + path("M176,214 v-14 q0,-12 12,-12 h22 q12,0 12,12 v14z", "#4b6fb0", { s: 2.6 }) + path("M188,188 q12,0 12,12 v14 h-24 v-14 q0,-12 12,-12", "#6a8dcc", { s: 2 }) + path("M211,198 v-16 h9 v7 h-9", "#c83a4a", { s: 1.8 }));

function yardSale(v: View): string {
  const legs = "M240,280 L250,232 M330,280 L320,232 M256,276 L250,232 M314,276 L320,232";
  let s = g("table", path(legs, "none", { s: 6.4 }) + path(legs, "none", { s: 3, sc: "#b9a8c8" }) + (v.lamp ? circ(272, 192, 25, "#ffd166", { s: 0, x: 'opacity=".28"' }) : "") + poly([[232, 222], [338, 222], [342, 234], [228, 234]], "#e9dcc0", { s: 2.4 }) +
    rect(231, 201, 27, 24, "#7a6a58", { s: 2.2 }) + rect(234.5, 204.5, 16, 17, "#2c2440", { s: 1.6 }) + circ(254.4, 208, 1.5, "#e9dcc0", { s: 0.8 }) + circ(254.4, 213, 1.5, "#e9dcc0", { s: 0.8 }) +
    path("M272,226 v-24", "none", { s: 3 }) + path("M262.5,203 l4,-18 h11 l4,18z", v.lamp ? "#fff1b0" : "#c98a3a", { s: 2.2 }) + circ(272, 226, 6.6, "#7a4a3c", { ry: 2.6, s: 1.8 }) +
    poly([[248, 238], [322, 238], [322, 262], [248, 262]], "#fff6e6", { s: 2 }) + text("YARD SALE", 285, 254, 10.6, "#c83a4a", { align: "middle" }));
  // The jar. All the money in the business goes through it.
  s += g("jar", path("M285,203 q0,-3 3,-3 h15 q3,0 3,3 v21 q0,3 -3,3 h-15 q-3,0 -3,-3z", "#cfe6ea", { s: 2 }) + rect(287, 195.6, 17, 5, "#c98a3a", { s: 1.8 }) + (v.quarter ? circ(295.5, 223.4, 4, "#f4f0ff", { ry: 1.8, s: 1.2 }) : "") +
    rect(284.4, 205, 22.4, 14, "#fff6e6", { s: 1.4 }) + text("HONOR", 295.6, 211.2, 5.4, "#c83a4a", { align: "middle", font: "soft" }) + text("SYSTEM", 295.6, 217, 5, INK, { align: "middle", font: "soft" }));
  s += g("flamingo", path("M352,284 V236 M361,284 V238", "none", { s: 5 }) + path("M352,284 V236 M361,284 V238", "none", { s: 2, sc: "#e0a33a" }) + path("M334,222 Q336,202 356,200 Q378,202 384,214 L392,210 L388,224 Q376,240 356,238 Q338,236 334,222", "#ff7fa8", { s: 2.6 }) + path("M352,214 q16,-6 26,6 q-12,10 -26,-6", "#e2578a", { s: 2 }) +
    path("M338,220 Q318,206 328,188 Q338,172 330,160 Q322,150 314,158 L306,168 L313,170 L318,166 Q324,174 317,186 Q306,206 336,228", "#ff7fa8", { s: 2.6 }) + path("M306,168 l8,1.6 l-5,8 q-6,-3 -3,-9.6", "#2c2440", { s: 1.4 }) + circ(321, 160, 1.9, INK, { s: 0 }));
  if (!v.noTag) s += g("tag", path("M348,200 Q356,188 366,197", "none", { s: 1.6, sc: "#fff" }) + `<g transform="translate(-8,0) rotate(8 384 204)">` + path("M366,204 l9,-9 h30 v19 h-30z", "#fff6e6", { s: 2.2 }) + circ(375, 204.5, 2, INK, { s: 0 }) + text("$12", 390.4, 208.6, 10, "#c83a4a", { align: "middle" }) + `</g>`);
  return s;
}

function walts(): string {
  let s = g("walts", rect(404, 48, 210, 216, "#3f7a78", { s: 2.8 }) + brick(404, 92, 210, 170, "#235453") + rect(396, 40, 226, 14, "#2b5a5c", { s: 2.6 }) +
    poly([[412, 60], [606, 60], [606, 92], [412, 92]], "#fff1d0", { s: 2.6 }) + text("WALT'S FIX-IT", 509, 84, 23, "#b3402e", { align: "middle" }) +
    // The door, and what it has to say.
    rect(418, 106, 72, 158, "#8f5a45", { s: 2.6 }) + rect(427, 114, 54, 84, "#2b3550", { s: 2 }) + `<path d="M431,190 L462,118 h12 L443,194z" fill="#fff" opacity=".12"/>` + rect(427, 208, 54, 48, "#7a4636", { s: 1.8 }) + circ(482, 204, 3.6, "#ffd166", { s: 1.6 }));
  s += g("sign", `<g transform="rotate(-4 452 136)">` + rect(428, 120, 52, 30, "#fff6e6", { s: 2 }) + text("ON VACATION", 454, 133, 7, "#c83a4a", { align: "middle", font: "soft" }) + text("BACK SOON", 454, 144.4, 8.2, INK, { align: "middle", font: "soft" }) + `</g>`);
  s += g("postcard", `<g transform="rotate(6 456 174)">` + rect(436, 160, 40, 27, "#fdf3da", { s: 2 }) + `<rect x="438" y="162" width="36" height="23" fill="#8fd6e8"/><path d="M438,176 h36 v9 h-36z" fill="#f0d08a"/><circle cx="466" cy="168" r="3.4" fill="#ff8a3a"/><path d="M446,180 v-11 M446,169 q-6,-2 -7,3 M446,169 q6,-3 8,2 M446,169 q1,-5 6,-4" stroke="#3c6f3a" stroke-width="1.8" fill="none"/>` + `</g>`);
  let w = rect(502, 108, 98, 104, "#f4eadc", { s: 2.6 }) + rect(508, 114, 86, 92, "#27304e", { s: 2 });
  const set = (x: number, y: number, a: number, b: number, c: string, dead: boolean) => rect(x, y, a, b, c, { s: 2 }) + rect(x + 4, y + 4, a - 16, b - 8, dead ? "#171026" : "#8fb0b8", { s: 1.4 }) + circ(x + a - 6, y + 7, 1.8, "#fff1d0", { s: 0.8 }) + circ(x + a - 6, y + 14, 1.8, "#fff1d0", { s: 0.8 });
  w += set(511, 176, 42, 30, "#8a5a3c", true) + set(554, 172, 38, 34, "#6d5bd0", true) + set(518, 148, 36, 28, "#c06a3a", true) + path("M536,148 l-8,-16 M536,148 l10,-17", "none", { s: 2 }) + rect(558, 152, 30, 20, "#e9dcc0", { s: 2 }) + circ(566, 162, 5.4, "#4b4566", { s: 1.4 }) + path("M574,157h10M574,162h10M574,167h10", "none", { s: 1.4 }) + path("M508,130 h86", "none", { s: 3, sc: "#f4eadc" }) + rect(512, 118, 12, 11, "#c83a4a", { s: 1.4 }) + rect(526, 116, 10, 13, "#e0a33a", { s: 1.4 }) + rect(562, 120, 26, 9, "#8d82a8", { s: 1.4 }) + `<path d="M512,204 L560,116 h16 L528,204z" fill="#fff" opacity=".09"/>`;
  s += g("radios", w + rect(496, 210, 110, 8, "#f4eadc", { s: 2.2 }));
  return s;
}

function mattress(v: View): string {
  let s = g("kingdom", rect(626, 30, 262, 234, "#8a4fb0", { s: 2.8 }) + `<path d="M626,30 h262 v12 h-262z" fill="#6a3590"/>` +
    [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${640 + i * 36},96 V262" stroke="#6f3a94" stroke-width="2.2"/>`).join("") +
    poly([[634, 40], [880, 40], [880, 78], [634, 78]], "#ffd166", { s: 2.8 }) + path("M646,70 v-20 l8,9 l7,-13 l7,13 l8,-9 v20z", "#c83a4a", { s: 2.2 }) + text("MATTRESS KINGDOM", 778, 64.6, 15, "#3a1650", { align: "middle" }));
  s += g("window", rect(640, 118, 152, 112, "#f4eadc", { s: 2.6 }) + rect(647, 124, 138, 100, "#34265a", { s: 2 }) + `<ellipse cx="690" cy="170" rx="60" ry="44" fill="url(#warm)"/>`);
  s += g("bed", path("M650,222 v-40 q0,-6 6,-6 h6 v46z", "#7a4a3c", { s: 2.2 }) + path("M656,196 q0,-8 8,-8 h40 q8,0 8,8 v14 h-56z", "#dfe9f7", { s: 2.4 }) + path("M656,202 h56", "none", { s: 1.6, sc: "#8fa3c8" }) + path("M660,219 v5 M708,219 v5", "none", { s: 4 }) + path("M655,210 h58 v9 h-58z", "#8fa3c8", { s: 2 }) + path("M660,188 q2,-9 12,-8 q12,0 10,9z", "#fff", { s: 2 }) + path("M666,200 l4,-5 M680,200 l4,-5 M694,200 l4,-5", "none", { s: 1.6, sc: "#8fa3c8" }));
  // The television. Rabbit ears, which is why it works.
  s += g("tv", path("M748,150 L736,126 M752,150 L768,125", "none", { s: 2.4 }) + path("M716,150 q0,-5 5,-5 h55 q5,0 5,5 v42 q0,5 -5,5 h-55 q-5,0 -5,-5z", "#7a4a3c", { s: 2.4 }) + rect(720, 149, 58, 44, "#171026", { s: 1.6 }) + rect(722, 197, 54, 26, "#5a3a66", { s: 2.2 }));
  if (v.noBanner) s += g("banner", `<path d="M650,88 h132 v26 h-132z" fill="#a56ccc"/><circle cx="652" cy="91" r="2" fill="${INK}"/><circle cx="780" cy="91" r="2" fill="${INK}"/>`);
  else s += g("banner", path("M644,87 q70,8 144,0 l2,25 q-74,9 -148,0z", "#ff5547", { s: 2.6 }) + text("LAST DAY!", 716, 109, 22, "#fff", { align: "middle", s: 1.6, sc: "#7c0f14" }) + circ(646, 90, 2.6, "#ffd166", { s: 1.4 }) + circ(786, 90, 2.6, "#ffd166", { s: 1.4 }));
  s += g("shopdoor", rect(804, 100, 72, 164, "#f4eadc", { s: 2.6 }) + rect(811, 107, 28, 157, "#8fb8d8", { s: 2 }) + rect(841, 107, 28, 157, "#8fb8d8", { s: 2 }) + `<path d="M814,200 L834,112 h4 V130 L822,260 h-8z M846,180 L864,112 v30 L850,240z" fill="#fff" opacity=".25"/>` + rect(814, 157, 52, 26, "#fff6e6", { s: 1.8 }) + text("AUTOMATIC", 840, 168, 7.6, INK, { align: "middle", font: "soft" }) + text("PLEASE WAIT", 840, 178, 7.2, "#c83a4a", { align: "middle", font: "soft" }));
  s += g("number", circ(840, 92, 12, "#3a1650", { s: 2.2 }) + text("40", 840, 96.6, 12, "#ffd166", { align: "middle" }));
  return s;
}

function signal(): string {
  return g("signal", rect(917, 150, 9, 136, "#4b4566", { s: 2.4 }) + path("M908,286 h27 l4,8 h-35z", "#4b4566", { s: 2.2 }) + path("M892,86 q0,-5 5,-5 h50 q5,0 5,5 v58 q0,5 -5,5 h-50 q-5,0 -5,-5z", "#2d2640", { s: 2.8 }) + rect(898, 88, 48, 54, "#120a22", { s: 1.6 }) + path("M888,82 h68 l5,8 h-78z", "#4b4566", { s: 2 }) +
    text("DON'T", 922, 112, 12, "#ff8a3a", { align: "middle" }) + text("WALK", 922, 130, 12.4, "#ff8a3a", { align: "middle" }) + rect(909, 196, 25, 34, "#e0a33a", { s: 2.2 }) + circ(921.5, 217, 6.4, "#d9d4de", { s: 2 }) + path("M914,203 h14", "none", { s: 2 }));
}

function station(v: View): string {
  let s = "";
  s += g("kiosk", rect(1236, 112, 150, 152, "#d7e3ee", { s: 2.6 }) + rect(1236, 112, 150, 16, "#d94a3d", { s: 2.2 }) + rect(1248, 138, 74, 56, "#34486a", { s: 2.2 }) + `<path d="M1254,190 L1284,142 h14 L1268,190z" fill="#fff" opacity=".14"/>` + rect(1334, 138, 42, 126, "#7f94b4", { s: 2.2 }) + `<g transform="translate(-14,-16) rotate(-4 1285 166)">` + rect(1253, 152, 64, 26, "#fff6e6", { s: 2 }) + text("INSIDE IS", 1285, 163, 8, INK, { align: "middle" }) + text("NOW AN APP", 1285, 173.5, 7.8, "#c83a4a", { align: "middle" }) + `</g>`);
  s += g("canopy", rect(1018, 58, 13, 220, "#d7e3ee", { s: 2.4 }) + rect(1450, 58, 13, 220, "#d7e3ee", { s: 2.4 }) + rect(1000, 22, 490, 42, "#d94a3d", { s: 3 }) + rect(1000, 50, 490, 10, "#fff1d0", { s: 2 }) + text("GAS", 1016, 46, 24, "#fff") + text("NOW WITH ADS", 1080, 45, 15.5, "#ffd166"));
  s += poly([[1046, 286], [1136, 286], [1144, 296], [1038, 296]], "#b9b4c4", { s: 2.4 });
  // The pump. Everything above the nozzle is new. It gets hung up again before the truck goes.
  const inTruck = v.pumped && !v.hungUp, hose = inTruck ? "M1122,176 q20,0 20,30 v36 q0,18 14,12 l8,-6" : "M1122,232 q26,40 18,-20 q-3,-22 -14,-28";
  s += g("pump", path("M1058,286 V154 q0,-6 6,-6 h52 q6,0 6,6 V286z", "#d94a3d", { s: 2.8 }) + path("M1108,150 h8 q6,0 6,6 V284 h-14z", "#a82f2a", { s: 0 }) + rect(1066, 158, 48, 40, "#0f2436", { s: 2.2 }) + circ(1090, 153, 4.4, "#fff1d0", { s: 1.4 }) + circ(1090, 153, 2.7, "#171026", { s: 0 }) + circ(1090.8, 152.2, 1, "#ff3b30", { s: 0 }) +
    [0, 1, 2].map((i) => rect(1067 + i * 16, 206, 13, 11, "#fff6ea", { s: 1.8 })).join("") + rect(1066, 226, 48, 46, "#b93a30", { s: 1.8 }) + text("2", 1090, 260, 30, "#fff1d0", { align: "middle" }) +
    path(hose, "none", { s: 7 }) + path(hose, "none", { s: 3.6, sc: "#4b4566" }) + path(inTruck ? "M1162,240 l10,-4 h10 v8 h-9 l-6,9 l-7,-3z" : "M1118,176 h15 v9 h-5 l2,14 h-9 l-3,-14z", "#2d2640", { s: 2 }) +
    (v.pumped ? text("THANK", 1090, 175, 10, "#7df3e1", { align: "middle" }) + text("YOU", 1090, 188.4, 12, "#7df3e1", { align: "middle" }) : ""));
  // The ad frame on top. Three things go in it.
  const boat = `<rect x="1057" y="96" width="38" height="38" fill="#bfe3e8"/><path d="M1057,118 q9,-4 19,0 t19,-1 v17 h-38z" fill="#2f7fa0"/><path d="M1076,101 v17 h-14z" fill="#fff"/><path d="M1078,103 l11,15 h-11z" fill="#ffd9a0"/><path d="M1063,119 h28 l-6,6 h-16z" fill="#b23a30"/>`;
  s += g("frame", path("M1076,148 v-8 M1104,148 v-8", "none", { s: 4 }) + rect(1048, 88, 84, 52, "#fff1d0", { s: 2.8 }) + rect(1054, 93, 72, 42, v.adBoat || v.adTag || v.adLast ? "#fffaf0" : "#e9dcc0", { s: 1.8 }) +
    (v.adBoat || v.adTag || v.adLast ? "" : text("YOUR AD", 1090, 112, 10, "#8d7a5a", { align: "middle" }) + text("HERE", 1090, 125, 10, "#8d7a5a", { align: "middle" })) +
    (v.adBoat ? at(190.3, 15.3, boat, 0.82) : "") + (v.adTag ? `<g transform="rotate(7 1110 110)">` + path("M1096,108 l6,-7 h22 v15 h-22z", "#fff6e6", { s: 1.8 }) + text("$12", 1112, 112, 8, "#c83a4a", { align: "middle" }) + `</g>` : "") +
    (v.adLast ? `<g transform="rotate(-4 1090 132)">` + rect(1052, 125, 76, 15, "#ff5547", { s: 2 }) + text("LAST DAY!", 1090, 136.4, 11, "#fff", { align: "middle" }) + `</g>` : ""));
  return s;
}

const meter = () => g("meter", rect(570, 232, 7, 62, "#6a6288", { s: 2.2 }) + path("M557,212 q0,-18 16.5,-18 q16.5,0 16.5,18 v16 q0,6 -6,6 h-21 q-6,0 -6,-6z", "#8d82a8", { s: 2.6 }) + rect(562, 204, 23, 14, "#1a1430", { s: 1.6 }) + text("APP?", 573.5, 213.8, 6.8, "#ff8a3a", { align: "middle" }) + path("M568,225 h11", "none", { s: 2.2 }));

export function draw(v: View): string {
  let s = sky() + tower() + cloud();
  s += `<path d="M196,264 V244 q14,-14 26,-2 q14,-14 26,0 q16,-12 26,2 q14,-10 24,0 q14,-12 26,2 q14,-10 24,2 q16,-10 26,2 q16,-10 26,14z" fill="#4c7a4e" stroke="${INK}" stroke-width="2.2"/>`;
  // Ground: pavement, kerb, road.
  s += `<rect x="0" y="262" width="1470" height="76" fill="#b294b4"/><rect x="0" y="262" width="1470" height="12" fill="#8d6f98" opacity=".6"/><path d="M984,262 H1470 V338 H1000Z" fill="#9a8aa6"/>`;
  for (let i = 0; i < 25; i++) s += `<path d="M${i * 62 - 20},262 L${i * 62 - 46},338" stroke="#7d5f8a" stroke-width="1.8" opacity=".55"/>`;
  s += home() + homeDoor() + mailbox() + walts() + mattress(v) + station(v) + yardSale(v) + signal() + meter();
  let road = `<rect x="0" y="336" width="1470" height="7" fill="#d9c6d6" stroke="${INK}" stroke-width="1.8"/><rect x="0" y="343" width="1470" height="20" fill="#453a5c"/>`;
  for (let i = 0; i < 6; i++) road += `<path d="M${896 + i * 18},343 h10 l-5,17 h-11z" fill="#f4eadc"/>`;
  s += g("road", road);
  return s;
}

export const light = (): string =>
  `<rect x="0" y="0" width="1470" height="360" fill="#ff9a5a" opacity=".05"/><ellipse cx="944" cy="220" rx="330" ry="190" fill="url(#warm)" opacity=".75"/><ellipse cx="168" cy="150" rx="70" ry="70" fill="url(#glow)" opacity=".5"/><ellipse cx="748" cy="172" rx="80" ry="60" fill="url(#green)" opacity=".25"/>`;

export const fore = (): string =>
  `<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1138" stop-opacity=".42"/><stop offset=".22" stop-color="#1b1138" stop-opacity="0"/><stop offset=".86" stop-color="#1b1138" stop-opacity="0"/><stop offset="1" stop-color="#1b1138" stop-opacity=".35"/></linearGradient><linearGradient id="west" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2d2258" stop-opacity=".42"/><stop offset="1" stop-color="#2d2258" stop-opacity="0"/></linearGradient></defs><rect width="1470" height="360" fill="url(#dusk)"/><rect width="640" height="360" fill="url(#west)"/>`;
