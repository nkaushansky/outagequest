// Main Street. The script. The drawing is next door, in street.art.ts.
import type { Entry, Room, Step } from "../types";
import { at, circ } from "../art/kit";
import { burrito, craig, dog, merle, merlesArm, onAir, pigeon, robot, truck, van } from "../art/cast";
import { slippers } from "../art/mel";
import { draw, fore, light } from "./street.art";

const TRUCK = { x: 1166, y: 300 };
const CRAIG = 980;
const ROBOT = { x: 672, y: 278 };

const CAB = "M139,-85 L147,-125 Q148,-130 152,-130 H194 Q199,-130 201,-125 L213,-85Z";

// The pump once the hose is back on it, pasted over the one that's still filling the truck.
const PUMP: [number, number, number, number] = [1040, 80, 150, 220];
const HUNG_UP = { pumped: true, hungUp: true, adBoat: true, adTag: true, adLast: true };

// The dog, over on the far side, where Mel was planning to sit.
const shotgun = (o: { pant?: boolean; blink?: boolean }) =>
  `<clipPath id="far"><path d="${CAB}"/></clipPath><g clip-path="url(#far)">${at(191, -88, dog(o), 0.78, 5)}</g>`;

// Merle, sitting in the cab with his elbow out.
const driver = (o: { talk?: boolean; blink?: boolean }) =>
  `<clipPath id="cab"><path d="${CAB}"/></clipPath><g clip-path="url(#cab)">${at(162, -90, merle(o), 0.48)}</g>` + at(162, -84, merlesArm());

// ------------------------------------------------------------- the pump

/** The pump has standards. */
const judge: Entry[] = [
  { if: ["ad_boat", "ad_tag", "ad_last"], do: [
    ["pump", "A BOAT. TWELVE DOLLARS. LAST DAY."],
    ["pump", "I HAVE NEVER SEEN AN AD THIS GOOD."],
    { set: "pumped" }, { scene: "pumping" }, { ticket: "pumped" },
    ["pump", "THANK YOU FOR YOUR ATTENTION."],
    { check: [
      { if: "merle_asked", do: [["merle", "Well, how about that. Hop in, IT."]] },
      { do: [{ set: "merle_asked" }, { ticket: "ride" }, ["merle", "Well, how about that. You need a ride someplace?"]] },
    ] },
  ] },
  { if: ["ad_boat", "ad_tag"], do: [["pump", "A BOAT FOR TWELVE DOLLARS. I'M INTERESTED, BUT I DON'T FEEL RUSHED."]] },
  { if: ["ad_boat", "ad_last"], do: [["pump", "LAST DAY FOR BOATS? THAT'S JUST SAD NEWS."], ["pump", "HOW MUCH WERE THEY?"]] },
  { if: ["ad_tag", "ad_last"], do: [["pump", "LAST DAY TO SPEND TWELVE DOLLARS. I'M IN A HURRY AND I DON'T KNOW WHY."], ["pump", "WHAT AM I BUYING?"]] },
  { if: "ad_boat", do: [["pump", "THAT'S A BOAT WITH NO PRICE ON IT. THAT'S ART. ART IS NOT PERMITTED AT THIS PUMP."]] },
  { if: "ad_tag", do: [["pump", "TWELVE DOLLARS. FOR WHAT?"]] },
  { if: "ad_last", do: [["pump", "LAST DAY OF WHAT? NOW I'M JUST WORRIED."]] },
  { seq: [
    [
      ["pump", "WELCOME! YOUR GAS WILL BEGIN AFTER THIS SHORT MESSAGE."],
      "The screen shows a little circle going around. It's been going around since 6:47.",
    ],
    [["pump", "YOUR MESSAGE IS STILL LOADING."], ["pump", "YOU CAN ALSO SHOW ME ONE YOURSELF. THERE'S A FRAME UP TOP FOR SMALL BUSINESSES."]],
  ] },
];

const hang = (item: string, flag: string): Entry[] => [
  { do: [{ lose: item }, { set: flag }, { sfx: "paper" }, { wait: 350 }, { check: judge }] },
];
const inFrame: Record<string, Entry[]> = {
  boat: hang("boat", "ad_boat"),
  tag: hang("tag", "ad_tag"),
  banner: hang("banner", "ad_last"),
  ticket: [{ do: [["pump", "THAT'S A COMPLAINT."]] }],
  cable: [{ do: [["pump", "THAT'S A CABLE. NOBODY WANTS A CABLE."], "You try not to take that personally."] }],
};

// ------------------------------------------------------- everybody else

const getSign: Step[] = [
  { scene: "climb" },
  { set: "banner_taken" }, { give: "banner" }, { sfx: "paper" }, { ticket: "banner" },
  "You climb up on the robot and take down the sign. For the first time since 1994, it isn't the last day.",
];

const leave: Step[] = [
  "You go around to the other side. The dog got there first. You get in the back.",
  { scene: "aboard" },
  "The truck's radio works. It's only ever had the one job.",
  ["brayden", "...and I'm proud to announce that my team has personally restored service to one gas pump."],
  ["merle", "Who's that fella?"],
  "You tell him that's who's in charge.",
  ["merle", "Of what?"],
  { scene: "leave" },
  { check: [
    { if: { any: ["has:cable", "has:end"] }, do: [{ lose: "cable" }, { lose: "end" }, "It's eleven miles. Around mile six, the dog finds the cable in your pocket. You let it have the cable."] },
    "It's eleven miles to headquarters. You think about it the whole way.",
  ] },
  { card: { title: "End of Act One", text: "It's quarter to nine. The internet's still down. At least you're dressed for part of this.", button: "Go in to work" } },
  { go: "front" },
];
/** He's only asking. But there's no coming back, so it's worth asking. */
const board: Step[] = [
  ["merle", "That everything?"],
  { ask: [
    { say: "That's everything.", do: leave },
    { say: "Give me a minute.", do: [["merle", "I've got nothing BUT."]] },
  ] },
];

/** He's a smart man. It's been a long morning. */
const walt: Entry[] = [
  { if: "postcard_seen", say: "'What if Walt goes on vacation?' You hold it next to ON VACATION. You don't know what you expected the second time." },
  "You hold up your ticket about Walt. The sign says Walt's ON VACATION. It's a common name. You're sure it's a common name.",
];

const street: Room = {
  id: "street",
  name: "Main Street",
  width: 1470,
  floor: { x0: 24, x1: 1440, y0: 300, y1: 326 },
  start: { x: 96, y: 312 },
  music: "street",
  view: {
    noTag: "tag_taken", noBanner: "banner_taken", pumped: "pumped",
    adBoat: "ad_boat", adTag: "ad_tag", adLast: "ad_last", delivered: "robot_done", lamp: "lamp_on", quarter: "jar_paid",
  },
  ways: { in: "home", left: "home", back: "home", right: "truck", out: "truck" },
  survey: "Main Street, in the town of Uptime. Population 2,114, all of them wondering if it's just them.",
  enter: [
    { if: "!street_seen", do: [
      { set: "street_seen" },
      "Main Street. It looks just like it does from your window, except now you're in the way.",
      "Headquarters is eleven miles east. You don't have a car. You have a subscription to one.",
    ] },
  ],
  actors: [
    { id: "pigeon", box: [-28, -38, 56, 42], frames: { up: pigeon(), peck: pigeon({ peck: true }) },
      play: (t) => ({ frame: t % 5200 > 4300 && Math.floor(t / 150) % 2 ? "peck" : "up", x: 200, y: 187 }) },
    { id: "tv", box: [0, 0, 80, 60], frames: { a: at(0, 0, onAir(), 0.725), b: at(0, 0, onAir({ talk: true }), 0.725), c: at(0, 0, onAir({ blink: true }), 0.725) },
      play: (t, s) => ({ frame: s.still ? "a" : t % 3700 > 3560 ? "c" : Math.floor(t / 140) % 5 < 2 ? "b" : "a", x: 720, y: 149 }) },
    { id: "robot", box: [-44, -96, 92, 104], frames: { lost: robot(), done: robot({ done: true }) },
      play: (t, s) => {
        const p = (t % 2600) / 2600;
        const bump = s.view.delivered || s.still ? 0 : p < 0.1 ? Math.sin(p * 10 * Math.PI) * -4 : 0;
        return { frame: s.view.delivered ? "done" : "lost", x: ROBOT.x, y: ROBOT.y + bump };
      } },
    { id: "burrito", if: "robot_done", box: [-26, -76, 42, 28], frames: { on: burrito() }, play: () => ({ frame: "on", x: ROBOT.x, y: ROBOT.y }) },
    { id: "craig", if: "!craig_gone", box: [-60, -192, 124, 204],
      frames: { ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => ["r" + i, craig({ run: i / 8 })])), ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => ["t" + i, craig({ run: i / 8, talk: true })])) },
      play: (t, s) => ({ frame: (s.talking && Math.floor(t / 130) % 2 ? "t" : "r") + (s.still ? 1 : Math.floor(t / 85) % 8), x: CRAIG, y: 306 }) },
    { id: "truck", box: [-8, -142, 286, 156], frames: { on: at(0, 0, truck()) }, play: () => ({ frame: "on", x: TRUCK.x, y: TRUCK.y }) },
    { id: "dog", box: [-8, -142, 286, 156], frames: { on: shotgun({}), pant: shotgun({ pant: true }), blink: shotgun({ blink: true }) },
      play: (t, s) => ({ frame: s.still ? "on" : t % 3300 > 3180 ? "blink" : t % 7000 > 3600 && Math.floor(t / 210) % 2 ? "pant" : "on", x: TRUCK.x, y: TRUCK.y }) },
    { id: "merle", box: [-8, -142, 286, 156], frames: { on: driver({}), blink: driver({ blink: true }), talk: driver({ talk: true }) },
      play: (t, s) => ({ frame: s.talking && Math.floor(t / 130) % 2 ? "talk" : t % 5100 > 4940 ? "blink" : "on", x: TRUCK.x, y: TRUCK.y }) },
  ],
  things: {
    sky: {
      name: "sky", also: ["sunrise", "sun", "hills", "morning"],
      look: "It's a beautiful morning. It hasn't heard.",
      use: "You reach up. It's a good stretch. You should do that more.",
      talk: "You ask the sky for a sign. There's one right there. It says UPTIME.",
      lick: "You stick out your tongue. It's a little early for snow.",
    },
    cloud: {
      name: "cloud", also: ["actual cloud"],
      look: "A cloud. It's up, it's stable, and it's never asked anybody for a password.",
      use: "You can't reach it. You don't have access. You never have.",
      talk: "You ask the cloud how it does it. It drifts. That's probably the answer.",
      lick: "You stick your tongue out at it. You've worked for a cloud for years, and it's the first feedback you've given.",
    },
    tower: {
      name: "water tower", also: ["tower", "uptime"],
      look: "The water tower says UPTIME. That's the name of the town. It was never a promise.",
      use: "It's half a mile off. You turn an imaginary valve and feel a little better.",
      talk: "You yell 'UPTIME!' at it. Somebody's dog agrees.",
      lick: "You'd need a ladder, and a better reason.",
    },
    home: {
      name: "your house", also: ["house", "home", "front door", "my house", "inside", "office"], stand: 84, hand: "Enter",
      look: "Your house. Your office window is the red one.",
      use: [
        { if: "!home_hello", do: [{ set: "home_hello" }, ["door", "Welcome back, Mel Home Two! Everything's OK!"], { go: "office", x: 552, flip: true }] },
        { do: [{ go: "office", x: 552, flip: true }] },
      ],
      talk: [{ do: [["door", "Everything's OK! I have it in writing."]] }],
      lick: [{ do: [["door", "Thank you for your feedback."]] }],
    },
    mailbox: {
      name: "mailbox", also: ["mail", "letter"], stand: 168, hand: "Open",
      look: "Your mailbox. The flag's up, which means you're sending something. You haven't sent anything since 2011.",
      use: "There's one letter in it. It's asking you to go paperless.",
      talk: "You whisper into the slot. It's the most secure message you've ever sent.",
      lick: "Cold tin. A curtain closes across the street.",
      with: { ticket: "You could mail it to headquarters. It'd get there Thursday, and they'd close it Friday." },
    },
    pigeon: {
      name: "pigeon", also: ["bird"], stand: 168,
      look: "A pigeon. As of this morning, it's the fastest messaging service in the county.",
      use: "You reach for it. It moves over exactly one inch. It knows what it's worth today.",
      talk: "You ask if it has any openings. It looks at the mailbox, then at you. It's booked.",
      lick: "You lean in. The pigeon looks at you until you lean back out.",
      with: { ticket: "You hold out the ticket. The pigeon reads the priority, and decides to walk." },
    },
    table: {
      name: "yard sale", also: ["table", "lamp", "old tv", "old television"], stand: 216, hand: "Try the lamp",
      look: "A yard sale with nobody running it. There's a lamp, an old television, and a jar for the money.",
      use: [
        { if: "lamp_on", do: [{ clear: "lamp_on" }, { sfx: "off" }, "You turn the lamp off. It doesn't ask you why you're leaving."] },
        { do: [{ set: "lamp_on" }, { sfx: "pop" }, "You try the lamp. It comes on. It doesn't ask you to sign in."] },
      ],
      talk: "You ask how much for everything. The table doesn't haggle.",
      lick: "Varnish. It's had more care than anything in your house.",
      with: { tag: "You put the tag on the lamp. Twelve dollars. The lamp's worth more than that. It works." },
    },
    jar: {
      name: "honor jar", also: ["jar", "honor system", "money jar"], stand: 216, hand: "Pay",
      look: [{ if: "jar_paid", say: "The jar has your quarter in it. That's the whole economy, as of this morning." }, "A jar marked HONOR SYSTEM. It's empty. The honor system's down, too."],
      use: [
        { if: "!jar_paid", do: [{ set: "jar_paid" }, { sfx: "pop" }, "You put in a quarter. It's now the most successful business on the street."] },
        "You'd put in more, but then you'd be an investor.",
      ],
      talk: "You tell the jar you're good for it. It believes you. That's the whole system.",
      lick: "Pickles. A long time ago, but pickles.",
    },
    flamingo: {
      name: "flamingo", also: ["plastic flamingo", "bird statue"], stand: 336,
      look: [
        { if: "tag_taken", say: "A plastic flamingo with no price on it. It's holding its head a little higher." },
        "A plastic flamingo, marked down to twelve dollars. It's been up all night too, and you'd never know it.",
      ],
      use: "You don't need a flamingo. You stand there for a second to make sure.",
      talk: [
        { if: "tag_taken", say: "You tell the flamingo about your morning. It's a very good listener. You couldn't put a price on it." },
        "You tell the flamingo about your morning. It's a very good listener, and it's for sale.",
      ],
      lick: "Plastic, sunscreen, and somebody else's vacation.",
      with: { tag: "You go to put the tag back. The flamingo looks straight ahead. You can't do that to it. Not now." },
    },
    tag: {
      name: "price tag", also: ["tag", "price", "twelve dollars", "12"], if: "!tag_taken", stand: 372, hand: "Take",
      look: "A price tag that says $12. It's tied to the flamingo with a very loose knot.",
      use: [{ do: [
        { set: "tag_taken" }, { give: "tag" }, { sfx: "paper" }, { ticket: "tag" },
        "You take the price tag and leave the flamingo. The flamingo's now priceless.",
      ] }],
      talk: "You ask the tag if it would go any lower. It's on a flamingo. It's already pretty low.",
      lick: "String, and a little flamingo.",
    },
    walts: {
      name: "Walt's Fix-It", also: ["walts", "repair shop", "shop", "walts door"], stand: 452, hand: "Open",
      look: "Walt's Fix-It. Walt fixed every computer in town, until some company hired him to look after just one.",
      use: "It's locked, with a lock, and the lock works. You stand there and admire it.",
      talk: "You knock and say hello. No answer. It's still quicker than calling.",
      lick: "Brass doorknob. It tastes like somebody who fixes things.",
      with: { ticket: walt },
    },
    sign: {
      name: "vacation sign", also: ["walts sign"], stand: 514,
      look: "ON VACATION. BACK SOON. It's dated nine days ago. Nobody noticed until this morning.",
      use: "You straighten it. BACK SOON. You'd like that to be true.",
      talk: "You ask the sign how soon is soon. It's been nine days of this.",
      lick: "Tape.",
      with: { ticket: walt },
    },
    postcard: {
      name: "postcard", also: ["card"], stand: 514, hand: "Take",
      look: [{ do: [
        "There's a postcard taped up in Walt's door. It's from Walt.",
        { doc: {
          style: "postcard",
          lines: [
            "Dear everybody,",
            "Weather's perfect. Haven't seen a computer in nine days.",
            "If something breaks, don't touch anything. I mean it.",
            "P.S. Did somebody pay the twelve dollars?",
          ],
          foot: "Walt",
        } },
        { set: "postcard_seen" }, { ticket: "postcard" },
        "You check the ticket in your pocket. Same Walt. You'd been hoping to be wrong.",
        { check: [{ if: "has:tag", do: ["You also have twelve dollars in writing. It came off a flamingo. You don't think that's what he means."] }] },
      ] }],
      with: {
        tag: "You hold the price tag up to the postcard. Twelve dollars, and twelve dollars. It feels like it ought to do something.",
        ticket: "You hold up the ticket next to the postcard. 'What if Walt goes on vacation?' And here's Walt, on vacation. It's less fun than you'd hoped.",
      },
      use: "You leave it where it is. It's the closest thing this town has to documentation.",
      talk: "You say, 'Come home, Walt.' It's a postcard. It only goes the one way.",
      lick: "It tastes like the ocean. It's mostly the stamp.",
    },
    radios: {
      name: "shop window", also: ["radios", "televisions", "old radios", "walts window"], stand: 548,
      look: "A whole window of radios and televisions that Walt brought back to life. They all still work. They broke once, and they didn't care for it.",
      use: "You tap the glass. One of the radios turns itself up. You decide those aren't related.",
      talk: "You say hello to the window. Eleven radios give you the farm report.",
      lick: "Glass cleaner. Walt runs a tight ship, when he's here.",
    },
    meter: {
      name: "parking meter", also: ["meter"], stand: 600, hand: "Pay",
      look: "The parking meter only takes an app. The app's down, so parking's free. None of the cars will start, so that works out.",
      use: [{ do: [{ sfx: "pop" }, { ticket: "quarter" }, "You offer it a quarter. It's never seen one. It takes a picture."] }],
      talk: "You ask how long you've got. It asks what you're driving.",
      lick: "Nickel. It doesn't take those either.",
    },
    kingdom: {
      name: "Mattress Kingdom", also: ["mattress store", "store", "kingdom", "wall"], stand: 740,
      look: [{ do: [{ set: "forty_seen" }, "Mattress Kingdom, at number 40. It's been closing forever since 1994."] }],
      use: "You knock on the wall of Mattress Kingdom. It's soft.",
      talk: "You ask if they're open. They've been closing for thirty years, so yes.",
      lick: "Stucco. Some kingdoms fall. This one flakes.",
    },
    number: {
      name: "number 40", also: ["40", "address", "house number", "number", "forty"], stand: 806,
      look: [{ do: [{ set: "forty_seen" }, "40 Main Street. It's the only place on the block that put its number up."] }],
      use: [{ do: [{ set: "forty_seen" }, "You give the 40 a little polish with your sleeve. Somebody should."] }],
      talk: "You say 'forty' out loud. This morning, that's the best map in town.",
      lick: [{ do: [{ set: "forty_seen" }, "You lick the four, and then the zero, so it's fair."] }],
    },
    window: {
      name: "display window", also: ["mattress window"], stand: 700,
      look: "Mattress Kingdom's window. There's a bed, and a television for watching in bed, and nobody in the bed. What a waste of a Tuesday.",
      use: "You put your forehead on the glass. It's as close to lying down as you're getting today.",
      talk: "You say good night to the bed. It's morning, but somebody should have one.",
      lick: "You lick the window. From in there, this must look terrible.",
    },
    bed: {
      name: "bed", also: ["mattress", "pillow"], stand: 690,
      look: "A bed in a window. You've been up since yesterday. It's not the worst idea anybody's had today.",
      use: "You lean on the glass and look at the pillow for longer than you meant to.",
      talk: "You tell the bed you'll call. The phones are down. It's a good excuse, and it knows it.",
      lick: "There's a window in the way. You lick that, and think about the pillow.",
    },
    banner: {
      name: "LAST DAY sign", also: ["banner", "sign", "last day", "last day banner", "last day sign"], stand: 716, hand: "Take",
      look: [
        { if: "banner_taken", say: "There's a clean stripe where the sign was. It could be any day now." },
        { seq: [
          "LAST DAY! It's been up there since 1994. They've had about eleven thousand last days.",
          "It's a foot higher than you can reach. You'd need to borrow a foot.",
        ] },
      ],
      talk: [{ if: "banner_taken", say: "You say a few words for the sign. It was with us for so many days." }, "You ask the sign if it's really the last day. It's all it ever says."],
      lick: [{ if: "banner_taken", say: "Wall. It's the cleanest thing you've licked today." }, "It's a foot too high. You lick the air under it. The sign can't prove anything."],
      with: { banner: "You hold the sign up to its old spot. You'd need the robot again, and the robot's off the clock." },
      use: [
        { if: "banner_taken", say: "You already took the last day. There aren't any more." },
        { if: "robot_done", do: getSign },
        { do: [{ set: "sign_tried" }, { sfx: "step" }, "You jump. You miss it by a foot. You'd need something to stand on, and it'd have to hold still."] },
      ],
    },
    tv: {
      name: "television", also: ["tv", "brayden", "news", "screen", "man on tv"], stand: 812, hand: "Knock on",
      look: [
        { if: ["pumped", "!tv_gas"], do: [{ set: "tv_gas" }, ["brayden", "I can confirm that one gas pump is back. I don't want to say it was me. I want you to say it was me."]] },
        { seq: [
          [
            "The television has rabbit ears, so it still works. There's a man on it.",
            ["brayden", "Hi. I'm Brayden, VP of Incident Excellence at Cumulonimbus. I'd like to start by thanking me for coming."],
            "He's your boss's boss's boss. You've reset his password forty times. It's always been 'Brayden1.'",
          ],
          [["brayden", "Some customers may be noticing a little less internet than usual."], ["reporter", "How much less?"], ["brayden", "All of it."]],
          [["reporter", "Do you know what caused it?"], ["brayden", "I'm not going to guess. I'm going to do something a lot braver, and not know."]],
          [["brayden", "We've put together a team. That team has put together a smaller team."], ["brayden", "I'm told the smaller team is one guy, and he's at the beach."]],
          [["brayden", "When this is over, there'll be lessons. We won't be learning them today."], "You could stop watching this whenever you want."],
          // He only dies of it once. After that he knows when to look away.
          [{ check: [
            { if: "died:tv", loop: ["You look at it for exactly one second. It's still Brayden.", "You've learned to take Brayden in small amounts."] },
            { do: [["brayden", "I'll take one more question."], { die: "tv" }] },
          ] }],
        ] },
      ],
      use: "You knock on the glass. Brayden waves, but not at you.",
      talk: "You tell Brayden what you think of him. He takes it well. He's on television.",
      lick: "You lick the glass right in front of Brayden. It's the most direct feedback he's had all year.",
      with: {
        ticket: [{ do: ["You hold the ticket up to the glass.", ["brayden", "We had no warning of any kind."], "You hold it a little closer."] }],
        tag: [{ do: [["brayden", "You can't put a price on trust."], "You hold up the tag anyway. Twelve dollars."] }],
        boat: [{ do: [["brayden", "I came here straight from my boat. That's how seriously I'm taking this."], "You put yours back in your pocket."] }],
        banner: "You hold LAST DAY! up to the glass, right under his chin. It's the most accurate the news has been all morning.",
      },
    },
    shopdoor: {
      name: "automatic door", also: ["store door", "sliding door", "doors"], stand: 840, hand: "Open",
      look: "An automatic door. The sign says AUTOMATIC, PLEASE WAIT. It has to ask somebody first.",
      use: "You stand in front of it. You wave. You step back and step forward again, like somebody who's never met a door.",
      talk: "You say 'open.' You say 'please open.' You'd hoped it wouldn't come to 'please.'",
      lick: "You lick the door. It opens a quarter of an inch, thinks better of it, and closes.",
    },
    robot: {
      name: "delivery robot", also: ["robot", "cooler"], stand: 626, hand: "Climb on", person: true,
      look: [
        { if: "robot_done", say: "The robot's finished. The lid's up, and there's a burrito in there for whoever lives in the mattress store." },
        { seq: [
          "A delivery robot with its nose against the wall. It lost its map at 6:47. The label says FOR: 40 MAIN STREET.",
          "It bumps into the wall, backs up an inch, and tries again. You've had jobs like that.",
        ] },
      ],
      use: [
        { if: ["robot_done", "!banner_taken", { any: ["sign_tried", "pump_rules", "ad_boat", "ad_tag"] }], do: getSign },
        { if: ["robot_done", "!banner_taken"], do: [{ scene: "climb" }, "You climb up on the robot. The LAST DAY sign's right in front of you. You can't think what you'd want with a sign, but the view's nice."] },
        { if: "robot_done", say: "You've already been up there. You've peaked." },
        { do: [{ scene: "ride" }, { die: "robot" }] },
      ],
      talk: [
        { if: "robot_done", do: [["robot", "DELIVERY COMPLETE. I HAVE NOTHING ELSE TO DO TODAY."], "You try not to be jealous of a cooler."] },
        { seq: [
          [["robot", "HELLO. I AM DELIVERING A BURRITO TO 40 MAIN STREET."], ["robot", "I HAVE LOST MY MAP. WHERE AM I?"]],
          [["robot", "WHERE AM I?"]],
        ] },
      ],
      topics: [
        { say: "You're at 12 Main Street.", if: "!robot_done", do: [["robot", "THEN I AM NOT THERE YET. I WILL KEEP GOING."], "It drives into the wall."] },
        { say: "You're on the moon.", if: "!robot_done", do: [["robot", "THE MOON IS OUTSIDE MY DELIVERY AREA."]] },
        { say: "You're at 40 Main Street.", if: ["!robot_done", "!forty_seen"], do: [
          ["robot", "HOW DO YOU KNOW?"],
          "You don't. You've been reading its label.",
          ["robot", "THE NUMBER IS USUALLY ON THE BUILDING. I CAN ONLY SEE WALL."],
        ] },
        { say: "You're at 40 Main Street. It says so on the wall.", if: ["!robot_done", "forty_seen"], do: [
          ["robot", "40 MAIN STREET."],
          ["robot", "I'M HERE."],
          ["robot", "I'VE BEEN HERE THE WHOLE TIME."],
          { set: "robot_done" }, { sfx: "done" }, { ticket: "robot" },
          "The lid pops open and all its lights go green. You've never seen anybody finish their work before.",
        ] },
        { say: "Does anybody really know where they are?", if: "!robot_done", do: [["robot", "YES. UNTIL 6:47."]] },
      ],
      with: { "*": [{ do: [["robot", "I ONLY CARRY BURRITOS."]] }] },
      lick: [{ do: [["robot", "PLEASE RATE YOUR EXPERIENCE."], "Four stars. You didn't even try the burrito."] }],
    },
    burrito: {
      name: "burrito", also: ["lunch"], if: "robot_done", stand: 626, hand: "Take",
      look: "A burrito, for whoever's at 40 Main Street. It left at 6:30 this morning. You respect that order.",
      use: "You pick up the burrito. It isn't yours. You put it back, and the robot pretends it didn't see.",
      talk: "You tell the burrito it made it. You get a little choked up.",
      lick: "You lick the foil. That doesn't count as stealing.",
    },
    signal: {
      name: "crossing signal", also: ["signal", "light", "traffic light", "crosswalk sign", "dont walk", "button", "crosswalk"], stand: 884, hand: "Press",
      look: [{ do: [{ set: "signal_seen" }, "It says DON'T WALK. It gets its orders from the cloud, and that's the last one it got."] }],
      use: [{ do: [{ set: "signal_seen" }, { sfx: "pop" }, { check: [{ loop: [
        "You press the button. 'Wait,' it says.",
        "You press it again. 'Wait,' it says.",
        "'Your crossing is important to us,' it says. 'Wait.'",
      ] }] }] }],
      talk: "You ask the signal who it's waiting for. 'Wait,' it says.",
      lick: "You lick the button. It counts as a press. 'Wait,' it says, more quietly.",
    },
    craig: {
      name: "Craig", also: ["jogger", "runner", "man"], if: "!craig_gone", stand: 1056, person: true, hand: "Nudge",
      look: "Craig, from number nine. He's jogging in place until the sign changes. There hasn't been a car in forty minutes.",
      use: "You nudge him toward the road. He jogs backward until he's legal.",
      talk: [{ seq: [[["craig", "Morning! Can't cross. It says don't walk."]], [["craig", "Still says don't walk."]]] }],
      topics: [
        { say: "There aren't any cars.", do: [["craig", "That's when they get you."]] },
        { say: "How long have you been running?", do: [["craig", "My watch can't sync. So officially, I haven't started."]] },
        { say: "You could just cross.", do: [["craig", "Sure. Then everybody just crosses. Then what's the paint for?"]] },
        { say: "It says don't WALK. You're running.", if: "signal_seen", do: [
          ["craig", "I'm running."],
          ["craig", "Oh my god. I'm RUNNING."],
          { scene: "cross" }, { set: "craig_gone" }, { ticket: "craig" },
          "He's across in four seconds. It's the fastest you've ever closed a ticket.",
        ] },
      ],
      with: { "*": [{ do: [["craig", "Can't hold anything. It throws off my numbers."]] }] },
      lick: [{ do: [["craig", "Whoa! That's all salt, buddy."], "It is."] }],
    },
    road: {
      name: "road", also: ["main street", "street", "crossing"], hand: "Step into",
      look: "Main Street. It gets about one car an hour.",
      talk: "You ask the road where it goes. Both ways, same as everybody.",
      use: [{ do: [{ scene: "van" }, { die: "road" }] }],
      lick: [{ do: ["You get down on your hands and knees in the middle of the road.", { scene: "van" }, { die: "road" }] }],
    },
    canopy: {
      name: "gas station", also: ["station", "roof", "gas sign"], stand: 1130,
      look: "GAS, NOW WITH ADS. They were so proud of it, they put it on the roof.",
      use: "You can't reach it, which is why it still has all its letters.",
      talk: "You ask the roof if there's any gas without ads. That'd be a different roof.",
      lick: "It's fourteen feet up. You lick one of the posts instead. Premium.",
    },
    kiosk: {
      name: "station store", also: ["kiosk", "station shop", "cashier"], stand: 1150, hand: "Knock on",
      look: "The station used to have a store, and a person in it. The sign says INSIDE IS NOW AN APP.",
      use: "You knock and ask if the app's in. It's out.",
      talk: "You ask the glass for a coffee. There used to be a guy for that.",
      lick: "Hot dogs. It's been years, and it's still hot dogs.",
    },
    pump: {
      name: "gas pump", also: ["pump", "gas", "pump 2", "nozzle", "camera", "pump screen"], stand: 1034, person: true,
      look: [
        { if: "pumped", say: "The pump says THANK YOU. Under that, in smaller letters, it says ANOTHER?" },
        "Pump number two. It's got a screen, a camera and opinions, and somewhere under all that, gas.",
      ],
      use: [{ if: "pumped", say: "It's done. You back away before it can recommend something." }, { do: [{ check: judge }] }],
      talk: [{ if: "pumped", do: [["pump", "TELL ME MORE ABOUT THE BOAT."]] }, { seq: [[["pump", "WELCOME! HOW CAN I HELP YOU WATCH AN AD TODAY?"]], [["pump", "YES?"]]] }],
      topics: [
        { say: "We'd just like the gas.", if: "!pumped", do: [["pump", "OF COURSE. RIGHT AFTER THIS SHORT MESSAGE."], ["pump", "THE MESSAGE IS STILL LOADING."]] },
        { say: "What counts as an ad?", if: "!pumped", do: [
          { set: "pump_rules" },
          ["pump", "SOMETHING YOU WANT. A PRICE. A REASON TO HURRY."],
          ["pump", "SMALL BUSINESSES MAY USE THE FRAME ON TOP. I CAN SEE IT FROM HERE."],
        ] },
        { say: "What do I want?", if: "!pumped", do: [["pump", "ACCORDING TO YOUR PROFILE, BOATS."], "You bought one picture, one time."] },
        { say: "Can I skip the ad?", if: "!pumped", do: [["pump", "YES! SKIPPING IS AVAILABLE IN THE APP."]] },
      ],
      with: { ...inFrame, "*": [{ do: [["pump", "THAT'S NOT AN AD."]] }] },
      lick: "You lick the gas pump. It's regular.",
    },
    frame: {
      name: "ad frame", also: ["frame", "ad", "your ad here", "poster frame"], stand: 1034,
      look: [
        { if: "pumped", say: "A BOAT. $12. LAST DAY! You'd click on that." },
        { if: { any: ["ad_boat", "ad_tag", "ad_last"] }, do: ["Your ad, so far. It's already more honest than most of them.", { check: judge }] },
        "A frame on top of the pump, from back when ads had to hold still. The card says YOUR AD HERE. The pump's camera is pointed right at it.",
      ],
      use: [
        { if: "pumped", say: "You leave it up. Somebody might want the boat." },
        { if: { any: ["ad_boat", "ad_tag", "ad_last"] }, do: [{ check: judge }] },
        "You straighten the empty frame. The little camera looks up at you, full of hope.",
      ],
      talk: [{ do: ["You practice your pitch on the frame.", ["pump", "I CAN HEAR YOU."]] }],
      lick: "You lick the glass. The pump's camera zooms in.",
      with: { ...inFrame, "*": [{ do: [["pump", "THAT'S NOT AN AD."]] }] },
    },
    truck: {
      name: "truck", also: ["merles truck", "pickup", "pickup truck"], stand: 1180, hand: "Get in",
      look: [
        { if: "pumped", say: "A 1987 pickup with a full tank. They finished making it, and then they stopped." },
        "Merle's truck is from 1987. Nothing in it can be updated, so nothing in it has stopped working. It's just out of gas.",
      ],
      use: [{ if: "pumped", do: board }, { do: [["merle", "Can't go anyplace yet. No gas."]] }],
      talk: [{ do: [["merle", "You talking to the truck?"], "You say no.", ["merle", "I do."]] }],
      lick: "Rust, cedar, and a little bit of dog.",
      with: { "*": [{ do: [["merle", "Just toss it in the back." ], "You think about that, and hang on to it."] }] },
    },
    dog: {
      name: "dog", also: ["puppy", "merles dog", "good dog"], stand: 1290, hand: "Pet",
      look: "A dog, in the front seat. It's the only one here who's ready to go.",
      use: "You pet the dog through the window. For about four seconds, nothing's down.",
      talk: "You tell the dog the whole internet's out. It's thrilled. It's thrilled about all of it.",
      lick: "You lean in. The dog gets you first. It's had more practice.",
      with: { "*": "The dog smells it, thanks you, and has no further questions." },
    },
    merle: {
      name: "Merle", also: ["driver", "farmer", "old man"], stand: 1250, person: true, hand: "Ride with",
      look: [
        { if: "pumped", say: "Merle. He's got a full tank and no place to be. He doesn't mind being there with you." },
        "Merle. He builds fences. He's having a completely normal Tuesday, except that he can't buy gas.",
      ],
      use: [{ if: "pumped", do: board }, { do: [["merle", "Can't go anyplace yet. No gas."]] }],
      talk: [
        { if: "pumped", do: [["merle", "Whenever you're ready, IT."]] },
        { seq: [
          [["merle", "Morning, IT."], "You fixed his printer in 2016. He's never learned your name, and by now it'd be rude to bring it up."],
          [["merle", "IT."]],
        ] },
      ],
      topics: [
        { say: "Can you drive me to Cumulonimbus?", if: "!pumped", do: [
          { set: "merle_asked" }, { ticket: "ride" },
          ["merle", "Big gray building, no windows, fountain out front?"],
          ["merle", "I can run you over there. If this thing ever gives me any gas."],
        ] },
        { say: "What's wrong with the pump?", if: "!pumped", do: [["merle", "Won't pump till it's shown me an ad. Can't find the ad. So we're both just sitting here."]] },
        { say: "The whole internet's down.", do: [["merle", "Which one?"], "You tell him all of it.", ["merle", "Huh."], "He takes a moment to miss it. It's a short moment."] },
        { say: "Do you know Walt?", if: "postcard_seen", do: [
          ["merle", "Sure. Looks after a computer over there. Says if he ever went on vacation, the whole world'd stop."],
          ["merle", "Big kidder, Walt."],
        ] },
        { say: "What's the dog's name?", do: [["merle", "Hasn't said."]] },
        { say: "What do you do without the internet?", do: [["merle", "Fences."]] },
      ],
      with: {
        ticket: [{ do: ["Merle reads the whole ticket, front and back.", ["merle", "'Changed to Fun.'"], ["merle", "Well, there's your trouble."]] }],
        "*": [{ do: [["merle", "That's all right. You hang on to it."]] }],
      },
      lick: "You've known Merle for nine years. That's not enough years.",
    },
  },
  scenes: {
    async van(s) {
      const box: [number, number, number, number] = [-20, -200, 440, 220];
      const [truckArt, shoes] = [await s.art(van(), box), await s.art(slippers(), [-60, -30, 120, 50])];
      const p = s.melAt();
      s.moveMel(p.x, 347);
      await s.wait(650);
      s.sfx("whoosh");
      const k = 1.25;
      s.over((c, ms) => c.drawImage(truckArt, p.x + 760 - ms * 1.55 - 20 * k, 358 - 200 * k, 440 * k, 220 * k));
      await s.wait(560);
      s.hideMel(true);
      s.sfx("thud");
      s.under((c) => c.drawImage(shoes, p.x - 60, 347 - 30, 120, 50));
      await s.wait(900);
      s.over(null);
      await s.wait(350);
    },
    async ride(s) {
      const bot = await s.art(robot(), [-44, -96, 92, 104]);
      const him = await s.art(at(0, 0, s.mel("reach"), 0.92), [-80, -208, 160, 224]);
      s.moveMel(ROBOT.x, ROBOT.y - 46);
      await s.say(["robot", "PACKAGE DETECTED. DELIVERING."]);
      s.hideMel(true);
      s.hide("robot", true);
      s.sfx("engine");
      s.under((c, ms) => {
        // Away from the wall, across the pavement and into the road.
        const x = ROBOT.x + (ms / 1000) ** 2.1 * 420, y = ROBOT.y + Math.min(58, (x - ROBOT.x) * 0.15) + Math.sin(ms / 40) * 1.4;
        c.drawImage(bot, x - 44, y - 96, 92, 104);
        c.save();
        c.translate(x, y - 46);
        c.rotate(-0.16);
        c.drawImage(him, -80, -208, 160, 224);
        c.restore();
      });
      void s.pan(ROBOT.x + 420, 1500);
      await s.wait(1700);
      s.sfx("thud");
      await s.wait(500);
    },
    async climb(s) {
      s.moveMel(ROBOT.x - 4, ROBOT.y - 44);
      s.sfx("pop");
      await s.wait(350);
      s.pose("up", 900);
      await s.wait(450);
    },
    async pumping(s) {
      s.sfx("pump");
      await s.wait(1500);
    },
    async cross(s) {
      const frames: HTMLCanvasElement[] = [];
      for (let i = 0; i < 8; i++) frames.push(await s.art(craig({ run: i / 8 }), [-60, -192, 124, 204]));
      s.hide("craig", true);
      s.sfx("whoosh");
      s.under((c, ms) => {
        const p = Math.min(1, ms / 1100), k = 1 + p * 0.7, x = CRAIG - p * 60, y = 306 + p * p * 260;
        c.drawImage(frames[Math.floor(ms / 50) % 8]!, x - 60 * k, y - 192 * k, 124 * k, 204 * k);
      });
      await s.wait(1150);
      s.under(null);
    },
    async aboard(s) {
      const him = await s.art(at(0, 0, s.mel(), 0.8), [-70, -180, 140, 200]), pump = await s.art(draw(HUNG_UP), PUMP);
      s.hideMel(true);
      s.sfx("thud");
      s.behind((c) => {
        c.drawImage(pump, ...PUMP);
        c.drawImage(him, TRUCK.x - 25, TRUCK.y - 214, 140, 200);
      });
      await s.wait(350);
    },
    async leave(s) {
      const him = await s.art(at(0, 0, s.mel("reach"), 0.8), [-70, -180, 140, 200]);
      const t = await s.art(truck() + shotgun({ pant: true }) + driver({}), [-8, -142, 286, 156]);
      const puff = await s.art(circ(0, 0, 14, "#d9c6d6", { s: 1.6 }), [-18, -18, 36, 36]), pump = await s.art(draw(HUNG_UP), PUMP);
      s.hide("truck", true);
      s.hide("merle", true);
      s.hide("dog", true);
      s.hideMel(true);
      s.behind((c) => c.drawImage(pump, ...PUMP));
      s.sfx("engine");
      const { x, y } = TRUCK;
      s.under((c, ms) => {
        const go = (ms / 1000) ** 2.2 * 120, j = Math.sin(ms / 45) * 1.2;
        for (let i = 0; i < 5; i++) {
          const a = (ms - i * 260) / 1000;
          if (a < 0 || a > 1.3) continue;
          c.globalAlpha = Math.max(0, 0.8 - a * 0.6);
          const r = 16 + a * 30;
          c.drawImage(puff, x - 20 - a * 34 - r, y - 20 - a * 22 - r, r * 2, r * 2);
        }
        c.globalAlpha = 1;
        c.drawImage(him, x + go - 25, y + j - 214, 140, 200);
        c.drawImage(t, x + go - 8, y + j - 142, 286, 156);
      });
      await s.wait(2300);
    },
  },
  draw, light, fore,
  fx(c, t, v) {
    if (!v.pumped) {
      // Loading.
      c.lineWidth = 3.4;
      c.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        c.strokeStyle = `rgba(125,243,225,${0.15 + 0.85 * (((i - Math.floor(t / 110)) % 8 + 8) % 8) / 7})`;
        c.beginPath();
        c.moveTo(1090 + Math.cos(a) * 6, 178 + Math.sin(a) * 6);
        c.lineTo(1090 + Math.cos(a) * 11, 178 + Math.sin(a) * 11);
        c.stroke();
      }
    }
    // The signal means it.
    if (t % 1600 > 1150) {
      c.fillStyle = "rgba(18,10,34,.72)";
      c.fillRect(899, 89, 46, 52);
    }
  },
};

export default street;
