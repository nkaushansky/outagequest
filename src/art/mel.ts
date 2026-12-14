// Mel. The webcam stops at the belt, and so did he.
// Feet are at (0, 0). About 195 units tall before scaling.
import { INK, circ, mug, path } from "./kit";

export interface MelPose {
  pose?: "phone" | "reach";
  /** 0..1 through the walk cycle. */
  walk?: number;
  blink?: boolean;
  /** Wearing the hoodie. */
  worn?: boolean;
}

/** The frames the engine plays. Adding one here is all it takes. */
export const MEL_FRAMES: Record<string, MelPose> = {
  idle: {}, blink: { blink: true }, phone: { pose: "phone" }, reach: { pose: "reach" },
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => ["walk" + i, { walk: i / 8 }])),
};

export const mel = (o: MelPose = {}): string => body(o);

function body(o: MelPose): string {
  const skin='#f2b58c',skd='#d88d68',hair='#5a3320';
  let t='';
  // shadow
  t+=`<ellipse cx="2" cy="1" rx="34" ry="7" fill="#150d24" opacity=".45"/>`;
  // posable pajama legs + slippers
  const leg=(x: number,ang: number,lift: number,dark: boolean)=>`<g transform="translate(${x},${-60-lift}) rotate(${ang})">`+path('M-9.5,-4 L-10,52 Q0,57 10,52 L9.5,-4Z','url(#plaid)',{s:2.6})+(dark?'<path d="M-9.5,-4 L-10,52 Q0,57 10,52 L9.5,-4Z" fill="#2a0d2a" opacity=".3"/>':'')+path('M-13,59 q-1,-9 10,-9 q13,0 17,4 q2,6 -3,7 q-13,2 -24,-2','#7a63c9',{s:2.4})+circ(11,52,3.2,'#f0e6ff',{s:1.3})+`</g>`;
  const w=o.walk==null?null:o.walk*Math.PI*2, A=w==null?0:Math.sin(w)*24;
  t+=leg(9,w==null?-2:-A,w==null?0:Math.max(0,-Math.cos(w))*5,true)+leg(-9,w==null?3:A,w==null?0:Math.max(0,Math.cos(w))*5,false);
  t+=`<g transform="translate(0,${w==null?0:-Math.abs(Math.cos(w))*3})">`;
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
    t+=path('M-10,-95 v15 M12,-95 v15','none',{s:3.4})+path('M-10,-95 v14 M12,-95 v14','none',{s:1.5,sc:'#fff6ea'});
    t+='<path d="M-21,-82 v-8 l3,3 h5 l3,-3 v8 q-5,5 -11,0z" fill="#ffd166"/><circle cx="-18" cy="-84" r=".9" fill="#150d24"/><circle cx="-13" cy="-84" r=".9" fill="#150d24"/>';
  }
  t+=path('M-20,-106 Q-34,-96 -35,-78 Q-33,-70 -26,-72 Q-22,-84 -14,-92',SL,{s:2.6})+path('M-35,-78 q-3,9 5,10 q7,0 6,-7','#f2b58c',{s:2.2});
  t+=`<g transform="translate(-40,-66) rotate(-6)">${mug(4,4,'#ffd166',1.05,'<path d="M-2,-7 l1.6,-2 3,0 1.4,2 -3,4z" fill="#d8413a"/>')}</g>`;
  t+=path('M-36,-76 q8,3 10,7','none',{s:2.2});
  if(o.pose==='reach'){
  t+=path('M16,-109 Q30,-109 42,-99 L59,-93 L57,-82 L40,-85 Q26,-88 14,-93',SR,{s:2.6})+path('M58,-94 q10,-1 13,4 q2,6 -6,8 q-7,1 -9,-2','#f2b58c',{s:2.2});
  } else if(o.pose==='phone'){
  t+=path('M18,-107 Q33,-104 37,-118 L43,-133 Q37,-139 31,-135 L25,-120 Q20,-122 14,-112',SR,{s:2.6})+path('M31,-134 q-2,-10 5,-11 q9,0 8,10 q-6,5 -13,1','#f2b58c',{s:2.2});
  t+=`<g transform="rotate(14 42 -152)"><rect x="33" y="-166" width="15" height="25" rx="2.5" fill="#1d1530" stroke="${INK}" stroke-width="2"/><rect x="35" y="-163" width="11" height="18" fill="#ff5a4d"/><path d="M38,-157 l5,5 m0,-5 l-5,5" stroke="#fff" stroke-width="1.6"/></g>`;
  } else t+=path('M18,-107 Q32,-100 34,-82 L33,-70 Q27,-66 22,-71 L22,-84',SR,{s:2.6})+path('M22,-72 q-1,10 6,10 q7,0 6,-10','#f2b58c',{s:2.2});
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
  return t;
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
  circ(0, 0, 34, "#120a22", { ry: 8, s: 0 }) + circ(0, -3, 22, "#8d82a8", { ry: 5, s: 0 }) +
  circ(-10, -11, 8.5, "#fff6ea", { s: 2.6 }) + circ(10, -11, 8.5, "#fff6ea", { s: 2.6 });

/** Also what's left, depending. */
export const slippers = (): string =>
  circ(0, 1, 30, "#150d24", { ry: 5, s: 0, x: 'opacity=".35"' }) +
  path("M-30,-2 q-1,-9 10,-9 q13,0 17,4 q2,6 -3,7 q-13,2 -24,-2", "#7a63c9", { s: 2.4 }) + circ(-6, -9, 3.2, "#f0e6ff", { s: 1.3 }) +
  `<g transform="translate(24,-3) rotate(64)">${path("M-13,4 q-1,-9 10,-9 q13,0 17,4 q2,6 -3,7 q-13,2 -24,-2", "#7a63c9", { s: 2.4 })}${circ(11, -3, 3.2, "#f0e6ff", { s: 1.3 })}</g>`;
