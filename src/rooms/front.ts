// Out front at headquarters. The script. The drawing is in front.art.ts.
import type { Choice, Entry, Room, Step } from "../types";
import { GONE } from "../types";
import { at, path } from "../art/kit";
import { dog, merle } from "../art/cast";
import { draw, fore, light, windscreen } from "./front.art";
import { SIGN, SIGN_BOX, ACROSS, THUMBS, aWordATime, hangSign, takeSign, wearVest } from "./hq";
import { caught, reset, roundabout, spinMel } from "./walkers";

// Merle and the dog, through the windscreen.
const inCab = (id: string, art: string) => `<clipPath id="${id}"><path d="${windscreen}"/></clipPath><g clip-path="url(#${id})">${art}</g>`;
const CAB: [number, number, number, number] = [446, 120, 160, 90];
const tagged = path("M-9,-7 h18 v14 h-18z", "#fff", { s: 1.8 }) + path("M-9,-7 h18 v5 h-18z", "#3f7fd0", { s: 1.2 }) + path("M-5,2 h10 M-5,4.6 h7", "none", { s: 1.1, sc: "#57506e" });
const driver = (o: { talk?: boolean; blink?: boolean }) => inCab("wheel", at(552, 198, merle(o), 0.56));
const shotgun = (o: { pant?: boolean; blink?: boolean; tag?: boolean }) => inCab("seat", at(499, 197, dog(o) + (o.tag ? at(0.5, -37.5, tagged, 0.95, -7) : ""), 0.86));

// ------------------------------------------------------------------ getting in

/** He's the one person he can be sure is in there. */
const signIn: Step[] = [
  ["loretta", "Mel. Is he expecting you?"],
  "You tell her he's been expecting this for six years.",
  ["loretta", "And you don't work here yourself?"],
  "You say no. It doesn't feel like a lie.",
  ["loretta", "That I believe. Are those slippers?"],
  { set: "mel_inside" }, { set: "visitor" }, { set: "sticker_on" }, { give: "sticker" }, { sfx: "unlock" }, { ticket: "signin" },
  "The door clicks. You put on a sticker that says VISITOR, HERE TO SEE: MEL. You take a spare, because they're free.",
];
const sign: Step[] = [
  "There's a blank under HERE TO SEE. The speaker on the wall would like it to be a person.",
  { ask: [
    { say: "Brayden", do: [["loretta", "He's on television. He isn't seeing anybody. It's the lights."], "You cross it out."] },
    { say: "Walt", do: [["loretta", "Walt signed out nine days ago. He's the only one who ever does."], "So it has to be somebody who hasn't. You cross it out."] },
    { say: "The cloud", do: [["loretta", "You and Channel 6."], "You cross it out."] },
    { say: "Mel", do: signIn },
  ] },
];
const noBeep: Entry[] = [
  { seq: [
    [{ sfx: "bad" }, "It's locked. A speaker on the wall clears its throat.", ["loretta", "Badge."]],
    [{ sfx: "bad" }, ["loretta", "No beep, no entry."]],
  ] },
];
const intercom: Choice[] = [
  { say: "I work here.", if: "!visitor", do: [["loretta", "Then you've got a badge, and it beeps."], "Yours is at home, in the envelope it came in."] },
  { say: "I'm here to fix the internet.", if: "!visitor", do: [["loretta", "So's everybody in that line. They came in early for it."]] },
  { say: "I'm Mel.", if: "!visitor", do: [
    { set: "mel_inside" },
    ["loretta", "No, you're not. Mel's inside."],
    ["loretta", "He signed in nine years ago, and he hasn't signed out."],
    "You remember that. It was orientation. There was a sandwich, and then you went home.",
    ["loretta", "I leave a light on for him."],
  ] },
  { say: "How does anybody get in?", if: "!visitor", do: [
    ["loretta", "Staff need a badge. Badges are down."],
    ["loretta", "Visitors sign the book and go wherever they like. They've just got to be here to see somebody."],
  ] },
];

/** Through the front door. Whoever put that sign up doesn't scare you. */
const goIn: Step[] = [
  { check: [{ if: "sign_swing", seq: ["PLEASE USE OTHER DOOR. You hung that. You go right through it. This must be what management feels like.", []] }] },
  { go: "lobby", x: 118 },
];

// ------------------------------------------------------------------- the truck

const brake: Step[] = [
  ["merle", "You want my foot on the brake. I'm parked."],
  "You tell him it's so a man will come out and talk to it.",
  ["merle", "Huh."],
  { set: "brake_on" }, { sfx: "clunk" }, { ticket: "brake" },
  "Two red lights come on. The dog puts a paw on Merle's boot, to help.",
];
const THERMOS: Entry[] = [{ loop: [
  ["merle", "You go on. I've got a thermos."],
  ["merle", "Dog wants to stay. I can tell."],
].map((l): Step[] => [l as [string, string]]) }];

const front: Room = {
  id: "front",
  name: "Out front",
  width: 1260,
  floor: { x0: 30, x1: 1180, y0: 302, y1: 326 },
  start: { x: 650, y: 314 },
  music: "front",
  view: { signed: "visitor", brake: "brake_on", looped: "looped", worn: "worn", sticker: "sticker_on", signGone: "sign_taken", signSwing: "sign_swing", tagged: "dog_tagged" },
  ways: { in: "swing", right: "swing", back: "truck" },
  survey: "Headquarters, from the front. It's nearly all front.",
  enter: [
    { if: "!hq_seen", do: [
      { set: "hq_seen" },
      "Headquarters. Merle backs in. He likes a place better when he's pointed at the way out.",
      "There's a basement under there, with the computer you wrote the ticket about. You just have to get inside.",
    ] },
  ],
  actors: [
    { id: "merle", box: CAB, frames: { on: driver({}), blink: driver({ blink: true }), talk: driver({ talk: true }) },
      play: (t, s) => ({ frame: s.talking && Math.floor(t / 130) % 2 ? "talk" : t % 5100 > 4940 ? "blink" : "on", x: 0, y: 0 }) },
    { id: "dog", box: CAB, frames: { on: shotgun({}), pant: shotgun({ pant: true }), blink: shotgun({ blink: true }), onT: shotgun({ tag: true }), pantT: shotgun({ pant: true, tag: true }), blinkT: shotgun({ blink: true, tag: true }) },
      play: (t, s) => ({ frame: (s.still ? "on" : t % 3300 > 3180 ? "blink" : t % 7000 > 3600 && Math.floor(t / 210) % 2 ? "pant" : "on") + (s.view.tagged ? "T" : ""), x: 0, y: 0 }) },
    ...roundabout(690, 272, true),
    { id: "doorsign", box: SIGN_BOX, frames: { on: SIGN },
      play: (_t, s) => (s.view.signSwing ? { frame: "on", x: 850, y: 128 } : s.view.signGone ? { frame: "on", x: GONE, y: 0 } : { frame: "on", x: 690, y: 132 }) },
  ],
  things: {
    sky: {
      name: "sky", also: ["morning", "hills", "sun"],
      look: "It's still a beautiful morning. It's getting a little smug about it.",
      use: "You wave at the sky. Somebody in line waves back.",
      talk: "You ask the sky if it's seen the cloud. It's got one right there.",
      lick: "Fresh air, with a hint of news van.",
    },
    cloud: {
      name: "actual cloud", also: ["real cloud", "white cloud"],
      look: "It's the same cloud as this morning. It beat you here, and it didn't need a ride.",
      use: "You reach for it. You're eleven miles closer to work, and no closer to that.",
      talk: "You ask it how it stays up. It's made of water, and it has no managers.",
      lick: "You lick the air in its direction. Humid.",
    },
    van: {
      name: "news van", also: ["channel 6", "van", "dish", "weather van"], stand: 176, hand: "Look in",
      look: "Channel 6 Weather. One van, one dish, one person. She drove.",
      use: "You look in the window. There's an umbrella, and another umbrella. She came ready for exactly one kind of cloud.",
      talk: "You say hello to the van. It's busy. It's sending a man in a suit to everybody with rabbit ears.",
      lick: "Car wax, and a slight chance of rain.",
      with: { ticket: "You hold the ticket up to the van. It's got the whole county's attention, and no eyes." },
    },
    steel: {
      name: "steel cloud", also: ["sculpture", "fountain", "logo", "statue", "the cloud"], stand: 300,
      look: "The company logo, two stories tall, in steel. It's a fountain. It used to rain. It stopped at 6:47.",
      use: "You push it. It's the most solid thing this company's ever made.",
      talk: "You tell THE CLOUD it's down. It takes it well. It's steel.",
      lick: "Cold, with a finish of nickels.",
      with: { ticket: "You hold up the ticket. 'What if Walt goes on vacation?' The steel cloud hangs there, being the answer." },
    },
    bolt: {
      name: "lightning bolt", also: ["lightning", "bolt", "bulbs", "wire"], stand: 300, hand: "Touch",
      look: "A steel lightning bolt, with light bulbs. One wire's come loose. The other wires have backed away from it.",
      use: [{ do: [{ scene: "bolt" }, { die: "bolt" }] }],
      talk: "You ask it if it's on. It hums. That isn't a no.",
      lick: [{ do: [{ scene: "bolt" }, { die: "bolt" }] }],
    },
    basin: {
      name: "fountain basin", also: ["basin", "coins", "pool"], stand: 230, hand: "Take one",
      look: "Coins, at the bottom of a dry fountain. Most of them are wishes about the wifi.",
      use: "You pick up a coin, and put it back. Every one of these is somebody's support ticket.",
      talk: "You make a wish. You haven't got a coin on you, so it's more of a request.",
      lick: "Dry stone, and a hundred different pockets.",
    },
    plaque: {
      name: "plaque", also: ["brass plaque"], stand: 360,
      look: "THE CLOUD. Steel and water. A gift from the company to the company.",
      use: "You polish it with your sleeve. The last three names come up underneath.",
      talk: "You read it out loud. Somebody in line claps.",
      lick: "Brass, and a little self-regard.",
    },
    building: {
      name: "headquarters", also: ["building", "cumulonimbus", "wall", "hq"],
      look: "Headquarters. They sell the cloud, and upstairs there isn't a single window you could see it from.",
      use: "You push on the building. One of you moves an inch. It's you.",
      talk: "You call up to it. There's no window for it to come to.",
      lick: "Concrete. You can taste the budget.",
    },
    revolving: {
      name: "revolving door", also: ["brass door", "round door"], stand: 690, hand: "Push",
      look: [
        { if: "looped", say: "It's still going. Suit, red jacket, suit, red jacket. They haven't noticed it's the same door." },
        "A revolving door, brass and glass. Somebody's looked after it. It's the only thing out here that shines.",
      ],
      use: [
        { if: "looped", do: [{ scene: "caught" }, { die: "cycle" }] },
        { do: [{ set: "oiled" }, { scene: "spin" }, { check: [{ seq: [
          "In, around, and out. You're outside again. That was the whole tour.",
          "In, around, and out. Once it's moving, it doesn't let go of you until it's back where it started.",
        ] }] }] },
      ],
      talk: "You ask it what's going around. It moves a little, all by itself.",
      lick: "Brass polish, nine days old. Whoever did it must be away.",
      with: { sign: "You could put the sign back where it was. You've got a better idea, or you're about to." },
    },
    doorsign: {
      name: "laminated sign", also: ["sign", "door sign", "please use other door"], if: { any: ["!sign_taken", "sign_swing"] }, stand: 752, hand: "Take",
      look: [
        { if: "looped", say: "PLEASE USE OTHER DOOR. They did. They're still using it." },
        { if: "sign_swing", say: "PLEASE USE OTHER DOOR. It's hanging crooked. It's still in charge." },
        "PLEASE USE OTHER DOOR. It's laminated, so it's the law.",
      ],
      use: [{ if: "sign_swing", say: "You leave it up. It's the first sign around here that's told anybody what to do." }, { do: [{ check: takeSign }] }],
      talk: "You ask it why. It just says PLEASE again.",
      lick: "Plastic. It's sealed on all four sides. Nothing's getting in, and that includes you.",
    },
    swing: {
      name: "front door", also: ["other door", "swinging door", "glass door", "doors", "door", "lobby", "entrance"], stand: 850, hand: [{ if: "visitor", say: "Go in" }, { say: "Open" }],
      look: [
        { if: "looped", say: "The other door. It isn't getting much use." },
        { if: "trip_door", say: "The other door. It swings, and it's wide enough for two people to meet in. You've watched them do it." },
        "The other door. It swings, it's wide, and forty people would love to come through it.",
      ],
      use: [{ if: "visitor", do: goIn }, { do: [{ check: noBeep }] }],
      talk: "You knock. It's glass. Forty people watch you do it.",
      lick: "Glass cleaner, and everybody's forehead.",
      with: { sign: [{ do: hangSign }] },
    },
    intercom: {
      name: "intercom", also: ["speaker", "button", "loretta", "front desk"], stand: 904, person: true, hand: "Press",
      look: "An intercom with a little camera over it. There's somebody at the other end, and she isn't in a hurry.",
      use: [{ if: "visitor", do: [["loretta", "It's open. You're a visitor. Come in and visit."]] }, { seq: [[["loretta", "Front desk."]], [["loretta", "Still the front desk."]]] }],
      talk: [{ if: "visitor", do: [["loretta", "It's open. You're a visitor. Come in and visit."]] }, { seq: [[["loretta", "Front desk."]], [["loretta", "Still the front desk."]]] }],
      topics: intercom,
      with: {
        ticket: [{ do: [["loretta", "Hold it up to the camera. 'Opened by: Mel.'"], { set: "mel_inside" }, ["loretta", "That's Mel's. He's inside. You can take it up to him, if you're here to see him."]] }],
        sticker: [{ do: [["loretta", "That's mine. I know what it says."]] }],
        "*": [{ if: "visitor", do: [["loretta", "I can see that. I can see the door, too. It's open."]] }, { do: [["loretta", "I can see that. Does it beep?"]] }],
      },
      lick: [{ do: [["loretta", "I can see you."]] }],
    },
    clipboard: {
      name: "visitors' book", also: ["clipboard", "book", "visitor book", "visitors book", "pen", "sign in"], stand: 946, hand: "Sign",
      look: [
        { if: "visitor", say: "You've signed in. Under HERE TO SEE, it says MEL. It's good to have it in writing." },
        { seq: [
          "The visitors' book. There are two columns, NAME and HERE TO SEE. One person's been in today. Under HERE TO SEE, she put THE CLOUD.",
          [{ set: "mel_inside" }, "You turn back nine years, to your orientation. There's your name, under IN. There's nothing under OUT."],
        ] },
      ],
      use: [{ if: "visitor", say: "You've signed in. You could sign out, but you've seen what happens to people who start doing that." }, { do: sign }],
      talk: "You ask it who's in there. It's got the best memory in the company, and it's made of paper.",
      lick: "Ballpoint. Somebody's chewed this pen, and they were worried.",
      with: { ticket: "You clip the ticket to it, look at it, and take it back. It's not here to see anybody." },
    },
    stickers: {
      name: "visitor stickers", also: ["stickers", "roll"], stand: 962, hand: "Take one",
      look: "A roll of stickers that say VISITOR. Nobody who works here is allowed to touch them.",
      use: [
        { if: "!visitor", do: [["loretta", "Sign the book first."]] },
        { if: "!dog_tagged", say: "You've got one on, and one for a friend." },
        "You've already brought a dog. She'll start asking questions.",
      ],
      talk: "You ask a sticker how it likes it here. It's just visiting.",
      lick: "Glue. For a second there, your tongue's a visitor.",
    },
    reader: {
      name: "badge reader", also: ["reader", "scanner"], stand: 1000, hand: "Swipe",
      look: "A badge reader. It's asking the cloud who everybody is. That's a lot to ask on a Tuesday.",
      use: [{ do: [{ sfx: "think" }, { check: [{ loop: [
        "You hold up your hand, hopefully. It has a think about your hand.",
        "You hold up your mug. A man behind you says that's a good idea, and looks for his.",
      ] }] }] }],
      talk: "You tell it your name. It's been told a lot of names today.",
      lick: "It doesn't beep. It does think about it.",
    },
    line: {
      name: "employees", also: ["line", "people", "staff", "queue", "crowd", "badges"], stand: 1000, person: true, hand: "Cut in",
      look: "Forty people with badges. They're waiting for the reader to come back, so they can go in and find out why it's down.",
      use: "You step in front. Forty people decide you must know something. You get to the reader and remember you haven't got a badge.",
      talk: [{ seq: [[["line", "Morning! Any minute now."]], [["line", "Any minute now."]]] }],
      topics: [
        { say: "Why don't you sign in as visitors?", do: [["line", "We can't be visitors. We work here."]] },
        { say: "How long have you been out here?", do: [["line", "Since 6:47. I've met two people I've worked with for years."]] },
        { say: "Do you know who I am?", do: ["They all take a good look.", ["line", "Are you new?"]] },
        { say: "What's going on with that door?", if: "looped", do: [["line", "He came out. Then he went in. Then he came out."], ["line", "He's very hands-on."]] },
      ],
      with: {
        ticket: [{ do: [["line", "Ooh. Does that beep?"]] }],
        sticker: [{ do: [["line", "I couldn't. What would I put down for my hours?"]] }],
        sign: "Everybody reads it. Everybody looks around for another door. You've made it worse.",
        vest: "Forty people put their hands in their pockets.",
        "*": [{ do: [["line", "Is that how we're getting in now?"]] }],
      },
      lick: "You lick somebody's badge. That doesn't beep, either.",
    },
    days: {
      name: "incident sign", also: ["days since last incident", "days sign"], stand: 1060,
      look: "DAYS SINCE LAST INCIDENT. The number's on a screen, and the screen's down. It's never been so accurate.",
      use: "You reach up and dust it off. There's no number under the dust, either.",
      talk: "You ask it how many. It'd rather not start counting again.",
      lick: "Paint, and optimism.",
    },
    truck: {
      name: "truck", also: ["merles truck", "pickup", "tail lights", "taillights", "brake lights"], stand: 632, hand: "Get in",
      look: [
        { if: "brake_on", say: "Merle's truck, backed up to the glass. The tail lights are on. You can see them all over the building." },
        { do: [{ set: "tail_seen" }, "Merle backed it right up to the glass. The tail lights are nearly inside. They'd be red, if he had anything to stop."] },
      ],
      use: [{ if: "!visitor", do: [["merle", "Forget something?"], "You say no. You stand there for a second, to make sure."] }, { do: [{ check: THERMOS }] }],
      talk: [{ do: [["merle", "You talking to the truck again?"], "You are."] }],
      lick: "Rust, cedar, dog. It's good to have something familiar.",
    },
    merle: {
      name: "Merle", also: ["driver", "farmer"], stand: 632, person: true, hand: "Wave at",
      look: [
        { if: "brake_on", say: "Merle, with his foot on the brake. He hasn't asked how long." },
        "Merle, behind the wheel, with a thermos. He looks like a man who's waited for bigger things than this.",
      ],
      use: "You wave. He lifts one finger off the wheel. Around here, that's a hug.",
      talk: [{ seq: [[["merle", "I'll wait. Got no place to be, and here I am."]], [["merle", "How's it going in there, IT?"]]] }],
      topics: [
        { say: "Could you put your foot on the brake?", if: ["red_rule", "!brake_on", { any: ["tail_seen", "trip_parrot", "wall_dark"] }], do: brake },
        { say: "This might take a while.", do: [["merle", "Fence posts take a while. This is sitting."]] },
        { say: "Have you been here before?", do: [["merle", "Put up the fence out back. They wanted it to look like there wasn't one."]] },
        { say: "Walt works in the basement here.", if: "postcard_seen", do: [["merle", "He told me. Said it like it was good news."]] },
        { say: "How's your foot?", if: ["brake_on", "!looped"], do: [["merle", "Dog's got the hard part."]] },
        { say: "Did that fella come out to see you?", if: "looped", do: [["merle", "Every few seconds. Always waves."]] },
      ],
      with: {
        ticket: [{ do: [["merle", "Still got that, huh. Good."]] }],
        sticker: [{ do: [["merle", "I'm not visiting. I'm parked."]] }],
        vest: [{ do: [["merle", "I've got one. Mine has pockets."]] }],
        "*": [{ do: [["merle", "Looks like yours, IT."]] }],
      },
      lick: "Merle rolls the window up, slowly, and keeps looking at you while he does it.",
    },
    dog: {
      name: "dog", also: ["puppy", "merles dog", "good dog"], stand: 452, hand: "Pet",
      look: [
        { if: "dog_tagged", say: "The dog's name is Visitor. It's having a very big day." },
        "The dog's watching the line. It could have all forty of them petting it in about four seconds.",
      ],
      use: "You pet the dog. Behind you, forty people quietly form a second line.",
      talk: [{ if: "dog_tagged", say: "You say, 'Hi, Visitor.' The dog looks at you like you've finally read its file." }, "You tell the dog you'll be right back. It believes you. It's a lot of pressure."],
      lick: "It's a tie.",
      with: {
        sticker: [{ do: [
          { lose: "sticker" }, { set: "dog_tagged" }, { sfx: "paper" }, { ticket: "dog" },
          "You put the spare sticker on the dog. VISITOR.",
          ["merle", "Visitor. Huh."],
          ["merle", "He never said."],
        ] }],
        "*": "The dog smells it, thinks about it, and gives it back a little wetter.",
      },
    },
    brayden: {
      name: "Brayden", also: ["vp", "man in the door"], if: "looped", stand: 600, person: true, hand: "Wave at",
      look: "Brayden, going by. He looks like a man arriving. He's looked like that for a while.",
      use: "You wave. He waves back, from behind, and then from in front.",
      talk: "He points at somebody in the line and says 'love that.' By the time they look behind them, he's indoors.",
      with: { ticket: [{ do: aWordATime }], "*": THUMBS },
      lick: "You lick the glass as he goes by. He gives you a thumbs up.",
    },
    gail: {
      name: "Gail", also: ["reporter", "camera"], if: "looped", stand: 600, person: true, hand: "Wave at",
      look: "Gail, going by, with the light on. She's got him exactly where she wants him, and then she's got the parking lot.",
      use: "You wave. She gets a very nice shot of it.",
      talk: [{ do: [["gail", "I'm going to"], "She goes around.", ["gail", "need a longer cord."]] }],
      with: { ticket: [{ do: aWordATime }], "*": ACROSS },
      lick: "You lick the glass as she goes by. That's going out live.",
    },
    road: {
      name: "front walk", also: ["ground", "paving", "sidewalk"],
      look: "The front walk. It's wide enough to cut a ribbon on, and they have.",
      use: "You stand on it. You're getting good at that.",
      talk: "You stamp on it twice. If there's a basement down there, it doesn't stamp back.",
      lick: "Clean. Somebody washed it yesterday, for a better day than this.",
    },
  },
  scenes: {
    async bolt(s) {
      const { x, y } = s.melAt(), box: [number, number, number, number] = [-90, -238, 180, 250];
      // Every hair he's got, and a few he'd given up on.
      const up = path("M-22,-150 Q-27,-158 -25,-164 L-50,-168 L-28,-174 L-47,-194 L-21,-185 L-27,-212 L-9,-190 L-3,-222 L6,-191 L25,-214 L20,-186 L47,-196 L27,-174 L51,-169 L25,-163 Q27,-157 22,-150 Q20,-160 12,-163 Q4,-159 -3,-164 Q-12,-159 -22,-150Z", "#5a3320", { s: 2.6 });
      const soot = `<g fill="#1d1530" opacity=".5"><ellipse cx="-15" cy="-137" rx="6" ry="4"/><ellipse cx="16" cy="-133" rx="5" ry="3.4"/><ellipse cx="3" cy="-104" rx="9" ry="6"/><ellipse cx="-14" cy="-78" rx="6" ry="8"/></g>`;
      const him = await s.art(at(0, 0, s.mel("reach"), 0.92), box);
      const done = await s.art(at(0, 0, s.mel() + up + soot, 0.92), box);
      s.hideMel(true);
      s.flipMel(false);
      s.sfx("zap");
      s.over((c, ms) => {
        const on = ms < 950, j = on ? Math.sin(ms / 11) * 4 : 0;
        c.drawImage(on ? him : done, x + box[0] + j, y + box[1], box[2], box[3]);
        c.lineJoin = c.lineCap = "round";
        if (on) {
          // One flash, and then it fades. It's a joke, not a strobe.
          c.fillStyle = `rgba(255,246,200,${Math.max(0, 0.8 - ms / 700)})`;
          c.fillRect(0, 0, 1260, 360);
          for (const [w, ink] of [[7, "#150d24"], [3.6, "#ffe27a"]] as const) {
            c.strokeStyle = ink;
            c.lineWidth = w;
            for (let i = 0; i < 3; i++) {
              c.beginPath();
              for (let k = 0; k <= 5; k++) c.lineTo(x + 50 - k * 12 + Math.sin(ms / 40 + k * 9 + i * 4) * 9, y - 92 - k * 9 + Math.cos(ms / 33 + k * 5 + i) * 10);
              c.stroke();
            }
          }
          return;
        }
        for (let i = 0; i < 3; i++) {
          const a = ((ms - 950) / 1100 + i / 3) % 1;
          c.strokeStyle = `rgba(255,255,255,${0.7 * (1 - a)})`;
          c.lineWidth = 3;
          c.beginPath();
          for (let k = 0; k < 8; k++) c.lineTo(x - 18 + i * 18 + Math.sin(k * 0.9 + a * 5 + i) * 4, y - 196 - a * 26 - k * 3);
          c.stroke();
        }
      });
      await s.wait(s.still ? 1500 : 2300);
    },
    vest: wearVest,
    spin: (s) => spinMel(s, 690),
    caught: (s) => caught(s, 690),
  },
  reset,
  draw, light, fore,
};

export default front;
