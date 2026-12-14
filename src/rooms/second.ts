// The second floor. The script. The drawing is in second.art.ts.
import type { Actor, Box, Choice, Entry, Moment, Room, Step } from "../types";
import { GONE } from "../types";
import { at } from "../art/kit";
import { LINE_PITCH, coatRack, inLine, outOfMeeting } from "../art/staff";
import { draw, fore, light, spokeswoman } from "./second.art";
import { wearVest } from "./hq";

// ------------------------------------------------------------------ the line

// Six people behind a coat rack. If it goes somewhere, so do they. Each one
// only cares about whoever's in front, and that's all it takes.
const Y = 300;
const HOME = { rack: 905, first: 852 }, DONE = { rack: 1040, first: 987 };
const DOOR = 1345;
/** They've been in there since seven. They can wait for each other to go first. */
const HOLD = 420;
/** 0 is the rack. 1 to 6 are the line. 7 to 11 were in a meeting. */
const spots = Array.from({ length: 12 }, () => ({ x: 0, left: false, going: false }));
let last = 0, met = false;

/** When the meeting broke up. */
let out = 0;

function tick(t: number, s: Moment): void {
  if (t <= last || s.asking) return;
  const fresh = last === 0 || s.still, dt = Math.min(60, t - last), over = !!s.view.empty, held = !!s.view.held;
  last = t;
  if (over && !met) {
    out = t;
    for (let i = 7; i < 12; i++) spots[i]!.x = DOOR + 50;
  }
  met = over;
  const { rack, first } = over || s.view.brought ? DONE : HOME;
  // Behind him, whichever way he's going. If he turns round, so do they, all the way round.
  const side = s.mel.flip ? -1 : 1;
  let ahead = s.mel.x;
  spots.forEach((p, i) => {
    let to = i === 0 ? rack : first - (i - 1) * LINE_PITCH;
    if (held && i < 7) ahead = to = ahead - side * (i === 0 ? 40 : i === 1 ? 54 : LINE_PITCH);
    if (fresh && !(held && !s.still)) p.x = to;
    // One at a time. After you. No, after you.
    if (i > 6 && !s.still && t - out < (i - 7) * HOLD) to = p.x;
    const d = to - p.x, go = Math.min(Math.abs(d), (held ? 0.9 : i > 6 ? 0.25 : 0.24) * dt);
    p.going = go > 0.2;
    if (p.going) p.left = d < 0;
    else if (!held) p.left = false;
    p.x += Math.sign(d) * go;
  });
}
const reset = () => {
  last = out = 0;
  met = false;
  spots.forEach((p, i) => (p.x = i === 0 ? HOME.rack : HOME.first - (i - 1) * LINE_PITCH));
};

const member = (i: number): Actor => ({
  id: "line", box: [-52, -198, 104, 208],
  // Standing, two kinds of shuffle, and a blink. One of them talks.
  frames: Object.fromEntries((["0", "1", "2", "0b", ...(i === 1 ? ["0t"] : [])]).map((f) => {
    const step = +f[0]! as 0 | 1 | 2, mood = { blink: f[1] === "b", talk: f[1] === "t" };
    return [`p${i}.${f}`, i < 7 ? inLine(i - 1, step, mood) : outOfMeeting(i - 7, step, mood)];
  })),
  play: (t, s) => {
    tick(t, s);
    const p = spots[i]!, late = i > 6 && !s.still && t - out < (i - 7) * HOLD;
    if (i > 6 && (!s.view.empty || late)) return { frame: "", x: GONE, y: 0 };
    const face = p.going ? "" : i === 1 && s.talking && Math.floor(t / 130) % 2 ? "t" : !s.still && (t + i * 1370) % (3900 + i * 170) < 150 ? "b" : "";
    return {
      frame: `p${i}.${p.going ? 1 + (Math.floor(Math.abs(p.x) / 15 + i) % 2) : 0}${face}`, x: p.x, y: Y + (i > 6 ? 2 - Math.max(0, p.x - DOOR) * 0.76 : 0), sx: p.left ? -1 : 1,
      // Out through the door, and not through the wall next to it.
      ...(i > 6 && p.x > DOOR - 9 ? { clip: [1308, 82, 78, 240] as Box } : {}),
    };
  },
});
const rack: Actor = {
  id: "rack", box: [-60, -192, 120, 202],
  frames: {
    on: coatRack(), vest: coatRack({ vest: true }), held: coatRack({ held: true }), heldvest: coatRack({ held: true, vest: true }), heldback: coatRack({ held: true, vest: true, back: true }),
  },
  play: (t, s) => {
    tick(t, s);
    const p = spots[0]!, mir = s.mel.x < p.x;
    return { frame: s.view.held ? (s.view.vested ? (mir ? "heldback" : "heldvest") : "held") : s.view.vested ? "vest" : "on", x: p.x, y: Y - (p.going && s.view.held ? Math.abs(Math.sin(p.x / 16)) * 3 : 0), sx: s.view.held && mir ? -1 : 1 };
  },
};

// ------------------------------------------------------------------ the meeting

/** The woman on the end does the talking. They had a meeting about it. */
const speaker: Actor = {
  id: "meeting", box: [1075, 160, 64, 80], frames: { talk: spokeswoman(true), shut: spokeswoman(false) },
  play: (t, s) => (s.talking && !s.view.empty ? { frame: Math.floor(t / 130) % 2 ? "talk" : "shut", x: 0, y: 0 } : { frame: "shut", x: GONE, y: 0 }),
};

/** Somebody's waiting. It's quite a lot of somebody. */
const bring: Entry[] = [
  { if: "wall_dark", do: [{ lose: "rack" }, "They've got the room. They've got the line, too. You put the rack back down at the front of it."] },
  { do: [
    { set: "brought" }, { lose: "rack" }, { sfx: "clunk" },
    "You put the coat rack down outside the glass. Six people stop behind it, and look in.",
    ["meeting", "Oh. Do you folks have the room?"],
    "Everybody looks at whoever's in front. That's the coat rack.",
    { check: [{ if: "vest_rack", do: [["second", "He does. He's the INCIDENT COMMANDER."]] }, { do: [["second", "He does."]] }] },
    ["meeting", "So sorry. We were just wrapping up."],
    { set: "room_empty" }, { clear: "brought" },
    "They come out, see a line, and get in the back of it without breaking stride.",
    "Behind them, the sensor looks around for ten seconds. There's nobody to look at.",
    { set: "wall_dark" }, { sfx: "off" }, { ticket: "meeting" },
    "The whole red wall goes out, all at once. Somebody in line says 'oh, that's nice.'",
  ] },
];
const bring6: Record<string, Entry[]> = { rack: bring };

const meetingTopics: Choice[] = [
  { say: "When does this end?", do: [["meeting", "Oh, they don't END. They get replaced."], ["meeting", "This was the seven o'clock. Then we turned up, and now it's us."]] },
  { say: "Could I have the room?", if: "!has:rack", do: [
    { set: "room_asked" },
    ["meeting", "Is somebody waiting?"],
    "You say you are.",
    ["meeting", "One person isn't the next meeting. One person's just late for this one."],
  ] },
  { say: "Could you turn that wall off?", do: [
    ["meeting", "It's on a sensor. It goes off by itself when the room's empty."],
    "You ask when the room was last empty.",
    ["meeting", "We've got a whole other meeting about that."],
  ] },
  { say: "What's it telling you?", do: [["meeting", "That it's bad."], "You ask if it says what's wrong.", ["meeting", "No, it's very high level."]] },
];
const atTheGlass: Entry[] = [{ seq: [
  [["meeting", "Can you squint and take notes?"], "It's very red in there. Everybody's holding up a folder."],
  [["meeting", "You're letting the dark in."]],
] }];

const lineTopics: Choice[] = [
  { say: "What are you in line for?", do: [["second", "No idea. He was here first. Ask him."], { set: "rack_seen" }, "You look at the man in front. He hasn't turned around. He hasn't got a face to do it with."] },
  { say: "Have you tried talking to him?", if: "rack_seen", do: [["second", "He's not a talker. He's just very focused."]] },
  { say: "How long have you been here?", do: [["second", "Since 6:47. I got here second, and I've been second the whole time."], ["second", "Please don't take that from me."]] },
  { say: "What if he moves?", do: [["second", "Then I move. Then they move."], ["second", "That's all a line IS."]] },
  { say: "Why don't you just sit down?", if: "!wall_dark", do: [["second", "Where? The app says who sits where, and the app's down."], "There are eighty empty desks behind him. He's got a point, technically."] },
  { say: "Who are the new people?", if: "wall_dark", do: [["second", "I don't know, but there are ELEVEN of us now."], ["second", "Whatever it is, it must be good."]] },
];

/** Where you can't take a coat rack, if it's got six people on the end of it. */
const tow = (line: string): Entry[] => [{ say: line }];

const second: Room = {
  id: "second",
  name: "The second floor",
  width: 1430,
  floor: { x0: 60, x1: 1400, y0: 306, y1: 326 },
  start: { x: 120, y: 312 },
  music: "upstairs",
  view: { empty: "room_empty", over: { any: ["wall_dark", "flicked"] }, noVest: "vest_taken", held: "has:rack", brought: "brought", vested: "vest_rack", worn: "worn", sticker: "sticker_on" },
  ways: { down: "stairs", left: "stairs", back: "stairs", right: "warroom", out: "stairs", in: "helpdoor" },
  survey: "The second floor. There are eighty empty desks, and everybody's standing.",
  enter: [
    { if: "!two_seen", do: [
      { set: "two_seen" },
      "The second floor. Every desk's empty, and everybody's on their feet. It looks like a fire drill that lost interest.",
      "Everybody looks around when you come in. You aren't who they're waiting for. They're very nice about it.",
    ] },
  ],
  actors: [speaker, ...[6, 5, 4, 3, 2, 1].map(member), rack, ...[11, 10, 9, 8, 7].map(member)],
  things: {
    stairs: {
      name: "stairs", also: ["lobby", "downstairs", "down"], stand: 104, hand: "Go down",
      look: "The stairs, down to the lobby. They stop there. Officially, so does the building.",
      use: [
        { if: "has:rack", say: "You get it to the top step. Six people look down the stairs, and then at you. You turn the whole thing around." },
        { do: [{ go: "lobby", x: 900 }] },
      ],
      talk: "You say hello down the stairs. Loretta says hello back. She doesn't raise her voice.",
      lick: "Brass. It's had ten thousand hands on it, and now this.",
      with: { rack: tow("You get it to the top step. Six people look down the stairs, and then at you. You turn the whole thing around.") },
    },
    coffee: {
      name: "coffee machine", also: ["coffee", "machine"], stand: 220, hand: "Press",
      look: "A coffee machine the size of a wardrobe. It's full of beans, it's full of water, and it's waiting for permission.",
      use: "It'd like to check how you take your coffee. You could just tell it. It'd rather hear it from the cloud.",
      talk: "You say 'black, no sugar.' It thinks that's lovely. It wants to see some ID.",
      lick: "You get about a third of a drop. It's the best coffee anybody on this floor's had since yesterday.",
      with: {
        rack: tow("You put him at the front of the coffee machine. It isn't working. The line waits for it anyway, with a lot of dignity. You pick him up again."),
        coffee: "You hold up Walt's coffee. The machine's got a light that says CUP DETECTED. It's very excited for you.",
      },
    },
    helpdoor: {
      name: "help desk door", also: ["help desk", "door", "helpdesk"], stand: 276, hand: "Open",
      look: "HELP DESK. There's a light on behind the glass. It's the only door on this floor that isn't glass all the way down.",
      use: [
        { if: "has:rack", say: "He won't fit through with his hat on, and it doesn't feel like your place to take it off." },
        { do: [{ go: "helpdesk" }] },
      ],
      talk: [{ if: "is_it", do: [["noreen", "It's open! You don't need a number. You ARE the number."]] }, { do: [["noreen", "Take a number!"]] }],
      lick: "Wood, and a bit of somebody's nervous knocking.",
      with: { rack: tow("He won't fit through with his hat on, and it doesn't feel like your place to take it off."), sign: "You hold it up to the help desk door. People have been using the other one for years. It's an app." },
    },
    slots: {
      name: "mail slots", also: ["mail", "mailboxes", "slots", "cubbyholes", "walts slot"], stand: 390, hand: "Check",
      look: "Everybody's got a slot with a name on it. You look for yours. It goes MARCUS, MAUREEN, MICHELLE. There's one at the bottom that says OTHER.",
      use: [{ seq: [
        "You check OTHER. There's one note in it. It says ALL MAIL FOR IT GOES TO THE HELP DESK. You wonder how much there is.",
        "ALL MAIL FOR IT GOES TO THE HELP DESK. You put it back, in case IT comes looking.",
      ] }],
      talk: "You ask if there's anything for Mel. It's a wall.",
      lick: "Envelope glue. It's mostly other people's birthdays.",
    },
    form: {
      name: "denied form", also: ["form", "expense report", "denied", "paper", "walts form"], stand: 432, hand: "Read",
      look: [{ seq: [
        [
          "Walt's slot is packed solid. There's one sheet sticking out, with a red stamp on it.",
          { doc: {
            style: "paper", title: "EXPENSE REPORT",
            lines: ["Name: Walt", "Amount: $12.00", "What was it for?", "The internet.", "DENIED. TOO VAGUE."],
            foot: "Please resubmit through the app.",
          } },
          { set: "form_seen" }, { ticket: "form" },
          "Twelve dollars. You don't know what it is yet, but it's starting to follow you around.",
        ],
        [{ doc: {
          style: "paper", title: "EXPENSE REPORT",
          lines: ["Name: Walt", "Amount: $12.00", "What was it for?", "The internet.", "DENIED. TOO VAGUE."],
          foot: "Please resubmit through the app.",
        } }, "DENIED. TOO VAGUE. You put it back. It's the only true thing anybody's filed all year."],
      ] }],
      use: "You pull on it. Nineteen others come with it. They're all for twelve dollars, and they're all red.",
      talk: "You say 'the internet' out loud, slowly. It does sound vague.",
      lick: "Red ink, and four levels of approval.",
      with: { ticket: "You hold your ticket up next to his form. Closed, and denied. They'd have a lot to talk about." },
    },
    desks: {
      name: "empty desks", also: ["desk", "desks", "chairs", "desk 14", "monitors"], stand: 540, hand: "Sit at",
      look: "Desks 13, 14 and 15. You can sit at any of them, as long as the app says so. The app's down, so it's carpet for everybody.",
      use: "You sit down at 14. Nobody stops you. Nobody can look at you, either. You get up.",
      talk: "You ask if this seat's taken. It's the most anybody's asked it since 6:47.",
      lick: "Laminate, and wipes. A lot of wipes. A different person gets it every day.",
      with: { rack: tow("You stand him next to desk 14. Six people lean in to see if he'll sit. He doesn't. They're not surprised. He's a professional.") },
    },
    booking: {
      name: "booking screen", also: ["screen", "app", "wall screen", "reservation"], stand: 546, hand: "Tap",
      look: "DESK 14. RESERVED FOR: and then a little circle, going around. It's been about to say who since 6:47.",
      use: "You tap it. It says it'll be just a moment. It's the same moment.",
      talk: "You ask it who. It thinks about it. It looks like it's on the tip of its tongue.",
      lick: "Warm. It's working very hard on this.",
    },
    window: {
      name: "window", also: ["poster", "picture of a window"], stand: 752, hand: "Open",
      look: "There aren't any windows up here, so they put up a poster of one. It says WINDOW, so you know what you're missing.",
      use: "You try to open it. The corner comes off the wall. You push the corner back on.",
      talk: "You say it looks nice out. Two people in line agree.",
      lick: "Glossy. It's always sunny, and it always will be.",
      with: { rack: tow("You stand him in front of the window. Everybody has a look at the view. It's the closest thing to a break they've had.") },
    },
    line: {
      name: "line", also: ["second in line", "people", "queue", "man with the moustache", "employees", "second"], stand: [{ if: "wall_dark", at: 1098 }, { at: 964 }], person: true, hand: "Join",
      look: [
        { if: "has:rack", say: "Six people, right behind you. If you stop, they stop. You try not to think about what you could do with this kind of power." },
        { if: "wall_dark", say: "Eleven people, in line, behind a coat rack. Five of them have just come from a meeting, so they're used to it." },
        "Six people in line. They're not in front of anything. They've just got somebody in front of them.",
      ],
      use: [{ if: "has:rack", say: "You can't get in the back. You've got the front." }, { do: [
        { check: [{ if: "wall_dark", do: [{ walk: DONE.first - 10 * LINE_PITCH - 58 }] }, { do: [{ walk: HOME.first - 5 * LINE_PITCH - 58 }] }] },
        "You get in the back. It's nice. There's a moment where everything's somebody else's problem. Then you remember it's yours.",
      ] }],
      talk: [
        { if: "has:rack", seq: [[["second", "We're MOVING."], "It goes down the line, one shoulder at a time. Near the back, somebody has to sit down."], [["second", "He knows where he's going. You can tell."]]] },
        { seq: [[["second", "Back of the line's back there, friend."]], [["second", "It's moving. You have to know what to look for."]]] },
      ],
      topics: lineTopics,
      with: {
        rack: [{ do: [{ lose: "rack" }, { sfx: "clunk" }, "You put him back where he was. Everybody shuffles up behind him, and looks relieved."] }],
        sticker: [{ do: [["second", "I'm not VISITING. I'm next."], "He thinks about it.", ["second", "After him."]] }],
        ticket: [{ do: [["second", "You've got a TICKET? Nobody said anything about tickets."], "It goes down the line. You put the ticket away before somebody starts giving them out."] }],
        vest: [{ do: [["second", "Oh, no. I could never be first."]] }],
        coffee: [{ do: [["second", "Is there a line for that?"]] }],
        key: [{ do: [["second", "Is that for whatever's at the front?"]] }],
        "*": [{ do: [["second", "Does he want it? You'd have to ask him."]] }],
      },
      lick: [{ do: [["second", "Sir. There's an ORDER to these things."]] }],
    },
    rack: {
      name: "first in line", also: ["coat rack", "rack", "man in the coat", "coat", "hat", "first man", "man", "coatrack"], stand: [{ if: "wall_dark", at: 1100 }, { at: 964 }], hand: [{ if: "has:rack", say: "Put back" }, { if: "wall_dark", say: "Straighten" }, { say: "Pick up" }],
      look: [
        { if: "has:rack", say: "He's lighter than he looks. It's all coat." },
        { if: ["vest_rack", "wall_dark"], say: "The INCIDENT COMMANDER. There hasn't been one complaint about him." },
        { if: "vest_rack", say: "The INCIDENT COMMANDER. He's calm, he listens, and he hasn't made anything worse." },
        { if: "wall_dark", say: "The man at the front. He's cleared a whole meeting, and he hasn't said one word about it." },
        { do: [{ set: "rack_seen" }, "The man at the front hasn't moved all morning. He's got a good coat, a good hat, and three wooden feet."] },
      ],
      use: [
        { if: "has:rack", do: [{ lose: "rack" }, { sfx: "clunk" }, "You put him back where he was. Everybody shuffles up behind him, and looks relieved."] },
        { if: "wall_dark", say: "You straighten his hat. He's done enough for one day." },
        { do: [
          { set: "rack_seen" }, { give: "rack" }, { hold: "rack" }, { sfx: "pop" }, { walk: 992 },
          "You pick up the coat rack, and take a step. So does everybody else.",
        ] },
      ],
      talk: [{ if: "has:rack", say: "You ask him if he's comfortable up there. Six people wait to hear." }, { if: "rack_seen", say: "You say excuse me. You know what he is now. It still feels rude not to." }, { do: [{ set: "rack_seen" }, "You say excuse me to the man in front. Then you see his feet. You've already said it, so you wait a second, to be polite."] }],
      lick: "Wool, rain, a little mothball. Somebody left this here a long time ago, and it's done very well for itself.",
      with: {
        vest: [{ do: [
          { lose: "vest" }, { set: "vest_rack" }, { sfx: "paper" }, { ticket: "vest" },
          "You put the vest on the coat rack. The whole line lets its breath out.",
          ["second", "Oh, thank God. Somebody's in charge."],
        ] }],
        sticker: "He doesn't need one. He's clearly a fixture.",
        ticket: "You show the coat rack the ticket. It's the longest anybody's ever looked at it.",
        coffee: "You hang a coffee on him. You take it back. It made him look busy.",
        rack: [{ do: [{ lose: "rack" }, { sfx: "clunk" }, "You put him back where he was. Everybody shuffles up behind him, and looks relieved."] }],
      },
    },
    warroom: {
      name: "war room", also: ["glass room", "meeting room", "dashboard", "red wall", "dashboards", "wall", "screens"], stand: 1120, hand: "Knock on",
      look: [
        { if: "wall_dark", say: "The war room, with nobody in it. The sign under the paper says SYNERGY 4. It's lovely and dark. You can hear the chairs relaxing." },
        "WAR ROOM. It's on a piece of paper, taped over SYNERGY 4. There's a wall of forty dashboards in there, and they're all red. You can feel it on your face.",
      ],
      use: [{ if: "has:rack", do: [{ check: bring }] }, { if: "wall_dark", say: "You knock on the glass, to enjoy it. There's no answer." }, { do: ["You knock on the glass.", { check: atTheGlass }] }],
      talk: [{ if: "has:rack", do: [{ check: bring }] }, { if: "wall_dark", say: "You say hello. It echoes. It's the best meeting anybody's had in there." }, { do: [{ check: atTheGlass }] }],
      lick: [{ if: "wall_dark", say: "Cool glass. It's a big improvement." }, "Warm glass. You come away a little bit sunburned."],
      with: { ...bring6, ticket: [{ if: "wall_dark", say: "You hold the ticket up to the glass. It's dark enough to think in there now, and they've all left." }, "You hold the ticket up to the glass. The room's too red to read it, and so's the ticket now."] },
    },
    meeting: {
      name: "meeting", also: ["people in the meeting", "the meeting", "team", "braydens team"], if: "!wall_dark", stand: 1296, person: true, hand: "Wave at",
      look: "Five people around a table, with folders up in front of their faces. They're looking at the red wall the way you'd look at the sun.",
      use: "You wave. One of them waves back. The sensor sees it, and the light goes a little greener.",
      talk: [{ if: "has:rack", do: [{ check: bring }] }, { do: [{ check: atTheGlass }] }],
      topics: meetingTopics,
      with: {
        ...bring6,
        ticket: [{ do: [["meeting", "Is that on the agenda?"], "You say it's been on the agenda for six years.", ["meeting", "Then it'll come up."]] }],
        vest: [{ do: [["meeting", "Are you him?"], "You say you're just holding it.", ["meeting", "That's what the last one said."]] }],
        sticker: [{ do: [["meeting", "Is that for a name? We've all been saying 'you' since seven."]] }],
        coffee: [{ do: [["meeting", "Is there one for everybody? Then it's a different kind of meeting."]] }],
        "*": [{ do: [["meeting", "Could you send that around afterward?"]] }],
      },
      lick: "They're behind glass. It's for everybody's safety.",
    },
    chair: {
      name: "empty chair", also: ["chair", "office chair", "seat"], stand: 1345, hand: "Sit in",
      look: [{ if: "wall_dark", say: "An empty chair in an empty room. It hasn't got anything left to prove." }, "There's one chair free, and it's turned toward the door. It looks comfortable. That's how they get you."],
      use: [
        { if: "has:rack", do: [{ check: bring }] },
        { if: "wall_dark", say: "You sit down. Nobody asks you anything. You could stay here for years, so you don't." },
        { if: "died:recurring", say: "You look at the chair. It's still turned toward you. You keep both hands where you can see them." },
        { seq: [
          [["meeting", "You're late. Grab a chair."], "You're halfway down before you remember you don't work in here. You back out slowly."],
          [["meeting", "Glad you could make it. Why don't you start?"], { scene: "sit" }, { die: "recurring" }],
        ] },
      ],
      talk: "You tell it you can't stay. It's heard that before.",
      lick: "Mesh. It's designed to support you for up to nine hours.",
      with: bring6,
    },
    sensor: {
      name: "motion sensor", also: ["sensor", "green light", "motion detector"], stand: 1296, hand: "Wave at",
      look: [
        { if: "wall_dark", say: "A motion sensor. It looked around, didn't see anybody, and took the rest of the day." },
        "A motion sensor, with a little green light. As long as somebody in there's moving, the wall stays on. They nod just enough.",
      ],
      use: [{ if: "wall_dark", say: "You keep still. You've all worked very hard for this." }, "You wave at it through the glass. It's not that kind of relationship."],
      talk: "You ask it if it ever gets a night off. It blinks. It isn't supposed to do that.",
      lick: "It's on the ceiling, on the far side of some glass. You admire it from here.",
      with: bring6,
    },
    roomdoor: {
      name: "war room door", also: ["glass door", "meeting door"], stand: 1345, hand: "Go in",
      look: [{ if: "wall_dark", say: "It's open a crack. That's as finished as a meeting ever looks." }, "A glass door. You can see in, and they can see out. It hasn't helped anybody."],
      use: [
        { if: "has:rack", do: [{ check: bring }] },
        { if: "wall_dark", say: "You put your head in. It's dark, and it smells like markers. You've got a basement to get to." },
        { do: [["meeting", "Are you the next meeting?"], { set: "room_asked" }, "You look behind you, to see if you are. There's just you.", ["meeting", "Then you're late for this one. Grab a chair."]] },
      ],
      talk: [{ if: "has:rack", do: [{ check: bring }] }, { if: "wall_dark", say: "You say 'anybody need the room?' It's the sound of real power." }, { do: [{ check: atTheGlass }] }],
      lick: "It leaves a mark, at exactly the height they'll all be looking at.",
      with: { ...bring6, sign: "You hold it up to the war room door. It's the only door they've got. You can see how they got comfortable." },
    },
    wrap: {
      name: "laminated sign", also: ["sign", "wrap up sign", "please wrap up"], stand: 1290, hand: "Tap",
      look: [{ if: "wall_dark", say: "SOMEBODY WAITING? PLEASE WRAP UP. They did. It took eleven people and a hat." }, "SOMEBODY WAITING? PLEASE WRAP UP. It's a good rule. All it needs is a somebody."],
      use: [{ if: "has:rack", do: [{ check: bring }] }, { if: "wall_dark", say: "You tap it, with respect." }, { do: ["You tap the sign, and look at them through the glass.", ["meeting", "We'd love to. Is somebody waiting?"], "They look past you, at all the nobody."] }],
      talk: [{ if: "has:rack", do: [{ check: bring }] }, { if: "wall_dark", say: "You read it out loud to an empty room. It's the easiest meeting you've ever wrapped up." }, "You read it out loud, a bit louder than you need to. One of them nods, and writes it down."],
      lick: "Laminated. Everything they really believe is laminated.",
      with: bring6,
    },
    vest: {
      name: "orange vest", also: ["vest", "safety vest", "incident commander", "incident commander vest", "hook"], stand: 1380, hand: [{ if: "vest_taken", say: "Check" }, { say: "Take" }],
      look: [{ if: ["vest_taken", "wall_dark"], say: "A bare hook. It's got no meeting left to worry." }, { if: "vest_taken", say: "A hook. Everybody in there keeps glancing at it." }, "An orange vest. The back says INCIDENT COMMANDER. It's still got the tag on. Whoever puts it on is the one who did it."],
      use: [
        { if: "vest_taken", say: "It's just the hook now. It looks relieved, for a hook." },
        { if: "wall_dark", do: [{ set: "vest_taken" }, { give: "vest" }, { sfx: "paper" }, "You take the vest. Behind you, the whole line goes quiet, to see if you're going to put it on."] },
        { do: [{ set: "vest_taken" }, { give: "vest" }, { sfx: "paper" }, "You take the vest. The whole meeting stops talking, to see if you're going to put it on."] },
      ],
      talk: "You ask it who it's waiting for. It's waiting for anybody at all.",
      lick: "Brand new plastic. It tastes like something that could happen to you.",
    },
    switch: {
      name: "light switch", also: ["switch", "lights"], stand: 1380, hand: "Flip",
      look: [{ if: "wall_dark", say: "The light switch. It's off, and so's everything else." }, "A light switch. It works. The sensor works, too. That's the trouble."],
      use: [
        { if: "wall_dark", say: "You've got it dark. You're not going to start being clever now." },
        { do: [
          { set: "flicked" }, { sfx: "clunk" },
          "You flip the switch. The whole red wall goes out.",
          { clear: "flicked" }, { sfx: "clunk" },
          "Somebody in there puts an arm up, without looking, and waves it. It all comes back on. They've done that before.",
        ] },
      ],
      talk: "You tell it it's doing its best. It clicks, a bit.",
      lick: "You've had enough of that for one day. Electricity's a small town.",
    },
    column: {
      name: "column", also: ["columns", "pillar", "pillars", "post"], hand: "Lean on",
      look: "There are two columns. They hold the building up, all day, and they don't send a weekly update about it. Neither of them's been promoted.",
      use: "You lean on it. For a second, you look like a man with a plan for the quarter.",
      talk: "You ask it how it's holding up. It takes the question literally.",
      lick: "Plaster. It's cool, a bit chalky, and completely committed.",
      with: { rack: tow("You stand him up next to the column. They've got the same posture. The line can't tell which one it's behind.") },
    },
    rug: {
      name: "carpet", also: ["floor", "carpet tiles"],
      look: "Teal carpet. It's the only thing up here that's known exactly where it goes since 6:47.",
      use: "You shuffle your slippers on it, and build up a charge. You look around for somebody in management.",
      talk: "You ask the carpet how long everybody's been standing on it. It's been a long morning down there.",
      lick: "Static, and somebody's birthday cake. From a while ago.",
    },
  },
  scenes: {
    async sit(s) {
      await s.walkMel(DOOR, 306);
      const him = await s.art(at(0, 0, s.mel("sit"), 0.8), [-60, -190, 120, 200]);
      // Everything in there's red, and now so is he.
      const red = document.createElement("canvas");
      red.width = him.width;
      red.height = him.height;
      const r = red.getContext("2d")!;
      r.drawImage(him, 0, 0);
      r.globalCompositeOperation = "source-atop";
      r.fillStyle = "rgba(168,20,44,.5)";
      r.fillRect(0, 0, red.width, red.height);
      s.hideMel(true);
      void s.pan(1240, 500);
      s.sfx("thud");
      s.over((c) => {
        c.save();
        c.beginPath();
        c.rect(1069, 76, 226, 180);
        c.clip();
        c.drawImage(red, 1272 - 60, 283 - 190, 120, 200);
        c.restore();
      });
      await s.wait(1500);
      await s.fade(true);
      await s.wait(500);
    },
    async vest(s) {
      await wearVest(s);
      await s.say(["second", "Is that him?"]);
      await s.say(["meeting", "That's him."]);
      s.sfx("bad");
      await s.wait(400);
    },
  },
  reset,
  draw, light, fore,
};

export default second;
