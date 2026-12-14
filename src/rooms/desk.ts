// The help desk. The script. The drawing is in desk.art.ts.
import type { Box, Choice, Doc, Entry, Room, Stage, Step } from "../types";
import { at } from "../art/kit";
import { noreen } from "../art/staff";
import { draw, fore, light } from "./desk.art";
import { wearVest } from "./hq";

const LETTER: Doc = {
  style: "paper", title: "TO: IT",
  lines: [
    "Re: 000417. You're right about Walt. I had to close it.",
    "I've put you down as his backup. The key's enclosed.",
    "If you don't want to do it, just say so.",
  ],
  foot: "Noreen, Help Desk. (Six years ago.)",
};

// ------------------------------------------------------------------ the phone call

/** She's eight feet away. Neither of them's going to bring it up. */
const fixed: Step[] = [
  "It's the clearest call you've ever been on. She's eight feet away. Click. Then a second click.",
  { set: "heater_on" }, { sfx: "on" },
  ["noreen", "Oh! Oh, it's GLOWING. You're a genius."],
  { clear: "calling" }, { set: "is_it" }, { ticket: "heater" },
  "She turns around to tell somebody. That's you.",
  ["noreen", "...You're shorter."],
  { clear: "offhook" }, { pose: "", ms: 0 }, { sfx: "clunk" },
  ["noreen", "Your mail's been piling up."],
];
const diagnose = (left: ("ticket" | "plug")[]): Step => ({ ask: [
  ...left.map((k): Choice => ({
    say: k === "ticket" ? "I'll open a ticket." : "Is it plugged in?",
    do: [k === "ticket" ? ["noreen", "Oh, please don't. I'm at zero."] : ["noreen", "I'm not new."], diagnose(left.filter((o) => o !== k))],
  })),
  { say: "Have you tried turning it off and on again?", do: [["noreen", "Have I... hang on."], ...fixed] },
] });
/** For as long as it takes. He puts it down when he moves, or when somebody says so. */
const pickUp: Step[] = [{ set: "offhook" }, { pose: "call", ms: 1e7 }];
const hangUp: Step[] = [{ clear: "calling" }, { clear: "offhook" }, { pose: "", ms: 0 }, { sfx: "clunk" }];
const callHer: Entry[] = [
  { if: "is_it", seq: [
    [...pickUp, "You pick it up and say hello.", ["noreen", "I'm right here, you know."], { clear: "offhook" }, { pose: "", ms: 0 }, { sfx: "clunk" }, "You both agree it was better on the phone."],
    [...pickUp, ["noreen", "Still right here."], { pose: "", ms: 0 }, { clear: "offhook" }],
  ] },
  { do: [
    ...pickUp,
    { check: [{ seq: [
      "It's as dead as every other phone in the building. You pick it up anyway, and say hello. It's just what you do when you see a phone.",
      "You pick up the dead phone, and say hello into it.",
    ] }] },
    { set: "calling" }, { sfx: "pop" },
    "Eight feet behind you, somebody sits up very straight.",
    ["noreen", "IT? Is that YOU?"],
    { ask: [
      { say: "IT. What seems to be the trouble?", do: [
        ["noreen", "Oh, thank goodness. It's my heater. It's been out since 6:47, and I don't want to make a fuss."],
        ["noreen", "You sound so close."],
        diagnose(["ticket", "plug"]),
      ] },
      { say: "This is Mel.", do: [["noreen", "Who? Oh. Sorry, you've got the wrong number."], ...hangUp, "She hangs up on you. You hear it with your other ear."] },
      { say: "I need the basement key.", do: [["noreen", "Well, you'd have to ask IT."], ...hangUp, "She hangs up. She'd sounded so happy for a second there."] },
      { say: "Hang up.", do: [...hangUp, ["noreen", "Hello? ...He must've got another call."]] },
    ] },
  ] },
];

// ------------------------------------------------------------------ Noreen

const topics: Choice[] = [
  { say: "I'm IT.", if: "!is_it", do: [
    ["noreen", "Oh, no. No, IT's taller."],
    "You ask if she's ever seen him.",
    ["noreen", "I don't need to. We talk every day. If you were IT, you'd have CALLED."],
  ] },
  { say: "I'm Mel.", if: "!is_it", do: [["noreen", "I don't have a Mel. Is that with two L's? I don't have that one, either."]] },
  { say: "Where is IT?", if: "!is_it", do: [["noreen", "He's just stepped out."], "You ask her when.", ["noreen", "Before I started."]] },
  { say: "Is the heater broken?", if: "!is_it", do: [
    { set: "heater_seen" },
    ["noreen", "Don't SAY that. If it's broken, it's a ticket. If it's a ticket, I'm at one."],
    "She's wearing two coats. You can see her breath. The board behind her says zero.",
  ] },
  { say: "Could I have what's on that desk?", if: ["!is_it", "env_seen"], do: [["noreen", "That's IT's mail. I can't give it out. I'd have to hear it from him."]] },
  { say: "Have there been a lot of calls today?", if: "is_it", do: [["noreen", "Just the one. It was wonderful."]] },
  { say: "Have there been a lot of calls today?", if: "!is_it", do: [["noreen", "Not one! It's been wonderful."], ["noreen", "I did think that was odd."]] },
  { say: "You closed my ticket.", if: "env_taken", do: [
    ["noreen", "You get four minutes a ticket. I read yours for three and a half."],
    ["noreen", "There's no box for 'he's right.' So I closed it, and I went down to see Walt on my lunch."],
    { ticket: "t417" },
    "Six years you've been mad at four minutes. You're going to need something else to think about in the shower.",
  ] },
  { say: "How many of you are there?", do: [["noreen", "Just me. There were eleven. They automated ten."], "You look at the ten empty cubicles.", ["noreen", "It's down at the moment."]] },
];

const SEATED: Box = [-60, -190, 120, 200];
/** In the visitor's chair, for a line, and then up again. */
async function rest(s: Stage, line: string): Promise<void> {
  const him = await s.art(at(0, 0, s.mel("sit"), 0.92), SEATED);
  s.hideMel(true);
  s.under((c) => c.drawImage(him, 704 - 60, 292 - 190, 120, 200));
  s.sfx("thud");
  await s.say(line);
  s.under(null);
  s.hideMel(false);
}

const desk: Room = {
  id: "helpdesk",
  name: "The help desk",
  width: 780,
  floor: { x0: 60, x1: 740, y0: 304, y1: 326 },
  start: { x: 104, y: 312 },
  music: [{ if: "heater_on", play: "warm" }, { play: "upstairs" }],
  view: { warm: "heater_on", next: "next", noEnvelope: "env_taken", calling: "calling", offHook: "offhook", turned: "is_it", worn: "worn", sticker: "sticker_on" },
  ways: { out: "door", back: "door", left: "door" },
  survey: [{ if: "next", say: "The help desk. It's warm, there are two of you, and there's a one on the board." }, { if: "heater_on", say: "The help desk. It's warm, and there are two of you." }, "The help desk. There's one person, two desks, and a lot of room for growth."],
  enter: [
    { if: "!desk_seen", do: [
      { set: "desk_seen" },
      "The help desk. You've talked to this room every day for nine years. You'd always pictured more people.",
      "There are two desks, back to back. One's got Noreen at it. The other one's got a lamp on, and a sign that says IT.",
    ] },
  ],
  actors: [
    { id: "noreen", box: [-54, -98, 108, 144],
      frames: Object.fromEntries((["", "phone", "turn"] as const).flatMap((how) => [false, true].flatMap((oneCoat) => (["", "talk", "blink"] as const).map((face) =>
        [how + (oneCoat ? "warm" : "") + face, noreen({ oneCoat, talk: face === "talk", blink: face === "blink", phone: how === "phone", up: how === "phone", turn: how === "turn" })])))),
      play: (t, s) => {
        const how = s.view.calling ? "phone" : s.view.turned && s.mel.x > 310 ? "turn" : "", shiver = s.view.warm || s.still || t % 2900 > 420 ? 0 : Math.sin(t / 18) * 1.1;
        const face = s.talking && Math.floor(t / 130) % 2 ? "talk" : t % 4200 > 4050 ? "blink" : "";
        return { frame: how + (s.view.warm ? "warm" : "") + face, x: 310 + shiver, y: 178 };
      } },
  ],
  things: {
    door: {
      name: "door", also: ["way out", "exit", "second floor"], stand: 84, hand: "Leave",
      look: "The way out. From in here, the glass says KSED PLEH. It's the noise you make on Fridays.",
      use: [{ do: [{ go: "second", x: 276 }] }],
      talk: "You tell the door you're just looking.",
      lick: "Frosted glass. It isn't frosting.",
      with: { sign: "You hold it up to the door. That'd leave the two of you in here, looking for the other one." },
    },
    serving: {
      name: "NOW SERVING sign", also: ["now serving", "counter", "number sign"], stand: 160, hand: "Flip",
      look: [
        { if: "next", say: "NOW SERVING 000417. You feel like you should stand up straighter." },
        { if: "has:ticket", say: "NOW SERVING 000416. You check your ticket. It's 000417. You've been next for six years." },
        "NOW SERVING 000416.",
      ],
      use: [{ if: "next", say: "You leave it. You want to look at it for a while." }, { do: [["noreen", "Don't touch that, please. People are waiting."], "You are."] }],
      talk: [{ if: "next", say: "You read the number out, in the voice. You come forward." }, "You read the number out, in the voice. Nobody comes forward."],
      lick: "Dust. It's about six years deep.",
      with: { ticket: [{ if: "next", say: "You hold it up. 000417, and 000417. You could frame the pair of them." }, "You hold up your ticket. 000417. The sign says 000416. You've never felt so close to anything."] },
    },
    numbers: {
      name: "number machine", also: ["take a number", "ticket machine", "number", "dispenser"], stand: 184, hand: "Take one",
      look: [{ if: "next", say: "TAKE A NUMBER. The little paper tongue's sticking out. The sign over it says 000417. It only took six years to get to you." }, "TAKE A NUMBER. The little paper tongue's sticking out. The sign over it says 000416."],
      use: [{ seq: [
        ["You take a number. It's 88,214.", ["noreen", "It shouldn't be long."]],
        "You take another one. It's 88,215. You let yourself go first.",
        "You leave it alone. You've already got two people ahead of you, and you're both of them.",
      ] }],
      talk: "You tell the machine it's sticking its tongue out at you. It can't help it. It's how it's made.",
      lick: "Tongue to tongue. It gives you 88,216.",
    },
    board: {
      name: "whiteboard", also: ["open tickets", "board", "zero", "white board"], stand: 240, hand: "Wipe",
      look: [
        { if: "next", say: "OPEN TICKETS: 1. It's yours. It's the best-looking one you've ever seen." },
        "OPEN TICKETS: 0. The whole internet's down, and nobody's been able to tell her.",
      ],
      use: [{ if: "next", do: [["noreen", "Leave it. I like it."]] }, { do: [["noreen", "Please don't. I only just got it there."], "It's got a date under it. It's from 2021."] }],
      talk: [{ if: "next", say: "You say 'one' to it, quietly. Noreen says it back." }, "You say 'zero' to it, quietly. You understand the appeal. You've closed things you shouldn't have."],
      lick: [{ if: "next", say: "Marker, and it's still wet. You've got a faint number one on your tongue." }, "Marker. The zero's so old that it doesn't come off on your tongue."],
    },
    noreen: {
      name: "Noreen", also: ["help desk lady", "woman", "help desk person", "coats"], stand: 244, person: true, hand: "Wave at",
      look: [
        { if: "is_it", say: "Noreen. She's down to one coat. She keeps looking at you, and then about six inches above you." },
        "Noreen, on the help desk. She's got two coats on, one over the other, and she's facing the other way from the only lamp.",
      ],
      use: [{ if: "is_it", say: "You wave. She waves back, and then she writes down that she did." }, "You wave. She waves back in a fingerless glove, and then puts the fingers away again."],
      talk: [
        { if: "is_it", seq: [[["noreen", "It's so nice to put a face to the hold music."]], [["noreen", "You really do sound just like yourself."]]] },
        { seq: [[["noreen", "Help desk! Have you got a number?"], "You know that voice. It's told you your call was important about four thousand times. It was always true."], [["noreen", "I'm sorry, I can't really talk. I'm expecting IT."]]] },
      ],
      topics,
      with: {
        ticket: [
          { if: "env_taken", do: [
            ["noreen", "That's the one."],
            ["noreen", "You get four minutes a ticket. I read yours for three and a half, and there's no box for 'he's right.'"],
            ["noreen", "So I closed it, and I went down to see Walt on my lunch."],
            { ticket: "t417" },
          ] },
          { if: "is_it", do: [["noreen", "I remember that one. Check your mail."]] },
          { do: [["noreen", "That's closed. It says closed, look. You've brought me a closed one."], "She reads a bit more of it than she has to. Then she gives it back, quickly."] },
        ],
        key: [{ do: [["noreen", "You didn't say so. I wasn't sure if you'd seen it, or if you were being brave."]] }],
        vest: [{ if: "is_it", do: [["noreen", "Oh, I don't need it. I'm WARM."], "She says it twice. It's the first time she's had the chance."] }, { do: [["noreen", "Is that warm? I mean, I'm fine."]] }],
        coffee: [{ do: [["noreen", "That says WALT. Is he all right? He's usually the one who comes about the heater."]] }],
        sticker: [{ if: "is_it", do: [["noreen", "Oh, you have it. You only just got here."]] }, { do: [["noreen", "Oh, I'm not visiting. I'm just cold. I'm not cold."]] }],
        "*": [{ if: "is_it", do: [["noreen", "Is that for me? Do I need to log it?"]] }, { do: [["noreen", "You'd need to fill out a form for that. And then I'd have a form."]] }],
      },
      lick: [{ do: [["noreen", "Is that a TICKET? Please don't let that be a ticket."]] }],
    },
    hdesk: {
      name: "Noreen's desk", also: ["her desk", "noreens desk", "monitor", "pencils", "pencil pot", "computer"], stand: 416, hand: "Lean on",
      look: "Noreen's desk. The pencils are sharp, and the monitor's off. She's got it turned away from the door, in case it comes back on with bad news.",
      use: [{ if: "is_it", do: [["noreen", "You've got one of your own, you know."], "You do know. You keep checking."] }, { do: [["noreen", "That side's for staff."], "You go back around to the other side. It's also for staff. It's for you."] }],
      talk: "You say good morning to the monitor. It's still asleep. It's got the right idea.",
      lick: "Veneer, hand cream, and nine years of other people's problems.",
    },
    hphone: {
      name: "Noreen's phone", also: ["noreens phone", "her phone"], stand: 414, hand: "Pick up",
      look: "Her phone. It's dead, and very clean. One button's worn down to nothing. She's got a hand near it, in case.",
      use: [{ if: "is_it", do: [["noreen", "Who are you calling? You're right here."]] }, { do: [["noreen", "Could you not? I'm expecting IT."]] }],
      talk: "You say hello to the phone. It isn't the one for that.",
      lick: [{ do: [["noreen", "That's going to need a wipe."], "She's already got one out."] }],
    },
    heater: {
      name: "space heater", also: ["heater", "folder", "warning light"], stand: 210, hand: [{ if: "heater_on", say: "Warm up" }, { say: "Turn on" }],
      look: [
        { if: "heater_on", say: "It's glowing. One of the coats has come off. The other one's waiting to be sure." },
        { do: [{ set: "heater_seen" }, "An old space heater, and it's cold. There's a folder propped up in front of its warning light, so it can't be warning anybody."] },
      ],
      use: [
        { if: "heater_on", say: "You warm your hands. The plaid on your knees is starting to feel like a decision." },
        { do: [{ set: "heater_seen" }, ["noreen", "Please don't fix it. If you fix it, then it was broken."], ["noreen", "And if it was broken, I'm at one."]] },
      ],
      talk: [{ if: "heater_on", say: "You tell it that it did great. It ticks at you." }, "You ask it what's wrong. There's a red glow behind the folder that'd love to tell you."],
      lick: [{ if: "heater_on", say: "You get close enough to feel it on your tongue, and you make the first good decision of the day." }, "Cold iron. That's the complaint."],
    },
    lamp: {
      name: "desk lamp", also: ["lamp", "light"], stand: 412, hand: "Switch off",
      look: [
        { if: "is_it", say: "You look under the shade. There's a tag: LEAVE ON FOR MEL. FRONT DESK. Noreen thinks IT leaves it on for her. You turn the tag back around." },
        "A brass lamp, on a desk with nobody at it. Somebody's left a light on.",
      ],
      use: [{ if: "is_it", say: "You reach for the switch. Then you see how far the light goes. It goes right to the edge of her keyboard. You leave it on." }, { do: [["noreen", "Leave that, please. IT leaves it on for me."], "You can't remember doing that."] }],
      talk: "You thank it for waiting up.",
      lick: "Warm brass. It's the first thing in this building that's felt like somebody's house.",
    },
    mydesk: {
      name: "IT's desk", also: ["it desk", "my desk", "desk", "nameplate", "its desk"], stand: 560, hand: "Sit at",
      look: [
        { if: "is_it", say: "It's your desk. You've had it for nine years. It's nicer than the one you've got." },
        "The nameplate says IT. There's a blotter, a lamp, and not one thing out of place. It's been nine years, and it's ready when you are.",
      ],
      use: [{ if: "is_it", do: [{ scene: "mydesk" }] }, { do: [["noreen", "That's IT's."], "You say you know. You stand next to it for a bit."] }],
      talk: "You say sorry to the desk. You'd have come in, if you'd known it was expecting somebody.",
      lick: "Lemon. Somebody's been dusting it every week.",
    },
    myphone: {
      name: "IT's phone", also: ["phone", "my phone", "its phone", "telephone", "call noreen", "call her"], stand: 450, hand: "Pick up",
      look: [
        { if: "is_it", say: "Your phone. It's dead, and it's the best call it's ever had." },
        "IT's phone. It's like new. Over on Noreen's phone, the button marked IT is worn right down.",
      ],
      use: callHer,
      talk: callHer,
      lick: "Plastic. It's never been breathed on. You've changed that.",
    },
    cards: {
      name: "birthday cards", also: ["cards", "card", "birthday card"], stand: 622, hand: "Read",
      look: "Nine birthday cards, all to IT. Well, eight. One says GET WELL. That was the year you had the flu and didn't mention it.",
      use: [{ seq: [
        "You open one. HAPPY BIRTHDAY, IT! Eleven people signed it. You open the next one. Ten people signed it.",
        "You open the last one. It just says 'Noreen.' She's written it pretty big, so the card doesn't look empty.",
      ] }],
      talk: "You say thank you to nine birthday cards. It's a bit late for most of them.",
      lick: "Glitter. That's yours now. That's yours forever.",
    },
    envelope: {
      name: "IT's mail", also: ["envelope", "thick envelope", "mail", "its mail", "letter", "memos", "pile"], stand: 566, hand: [{ if: "env_taken", say: "Sort" }, { say: "Take" }],
      look: [{ if: "env_taken", say: "Six years of memos, and none of them are holding anything up anymore. The top one says PLEASE READ. So does the next one." }, { do: [{ set: "env_seen" }, "A thick brown envelope, at the bottom of six years of memos. It says TO: IT. Something in it's heavier than paper."] }],
      use: [
        { if: "env_taken", say: "You read one. It's about the memo under it. You put it back, and square up the edges, and that's the filing done." },
        { if: "!is_it", do: [{ set: "env_seen" }, ["noreen", "That's IT's."], "You say that's you.", ["noreen", "IT's taller."]] },
        { do: [
          { set: "env_taken" }, { give: "key" }, { sfx: "paper" },
          "You slide it out from under the memos. It's been sitting here for six years, one flight of stairs up from a hook that says ASK IT.",
          { doc: LETTER },
          { ticket: "key" },
          "There's a key in the bottom, on a paper tag. It says WALT, OR IT.",
          ["noreen", "You didn't say so. So, thank you."],
          "You've been Walt's backup for six years. You like to think you've done a good job.",
          { scene: "seeBoard" }, { set: "next" }, { sfx: "clunk" },
          "She leans back, wipes the zero off the board, and puts up a one. Then she flips the sign. NOW SERVING 000417.",
          ["noreen", "There. That zero was bothering me."],
          { scene: "comeBack" },
        ] },
      ],
      talk: "You say hello to your mail. It's been meaning to write.",
      lick: [{ do: [["noreen", "That's a federal... is that federal? It's at least a form."]] }],
    },
    mychair: {
      name: "chair in a bag", also: ["its chair", "plastic", "plastic bag", "bag"], stand: 562, hand: "Unwrap",
      look: [{ if: "is_it", say: "Your chair, still in the bag it came in. It's the only thing in IT that's never had a problem." }, "IT's chair. It's still in the plastic, with a knot in the top. She's been keeping it fresh."],
      use: [{ if: "is_it", say: "You get as far as the knot. She tied it nine years ago, and she meant it." }, { do: [["noreen", "He'll want to do that himself."]] }],
      talk: "You ask the chair if it can breathe in there. It squeaks.",
      lick: "Plastic, with a chair behind it. You're a careful man.",
    },
    sampler: {
      name: "cross-stitch", also: ["sampler", "embroidery", "frame", "it happens to everybody"], stand: 526,
      look: "IT HAPPENS TO EVERYBODY. It's cross-stitched, with flowers. Under that, very small, it says 'IT, over the phone.'",
      use: "You straighten it. You remember saying that. It was a Thursday. You were eating soup.",
      talk: [{ if: "is_it", do: [["noreen", "I'd deleted everything. The whole company. You said that, and then you said 'hang on,' and I could hear soup."]] }, { do: [["noreen", "IT said that. Everything he says is like that."], "You mostly say 'is it plugged in.'"] }],
      lick: "It's behind glass. She's thought of everything.",
    },
    chair: {
      name: "visitor's chair", also: ["chair", "waiting chair", "waiting to see it", "seat"], stand: 640, hand: "Sit in",
      look: "One chair, under a sign that says WAITING TO SEE IT. The seat's like new. You've never come, so it's never been anybody's turn.",
      use: [
        { if: "is_it", do: [{ scene: "short" }] },
        { if: "died:noshow", say: "You look at the chair. You know how this goes. He doesn't turn up." },
        { seq: [
          [{ scene: "wait" }],
          [{ scene: "sit" }, { die: "noshow" }],
        ] },
      ],
      talk: "You ask it if it's been waiting long. It's got a little sign and everything.",
      lick: "Brand new vinyl. Nine years old.",
    },
    cubes: {
      name: "empty cubicles", also: ["cubicles", "cubicle", "dark"], stand: 690, hand: "Peek in",
      look: "Ten empty cubicles. They had ten people. Then they had an app that was like ten people. Then it was 6:47.",
      use: "You look in the first one. There's a mug that says ASK ME ABOUT TICKETS. You don't. It's still too soon.",
      talk: "You say 'hello?' into the dark. A very old screensaver doesn't answer.",
      lick: "Carpet, but vertical. Who thought of that?",
    },
    rug: {
      name: "carpet", also: ["floor"],
      look: "The same teal carpet. There's one path worn in it, and it goes from her desk to the lamp and back.",
      use: "You stand on the worn bit. It's got a good view of somebody else's desk.",
      talk: "You ask the carpet if it's all right. It's been walked all over, but only by one person.",
      lick: "Wool mix. Two coats' worth of fluff.",
    },
  },
  scenes: {
    vest: wearVest,
    seeBoard: (s) => s.pan(200, 800),
    comeBack: (s) => s.pan(s.melAt().x, 700),
    wait: (s) => rest(s, "You sit down and wait to see IT. It's a nice chair. After a few minutes, you remember who you're waiting for."),
    short: (s) => rest(s, "You sit down to wait for IT. IT's already here. It's the shortest wait of your career."),
    async mydesk(s) {
      const him = await s.art(at(0, 0, s.mel("sit"), 0.92), SEATED);
      await s.fade(true);
      s.hideMel(true);
      s.under((c) => {
        // He's behind the desk, and the phone, and the first two birthday cards.
        c.save();
        c.beginPath();
        for (const [x, w, y] of [[440, 47, 219], [487, 35, 201], [522, 6, 219], [528, 22, 190]] as const) c.rect(x, 40, w, y - 40);
        c.clip();
        c.drawImage(him, 506 - 60, 283 - 190, 120, 200);
        c.restore();
      });
      await s.fade(false);
      await s.say("You sit down. The plastic squeaks. You've got a desk. You get up before you get used to it.");
      await s.fade(true);
      s.under(null);
      s.hideMel(false);
      await s.fade(false);
    },
    async sit(s) {
      const him = await s.art(at(0, 0, s.mel("sit"), 0.92), SEATED);
      s.hideMel(true);
      s.under((c) => c.drawImage(him, 704 - 60, 292 - 190, 120, 200));
      s.sfx("thud");
      await s.say("You sit down and wait to see IT.");
      for (const line of ["It gets to be ten.", "It gets to be lunch.", "The lamp's still on."]) {
        await s.fade(true);
        await s.wait(250);
        await s.fade(false);
        await s.say(line);
      }
      await s.fade(true);
    },
  },
  draw, light, fore,
};

export default desk;
