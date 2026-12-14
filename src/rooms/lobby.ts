// The lobby. The script. The drawing is in lobby.art.ts, and the people who
// walk around in it are in walkers.ts.
import type { Actor, Box, Choice, Entry, Room, Stage, Step } from "../types";
import { GONE } from "../types";
import { INK, at, circ, path, rect, text } from "../art/kit";
import { onAir } from "../art/cast";
import { loretta } from "../art/staff";
import { buzzing, draw, fore, light, peeking, podium } from "./lobby.art";
import { SIGN, SIGN_BOX, ACROSS, THUMBS, aWordATime, hangSign, takeSign, wearVest } from "./hq";
import { MARK, PODIUM, Trip, caught, cue, door, lap, marks, onMarks, reset, roundabout, slack, spinMel } from "./walkers";

const REVOLVING = { x: 240, y: 272 };
/** Where Gail stands to reach the socket. */
const SOCKET = 529;

// --------------------------------------------------------------- on television

const glass = (inner: string) => `<clipPath id="glass"><rect width="80" height="60" rx="5"/></clipPath><g clip-path="url(#glass)">${inner}</g>`;
const standby = glass(rect(0, 0, 80, 60, "#3c6fb8", { s: 0 }) + circ(40, 23, 12, "#ffd166", { s: 2.4 }) + circ(35.6, 21, 1.8, INK, { s: 0 }) + circ(44.4, 21, 1.8, INK, { s: 0 }) + path("M34,26 q6,5 12,0", "none", { s: 2 }) +
  rect(0, 42, 80, 18, "#b3202c", { s: 0 }) + text("BACK SOON", 40, 55, 11, "#fff", { align: "middle" }));
const insideOut = (sky: boolean) => glass(
  (sky ? rect(0, 0, 80, 60, "#8fd0ea", { s: 0 }) + rect(0, 44, 80, 16, "#d8c9a8", { s: 0 }) + circ(22, 18, 8, "#fff", { s: 0 }) + circ(32, 15, 9, "#fff", { s: 0 }) + circ(42, 19, 7, "#fff", { s: 0 })
    : rect(0, 0, 80, 60, "#7a6fa8", { s: 0 }) + rect(0, 44, 80, 16, "#a89fc8", { s: 0 }) + rect(8, 30, 34, 14, "#3b3169", { s: 1.6 }) + circ(60, 16, 8, "#fffaf0", { s: 1.6 }) + path("M60,16 v-5 M60,16 h-4", "none", { s: 1.6 })) +
  path("M8,0 V60 M72,0 V60", "none", { s: 6, sc: "#c98a2c" }));
const SCREENS: Record<string, string> = {
  a: onAir(), b: onAir({ talk: true }), c: onAir({ blink: true }), soon: standby, in: insideOut(false), out: insideOut(true),
  // And friend.
  a2: onAir({ guest: {} }), b2: onAir({ talk: true, guest: {} }), c2: onAir({ blink: true, guest: {} }),
  a3: onAir({ guest: { worn: true } }), b3: onAir({ talk: true, guest: { worn: true } }), c3: onAir({ blink: true, guest: { worn: true } }),
};
const screen = (id: string, x: number, y: number, w: number, h: number): Actor => ({
  id, box: [0, 0, w, h],
  frames: Object.fromEntries(Object.entries(SCREENS).map(([k, v]) => [k, `<g transform="scale(${w / 80},${h / 60})">${v}</g>`])),
  play: (t, s) => {
    // She's filming him, and he's on the other side of the door from her.
    if (s.view.looped) return { frame: s.still || Math.floor(lap(t) * 2) ? "in" : "out", x, y };
    if (marks.dark) return { frame: "soon", x, y };
    const shot = s.mel.x > 1215 && s.mel.x < 1300 ? (s.view.worn ? "3" : "2") : "";
    return { frame: (s.still ? "a" : t % 3700 > 3560 ? "c" : Math.floor(t / 140) % 5 < 2 ? "b" : "a") + shot, x, y };
  },
});

// --------------------------------------------------------------- pulling the plug

let trip: Trip | null = null;
/** Lights out. Everybody stops where they are for a second. */
function cut(s: Stage, quick: boolean): Trip {
  trip = new Trip(s, quick);
  trip.dark();
  trip.begin();
  s.sfx("off");
  return trip;
}
/** Gail's at the wall. The light's on. Everybody goes back to where they were. */
async function home(s: Stage, quick: boolean, line?: [string, string]): Promise<void> {
  const t = trip!, { gail, brayden } = t.who;
  brayden.gone = brayden.outside = false;
  void s.pan(Math.max(1185, s.melAt().x - 60), quick ? 400 : 800);
  const back = t.walk("brayden", MARK.brayden, MARK.y - 4);
  const her = t.walk("gail", MARK.gail, MARK.y);
  await back;
  brayden.left = true;
  brayden.pose = "open";
  if (line) await t.say(...line);
  // The end of her walk isn't worth waiting for.
  if (gail.leg) await Promise.race([her, s.wait(quick ? 500 : 900)]);
  t.end();
  trip = null;
  // Back to him. He's the one it was all for.
  await s.pan(s.melAt().x, quick ? 350 : 500);
}

/** Back toward wherever the next idea's likely to be. */
async function amble(s: Stage, x: number): Promise<void> {
  s.follow(() => s.melAt().x);
  await s.walkMel(x, 312);
}

/** Out of her way, looking like a man who was already standing there. */
async function aside(s: Stage): Promise<void> {
  await s.walkMel(712, 312);
  s.flipMel(true);
}

/** He goes to see a man about a light. */
async function toLift(s: Stage, quick: boolean): Promise<void> {
  const t = cut(s, quick);
  if (!quick) {
    await s.pan(1250, 800);
    await t.say("brayden", "Is it still on me?");
    await t.say("gail", "Somebody's kicked the cord. Don't move.");
  } else await s.pan(1150, 350);
  const light = cue(), plug = t.plugIn(SOCKET, light.up);
  if (!quick) await s.wait(600);
  void s.pan(1130, 900);
  await t.walk("brayden", 1164);
  t.who.brayden.pose = "open";
  if (!quick) {
    await t.say("brayden", "Ah. There you are. First of all, how are YOU doing?");
    await t.say("dennis", "Hello? Who's there?");
    await t.say("brayden", "Great question.");
  }
  const run = s.walkMel(quick ? 900 : 1040, 314);
  if (!quick) await s.wait(900);
  light.go();
  await Promise.all([plug, run]);
}

/** The doorway at the top of the stairs: where the wall stops, and where he starts. */
const LANDING: Box = [900, 84, 110, 88];

/** Up to see his team. It's an accident. */
async function toStairs(s: Stage, quick: boolean): Promise<void> {
  const t = cut(s, quick), b = t.who.brayden;
  await s.pan(quick ? 1080 : 1250, quick ? 350 : 800);
  if (!quick) await t.say("brayden", "I've lost it. Nobody panic. I'll be with you in a moment.");
  const light = cue(), plug = t.plugIn(SOCKET, light.up);
  s.follow(() => Math.max(985, b.x - 40));
  await t.walk("brayden", 896, 266);
  await t.walk("brayden", 972, 166, t.pace * 0.55, 0.42);
  b.clip = LANDING;
  await t.walk("brayden", 1032, 118, t.pace * 0.45);
  b.gone = true;
  await s.wait(quick ? 150 : 400);
  t.window = true;
  if (!quick) {
    s.sfx("pop");
    await t.say("brayden", "Oh, wow. There are FORTY of you.");
    await t.say("meeting", "Are you the next meeting?");
    await t.say("brayden", "I'd love to be.");
  } else await s.wait(500);
  const run = s.walkMel(1250, 310);
  if (!quick) await s.pan(1130, 900);
  light.go();
  await Promise.all([plug, run]);
  t.window = false;
  b.gone = false;
  await t.walk("brayden", 972, 166, t.pace * 0.6);
  b.clip = null;
  await t.walk("brayden", 896, 266, t.pace * 0.7, 1);
}

/** Nothing to go to. So he doesn't. */
async function parrot(s: Stage, quick: boolean): Promise<void> {
  if (!quick) {
    await s.pan(1290, 900);
    await s.say(["brayden", "And that's why, here at Cumulonimbus, we believe in transp"]);
  }
  const t = cut(s, quick);
  t.who.brayden.pose = "peace";
  if (!quick) {
    await s.wait(1100);
    await t.say("gail", "Sir?");
  } else void s.pan(1290, 400);
  const light = cue(), plug = t.plugIn(SOCKET, light.up);
  await s.walkMel(1280, 312);
  for (let i = 0; i < 2; i++) {
    s.pose("up", 300);
    await s.wait(450);
  }
  s.pose("up", 1600);
  if (!quick) await s.say("You wave a hand in front of him. It's like somebody put a cloth over the cage.");
  light.go();
  await plug;
  t.who.brayden.pose = "";
}

/** Out the plain door, and back in it. */
async function toTruck(s: Stage, quick: boolean): Promise<void> {
  const t = cut(s, quick), { brayden: b, gail: g } = t.who;
  void aside(s);
  if (!quick) {
    await s.pan(1250, 800);
    await t.say("brayden", "Ah. They've moved outside.");
  }
  const light = cue(), plug = t.plugIn(SOCKET, light.up, t.pace * 1.35);
  if (!quick) await s.wait(500);
  s.follow(() => Math.max(250, b.x - 50));
  await t.walk("brayden", 96, 290, t.pace * 1.35);
  s.sfx("whoosh");
  b.outside = true;
  b.scale = 0.84;
  await t.walk("brayden", 360, 262);
  b.left = false;
  b.pose = "open";
  if (!quick) {
    await t.say("brayden", "Thank you for coming all this way.");
    await t.say("merle", "He talking to me?");
  }
  light.go();
  await plug;
  // Red light, coming this way. He turns around. It's the door that matters, so get all of it in.
  s.follow(() => 168);
  const out = t.walk("gail", 178, 292);
  if (!quick) await s.wait(700);
  b.pose = "";
  await t.walk("brayden", 112, 264);
  await out;
  g.left = true;
  b.outside = false;
  b.scale = 1;
  await t.walk("brayden", 104, 290);
  b.left = false;
  b.pose = "open";
  if (!quick) await s.wait(500);
  void s.walkMel(1404, 306);
  // He walks, and she walks backwards. She's done the marathon like that.
  const her = t.walk("gail", 1164, MARK.y, t.pace * 1.5);
  g.left = true;
  s.follow(() => Math.min(1290, b.x + 60));
  const him = t.walk("brayden", 1256, MARK.y - 4, t.pace * 1.5);
  await her;
  g.left = false;
  await him;
  s.flipMel(true);
  s.pose("up", 4000);
  if (!quick) {
    b.pose = "open";
    await s.pan(1290, 250);
    await t.say("brayden", "And here's one of my people now!");
    s.flipMel(false);
    s.pose("", 0);
  }
}

/** He does what the sign says. */
async function toDoor(s: Stage): Promise<void> {
  const t = cut(s, false), { brayden: b, gail: g } = t.who;
  void aside(s);
  await s.pan(1250, 800);
  await t.say("brayden", "Ah. They've moved outside again.");
  const light = cue(), plug = t.plugIn(SOCKET, light.up, t.pace * 1.35);
  await s.wait(500);
  s.follow(() => Math.max(230, b.x - 50));
  await t.walk("brayden", 178, 292, t.pace * 1.35);
  b.left = true;
  s.follow(() => 230);
  await s.wait(700);
  await t.say("brayden", "'Please use other door.' Of course. Thank you.");
  await t.walk("brayden", REVOLVING.x, 292);
  if (!s.still) {
    door.since = performance.now();
    door.in.brayden = 0;
  }
  b.gone = true;
  s.sfx("whoosh");
  light.go();
  await plug;
  // She goes in when he's on the far side. She always goes in when he's on the far side.
  await t.walk("gail", REVOLVING.x + 62, 292);
  if (s.still) {
    g.gone = true;
    s.set("tied", true);
    return;
  }
  for (;;) {
    const p = lap(performance.now());
    if (p > 0.46 && p < 0.56) break;
    await s.wait(16);
  }
  await t.say("gail", "Sir? It's back on. Sir.");
  for (;;) {
    const p = lap(performance.now());
    if (p > 0.47 && p < 0.54) break;
    await s.wait(16);
  }
  door.in.gail = 0.5;
  g.gone = true;
  s.set("tied", true);
  s.sfx("whoosh");
  // Let them have a couple of laps.
  await s.wait(5600);
}

const pull: Step[] = [{ set: "unplugged" }, { set: "red_rule" }];
const plugged: Step = { clear: "unplugged" };
const unplug: Entry[] = [
  { if: "looped", say: "You leave it plugged in. If that light goes off now, somebody might stop and think." },
  { if: ["!alarm_off", "!trip_lift"], do: [
    ...pull, { set: "trip_lift" }, { scene: "lift" }, plugged, { scene: "liftHome" }, { ticket: "unplug" },
    "He went straight to the nearest red light and asked it how it was doing. You got as far as the ficus.",
  ] },
  { if: "!alarm_off", do: [
    ...pull, { scene: "liftAgain" }, plugged, { scene: "homeAgain" },
    { check: [{ loop: [
      "He's back from the elevator before you're past the stairs. It's just too close.",
      "The elevator again. As long as that light's on, he's got somewhere nearby to be sincere.",
      "Elevator, speech, home. He's got it down to a few seconds.",
    ] }] },
  ] },
  { if: ["!wall_dark", "!trip_up"], do: [
    ...pull, { set: "trip_up" }, { scene: "stairs" }, plugged, { scene: "stairsHome" },
    "He finally went up to see his team, and he did it by mistake. You got as far as the podium, so you're on television, too.",
    { scene: "toStairs" },
  ] },
  { if: "!wall_dark", do: [
    ...pull, { scene: "stairsAgain" }, plugged, { scene: "homeAgain" },
    { check: [{ loop: [
      "Up, forty red lights, and down again. You got to the podium. It's further than the elevator, and it isn't far enough.",
      "He takes the stairs like a man who's glad to have been asked.",
    ] }] }, { scene: "toStairs" },
  ] },
  { if: ["!brake_on", "!trip_parrot"], do: [
    ...pull, { set: "trip_parrot" }, { scene: "parrot" }, plugged, { scene: "parrotHome" },
    "No red light, so he stayed where he was. That's in front of the door. He's got to have somewhere to go.",
    { scene: "toDesk" },
  ] },
  { if: "!brake_on", do: [
    ...pull, { scene: "parrotAgain" }, plugged, { scene: "homeAgain" },
    { check: [{ loop: [
      "He turned off like a lamp, right where he was. You need a red light, and it needs to be a long way from here.",
      "He stood in front of the door with his eyes shut, smiling. He's even in the way when he's off.",
    ] }] }, { scene: "toDesk" },
  ] },
  { if: ["!sign_swing", "!trip_door"], do: [
    ...pull, { set: "trip_door" }, { scene: "truck" }, plugged, { scene: "truckHome" },
    { check: [
      { if: "has:key", say: "You had the key halfway out of your pocket. You wave with the other hand. Gail tilts up, to about the tie. You owe her one." },
      "You had your hand on the knob. You wave with it instead. Gail tilts up, to about the tie. You owe her one.",
    ] },
    { scene: "toDesk" },
    ["loretta", "That door's wide enough for two people to be polite in. That's always been the trouble with it."],
  ] },
  { if: "!sign_swing", do: [
    ...pull, { scene: "truckAgain" }, plugged, { scene: "homeAgain" },
    { check: [{ loop: [
      "All the way out to the truck, and all the way back. Then they're in that doorway again. After you. No, after you.",
      "He's out there long enough. It's getting back in that's too easy. That door just lets anybody meet anybody.",
    ] }] }, { scene: "toDesk" },
  ] },
  { do: [
    ...pull, { scene: "around" }, plugged, { set: "looped" }, { clear: "tied" }, { ticket: "loop" }, { scene: "watch" },
    "He's trying to get in to the light. She's trying to get in to him. You wait for them to meet in the middle.",
    "There isn't one.",
  ] },
];

// ----------------------------------------------------------------------- people

const lorettaTopics: Choice[] = [
  { say: "How do I get to the basement?", if: "!looped", do: [
    { set: "goal_seen" },
    ["loretta", "Right there, behind him. He said the spot tested well."],
    ["loretta", "It used to say BASEMENT. Now it says MENT. I've had two people ask me what's in the ment."],
  ] },
  { say: "Could you ask him to move?", if: "!looped", do: [["loretta", "I'm the front desk. He's the back wall."]] },
  { say: "Is there a spare key?", if: "!has:key", do: [
    ["loretta", "It's on the hook. There's a tag. It says ask it."],
    ["loretta", "I've asked it. It's a hook."],
    { set: "hook_asked" },
  ] },
  { say: "Who's all the coffee for?", if: ["cups_seen", "!coffee_asked"], do: [
    { set: "coffee_asked" },
    ["loretta", "Walt. Six-thirty, black, no lid. He's nine days late."],
    ["loretta", "I told them Friday. They said there's no Walt in the system."],
    ["loretta", "I said no. He's UNDER the system."],
  ] },
  { say: "Walt's at the beach.", if: ["postcard_seen", "coffee_asked", "!beach_told"], do: [
    { set: "beach_told" },
    ["loretta", "He WENT?"],
    "She counts the coffees. It doesn't take long, so she does it again.",
    ["loretta", "Thirty-one years I've been telling that man to go to the beach. He could've said."],
  ] },
  { say: "What's the matter with that door?", if: ["oiled", "!looped"], do: [
    { set: "walt_oiled" },
    ["loretta", "Not a thing. Walt oiled it. One push, and it goes till lunch."],
    ["loretta", "Two fellas went in at the same time in March. They each thought the other one was leaving."],
    "You ask if they're OK.",
    ["loretta", "They're fine now."],
  ] },
  { say: "Should we do something about them?", if: "looped", do: [["loretta", "It stops at lunch."]] },
  { say: "How long have you worked here?", do: [["loretta", "Thirty-one years. I've seen four logos."]] },
];

/** You can't get a conversation out of somebody who keeps leaving. */
const notLooped = (c: Choice): Choice => ({ ...c, if: c.if ? ["!looped", c.if] : "!looped" });

const braydenTopics: Choice[] = [
  { say: "Could you move over a little?", do: [
    ["brayden", "I'd love to. I'm live."],
    ["brayden", "The second that light goes off, I'm straight back upstairs to my team."],
    "He says it to the light.",
  ] },
  { say: "There's a door behind you.", do: [["brayden", "There is. And I want you to know we stand behind it a hundred percent."], "He's standing in front of it."] },
  { say: "How do you know where to look?", do: [
    { set: "red_rule" },
    ["brayden", "You find the red light, and you're honest at it. That's day one of media training."],
    ["brayden", "I didn't need to stay for day two."],
  ] },
  { say: "I thought you were going back to your team.", if: "trip_lift", do: [
    ["brayden", "There's a whole floor of people up there, waiting for me to tell them what to do."],
    ["brayden", "Down here, they only ask me how I feel."],
    "For a second, he isn't smiling. Then he remembers the light.",
  ] },
  { say: "Where's Walt?", do: [["brayden", "Walt's part of a smaller team. I'm told it's him."]] },
];

const gailTopics: Choice[] = [
  { say: "Why'd they send the weather?", do: [["gail", "They heard 'cloud.' I brought two umbrellas."]] },
  { say: "Could you point that somewhere else?", do: [
    ["gail", "Where he goes, I go. It's a short cord."],
    "It's forty yards long. You can see where it's plugged in from here.",
  ] },
  { say: "That plug keeps coming out.", if: "trip_lift", do: [["gail", "It does that when you're standing next to it. I'm nearly out of tape."]] },
  { say: "What if it came unplugged?", if: "!trip_lift", do: [["gail", "Then I'd walk over and plug it back in. It's television, not surgery."]] },
  { say: "You could just turn it off.", do: [["gail", "I was going to. Then he said please."]] },
];
const goingBy: Entry[] = [{ seq: [
  [["gail", "Sir, do you work"], "She goes around.", ["gail", "here?"]],
  [["gail", "Is it me, or"], "You wait. It goes around.", ["gail", "no, it's him."]],
] }];

// ------------------------------------------------------------------ going down

const inside: Step[] = [
  { scene: "seeDesk" },
  ["loretta", "'Opened by: Mel. IT support.'"],
  "She reads it again, to the end this time.",
  ["loretta", "IT. Ask IT. Six years I've been talking to that hook."],
  ["loretta", "And you're Mel."],
  "You say you are.",
  ["loretta", "I've left a light on for you for nine years."],
  "You tell her it's been a big help to somebody.",
  ["loretta", "Good. Now take that off. That's for visitors."],
  { scene: "comeBack" },
  { clear: "sticker_on" }, { sfx: "paper" },
  "You peel off the sticker.",
  ["loretta", "Go ahead, Mel."],
  { set: "basement_open" }, { sfx: "unlock" }, { ticket: "basement" },
  "The key turns on the first try. There are stairs, going down, and a light bulb on a string.",
  { scene: "seeDoor" },
  ["brayden", "And I want to promise everybody"],
  "He goes around.",
  ["brayden", "I'm not going anywhere."],
  { scene: "comeBack" },
  "Somebody ought to go down there. You look around. Then you pull the string, and go to work.",
  { scene: "inDoor" }, { set: "bulb_on" }, { sfx: "clunk" }, { scene: "down" },
  { end: true },
];
/** She'll take any answer that's all of it. */
const who = (left: ("mel" | "it")[]): Step => ({ ask: [
  ...left.map((k): Choice => ({
    say: k === "mel" ? "I'm Mel." : "I'm IT.",
    do: [
      k === "mel" ? ["loretta", "You're here to SEE Mel. You can't visit yourself. That's just sitting."] : ["loretta", "You're it? The sticker says you're a visitor. You'll have to chase somebody else."],
      who(left.filter((o) => o !== k)),
    ],
  })),
  { say: "Show her the ticket.", do: ["You hold up the ticket. She puts her glasses on for it.", ...inside] },
] });
const roll: Step[] = [
  { set: "banner_up" }, { sfx: "snap" },
  "You find the catch. TRANSPARENCY goes down into its box so fast it nearly takes your tie.",
  "BASEMENT. There's a card on the door, at about eye level.",
];
const basement: Entry[] = [
  { if: "!looped", loop: [
    [["brayden", "So sorry. This spot's taken."]],
    "You can see the knob. You'd have to reach through a vice president.",
  ] },
  { if: "!banner_up", do: roll },
  { if: "!has:key", do: [
    "The card says KNOCK FIRST. I STARTLE. You knock first. Nobody startles.",
    { sfx: "bad" },
    { check: [
      { if: "env_taken", say: "Then you try the knob. It's locked." },
      { do: ["Then you try the knob. It's locked.", ["loretta", "There's a spare, if you can get it to talk to you."]] },
    ] },
  ] },
  { do: [
    "You knock first. Nobody startles. You get out the key.",
    { scene: "seeDesk" },
    ["loretta", "Hold it."],
    "She doesn't raise her voice. It's a marble room. She's never had to.",
    { scene: "comeBack" },
    ["loretta", "What's it say on the tag?"],
    "You read it out. WALT, OR IT.",
    ["loretta", "Well, you're not Walt."],
    who(["mel", "it"]),
  ] },
];

const ticketToBrayden: Entry[] = [{ seq: [[
  { scene: "onAir" },
  "You hold it up. Brayden takes it, turns it over, and signs the back. 'Thanks for watching.'",
  "You turn it the right way up and hold it closer to the camera.",
  ["gail", "'What if Walt goes on vacation?' That's dated SIX years ago."],
  ["gail", "Sir, this says you were warned six years ago."],
  ["brayden", "And we take every warning seriously. That's why we close them so fast."],
  { ticket: "press" },
  "She keeps the light on him for a long time after that. It's the first real weather she's seen all day.",
], [["gail", "I got it. I got it twice. He signed it."]]] }];

const THROUGH_IT = "You'd have to time it. They can't, and they're in there.";

const lobby: Room = {
  id: "lobby",
  name: "The lobby",
  width: 1440,
  floor: { x0: 40, x1: 1410, y0: 302, y1: 326 },
  start: { x: 118, y: 312 },
  music: [{ if: "looped", play: "carousel" }, { play: "lobby" }],
  view: {
    brake: "brake_on", tape: "trip_lift", tape2: "trip_up", loose: "unplugged", looped: "looped", tied: { any: ["tied", "looped"] }, peek: ["dennis_met", "!alarm_off"], prised: "prised", dark: "wall_dark", calm: "alarm_off", up: "banner_up", open: "basement_open",
    worn: "worn", sticker: "sticker_on", signGone: "sign_taken", signSwing: "sign_swing", fewer: "coffee_taken", turned: "beach_told", fed: "ficus_fed", lit: "bulb_on",
  },
  ways: { in: "basement", out: "swing", up: "stairs", down: "basement", left: "swing", right: "basement", back: "swing" },
  survey: [
    { if: "looped", say: "The lobby. It's the quietest it's been all day. Nobody's being transparent at anybody." },
    "The lobby. Forty yards of marble, one front desk, and a man on television at the far end.",
  ],
  enter: [
    { if: "!lobby_seen", do: [
      { set: "lobby_seen" },
      "Forty yards of marble. Your slippers have never been so loud.",
      { scene: "reveal" },
      ["brayden", "What I can promise is complete TRANSPARENCY."],
      { set: "goal_seen" },
      "Behind the banner there's an old brown door. The sign over it says MENT. The rest of the word's behind TRANSPARENCY.",
      { scene: "comeBack" },
    ] },
  ],
  fx: (c, _t, v) => {
    if (!v.tied && !v.loose) slack(c, trip && !trip.who.gail.gone ? trip.who.gail.x : MARK.gail);
  },
  actors: [
    // Accounts. As much of him as there's room for.
    { id: "elevator", box: [-20, -14, 40, 34], frames: { on: peeking(), blink: peeking({ blink: true }), hand: peeking({ hand: true }) },
      play: (t, s) => (s.view.peek ? { frame: s.view.prised ? "hand" : !s.still && t % 3900 > 3740 ? "blink" : "on", x: 1107, y: 172, clip: s.view.prised ? [1080, 120, 44, 80] : [1103.6, 120, 6.8, 64] } : { frame: "on", x: GONE, y: 0 }) },
    screen("tv", 502, 180, 44, 32),
    screen("monitor", 1394, 152, 38, 28),
    { id: "loretta", box: [-50, -84, 100, 130], frames: {
      on: loretta({}), blink: loretta({ blink: true }), up: loretta({ up: true }), upblink: loretta({ up: true, blink: true }), talk: loretta({ up: true, talk: true }),
      done: loretta({ up: true, done: true }), doneblink: loretta({ up: true, blink: true, done: true }), donetalk: loretta({ up: true, talk: true, done: true }),
    },
      play: (t, s) => {
        const near = Math.abs(s.mel.x - 620) < 190, b = t % 4700 > 4550 ? "blink" : "";
        const up = s.view.looped ? "done" : "up";
        return { frame: s.talking && Math.floor(t / 130) % 2 ? (s.view.looped ? "donetalk" : "talk") : s.view.looped || near || s.talking ? up + b : b || "on", x: 606, y: 178 };
      } },
    // One leaf's had more than the others.
    { id: "ficus", box: [-4, -10, 24, 20], frames: { on: buzzing() }, play: (t, s) => (s.view.fed ? { frame: "on", x: 1032 + (s.still ? 0 : (Math.floor(t / 45) % 2) * 1.8), y: 172 } : { frame: "on", x: GONE, y: 0 }) },
    ...roundabout(REVOLVING.x, REVOLVING.y),
    { id: "doorsign", box: SIGN_BOX, frames: { on: SIGN }, play: (_t, s) => (s.view.signSwing ? { frame: "on", x: 96, y: 128 } : s.view.signGone ? { frame: "on", x: GONE, y: 0 } : { frame: "on", x: REVOLVING.x, y: 132 }) },
    ...onMarks(),
    { id: "podium", box: PODIUM.box, frames: { on: podium() }, play: () => ({ frame: "on", x: PODIUM.x, y: PODIUM.y }) },
  ],
  things: {
    exit: {
      name: "EXIT sign", also: ["exit", "green light"], stand: 170,
      look: "EXIT. It's green. After this morning, you'd forgotten they came in green.",
      use: "You jump for it. You don't get close, and everybody in line outside sees you not get close.",
      talk: "You ask it which way's out. It's been hoping somebody would.",
      lick: "It's nine feet up. Some things get to stay clean.",
    },
    swing: {
      name: "front door", also: ["glass doors", "doors", "door", "swinging door", "other door", "outside", "out"], stand: 96, hand: "Go out",
      look: [
        { if: "looped", say: "The way you came in. It's a good door. You'd forgotten doors could be this easy." },
        { if: "sign_swing", say: "The way you came in. It's got a sign on it now that says it isn't. People will believe the sign." },
        "The way you came in. It swings, it's wide, and two people can stop in it and ask each other how their weekend was.",
      ],
      use: [{ do: [{ go: "front", x: 850 }] }],
      talk: "You say 'after you' to the door. You're both there for a while.",
      lick: "Glass cleaner, and everybody's forehead, from the other side.",
      with: { sign: [{ do: hangSign }] },
    },
    revolving: {
      name: "revolving door", also: ["brass door", "round door"], stand: 240, hand: "Push",
      look: [
        { if: "looped", say: "They're both in there. He's coming back in for the light. She's coming in to get him. Neither of them's ever been closer." },
        { if: "walt_oiled", say: "A revolving door, all brass. One push, and it goes till lunch. Walt does everything properly. It isn't always a kindness." },
        "A revolving door, all brass. The bearings are spotless. Somebody's been oiling it, and it isn't anybody they've mentioned.",
      ],
      use: [
        { if: "looped", do: [{ scene: "caught" }, { die: "cycle" }] },
        { do: [{ set: "oiled" }, { scene: "spin" }, { check: [{ seq: [
          ["Out, around, and in. You're back in the lobby.", ["loretta", "You have to really want to leave. Otherwise it just brings you back."]],
          "Out, around, and in. It doesn't stop where you'd like. It stops where you started.",
        ] }] }] },
      ],
      talk: [{ if: "looped", say: "You shout that he's right behind her. He's also right in front of her. It's that kind of door." }, "You say 'going down?' It isn't that kind. You were hoping."],
      lick: "Brass polish, and somebody's pride in his work.",
      with: {
        sign: "It was on there when you found it. That's how everybody ended up using the wrong one.",
        ticket: [{ if: "looped", do: aWordATime }, "You show the ticket to the door. One of them's been closed for six years."],
      },
    },
    doorsign: {
      name: "laminated sign", also: ["sign", "door sign", "please use other door"], if: { any: ["!sign_taken", "sign_swing"] }, stand: 172, hand: "Take",
      look: [
        { if: "looped", say: "PLEASE USE OTHER DOOR. He did what it said. He's very coachable." },
        { if: "sign_swing", say: "PLEASE USE OTHER DOOR. It's on the easy one now. The other one doesn't let go of people." },
        { if: "trip_door", say: "PLEASE USE OTHER DOOR. It doesn't say which. It'd mean just as much on any other door." },
        "PLEASE USE OTHER DOOR. People do. They'll argue with a person. They won't argue with a sign.",
      ],
      use: [
        { if: "looped", say: "You leave it up. It's doing great work." },
        { if: "sign_swing", say: "You leave it up. You only just got it straight." },
        { do: [{ check: takeSign }] },
      ],
      talk: "You ask it nicely. It's already asking you nicely.",
      lick: "Plastic. It's built to survive this.",
    },
    taillights: {
      name: "tail lights", also: ["merles truck", "truck", "tail light", "taillights", "brake lights", "pickup"], stand: 298, hand: "Knock",
      look: [
        { if: "looped", say: "Two red lights. Merle's still got his foot on it. You didn't say when to stop, and he didn't ask." },
        { if: "brake_on", say: "Two red lights, right up against the glass. Merle's got his foot on the brake. He takes a job seriously." },
        { do: [{ set: "tail_seen" }, "The back of Merle's truck, nearly touching the glass. Two tail lights. They're red when he brakes. He's parked."] },
      ],
      use: [
        { if: "brake_on", do: ["You knock on the glass. One finger comes up off the wheel.", ["merle", "Still braking."]] },
        { seq: [
          [{ set: "tail_seen" }, "You knock on the glass. The dog looks around. Merle lifts one finger off the wheel."],
          "You knock again. Merle looks around, and holds up his thermos, to see if that's what you were after.",
        ] },
      ],
      talk: [{ if: "brake_on", do: [["merle", "Still braking."]] }, { do: [["merle", "Can't hear you. It's glass."]] }],
      lick: "You lick the window. The dog does the other side.",
      with: { ticket: "You hold the ticket up to the glass. Merle's read it. The dog hasn't, and takes its time." },
    },
    outlet: {
      name: "outlet", also: ["socket", "plug", "wall outlet", "tape"], stand: 424, hand: "Unplug",
      look: [
        { if: "looped", say: "The plug's still in, under most of a roll of tape. It's running two people." },
        { if: "trip_up", say: "She's used the whole roll. You can't see the plug anymore. It comes right out if you pull the cord." },
        { if: "trip_lift", say: "She's put a piece of tape over the plug. You respect it. You've put tape on things." },
        "An orange cord, plugged into the wall. You follow it with your eyes. It goes all the way to Channel 6.",
      ],
      use: unplug,
      talk: "You ask it how much it's got running off it. All of television, apparently.",
      lick: "You've got a history with this kind of thing. You stop an inch away.",
    },
    cord: {
      name: "orange cord", also: ["cord", "extension cord", "cable", "wire"], stand: 424, hand: "Unplug",
      look: [
        { if: "looped", say: "It goes into the revolving door and doesn't come out. It's got the whole county on the end of it." },
        "Forty yards of extension cord. One end's on live television, and the other end's just in a wall, like anything else.",
      ],
      use: unplug,
      talk: "You say 'testing' into it. It's the wrong kind of cord.",
      lick: "Rubber, floor, and just a hint of Brayden.",
    },
    desk: {
      name: "front desk", also: ["desk", "counter", "reception", "reception desk"], stand: 700, hand: "Lean on",
      look: "Stone, with the company logo in brass. It's the fourth one. You can see where the other three were.",
      use: "You lean on it, casually. It's freezing. You stop leaning on it, casually.",
      talk: [{ do: [["loretta", "I'm up here."]] }],
      lick: [{ do: [["loretta", "I just wiped that."], "You say sorry. She wipes it again."] }],
    },
    tv: {
      name: "little television", also: ["tv", "television", "screen", "rabbit ears"], stand: 470, hand: "Adjust",
      look: [
        { if: "looped", loop: ["Lobby, sky, lobby, sky. It's the best thing that's been on all morning.", "Loretta's watching it. She's stopped doing the crossword.", [["brayden", "We've turned a corner. And"], "He goes around.", ["brayden", "we've turned another corner."]]] },
        { seq: [
          ["It's Brayden, in the same room as Brayden. He's a second and a half behind himself.", ["gail", "Can you tell us how many people are affected?"], ["brayden", "We've found that numbers upset people."]],
          [["gail", "Who's working on it right now?"], ["brayden", "Everybody. That's been part of the trouble."]],
          [["gail", "When will it be back?"], ["brayden", "It never left. It's just somewhere else, and we don't know where, and it's off."]],
          [["gail", "What would you say to people at home?"], ["brayden", "I'd say, 'Is yours working?' And then I'd ask to come in."]],
          [["gail", "So what does the cloud do, exactly?"], ["brayden", "Gail, that's what makes it so powerful."]],
        ] },
      ],
      use: [{ do: [["loretta", "Don't touch the ears. It took me till seven."]] }],
      talk: "You tell the television to look behind him. It's what everybody does, and it never works.",
      lick: "Static. It lifts your eyebrows a little.",
      with: { ticket: "You hold it up to the television. That's the wrong side of a television to hold things up to." },
    },
    loretta: {
      name: "Loretta", also: ["guard", "receptionist", "security", "front desk lady"], stand: 688, person: true, hand: "Wave at",
      look: [
        { if: "looped", say: "Loretta's watching the revolving door. She's put her pen down and everything." },
        { if: "beach_told", say: "Loretta. She's turned her chair a little, so it isn't facing the coffees." },
        "Loretta. She's got a badge, a cardigan and a crossword, and she's filled in all three.",
      ],
      use: "You wave. She's four feet away. She waves back, at the speed it deserves.",
      talk: [
        { if: "looped", seq: [[["loretta", "Well. They're in there now."]], [["loretta", "I'd leave them. They're getting along."]]] },
        { seq: [
          [["loretta", "You're here for Mel. He's on two, with the help desk."], ["loretta", "If he isn't at his desk, wait. Everybody else is."]],
          [["loretta", "Find him?"], "You say you're getting closer."],
          [["loretta", "Take your time. The elevator is."]],
        ] },
      ],
      topics: lorettaTopics,
      with: {
        ticket: [
          { if: "has:key", do: [["loretta", "Hold on to that. Somebody might ask you who you are."]] },
          { do: [["loretta", "That's Mel's. I'm not supposed to read other people's mail."], "She reads it.", ["loretta", "He's not wrong."]] },
        ],
        key: [{ do: [["loretta", "Well, look at that. What'd you do, ask it?"], "You tell her it's more how you ask.", ["loretta", "I said please."]] }],
        sign: [{ do: [["loretta", "Don't look at me. I only put it up because of March."], "She looks at the swinging door. Then she looks at her crossword, very hard."] }],
        sticker: [{ do: [["loretta", "You've got one on."]] }],
        coffee: [{ do: [["loretta", "You keep it. I've got eight."]] }],
        vest: [{ do: [["loretta", "Who's that for? They've never had one of those that fit."]] }],
        "*": [{ do: [["loretta", "That's nice. Is it for Mel?"]] }],
      },
      lick: [{ do: [["loretta", "I'm going to let you think about that one."]] }],
    },
    cups: {
      name: "coffees", also: ["coffee", "cups", "coffee cups", "walts coffee"], stand: 820, hand: "Take one",
      look: [
        { if: ["coffee_taken", "beach_told"], say: "Eight coffees, and a ring where the oldest one was. She's turned the rest, so they don't say WALT at her." },
        { if: "coffee_taken", say: "Eight coffees in a row, and a ring where the oldest one was. It's left a mark on the stone." },
        { if: "beach_told", say: "Nine coffees. She's turned them so they don't say WALT at her." },
        { do: [{ set: "cups_seen" }, "Nine paper cups, in a row. Every one of them says WALT. One's steaming. The one on the far end's grown a little hat."] },
      ],
      use: [
        { if: "ficus_fed", do: [["loretta", "You've had one."]] },
        { if: "coffee_taken", do: [["loretta", "You've got one. See how that goes first."]] },
        { if: "coffee_asked", do: [
          { give: "coffee" }, { set: "coffee_taken" }, { hold: "coffee" },
          ["loretta", "Take an old one. He won't want it now."],
          "You take one from the old end. You hold it well away from the tie.",
        ] },
        { do: [{ set: "cups_seen" }, ["loretta", "Those are spoken for."]] },
      ],
      talk: [{ if: "coffee_taken", say: "You say good morning to eight coffees. One of them's still got the energy for it." }, "You say good morning to nine coffees. One of them's still got the energy for it."],
      lick: [{ if: "coffee_taken", say: "You lick day two. It isn't as far along. It's got dreams." }, "You lick day one. It's closer to a cheese."],
    },
    clocks: {
      name: "clocks", also: ["clock", "world clocks", "new york", "london", "tokyo"], stand: 560,
      look: "New York, London, Tokyo. It's 6:47 in all of them. They got the time from the same place.",
      use: "You can't reach. It's been 6:47 for two hours. You could be early for anything.",
      talk: "You ask what time it is. Three clocks say 6:47. You can't argue with a majority.",
      lick: "You'd have to stand on Loretta. You look at Loretta. You don't.",
    },
    hook: {
      name: "key hook", also: ["hook", "spare key", "tag", "key tag", "key"], stand: 764, hand: "Ask it",
      look: [
        { if: "has:key", say: "SPARE KEY: ASK IT. You did. It just took a phone call." },
        { do: [{ set: "hook_asked" }, "One hook, no key. There's a paper tag on it. It says SPARE KEY: ASK IT."] },
      ],
      use: [
        { if: "has:key", say: "You could hang the key back up. You've only had it ten minutes, and it's been six years." },
        { do: [{ set: "hook_asked" }, "You ask it where the key is.", ["loretta", "See? Nothing."]] },
      ],
      talk: [{ if: "has:key", say: "You tell the hook it's OK. It wasn't ever supposed to know." }, { do: [{ set: "hook_asked" }, "You ask it where the key is.", ["loretta", "See? Nothing."]] }],
      lick: "Brass. It still won't talk.",
      with: { key: "You hold it up next to the hook. Six years, and they've finally met." },
    },
    directory: {
      name: "directory", also: ["building directory", "sign board", "map"], stand: 786,
      look: [{ seq: [
        "2: HELP DESK. 2: WAR ROOM. 1: YOU. Under that there's a B. Somebody painted over it, and somebody else wrote it back on.",
        "2: HELP DESK. 2: WAR ROOM. 1: YOU. It's nice to be listed.",
      ] }],
      use: "You press 1: YOU. It isn't a button, and you're already here.",
      talk: "You ask it where IT is. It says HELP DESK, in a brass sort of way.",
      lick: "Brass, and one layer of beige where the B was.",
    },
    stairs: {
      name: "stairs", also: ["staircase", "steps", "second floor", "up", "upstairs"], stand: 896, hand: "Go up",
      look: [{ if: "trip_up", say: "Stone stairs, up to the second floor. Brayden does them in about four seconds, if there's a light at the top." }, "Stone stairs, up to the second floor. They never went down, and nobody's asked them about it."],
      use: [{ do: [{ go: "second", x: 120 }] }],
      talk: "You say hello up the stairs. A whole floor of people stops talking, and waits.",
      lick: "Stone, and thirty years of other people's shoes.",
    },
    redwindow: {
      name: "red window", also: ["window", "war room window", "silhouettes"], stand: 900,
      look: [
        { if: "wall_dark", say: "It's dark. Anybody who runs up there now is doing it for the exercise." },
        { if: "alarm_off", say: "The war room, up on two. The whole window's red. With the elevator dark, it's the closest red thing Brayden's got." },
        { if: "trip_lift", say: "The war room, up on two. The whole window's red. It's the second closest red thing to Brayden, and he's a man who takes the closest." },
        "That's the war room, up on two. The window's bright red, and there are people in it, having a meeting at it.",
      ],
      use: [{ if: "wall_dark", say: "You wave at the dark. It keeps its hands to itself." }, "It's one floor up. You wave. Somebody up there waves back at the ceiling."],
      talk: [{ if: "wall_dark", say: "You shout up to them. For once, they're not in a meeting. They're in a line." }, "You shout up to them. They can't hear you. They're in a meeting."],
      lick: "Too high. You lick your finger and hold it up. The wind's from the war room.",
    },
    ficus: {
      name: "ficus", also: ["plant", "tree", "houseplant"], stand: 968, hand: "Water",
      look: [
        { if: "ficus_fed", say: "The ficus. It's standing up straighter than anybody else in the building. One leaf's vibrating." },
        "A ficus. It's real, so it's in trouble. Walt must've been the one watering it.",
      ],
      use: [
        { if: "ficus_fed", say: "It's had enough. It's had nine days' worth, at once." },
        { if: "cups_seen", say: "You'd water it, if you had any water. All anybody's got around here is cold coffee." },
        "You'd water it, if you had any water.",
      ],
      talk: [{ if: "ficus_fed", say: "You ask the ficus how it's doing. It's doing SO well." }, "You tell it to hang in there. It drops a leaf. You stop helping."],
      lick: "Dust, and a little despair. It's a real one, all right.",
      with: {
        coffee: [{ do: [
          { lose: "coffee" }, { set: "ficus_fed" }, { sfx: "pump" }, { ticket: "ficus" },
          "You give the ficus a Walt. It's nine days old, and it goes straight to the top. The leaves come up one at a time.",
        ] }],
      },
    },
    elevator: {
      name: "elevator", also: ["lift", "elevator doors", "dennis", "voice", "man in the elevator"], stand: 1062, person: true, hand: "Pry open",
      look: [
        { if: "alarm_off", say: "The elevator. It's dark, and there are two socks up by the top of the gap, crossed at the ankle. The man's home." },
        { if: "dennis_met", say: "The elevator's stuck half a floor up, with Dennis in it. The alarm light's on. The light takes it harder than he does." },
        "The elevator's stuck half a floor up. The alarm light's going. There's a gap in the doors about as wide as a nose.",
      ],
      use: [
        { if: "alarm_off", do: [["dennis", "Occupied."]] },
        { seq: [
          [{ set: "dennis_met" }, { set: "prised" }, "You get your fingers in the gap and pull. The doors open a foot. A hand comes out, finds the edge, and pulls them shut.", { clear: "prised" }, { sfx: "clunk" }, ["dennis", "They're stuck!"]],
          [
            { set: "prised" },
            "You get them open again. You can see the bottom of the elevator, up there, and the shaft, down there. Down there's the basement.",
            { ask: [
              { say: "Climb down.", do: [{ scene: "shaft" }, { die: "shaft" }] },
              { say: "Let go.", do: [{ clear: "prised" }, { sfx: "clunk" }, "You let go.", ["dennis", "Good. They stick."]] },
            ] },
          ],
        ] },
      ],
      talk: [
        { if: "alarm_off", seq: [[["dennis", "Still trapped. Don't worry about it."]], "You can hear somebody turning a page."] },
        { if: ["trip_lift", "!dennis_met"], do: [
          { set: "dennis_met" }, { set: "dennis_after" },
          ["dennis", "Is he gone?"], "There are two eyes in the gap. You tell them he's gone.", ["dennis", "Dennis. Accounts. I'm TRAPPED."], "He's got a sandwich.",
        ] },
        { if: ["trip_lift", "!dennis_after"], do: [{ set: "dennis_met" }, { set: "dennis_after" }, ["dennis", "Is he gone?"], "There are two eyes in the gap. You tell them he's gone."] },
        { if: "!dennis_met", do: [{ set: "dennis_met" }, "You say hello into the gap. Two eyes come up to it.", ["dennis", "Dennis. Accounts. I'm TRAPPED."], "He's got a sandwich."] },
        { do: [["dennis", "Are they coming? Tell them there's no rush. I mean, it's terrible."]] },
      ],
      topics: [
        { say: "Are you OK in there?", if: "!alarm_off", do: [["dennis", "I had a nine o'clock, a nine-thirty and a ten. HAD."]] },
        { say: "Is somebody coming to get you?", if: "!alarm_off", do: [
          ["dennis", "I pushed the alarm. Help could be here any minute. How far away ARE they?"],
          "You say you don't think there is any.",
          ["dennis", "That's awful. Are you sure? Say it again."],
        ] },
        { say: "Who was that?", if: ["trip_lift", "!alarm_off"], do: [["dennis", "That was Brayden. He asked me how I FELT. I've been avoiding that man since the offsite."]] },
        { say: "He only came over because of the red light.", if: ["trip_lift", "!alarm_off"], do: [
          ["dennis", "What red light?"],
          { set: "alarm_off" }, { sfx: "clunk" }, { ticket: "lift" },
          "The red light goes off. Somewhere up in the dark, a shoe drops.",
          "You wait for the other one. He takes his time.",
        ] },
      ],
      with: {
        ticket: [{ do: [["dennis", "Is that a ticket? For ME? Put it at the bottom. Under something."]] }],
        vest: [{ do: [["dennis", "Are you the rescue? How good are you?"]] }],
        coffee: [{ do: [["dennis", "Does that say WALT? I'm all right. I've got a little kettle."]] }],
        key: "You hold the key up to the gap. He doesn't say anything. You can hear him hoping it doesn't fit.",
        "*": "You hold it up to the gap. A hand comes out and takes hold of it. Then it thinks better of it.",
      },
      lick: "Cold steel. Somebody on the other side says, 'What was THAT?'",
    },
    alarm: {
      name: "alarm light", also: ["red light", "alarm", "elevator light", "light"], stand: 1062, hand: "Reach for",
      look: [
        { if: "alarm_off", say: "It's off. Dennis is as trapped as he ever was, but now it's private." },
        { if: "trip_lift", say: "A red light. It means there's a man in the elevator who needs help. Brayden thinks it means him." },
        "A red light, over the elevator. It means there's a man in there who needs help. Opinions differ.",
      ],
      use: [{ if: "alarm_off", say: "It's already off." }, "You can't reach it. The button's on the inside, with Dennis."],
      talk: [{ if: "alarm_off", say: "You tell it it can rest now. It was never really for him." }, "You tell it how you feel. You're starting to see the appeal."],
      lick: "It's nine feet up and it's hot. You go ahead and imagine it.",
    },
    gail: {
      name: "Gail", also: ["reporter", "camera", "channel 6", "red light on the camera", "camera woman"], stand: [{ if: "looped", at: 330 }, { at: 1108 }], person: true, hand: "Wave at",
      look: [
        { if: "looped", say: "Gail, going by. She's got him in the shot, on and off. The story's finally moving." },
        "Gail, from Channel 6. She does the weather. Today she's also the camera, the lights, the van and the questions. She's getting paid for the weather.",
      ],
      use: [{ if: "looped", say: "You wave. She gets a very nice shot of it, twice." }, "You wave. She shakes her head, very slightly, and looks at your pajama bottoms. This is going out live."],
      talk: [
        { if: "looped", do: [{ check: goingBy }] },
        { seq: [[["gail", "Quick. He's breathing in."]], [["gail", "What've you got? He's blinking."]]] },
      ],
      topics: gailTopics.map(notLooped),
      with: {
        ticket: [{ if: "looped", do: aWordATime }, { do: [{ check: ticketToBrayden }] }],
        sign: [{ do: [["gail", "If you find one that says EXIT, let me know."]] }],
        key: [{ do: [["gail", "Is that to the van? No. The van's on a lanyard."]] }],
        "*": [{ if: "looped", say: ACROSS }, { do: [["gail", "Is it news, or is it a thing you've got?"]] }],
      },
      lick: "She's got a camera on one shoulder and a cord over the other, and she still gets a boot up in time.",
    },
    banner: {
      name: "TRANSPARENCY banner", also: ["banner", "transparency"], stand: 1236, hand: [{ if: "banner_up", say: "Leave it" }, { if: "looped", say: "Roll up" }, { say: "Reach in" }],
      look: [
        { if: "banner_up", say: "It's all rolled up in its little box. It's the most transparent it's ever been." },
        "TRANSPARENCY. You can't see a thing through it.",
      ],
      use: [
        { if: "banner_up", say: "You leave it in its box. It'd only block something." },
        { if: "looped", do: roll },
        { if: "died:air", loop: [
          "You can feel a doorknob, and then a man's back. You know how the rest of this goes.",
          "Not while that light's on. You've got a face for tickets.",
        ] },
        { seq: [
          ["You get an arm in behind it. You can feel a doorknob, and then you can feel a man's back.", ["brayden", "That's my team, knocking. They do that when they're proud of me."]],
          [{ scene: "air" }, { die: "air" }],
        ] },
      ],
      talk: "You ask it what it's hiding. It says TRANSPARENCY, a little louder.",
      lick: "Vinyl. It's still got that new-scandal smell.",
    },
    sign: {
      name: "MENT sign", also: ["ment", "basement sign", "sign over the door"], stand: 1392,
      look: [{ if: "banner_up", say: "BASEMENT. Hand-painted, by somebody who used a ruler. It's nice to see all of it." }, "MENT. There's a banner over the rest. You've got a pretty good idea what it used to be."],
      use: "You can't reach it. You don't need to. You know where it goes.",
      talk: "You sound it out. MENT. You feel like you're nearly having a word with somebody.",
      lick: "House paint. Two coats. He did it properly.",
    },
    basement: {
      name: "basement door", also: ["basement", "brown door", "wooden door", "knob", "doorknob", "card", "index card"], stand: 1404, hand: [{ if: ["banner_up", "!has:key"], say: "Knock" }, { say: "Open" }],
      look: [
        { if: "banner_up", say: "An old brown door. Everything else down here is marble or a screen. There's a card on it, in neat blue pen. KNOCK FIRST. I STARTLE." },
        { if: "looped", say: "An old brown door, behind a banner. That's all it's behind now." },
        { do: [{ set: "goal_seen" }, "An old brown door, behind a banner, behind a podium, behind a vice president. Walt's computer's on the other side of it."] },
      ],
      use: basement,
      talk: [{ if: "banner_up", say: "You say hello through the door. It hums. It's been a long time since a door didn't want anything from you." }, { if: "looped", say: "You say hello through the banner. Something behind it hums. You couldn't hear it before, over the candor." }, { do: [["brayden", "I'm hearing a question from behind me. I love that."]] }],
      lick: [{ if: "looped", say: "Old varnish. It tastes like somebody looked after it." }, { do: [["brayden", "That's the second time today somebody's licked something near me."], "He doesn't say who the first one was."] }],
      with: { key: basement, sign: "You hold it up to the basement door. People are already using the other ones. It wants a door that gets some traffic." },
    },
    brayden: {
      name: "Brayden", also: ["vp", "vice president", "man on tv", "shorts", "swim trunks", "trunks"], stand: [{ if: "looped", at: 330 }, { at: 1394 }], person: true, hand: "Nudge",
      look: [
        { if: "looped", say: "Brayden, going by, with his arms out. Whoever he's greeting keeps turning out to be a wall." },
        { if: "trunks_seen", loop: ["VP of Incident Excellence, from the belt up. From the belt down, he's at the beach.", "Brayden. He's smiling at the red light. He's looked away from it once, and that was for your pajamas."] },
        { do: [{ set: "trunks_seen" }, "It's Brayden, in person. Behind the podium he's wearing swim trunks. They've got little sailboats on them.", "Neither of you expected to be seen from this side. He nods at your pajamas. You nod back."] },
      ],
      use: [{ if: "looped", say: THROUGH_IT }, "You give him a nudge. He leans, smiling, and comes back up. He's got a very low center of gravity."],
      talk: [
        { if: "looped", do: [["brayden", "I'm so glad you"], "He goes around.", ["brayden", "asked."]] },
        { seq: [
          [["brayden", "Hi! Are you a question?"], "He says it without moving his teeth, or his eyes. They stay on the red light."],
          [["brayden", "I hear you. Go on. I'm listening to you, and looking over there."]],
        ] },
      ],
      topics: braydenTopics.map(notLooped),
      with: {
        ticket: [{ if: "looped", do: aWordATime }, { do: [{ check: ticketToBrayden }] }],
        vest: [{ do: [["brayden", "Oh, no. No, no. Whoever wears that has to know things."]] }],
        sticker: [{ do: [["brayden", "Am I visiting? I AM, aren't I? That's beautiful."], "He doesn't take it. He'd have to look down."] }],
        key: [{ do: [["brayden", "Is that the key to all this? I've been asking everybody. What is it?"], "You tell him it's a key."] }],
        sign: [{ do: [["brayden", "I'm very good with signs. Just put it where I can see it."]] }],
        "*": [{ if: "looped", say: THUMBS }, { do: [["brayden", "Thank you. Put it with the others."], "There aren't any others."] }],
      },
      lick: [{ if: "looped", say: "He's moving, and you've got standards about that." }, { do: [["brayden", "I appreciate the passion."]] }],
    },
    podium: {
      name: "podium", also: ["microphone", "mic", "lectern"], stand: [{ if: "looped", at: 1256 }, { at: 1394 }], hand: "Tap mic",
      look: [{ if: "looped", say: "The podium's got nobody behind it. It's making about as much sense, and it's more relaxing." }, "A podium. There's a clean square on the front, where there was a logo until about ten past seven."],
      use: [
        { if: "looped", say: "You tap the microphone. Everybody in the building looks up. You step away from the microphone." },
        { do: [["brayden", "One at a time, please."]] },
      ],
      talk: [{ if: "looped", say: "You lean in and say, 'It'll be fixed in a minute.' It's the first time all day anybody's said it and meant it." }, { do: [["brayden", "That's MY microphone."], "He says it very warmly."] }],
      lick: "Foam. It's had a lot of words on it, and none of them have soaked in.",
    },
    monitor: {
      name: "monitor", also: ["second television", "braydens screen", "second screen"], stand: 1364, hand: "Turn",
      look: [{ if: "looped", say: "Brayden's own screen. It shows the inside of a door, then the outside. You could get seasick. He's dressed for it." }, "It's so Brayden can see himself. He hasn't needed to look. He's sure."],
      use: [{ if: "looped", say: "You turn it toward the wall. Then you feel bad, and turn it back." }, "You turn it a little. Without looking, Brayden turns exactly that much."],
      talk: "You tell it that it's very convincing. It's the one with less to say.",
      with: { ticket: [{ if: "looped", say: "You hold it up to the screen. He goes by without reading it. It's a very good picture." }, "You hold it up next to the monitor. He isn't looking at himself. He's looking at the red light."] },
      lick: "Warm glass. It's the closest you've come to being on television on purpose.",
    },
    rug: {
      name: "floor", also: ["marble", "marble floor", "ground", "tiles"],
      look: "Marble. It's so shiny you can see yourself walking in without an appointment.",
      use: "You slide a little in your slippers. Nobody sees. It's the best part of your morning.",
      talk: "You say something to the floor. It comes back from all four walls, in a worse mood.",
      lick: "Cold, polished, a hint of lemon. Walt had a system.",
    },
  },
  scenes: {
    async reveal(s) {
      await s.pan(1290, 2100);
      await s.wait(250);
    },
    seeDesk: (s) => s.pan(640, 700),
    seeDoor: (s) => s.pan(REVOLVING.x, 1100),
    /** The two of them, and whoever's holding something up. */
    onAir: (s) => s.pan(1256, 500),
    comeBack: (s) => s.pan(s.melAt().x, 1000),
    lift: (s) => toLift(s, false),
    liftAgain: (s) => toLift(s, true),
    liftHome: (s) => home(s, false, ["brayden", "And we're back."]),
    stairs: (s) => toStairs(s, false),
    stairsAgain: (s) => toStairs(s, true),
    stairsHome: (s) => home(s, false, ["gail", "Were you running?"]),
    parrot: (s) => parrot(s, false),
    parrotAgain: (s) => parrot(s, true),
    async parrotHome(s) {
      await trip!.say("brayden", "arency.");
      await home(s, false);
    },
    truck: (s) => toTruck(s, false),
    truckAgain: (s) => toTruck(s, true),
    async truckHome(s) {
      await home(s, false);
      await s.walkMel(1384, 306);
      s.flipMel(false);
      s.pose("up", 1400);
    },
    homeAgain: (s) => home(s, true),
    around: toDoor,
    toStairs: (s) => amble(s, 1000),
    toDesk: (s) => amble(s, 780),
    async watch(s) {
      trip?.leave();
      trip = null;
      await s.wait(300);
    },
    /** Onto the top step, where the string is. */
    async inDoor(s) {
      await s.walkMel(1374, 302);
      s.flipMel(true);
      s.pose("up", 600);
      await s.wait(260);
    },
    async down(s) {
      const lit = await s.art(at(0, 0, s.mel(), 1), [-80, -208, 160, 224]);
      // He's got the light in front of him, so from here he's mostly an outline.
      const him = document.createElement("canvas");
      [him.width, him.height] = [480, 672];
      const h = him.getContext("2d")!;
      h.drawImage(lit, 0, 0, 480, 672);
      h.globalCompositeOperation = "source-atop";
      h.fillStyle = "#1b1138";
      h.fillRect(0, 0, 480, 672);
      await s.wait(450);
      s.hideMel(true);
      s.behind((c, ms) => {
        // Down, and away a bit. The stairs go under the building.
        const k = s.still ? 1 : Math.min(1, ms / 1800), step = Math.floor(k * 7) / 7, z = 0.82 - step * 0.22;
        c.save();
        c.beginPath();
        c.rect(1298, 102, 76, 161);
        c.clip();
        c.drawImage(him, 1346 - step * 8 - 80 * z, 266 - 208 * z + step * 140, 160 * z, 224 * z);
        c.restore();
      });
      await s.wait(2500);
    },
    spin: (s) => spinMel(s, REVOLVING.x),
    caught: (s) => caught(s, REVOLVING.x),
    vest: wearVest,
    async shaft(s) {
      const him = await s.art(at(0, 0, s.mel(), 0.92), [-80, -208, 160, 224]);
      await s.walkMel(1107, 302);
      s.hideMel(true);
      s.under((c, ms) => {
        // The doors, open. Then him, and then not him.
        const open = 14 + Math.min(1, ms / 260) * 20, drop = Math.max(0, ms - 900);
        c.save();
        c.beginPath();
        c.rect(1107 - open, 116, open * 2, 148);
        c.clip();
        c.fillStyle = "#120a22";
        c.fillRect(1060, 110, 100, 160);
        c.fillStyle = "#57506e";
        c.fillRect(1060, 110, 100, 18);
        // It's a low door, and he's a step back from it.
        c.drawImage(him, 1107 - 62, 262 - 162 + (drop / 1000) ** 2 * 900, 125, 175);
        c.restore();
      });
      s.sfx("clunk");
      await s.wait(1000);
      await s.say(["dennis", "Occupied!"]);
      s.sfx("whoosh");
      await s.wait(900);
      s.sfx("thud");
      await s.wait(500);
    },
    async air(s) {
      const him = await s.art(at(0, 0, s.mel(), 1), [-80, -208, 160, 224]);
      const set = await s.art(
        rect(-118, -92, 236, 178, "#4b4566", { s: 5, x: 'rx="14"' }) + rect(-104, -80, 208, 148, "#3c6fb8", { s: 3 }) + path("M-98,-40h196M-98,0h196", "none", { s: 10, sc: "#5f90d4" }), [-130, -110, 260, 220]);
      const bar = await s.art(rect(-104, 36, 208, 32, "#b3202c", { s: 3 }) + rect(-104, 36, 40, 32, "#ffd166", { s: 3 }) + text("6", -84, 61, 26, INK, { align: "middle" }) + text("LIVE: PANTS", 20, 59, 21, "#fff", { align: "middle" }), [-130, -110, 260, 220]);
      s.sfx("thud");
      await s.wait(200);
      await s.say(["brayden", "And there he is now! Come on out!"]);
      const x = Math.min(s.melAt().x, 1270);
      await s.pan(x, 200);
      s.sfx("bad");
      s.over((c, ms) => {
        const k = Math.min(1, ms / 220) * 1.25;
        c.save();
        c.translate(x, 170);
        c.scale(k, k);
        c.drawImage(set, -130, -110, 260, 220);
        c.save();
        c.beginPath();
        c.rect(-102, -78, 204, 114);
        c.clip();
        // She tilts down. It's a slow tilt. She's a professional.
        c.drawImage(him, -110, -72 - Math.min(1, Math.max(0, ms - 700) / 1300) * 158, 220, 308);
        c.restore();
        c.drawImage(bar, -130, -110, 260, 220);
        c.restore();
      });
      await s.wait(2900);
    },
  },
  reset,
  draw, light, fore,
};

export default lobby;
