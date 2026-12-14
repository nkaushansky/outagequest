// Mel. The webcam stops at the belt, and so did he.
// Feet are at (0, 0). About 195 units tall before scaling.
import { INK, circ, mug, path, text } from "./kit";

export interface MelPose {
  pose?: "phone" | "call" | "reach" | "up" | "sit";
  /** 0..1 through the walk cycle. */
  walk?: number;
  /** Late for something. Both feet leave the floor now and then. */
  trot?: boolean;
  /** Standing on something other than the ground. */
  noShadow?: boolean;
  blink?: boolean;
  /** Wearing the hoodie. */
  worn?: boolean;
  /** Here to see somebody. */
  sticker?: boolean;
  /** One hand behind him, on the back of somebody's coat. */
  tow?: boolean;
  /** INCIDENT COMMANDER. It doesn't stay on long. */
  vest?: boolean;
}

/** His two speeds. A planted foot goes from `s` ahead of him to `s` behind,
 *  in `duty` of the cycle, so one cycle has to cover `far` or he skates. */
const gait = (s: number, duty: number, frames: number) => ({ s, duty, frames, far: (2 * s) / duty });
export const GAITS = { walk: gait(27, 0.5, 12), trot: gait(31, 0.375, 8) };

/** The frames the engine plays. Adding one here is all it takes. */
export const MEL_FRAMES: Record<string, MelPose> = {
  idle: {}, blink: { blink: true }, phone: { pose: "phone" }, call: { pose: "call" }, reach: { pose: "reach" }, up: { pose: "up" }, sit: { pose: "sit", noShadow: true },
  ...Object.fromEntries(Array.from({ length: GAITS.walk.frames }, (_, i) => ["walk" + i, { walk: i / GAITS.walk.frames }])),
  ...Object.fromEntries(Array.from({ length: GAITS.trot.frames }, (_, i) => ["trot" + i, { walk: i / GAITS.trot.frames, trot: true }])),
};

/** One foot, `p` of the way round: where it is, how high, and its tilt. */
function foot(p: number, trot: boolean): { x: number; up: number; tilt: number } {
  const { s, duty } = GAITS[trot ? "trot" : "walk"];
  // On the floor: heel down, flat, then up on the toes.
  if (p < duty) return { x: s - (2 * s * p) / duty, up: 0, tilt: p < duty * 0.25 ? -14 + (56 * p) / duty : Math.max(0, (p / duty - 0.6) * 60) };
  // In the air, on its way to the front.
  const q = (p - duty) / (1 - duty);
  return { x: -s + 2 * s * q * q * (3 - 2 * q), up: Math.sin(q * Math.PI) * (trot ? 13 : 7), tilt: 24 - 38 * q };
}

export const mel = (o: MelPose = {}): string => body(o);

function body(o: MelPose): string {
  const skin='#f2b58c',skd='#d88d68',hair='#5a3320';
  let t='';
  // shadow
  if(!o.noShadow)t+=`<ellipse cx="2" cy="1" rx="34" ry="7" fill="#150d24" opacity=".45"/>`;
  // posable pajama legs + slippers
  const w=o.walk, tr=!!o.trot;
  // how far the hips drop when the legs are apart, and the bounce when he's late
  const sat=o.pose==='sit',dip=sat?21:w==null?0:tr?3-Math.abs(Math.sin((w-GAITS.trot.duty/2)*Math.PI*2))*7:4.5*Math.cos(w*Math.PI*2)**2;
  const leg=(hip: number,f: {x: number;up: number;tilt: number},dark: boolean)=>{
    // the slipper rolls over its heel, then its toe; the leg reaches for the ankle
    const a=f.tilt*Math.PI/180,[cx,cy]=f.tilt>0?[14,7]:[-13,7];
    const x=f.x+cx-(cx*Math.cos(a)-cy*Math.sin(a)),y=1-f.up-(cx*Math.sin(a)+cy*Math.cos(a)),hy=dip-60;
    const L=Math.hypot(x-hip,y-hy),d=`M-9.5,-4 L-10,${L.toFixed(1)} Q0,${(L+5).toFixed(1)} 10,${L.toFixed(1)} L9.5,-4Z`;
    return `<g transform="translate(${hip},${hy.toFixed(1)}) rotate(${(Math.atan2(hip-x,y-hy)*180/Math.PI).toFixed(1)})">`+path(d,'url(#plaid)',{s:2.6})+(dark?`<path d="${d}" fill="#2a0d2a" opacity=".3"/>`:'')+`</g>`+
      `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${f.tilt.toFixed(1)}) translate(0,-52)">`+path('M-13,59 q-1,-9 10,-9 q13,0 17,4 q2,6 -3,7 q-13,2 -24,-2','#7a63c9',{s:2.4})+circ(11,52,3.2,'#f0e6ff',{s:1.3})+`</g>`;
  };
  // sat down, seen from the front: knees first
  const knee=(x: number,dark: boolean)=>{
    const d=`M${x-10},-43 Q${x-11},-50 ${x-6},-50 H${x+6} Q${x+11},-50 ${x+10},-43 L${x+9},-4 Q${x},0 ${x-9},-4Z`;
    return path(d,'url(#plaid)',{s:2.6})+(dark?`<path d="${d}" fill="#2a0d2a" opacity=".3"/>`:'')+`<path d="M${x-8},-30 q8,4 16,0" fill="none" stroke="#2a0d2a" stroke-width="2" stroke-linecap="round" opacity=".6"/>`+
      `<g transform="translate(${x+1},-52)">`+path('M-13,59 q-1,-9 10,-9 q13,0 17,4 q2,6 -3,7 q-13,2 -24,-2','#7a63c9',{s:2.4})+circ(11,52,3.2,'#f0e6ff',{s:1.3})+`</g>`;
  };
  let lap='';
  if(sat)lap=knee(13,true)+knee(-13,false);
  else if(w==null)t+=leg(9,{x:10.8,up:0,tilt:-2},true)+leg(-9,{x:-11.7,up:0,tilt:3},false);
  else t+=leg(4,(f=>({...f,x:f.x+4}))(foot((w+.5)%1,tr)),true)+leg(-4,(f=>({...f,x:f.x-4}))(foot(w,tr)),false);
  t+=`<g transform="translate(0,${dip.toFixed(1)})${tr?' rotate(4 0 -60)':''}">`;
  // the hood, down, bunched up behind his neck
  if(o.worn)t+=path('M-25,-104 Q-35,-118 -24,-129 Q-12,-137 1,-137 Q15,-137 26,-129 Q37,-118 27,-104Z','#46617f',{s:2.6})+path('M-15,-108 Q-19,-121 -11,-126 H13 Q21,-121 17,-108Z','#2a3c54',{s:2});
  // torso: dress shirt + tie (the webcam half)
  t+=path('M-18,-112 Q-26,-108 -24,-60 Q0,-53 24,-60 Q26,-108 18,-112 Q0,-118 -18,-112','#e9f1fb',{s:2.6});
  t+=`<path d="M8,-114 Q25,-108 23,-61 Q14,-57 8,-57 Q14,-86 8,-114" fill="#9fb3d6" opacity=".75"/>`;
  t+=path('M-6.5,-124 h13 v11 L1,-104 L-6.5,-113Z',skd,{s:2});
  // the tie: blade, then collar, then knot
  t+=path('M-1.8,-101 L3.8,-101 L8,-71 L1.2,-62 L-5.4,-71Z','#2f8f83',{s:1.9})+`<path d="M-2.4,-92 l6.6,4.4 M-3.6,-83.5 l9.2,6.2 M-4.6,-75 l8.6,5.8" stroke="#8be0d0" stroke-width="2"/>`;
  t+=path('M-9,-117 L1,-105 L-9,-98 L-13,-112Z','#fff',{s:1.9})+path('M9.5,-117 L1,-105 L11,-98 L14.5,-112Z','#e3ebf8',{s:1.9});
  t+=path('M-3.6,-107.5 Q1,-110 5.6,-107.5 L3.6,-99.5 H-1.6Z','#37a597',{s:1.9});
  const SL=o.worn?'#5b7a9c':'#e9f1fb',SR=o.worn?'#46617f':'#cddaf0';
  if(o.worn){
    t+=path('M-14,-115 Q-28,-110 -27,-57 Q-18,-52 -9,-54 Q-5,-86 -8,-106Z','#5b7a9c',{s:2.6})+path('M14,-115 Q28,-110 27,-57 Q18,-52 11,-54 Q8,-86 10,-106Z','#46617f',{s:2.6});
    t+=path('M-21,-125 Q-31,-115 -23,-105 L-12,-92 Q-7,-99 -12,-108 Q-17,-116 -21,-125Z','#6c8cb0',{s:2.2})+path('M23,-125 Q33,-115 25,-105 L14,-92 Q9,-99 14,-108 Q19,-116 23,-125Z','#56749a',{s:2.2});
    t+=path('M-10,-95 v9 M12,-95 v9','none',{s:3.4})+path('M-10,-95 v8 M12,-95 v8','none',{s:1.5,sc:'#fff6ea'});
    t+=path('M-22,-63 v-8.5 l3.2,2.8 h4.4 l3.2,-2.8 v8.5 q-5.4,4.8 -10.8,0z','#ffd166',{s:1.4})+`<circle cx="-18.8" cy="-64.8" r="1" fill="${INK}"/><circle cx="-14.4" cy="-64.8" r="1" fill="${INK}"/>`;
  }
  // VISITOR. Too small to read from here, which is how it's worked out so far.
  if(o.sticker)t+=`<g transform="translate(15.5,-87) rotate(-5)">`+path('M-8,-6.5 h16 v13 h-16z','#fff',{s:1.7})+path('M-8,-6.5 h16 v4.6 h-16z','#3f7fd0',{s:1.2})+path('M-4.8,1.4 h9.6 M-4.8,4 h6','none',{s:1.1,sc:'#57506e'})+'</g>';
  // whoever puts it on is the one who did it
  if(o.vest){
    t+=path('M-19,-114 Q-13,-118 -8.5,-117 L1,-92 L10.5,-117 Q15,-118 20,-114 Q28,-106 27,-57 Q0,-49 -27,-57 Q-28,-106 -19,-114Z','#ff7a2a',{s:2.6})+`<path d="M15,-116 Q27,-107 25.7,-57.6 Q19,-55 13,-54.4 Q18,-84 15,-116" fill="#cf5517"/>`;
    t+=path('M-15.4,-115 V-90 M16.4,-115 V-90 M-24.6,-61.5 Q0,-54 24.6,-61.5','none',{s:7})+path('M-15.4,-115.4 V-90 M16.4,-115.4 V-90 M-24,-61.4 Q0,-54 24,-61.4','none',{s:4,sc:'#fff3a8'});
    t+=path('M-24.4,-90 Q0,-85 24.4,-90 L25,-70.6 Q0,-65 -25,-70.6Z','#fff6e6',{s:1.8})+text('INCIDENT',0,-79.4,6.6,INK,{align:'middle'})+text('COMMANDER',0,-71.4,5,INK,{align:'middle'});
  }
  const cup=mug(4,4,'#ffd166',1.05,'<path d="M-2,-7 l1.6,-2 3,0 1.4,2 -3,4z" fill="#d8413a"/>');
  if(o.tow)t+=path('M-19,-108 Q-30,-108 -38,-100 L-50,-95 L-47,-84 L-33,-88 Q-24,-91 -13,-99',SL,{s:2.6})+path('M-48,-96 q-8,-2 -11,4 q-2,7 4,9 q7,1 10,-2z','#f2b58c',{s:2.2})+path('M-57,-92 h6 M-57.6,-88 h6','none',{s:1.3});
  else{
  t+=`<g transform="translate(-47,-64) rotate(-6)">${cup}</g>`;
  t+=path('M-20,-106 Q-34,-96 -35,-80 Q-31,-72 -23,-76 Q-21,-85 -14,-92',SL,{s:2.6});
  t+=path('M-34,-79 q-4,4 -3,9 q1,6 7,6 q8,0 8,-8 l-1,-5 q-6,3 -11,-2z','#f2b58c',{s:2.2})+path('M-37,-73 q4,1.5 7,0 M-36,-68.5 q4,1 6.5,-.5','none',{s:1.6});
  }
  if(o.pose==='reach'){
  t+=path('M16,-109 Q30,-109 42,-99 L59,-93 L57,-82 L40,-85 Q26,-88 14,-93',SR,{s:2.6})+path('M58,-94 q10,-1 13,4 q2,6 -6,8 q-7,1 -9,-2','#f2b58c',{s:2.2});
  } else if(o.pose==='up'){
  t+=path('M18,-107 Q34,-108 38,-124 L47,-160 L36,-163 L27,-128 Q22,-122 13,-113',SR,{s:2.6})+path('M36,-162 q-3,-9 3,-13 q10,-2 11,7 q0,5 -3,9z','#f2b58c',{s:2.2});
  } else if(o.pose==='phone'){
  t+=path('M18,-107 Q33,-104 37,-118 L43,-133 Q37,-139 31,-135 L25,-120 Q20,-122 14,-112',SR,{s:2.6})+path('M31,-134 q-2,-10 5,-11 q9,0 8,10 q-6,5 -13,1','#f2b58c',{s:2.2});
  t+=`<g transform="rotate(14 42 -152)"><rect x="33" y="-166" width="15" height="25" rx="2.5" fill="#1d1530" stroke="${INK}" stroke-width="2"/><rect x="35" y="-163" width="11" height="18" fill="#ff5a4d"/><path d="M38,-157 l5,5 m0,-5 l-5,5" stroke="#fff" stroke-width="1.6"/></g>`;
  } else if(o.pose==='call'){
  // the one on the desk. it's got a cord, so it can't get lost
  const cord='M33,-127 q-5,4 1,6 q7,1 2,5 q-6,3 1,5 q7,1 3,4 q-4,4 3,4 q5,0 8,2';
  t+=path(cord,'none',{s:4.4})+path(cord,'none',{s:1.9,sc:'#f3dfb8'});
  t+=path('M18,-107 Q33,-104 38,-118 L44,-132 Q38,-138 32,-134 L26,-120 Q21,-122 14,-112',SR,{s:2.6});
  t+=`<g transform="translate(33,-144) rotate(9)">`+path('M-5,-17 q-1,-5 4,-5 h5 q5,0 5,5 V15 q0,5 -5,5 h-5 q-5,0 -4,-5 l2,-5 V-12Z','#ecdcb6',{s:2.4})+path('M-6,-18 h5 v9 h-5 q-2,-4 0,-9 M-6,16 h5 v-9 h-5 q-2,4 0,9','#c9b288',{s:2})+'</g>';
  t+=path('M31,-133 q-2,-12 6,-12 q10,0 9,11 q-7,5 -15,1','#f2b58c',{s:2.2})+path('M34,-141 h8 M33.6,-137 h8.4','none',{s:1.3});
  } else t+=`<g transform="rotate(${w==null?0:(foot((w+.5)%1,tr).x/GAITS.walk.s*(tr?15:9)).toFixed(1)} 18 -107)">`+path('M18,-107 Q32,-100 34,-82 L33,-70 Q27,-66 22,-71 L22,-84',SR,{s:2.6})+(o.tow?`<g transform="translate(47,-61) scale(-1,1) rotate(6)">${cup}</g>`:'')+path('M22,-72 q-1,10 6,10 q7,0 6,-10','#f2b58c',{s:2.2})+`</g>`;
  // head
  t+=`<g class="head">`;
  t+=path('M-21,-150 Q-23,-172 0,-173 Q23,-172 21,-150 Q21,-126 2,-119 Q-18,-122 -21,-150',skin,{s:2.8});
  t+=`<path d="M11,-171 Q23,-166 21,-149 Q20,-128 4,-120 Q15,-135 11,-171" fill="${skd}" opacity=".55"/>`;
  t+=circ(-22,-147,4.5,skin,{s:2.2,ry:6})+circ(22,-147,4.5,skd,{s:2.2,ry:6});
  // stubble
  t+=`<path d="M-15,-133 Q-8,-120 3,-120 Q14,-122 17,-135 Q8,-127 0,-128 Q-8,-127 -15,-133" fill="#b9765c" opacity=".55"/>`;
  // hair: has not seen a professional since 2020
  t+=path('M-23,-150 Q-30,-168 -19,-176 Q-22,-186 -10,-184 Q-6,-194 4,-187 Q12,-195 16,-184 Q27,-184 23,-173 Q30,-164 23,-150 Q22,-160 15,-165 Q6,-160 -2,-166 Q-10,-160 -16,-163 Q-21,-158 -23,-150',hair,{s:2.6});
  t+=`<path d="M-15,-176 q6,-6 12,-4 M4,-182 q8,-3 11,2" stroke="#8a5636" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  // glasses w/ red reflection
  t+=circ(-9,-147,9.4,'#fff6ea',{s:2.8})+circ(11,-147,9.4,'#fff6ea',{s:2.8})+path('M0,-148 h2.4','none',{s:2.8});
  t+=`${o.blink?'<path d="M-15,-146 h11 M5,-146 h11" stroke="#150d24" stroke-width="2.4"/>':''}<g opacity="${o.blink?0:1}"><circle cx="-6.4" cy="-147" r="3" fill="${INK}"/><circle cx="12.4" cy="-147" r="3" fill="${INK}"/><circle cx="-5.4" cy="-148.2" r="1" fill="#fff"/><circle cx="13.4" cy="-148.2" r="1" fill="#fff"/></g>`;
  t+=`<path d="M-17,-149 a9,9 0 0 1 6,-6.6 l-3,12z M3,-149 a9,9 0 0 1 6,-6.6 l-3,12z" fill="#ff4a40" opacity=".55"/>`;
  t+=path('M-17,-160 q7,-5 14,-1 M5,-162 q8,-3 14,3','none',{s:3.2,sc:hair});
  t+=path('M0,-143 q6,4 0,7','none',{s:2,sc:'#a65d40'})+path('M-6,-129 q4,-3 7,0 t8,-1','none',{s:2.4});
  t+='</g></g>';
  return t+lap;
}

/** What the battery backup sees. */
export function xray(): string {const W='#eafcff',b=(d: string,w=4)=>`<path d="${d}" fill="none" stroke="${W}" stroke-width="${w}" stroke-linecap="round"/>`;
  let z='';for(let i=0;i<30;i++){const t=i/30*Math.PI*2,r=i%2?1:1.28;z+=(i?'L':'M')+(Math.sin(t)*52*r).toFixed(1)+','+(-98+Math.cos(t)*100*r).toFixed(1)}
  let s=`<path d="${z}Z" fill="#12233f" stroke="#58e0ff" stroke-width="3" stroke-linejoin="round"/>`;
  s+=b('M-13,-8 L-9,-34 L-7,-58')+b('M13,-8 L9,-34 L7,-58')+b('M-22,-5 h9')+b('M22,-5 h-9')+b('M-11,-60 q11,9 22,0',6)+b('M0,-62 V-112',4);
  for(let i=0;i<5;i++)s+=b(`M${-15+i},${-104+i*8} q15,8 ${30-2*i},0`,2.6);
  s+=b('M-17,-108 L-31,-122 L-38,-138')+b('M17,-108 L31,-122 L39,-138')+b('M-38,-138 l-6,-7 m6,7 l-1,-10 m1,10 l5,-8',2.4)+b('M39,-138 l6,-7 m-6,7 l1,-10 m-1,10 l-5,-8',2.4);
  s+=`<path d="M-18,-152 Q-18,-176 0,-177 Q18,-176 18,-152 Q17,-140 10,-137 L9,-124 Q0,-120 -9,-124 L-10,-137 Q-17,-140 -18,-152" fill="${W}"/><path d="M-6,-131 v8 M-2,-131 v9 M2,-131 v9 M6,-131 v8 M-1,-143 l-2,5 h5z" stroke="#12233f" stroke-width="1.6" fill="#12233f"/>`;
  s+=`<circle cx="-8" cy="-151" r="8" fill="#12233f" stroke="#ff5547" stroke-width="2.6"/><circle cx="9" cy="-151" r="8" fill="#12233f" stroke="#ff5547" stroke-width="2.6"/><path d="M-3,-112 L5,-112 L4,-105 L8,-74 L1.5,-66 L-5,-74 L-1,-105Z" fill="#2fb5a8"/>`;
  return s}

/** What's left. Glasses, mostly. */
export const ashes = (): string =>
  circ(0, 0, 34, "#120a22", { ry: 8, s: 0 }) + path("M-25,2 Q-19,-8 -8,-7 Q0,-15 9,-7 Q20,-8 25,2 Q0,8 -25,2Z", "#8d82a8", { s: 2.2 }) + path("M-14,1 q4,-3 8,-1 M6,2 q5,-3 10,0", "none", { s: 1.6, sc: "#6a6088" }) +
  `<g transform="translate(1,-10) rotate(-9)">` + path("M-18,-3 L-27,-8 L-25,-1 M18,-3 L29,2", "none", { s: 2.4 }) + circ(-9.5, 0, 7.8, "#fff6ea", { s: 2.6 }) + circ(9.5, 0, 7.8, "#fff6ea", { s: 2.6 }) + path("M-2,-1.5 q2,-2.4 4,0", "none", { s: 2.6 }) +
  `<path d="M-15,-2 a7,7 0 0 1 5,-5 l-3,10z M4,-2 a7,7 0 0 1 5,-5 l-3,10z" fill="#ff4a40" opacity=".55"/></g>`;

/** Also what's left, depending. */
export const slippers = (): string =>
  circ(0, 1, 30, "#150d24", { ry: 5, s: 0, x: 'opacity=".35"' }) +
  path("M-30,-2 q-1,-9 10,-9 q13,0 17,4 q2,6 -3,7 q-13,2 -24,-2", "#7a63c9", { s: 2.4 }) + circ(-6, -9, 3.2, "#f0e6ff", { s: 1.3 }) +
  `<g transform="translate(24,-3) rotate(64)">${path("M-13,4 q-1,-9 10,-9 q13,0 17,4 q2,6 -3,7 q-13,2 -24,-2", "#7a63c9", { s: 2.4 })}${circ(11, -3, 3.2, "#f0e6ff", { s: 1.3 })}</g>`;
