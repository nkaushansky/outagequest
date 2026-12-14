// Mel's office. Everything about the room is in this file: the script
// first, then the drawing.
import type { Doc, Entry, Room, Step, View } from "../types";
import { INK, circ, deadCloud, g, mug, path, poly, rect, text, type XY } from "../art/kit";
import { xray, ashes } from "../art/mel";

// ------------------------------------------------------------- the script

export const TICKET: Doc = {
  style: "ticket", title: "TICKET 000417",
  lines: [
    "Opened by: Mel, IT support. Six years ago.",
    "Subject: What if Walt goes on vacation?",
    "There's an old computer in the basement at headquarters. Every other computer asks it for directions. Walt is the only person who knows how it works. Walt has started looking at brochures.",
    "Priority: Urgent. Changed to Low. Changed to Fun.",
  ],
  foot: "CLOSED: WORKING AS INTENDED",
};

/** Nobody leaves the house without having read it. It's the whole story. */
const readTicket: Step[] = [{ check: [{ if: "!ticket_read", do: [{ set: "ticket_read" }, { doc: TICKET }] }] }];

/** Both ends out, and back in his pocket. */
const unplug: Step[] = [
  { clear: "end_door" }, { clear: "end_rack" }, { clear: "cable_door" }, { clear: "cable_modem" },
  { lose: "end" }, { give: "cable" }, { sfx: "clunk" },
];

const goOut: Step[] = [
  { check: [{ if: "has:end", do: [...unplug, "You get one step outside and stop. You're still plugged in. You go back and fix that."] }] },
  { check: [{ if: "!ticket_taken", do: [
    "You get one foot out the door, and go back for something on the corkboard.",
    { walk: 256 }, { pose: "reach", ms: 500 }, ...readTicket,
    { set: "ticket_taken" }, { give: "ticket" }, { sfx: "paper" }, { ticket: "ticket" },
    "You've been right for six years. Today somebody's going to hear about it.",
    { walk: 576 },
  ] }] },
  { go: "street" },
];

const tryDoor: Entry[] = [
  { if: "door_open", do: goOut },
  { if: ["cable_door", "rack_off"], do: [
    { ticket: "door" },
    ["door", "I'm plugged into something, but it isn't saying anything."],
    ["door", "Is this the cloud? It's very dark in here."],
  ] },
  { if: ["cable_door", "!page_yes"], do: [
    { ticket: "door" },
    ["door", "Oh good, the cloud! Cloud, is everything OK?"],
    ["door", "It says NO. I knew it. Stay exactly where you are."],
  ] },
  { if: "cable_door", do: [
    { ticket: "door" },
    ["door", "Oh good, the cloud! Cloud, is everything OK?"],
    ["door", "It says YES. That's such a relief. It's been an awful morning."],
    { sfx: "unlock" }, { set: "door_open" }, { ticket: "out" },
    ["door", "Have a great day, Mel Home Two!"],
    "You lied to a door, and it thanked you.",
  ] },
  { seq: [
    [
      { set: "door_asked" }, { ticket: "door" },
      ["door", "Good morning, Mel Home Two! Before I open, I just need to ask the cloud if everything's OK."],
      { sfx: "think" }, { wait: 900 },
      ["door", "The cloud isn't answering. For your safety, you live here now."],
      "You bought a lock that needs the internet to open. You liked the little face.",
    ],
    [
      { sfx: "think" }, { wait: 600 },
      ["door", "Still nothing from the cloud. Don't worry. I won't let you out."],
    ],
  ] },
];

// The cable has two ends, and he has to decide about both of them.

const connected: Step[] = [
  { lose: "end" }, { clear: "end_door" }, { clear: "end_rack" }, { set: "cable_door" }, { sfx: "clunk" }, { ticket: "wire" },
  "The front door is now connected to your closet. It's the shortest internet in the world.",
];
const cableInDoor: Step[] = [
  { lose: "cable" }, { set: "end_door" }, { give: "end" }, { hold: "end" }, { sfx: "clunk" },
  ["door", "Ooh. Something's in my port."],
  "One end's in the door. The other end's in your hand, and the door's waiting to see who it is.",
];
const endInDoor: Entry[] = [
  { if: "end_rack", do: connected },
  { do: [
    "You plug the other end into the same door.",
    ["door", "Hello! Is everything OK?"], ["door", "I don't know. I was hoping you'd know."],
    "You take that end back out.",
  ] },
];

/** What the door makes of whoever's on the other end. For Mel, and his mouth. */
export const mouth: Entry[] = [
  { if: "end_door", do: [
    "You put the other end in your mouth.",
    ["door", "Hello? Who's this?"],
    "You make a noise like a modem. It's a good noise.",
    ["door", "I'm detecting a very old cloud."],
    { ticket: "dialup" },
    "You take the cable out of your mouth. You both need a minute.",
  ] },
  "You put the end in your mouth. The server asks if everything's OK. You'd rather not say.",
];

const office: Room = {
  id: "office",
  name: "Mel's office",
  width: 640,
  floor: { x0: 74, x1: 590, y0: 322, y1: 342 },
  start: { x: 430, y: 332 },
  music: "office",
  view: {
    worn: "worn", rackOff: "rack_off", drawer: "drawer", cableModem: "cable_modem", cableDoor: "cable_door", endDoor: "end_door", endRack: "end_rack",
    noBoat: "boat_taken", noTicket: "ticket_taken", yes: "page_yes", open: "door_open",
  },
  ways: { out: "door", right: "door", back: "door" },
  survey: [
    { if: "door_open", say: "Your home office. Three monitors, twenty mugs, and a door that works." },
    "Your home office. Three monitors, twenty mugs, one door. You've used the mugs.",
  ],
  enter: [
    { if: "!intro", do: [
      { set: "intro" },
      { pose: "phone", ms: 60000 },
      "Tuesday, 6:47 a.m. The entire internet has gone down. You know this because you were at work, and you were at work because you never leave.",
      "You do IT support for Cumulonimbus, the company that runs the cloud. You don't run the cloud. You reset the passwords of the people who run the cloud.",
      "You can't call them. The phones are also the internet. Somebody will have to go over there in person. You look around the room for somebody.",
    ] },
    { if: "!came_back", do: [{ set: "came_back" }, "You're back inside. That was a good amount of outside."] },
  ],
  things: {
    window: {
      name: "window", also: ["blinds", "town", "outside view", "sunrise", "street"], stand: 150,
      look: [{ if: "street_seen", say: "Main Street. It looked bigger when you were in it." }, { seq: [
        "A town, at dawn. There's one cloud over it, and that one's working fine.",
        "You can see Main Street from here. You've been meaning to go.",
      ] }],
      use: "You raise the blinds. Daylight gets a look at the room. You lower the blinds.",
      talk: "You say good morning to the town, through the glass. The glass keeps it to itself.",
      lick: "It tastes like outside. You'd forgotten.",
    },
    corkboard: {
      name: "corkboard", also: ["notes", "sticky notes", "to-do list", "board"], stand: 250,
      look: [{ seq: [
        "Your to-do list, six years deep. The oldest note says 'buy bigger corkboard.'",
        "'Call dentist.' 'Call dentist.' 'Dentist retired.'",
      ] }],
      use: "You look for a finished one to throw away. You'll come back to this.",
      talk: "You tell the list you'll get to everything this week. It's heard about this week.",
      lick: "Cork, and six years of meaning to.",
    },
    ticket: {
      name: "old ticket", also: ["ticket", "printout", "help desk ticket"], if: "!ticket_taken", stand: 256, hand: "Take",
      look: [{ do: [
        "A help desk ticket. It's the only one you ever printed.",
        { set: "ticket_read" }, { doc: TICKET },
      ] }],
      use: [{ do: [
        ...readTicket,
        { set: "ticket_taken" }, { give: "ticket" }, { sfx: "paper" }, { ticket: "ticket" },
        "You take the ticket down. You've been right for six years, and you'd like somebody to know.",
      ] }],
      talk: "You tell the ticket it was right. It knows. That's the whole problem with it.",
      lick: "Toner and thumbtack.",
    },
    shelf: {
      name: "books", also: ["shelf", "bookshelf", "book", "programming books"], stand: 300,
      look: "Programming books. The newest one has a chapter on what to do when your mother picks up the phone.",
      use: "You open one in the middle. It says 'as we saw in the last chapter.' You close it.",
      talk: "You ask the books a question. They'd like to know which version.",
      lick: "Knowledge tastes like a garage.",
    },
    modem: {
      name: "modem", also: ["router", "lights", "antennas"], stand: 262,
      look: [
        { if: "cable_modem", say: "Four red lights, and your cable hanging out of it. Still everybody. You checked." },
        { seq: [
          "The modem has four lights: Power, Signal, Internet, and one nobody has ever explained. All four are red. You didn't know the fourth one could do that.",
          "Still red. The fourth one seems proud of itself.",
        ] },
      ],
      use: [
        { if: "cable_modem", say: "You unplug it and plug it back in. The cable was the last thing you hadn't blamed." },
        { seq: [
          "You unplug it, count to thirty, and plug it back in. Most days that's the whole job. Still red.",
          "You do it again and count slower, in case it was your counting. Still red. You'd have to plug straight into it, with a real cable, like an animal.",
        ] },
      ],
      with: { cable: [{ do: [
        { lose: "cable" }, { set: "cable_modem" }, { sfx: "clunk" }, { ticket: "everybody" },
        "You plug straight into the modem, skipping the router, the extender, and the extender for the extender.",
        "Nothing. It isn't your computer. It isn't your house. It's everybody.",
        "It's been a while since you had something in common with everybody.",
      ] }], end: [
        { if: "end_door", do: ["The door asks the modem if everything's OK. The modem has four lights, and none of them mean yes. You unplug it again."] },
        "You plug the server into the modem for a second. That makes two things with no internet.",
      ] },
      talk: "You ask the modem how it's doing. It's red.",
      lick: "Warm plastic. The fourth light blinks. You're not going to think about that.",
    },
    print: {
      name: "boat picture", also: ["sailboat", "boat", "picture", "sailboat picture", "wall square"], stand: 380, hand: "Take",
      look: [
        { if: "boat_taken", say: "A clean square where the boat was. It's the best-kept part of the room." },
        { seq: [
          "HR said your background looked depressing on calls, so you bought a picture of a sailboat. You hung it on the wrong wall.",
          "You've bought one boat picture in your life. Every ad you've seen since has been for a boat.",
        ] },
      ],
      use: [
        { if: "boat_taken", say: "You straighten the empty square." },
        { do: [
          { set: "boat_taken" }, { give: "boat" }, { sfx: "paper" },
          "You take the boat down. The wall behind it is a different color. That must've been the color.",
        ] },
      ],
      talk: [{ if: "boat_taken", say: "You say 'Ahoy' to a blank wall. You've taken calls that went worse." }, "You say 'Ahoy.' Then you check that the door didn't hear."],
      with: { boat: "You hold the boat back up to its old spot. It's been in your pocket now. It can't go back to this." },
      lick: [{ if: "boat_taken", say: "Wall. The good part of the wall, though." }, "Glass. The sea remains a mystery."],
    },
    monitors: {
      name: "monitors", also: ["monitor", "screens", "computer", "screen", "keyboard"], stand: 262,
      look: [
        { if: "rack_off", say: "You have three monitors. Two are red because the internet's down. The third one's dark, and that one's on you." },
        { if: ["page_yes", "!rack_off"], say: "Two red monitors and a green one. The green one's lying, but it really brightens up the room." },
        "You have three monitors. Two are red because the internet's down. The third one's red because you told it to be.",
      ],
      use: [{ seq: [
        "You turn the middle one off and on again. It's redder.",
        "You refresh. You refresh. You've lost six minutes, and you've never felt more at work.",
      ] }],
      talk: "You ask the monitors how bad it is. They show you. They've been showing you.",
      lick: "Warm. Same as last time.",
      with: {
        end: "That's only the screen. Screens just repeat what they've heard. The server's in the closet.",
        cable: "That's only the screen. Screens just repeat what they've heard. The server's in the closet.",
      },
    },
    page: {
      name: "status page", also: ["page", "third monitor", "status", "website", "right monitor"], stand: 372, hand: "Edit",
      look: [
        { if: "rack_off", say: "The third monitor says it's looking for your server. Your server's in the closet with its lights off." },
        { if: "page_yes", say: "ALL OK? YES. You typed that yourself, and it looks exactly as true as a real one." },
        "The only page on Earth that still loads, because it comes from the server in your closet. It says ALL OK? NO. You type in the answer yourself, every morning.",
      ],
      use: [
        { if: "rack_off", say: "There's nothing to edit. The server's off." },
        { do: [
          "The page has one question on it, and it believes whatever you tell it. Is everything OK?",
          { ask: [
            { say: "Yes", do: [
              { set: "page_yes" }, { sfx: "good" }, { ticket: "page" },
              "You type YES. The screen goes green. Nothing else changes, which is how you know it's a real status page.",
            ] },
            { say: "No", do: [{ clear: "page_yes" }, { sfx: "bad" }, "You type NO. It's good to have one honest website left."] },
            { say: "It's complicated", do: ["You type 'Some users may be experiencing feelings.' The page only takes YES or NO."] },
          ] },
        ] },
      ],
      talk: "You ask the page if everything's OK. It says whatever you told it to say. It'd do well in management.",
      lick: "You lick the answer. It doesn't change, but you had to know.",
      with: {
        end: "That's only the screen. The page itself lives on the server in the closet, and so does the part you can plug into.",
        cable: "That's only the screen. The page itself lives on the server in the closet, and so does the part you can plug into.",
      },
    },
    mugs: {
      name: "mugs", also: ["mug", "coffee", "coffee mugs", "garden", "cups", "coffee mug"], stand: 250,
      look: [{ loop: [
        "You count twenty mugs, including the one in your hand. You live alone.",
        "One of them has grown a small garden. It waves. You don't wave back. Waving back is how it got so comfortable.",
      ] }],
      use: "You pick the least alive one and take a sip. It's from March. It was a good March.",
      talk: "You say good morning to the one with the garden. The other nineteen notice.",
      lick: "You find out which one was soup.",
    },
    desk: {
      name: "desk", also: ["standing desk", "table"], stand: 230,
      look: "It's a standing desk. It's been sitting since you bought it.",
      use: "You press the button. It goes up one inch and comes back down. For the other inches, you have to sign in.",
      talk: "You ask the desk to stand up. It's not that kind of relationship.",
      lick: "Coffee, in layers. You could date this desk by the rings.",
    },
    chair: {
      name: "chair", also: ["office chair", "seat"], stand: 262, hand: "Sit in",
      look: "An ergonomic chair with eleven adjustments. You found one and stopped.",
      use: "You sit down. You feel productive. You get back up before it spreads.",
      talk: "You ask the chair to go down a little. It goes down a lot.",
      lick: "Mesh. It's supposed to breathe. You can see why it doesn't.",
    },
    hoodie: {
      name: "hoodie", also: ["cat hoodie", "sweatshirt", "sweater"], if: "!worn", stand: 262, hand: "Wear",
      look: "Your hoodie. It's got a cat on the pocket. It's the only coworker you've hugged.",
      use: [{ do: [
        { set: "worn" }, { sfx: "paper" }, { ticket: "hoodie" },
        "You put the hoodie on over the shirt and tie. You're now dressed for two jobs and doing neither.",
      ] }],
      talk: "You say hi to the cat. It's the only one here who's never asked you to reset anything.",
      lick: "Chili. Not recent chili.",
    },
    cabinet: {
      name: "file cabinet", also: ["cabinet", "drawer", "drawers", "files", "plant"], stand: 172, hand: "Open",
      look: [
        { if: "drawer", say: "The bottom drawer's still open. The warranty's in there, covering nothing." },
        "Three drawers: TAXES, WARRANTIES and MISC. The plant on top is fake, and it's still not doing well.",
      ],
      use: [
        { if: "drawer", say: "You close the drawer. It comes back out on its own. It's had a taste of open." },
        { do: [
          { set: "drawer" }, { sfx: "clunk" }, { ticket: "drawer" },
          "The bottom drawer holds fourteen feet of network cable and a warranty for the drawer. The warranty ran out yesterday.",
          { give: "cable" },
          "You take the cable. You made it yourself, in 2009. It's the last thing you made.",
        ] },
      ],
      talk: "You ask the plant if it needs water. It's plastic, but you can tell it was touched.",
      lick: "Cold, green and governmental.",
    },
    rack: {
      name: "server", also: ["home server", "rack", "server rack", "closet", "servers"], stand: 446, hand: "Switch",
      look: [
        { if: "rack_off", say: "Your home server, off. It's so quiet you can hear your own thoughts. You should turn it back on." },
        "Your home server. It runs one thing, a page that says whether everything's OK. You check on it more often than you call your mother.",
      ],
      use: [
        { if: "rack_off", do: [{ clear: "rack_off" }, { sfx: "on" }, "You turn it back on. Eleven fans start up, and you feel less alone."] },
        { do: [{ set: "rack_off" }, { sfx: "off" }, { ticket: "rack" }, "You turn off the server. That was the last working website in the world, and you did it with your thumb."] },
      ],
      with: {
        cable: [{ do: [
          { lose: "cable" }, { set: "end_rack" }, { give: "end" }, { hold: "end" }, { sfx: "clunk" },
          "One end's in the server. In your hand is the other end of the last working website in the world.",
        ] }],
        end: [
          { if: "end_door", do: connected },
          "You plug the server into itself. It asks if everything's OK, and it agrees with itself completely. You take that end back out.",
        ],
      },
      talk: [
        { if: "rack_off", say: "You tell the server about your day. It's off. It's a much better listener this way." },
        "You tell the server it's the last one left. It didn't need the pressure.",
      ],
      lick: "You lick the server. It warms up six degrees. It's never had a visitor.",
    },
    ups: {
      name: "battery backup", also: ["battery", "ups", "beeping box", "sticker", "box"], stand: 440, hand: "Open",
      look: [{ seq: [
        "The battery backup has been beeping since Tuesday. Today's Tuesday. It was a different Tuesday.",
        "There's a sticker on it that says DO NOT OPEN. Under that there's a second sticker that says SERIOUSLY, MEL.",
      ] }],
      use: [{ seq: [
        [{ sfx: "beep" }, "You get as far as the stickers. DO NOT OPEN. SERIOUSLY, MEL. It's nice to hear your name."],
        [{ scene: "zap" }, { die: "ups" }],
      ] }],
      talk: [{ do: [{ sfx: "beep" }, "You ask it to stop. It beeps. That was a no."] }],
      lick: [{ do: [{ scene: "zap" }, { die: "lick_ups" }] }],
    },
    basket: {
      name: "wastebasket", also: ["basket", "trash", "paper", "trash can", "garbage"], stand: 210, hand: "Shoot",
      look: "A wastebasket, surrounded.",
      use: [{ seq: [
        "You shoot from where you're standing. You're four for two hundred and eleven.",
        "Four for two hundred and twelve.",
        "Four for two hundred and thirteen. You move your feet, like that's been the problem.",
        "Five. You look around for a witness. The vacuum saw it.",
      ] }],
      talk: "You tell the paper on the floor that it was close. None of it was close.",
      lick: "You're licking a wastebasket before breakfast. It's a slow day for everybody.",
    },
    roomba: {
      name: "robot vacuum", also: ["vacuum", "roomba", "robot"], stand: 280, hand: "Push",
      look: "The robot vacuum lost its connection halfway across the rug. It can see its dock from here. It's waiting for permission to go home.",
      use: "You give it a push. It says 'Please don't help' in a pleasant voice.",
      talk: "You tell it that it's doing a great job. It isn't, but it's early.",
      with: {
        cable: "You look for somewhere to plug it in. The vacuum holds very still, like a dog at the vet.",
        end: [
          { if: "end_door", do: [["door", "Cloud! Is everything OK?"], "The vacuum turns in a slow circle.", ["door", "I'm going to need a yes or a no."]] },
          "You look for somewhere to plug it in. The vacuum holds very still, like a dog at the vet.",
        ],
      },
      lick: "You're not sure which one of you just got cleaned.",
    },
    dock: {
      name: "vacuum dock", also: ["dock", "charger", "charging dock"], stand: 262,
      look: "The vacuum's dock. It's four feet from the vacuum, and it doesn't know where it is either.",
      use: "You carry the vacuum over to its dock. It says 'Location not found' and drives back to the middle of the rug.",
      talk: "You offer to introduce them. The vacuum's right there. They've only ever met online.",
      lick: "It tingles. It thinks you're home.",
    },
    rug: {
      name: "rug", also: ["carpet", "floor"],
      look: "A rug. The vacuum has cleaned the left half twice a day for three years.",
      use: "You lift up the corner. Floor. That's one mystery solved today.",
      talk: "You apologize to the right half of the rug. It's been three years.",
      lick: "You have a vacuum for that.",
    },
    coat: {
      name: "coat", also: ["jacket", "raincoat"], stand: 540, hand: "Try on",
      look: "Your coat. There's a receipt in the pocket for a DVD player.",
      use: "You try on the coat. It still fits, but it expects you to go places. You hang it back up.",
      talk: "You tell the coat you're going out today. It's heard that before.",
      lick: "Moth.",
    },
    cable: {
      name: "plugged-in cable", also: ["cable", "wire", "network cable", "blue cable"], if: { any: ["cable_modem", "cable_door", "end_door", "end_rack"] }, hand: "Unplug",
      look: [
        { if: { any: ["end_door", "end_rack"] }, say: "One end's plugged in. The other end's in your hand, waiting to be told." },
        { if: "cable_door", say: "The cable runs from the server to the front door. As far as the door knows, that's the cloud." },
        "Fourteen feet of your own handiwork, carrying nothing at all, perfectly.",
      ],
      use: [
        { if: ["door_open", "cable_door"], do: [...unplug, "You unplug the door and coil up the cable. The door doesn't notice. It's already made up its mind."] },
        { do: [...unplug, "You unplug it and coil it up. You're very good at coiling."] },
      ],
      talk: "You say 'Hello?' into the cable. It's not that kind of wire.",
      lick: "You lick the middle. Nothing gets out. It's a well-made cable.",
    },
    lock: {
      name: "smart lock", also: ["lock", "face", "port", "door lock"], stand: 576, person: true, hand: "Press",
      look: [
        { if: { any: ["cable_door", "end_door"] }, say: "The smart lock, with your cable in its port. It's never been this well connected. It's smiling, but it was already smiling." },
        "A smart lock with a little face. There's a network port underneath, for plugging the cloud in directly. The manual says it's decorative.",
      ],
      use: [{ if: "door_open", do: [["door", "You're all set, Mel Home Two! Out you go."], ...goOut] }, { do: [{ check: tryDoor }] }],
      talk: [{ if: "door_open", do: [["door", "Everything's OK! I have it in writing."]] }, { loop: [[["door", "Hi! I'm your door."]], [["door", "Still your door!"]]] }],
      topics: [],
      with: { cable: [{ do: cableInDoor }], end: endInDoor, "*": [{ do: [["door", "That isn't the cloud."]] }] },
      lick: [{ do: [["door", "Thank you for your feedback."]] }],
    },
    door: {
      name: "front door", also: ["door", "exit", "way out", "outside"], stand: 576, hand: [{ if: "door_open", say: "Go out" }, { say: "Open" }],
      look: [
        { if: "door_open", say: "An open door, with a whole town behind it." },
        { if: ["door_asked", "!cable_door", "!end_door"], say: "The front door. There's a smart lock on it, with a little face, and a little network port under the face." },
        "The front door, and past it, the outdoors. You've heard good things.",
      ],
      use: [{ do: [{ check: tryDoor }] }],
      talk: [{ if: "door_open", do: [["door", "Everything's OK! I have it in writing."]] }, { do: [["door", "Hi! I'm your door."]] }],
      topics: [],
      with: { cable: [{ do: cableInDoor }], end: endInDoor, "*": [{ do: [["door", "That isn't the cloud."]] }] },
      lick: [{ do: [["door", "Thank you for your feedback."]] }],
    },
  },
  scenes: {
    async zap(s) {
      const box: [number, number, number, number] = [-80, -216, 160, 256];
      const [bones, pile] = [await s.art(`<g transform="scale(.92)">${xray()}</g>`, box), await s.art(ashes(), box)];
      s.moveMel(445, 332);
      s.sfx("zap");
      s.hideMel(true);
      s.over((c, ms) => {
        // One flash that fades. A strobe isn't worth it for a joke.
        c.fillStyle = `rgba(88,224,255,${0.35 * Math.max(0, 1 - ms / 900)})`;
        c.fillRect(0, 0, 640, 360);
        c.drawImage(bones, 445 - 80 + (Math.floor(ms / 45) % 2) * 2, 332 - 216, 160, 256);
      });
      await s.wait(1000);
      s.over(null);
      s.under((c) => c.drawImage(pile, 445 - 80, 332 - 216, 160, 256));
      await s.wait(500);
    },
  },
  draw, light, fore,
  fx(c, t, v, mel) {
    // He's holding the other end, so it goes where he goes.
    if (v.endDoor || v.endRack) {
      const [x, y] = v.endDoor ? [v.open ? 613 : 600, 180] : [510, 250];
      const hx = mel.x + (mel.flip ? -27 : 27), hy = mel.y - 60;
      c.lineCap = "round";
      for (const [w, ink] of [[5.4, "#150d24"], [2.6, "#3fa9ff"]] as const) {
        c.lineWidth = w;
        c.strokeStyle = ink;
        c.beginPath();
        c.moveTo(x, y);
        c.bezierCurveTo(x - 2, 360, hx + (x > hx ? 30 : -30), 380, hx, hy);
        c.stroke();
      }
    }
    // Every red light in here blinks together. It's the only teamwork.
    if (t % 1100 > 550) {
      c.fillStyle = "#3a1a2c";
      for (const [x, y, r] of [...[0, 1, 2, 3].map((i) => [319 + i * 7.6, 59 - i * 0.5, 2.5]), [408, 238.6, 2.5], [232, 300, 2.6]] as [number, number, number][]) {
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
    }
    if (!v.rackOff) {
      c.fillStyle = "#1d3a3a";
      for (let i = 0; i < 11; i++) {
        if (i % 4 === 3) continue;
        for (let j = 0; j < 5; j++) if ((t / 1700 + ((i * 5 + j) * 37 % 19) / 19) % 1 < 0.16) c.fillRect(471 + j * 5.4, 71 + i * 14.6 + 3.2 - j * 0.25, 3, 3);
      }
    }
    // Steam off the one fresh mug.
    c.strokeStyle = "rgba(255,240,230,.5)";
    c.lineWidth = 2;
    c.lineCap = "round";
    for (const k of [0, 1]) {
      const p = (t / 2600 + k / 2) % 1;
      c.globalAlpha = Math.sin(p * Math.PI) * 0.8;
      c.beginPath();
      for (let i = 0; i < 20; i++) c.lineTo(245 + k * 5 + Math.sin(i * 0.33 + t / 420 + k) * 2.4, 187 - p * 14 - i * 0.82);
      c.stroke();
    }
    c.globalAlpha = 1;
    // The garden waves.
    c.strokeStyle = "#8fcf5a";
    c.beginPath();
    c.moveTo(392, 188);
    c.quadraticCurveTo(391 + Math.sin(t / 500) * 4, 180, 392 + Math.sin(t / 500) * 8, 175);
    c.stroke();
  },
};

office.things.door!.topics = office.things.lock!.topics = [
  { say: "Let me out.", if: "!door_open", do: [{ check: [
    { if: "cable_door", do: [{ check: tryDoor }] },
    { do: [{ set: "door_asked" }, ["door", "I'd love to! I just need the cloud to tell me everything's OK."]] },
  ] }] },
  { say: "What do you ask it, exactly?", do: [
    ["door", "I ask, 'Is everything OK?' If it says yes, I open."],
    ["door", "I don't ask follow-up questions."],
  ] },
  { say: "How do you know it's really the cloud?", do: [["door", "It'd be on the other end of the wire. Who else would it be?"]] },
  { say: "What if there's a fire?", do: [["door", "Then everything wouldn't be OK."]] },
  { say: "Why do you call me Mel Home Two?", if: "door_asked", do: [["door", "It's the name on the wifi."], ["door", "Do you have another one?"]] },
  { say: "I own you.", do: [["door", "You own a license to me."], ["door", "It's a nice license."]] },
];

export default office;

// ------------------------------------------------------------ the drawing

function windowG(){
  const f: XY[]=[[84,44],[188,50],[182,152],[90,158]];
  let s=`<clipPath id="wc"><polygon points="92,53 180,58 175,144 97,149"/></clipPath>`;
  s+=poly(f,'#7a4a3c',{s:2.6})+`<g clip-path="url(#wc)"><rect x="80" y="40" width="120" height="125" fill="url(#dawn)"/>`;
  // a real cloud, working fine
  s+=`<g fill="#ffe9d6"><ellipse cx="140" cy="80" rx="17" ry="7"/><ellipse cx="133" cy="75" rx="9" ry="7"/><ellipse cx="145" cy="73" rx="10" ry="9"/></g>`;
  // water tower
  s+=`<g fill="#5b3a66"><path d="M108,98 q10,-9 20,0 v12 h-20z"/><path d="M110,110 l-3,30 h2 l4,-30z M124,110 l4,30 h2 l-4,-30z M117,110 h2 v30 h-2z"/></g>`;
  // main street
  s+=`<path d="M90,132 h14 v-9 h13 v6 h14 v-12 h16 v9 h12 v-6 h24 v40 h-95z" fill="#3c2650"/>`;
  s+=`<rect x="151" y="121" width="22" height="9" fill="#d8413a"/><rect x="154" y="124" width="16" height="3" fill="#ffd9a0"/><rect x="153" y="133" width="18" height="8" fill="#ffc46b"/><rect x="135" y="124" width="4" height="4" fill="#6a4a7c"/><rect x="141" y="124" width="4" height="4" fill="#6a4a7c"/>`;
  s+=`<rect x="85" y="140" width="110" height="12" fill="#2b1b3d"/></g>`;
  s+=poly([[133,55],[138,55],[136,147],[131,147]],'#7a4a3c',{s:1.4});
  // blinds, hung crooked
  for(let i=0;i<6;i++){const y=54+i*4.4;s+=`<path d="M91,${y-1} L181,${y+4+i*0.9}" stroke="${i%2?'#e7d7b8':'#cdb993'}" stroke-width="3.4"/>`}
  s+=path('M172,83 q4,18 -1,33','none',{s:1.2,sc:'#e7d7b8'})+circ(171,118,2.2,'#e7d7b8',{s:1});
  s+=poly([[80,153],[190,147],[194,155],[78,162]],'#8f5a45',{s:2.2});
  return g('window',s);
}
function corkboard(){
  let s=poly([[203,38],[262,34],[264,92],[206,97]],'#6b4226',{s:2.4})+poly([[208,43],[257,39],[259,87],[211,91]],'#c08a4e',{s:1});
  const n: [number,number,string,number][]=[[213,48,'#ffe45e',-6],[227,46,'#ff8fa3',4],[241,44,'#8be0d0',-3],[216,62,'#ffe45e',5],[231,60,'#ffe45e',-8],[245,59,'#ffb35c',6],[214,76,'#8be0d0',-4],[229,74,'#ffe45e',3]];
  for(const [x,y,c,r] of n) s+=`<g transform="rotate(${r} ${x+5} ${y+5})"><rect x="${x}" y="${y}" width="11.5" height="11" fill="${c}" stroke="${INK}" stroke-width=".8"/><path d="M${x+2},${y+4}h7M${x+2},${y+7}h5" stroke="#4a3320" stroke-width="1" opacity=".65"/></g>`;
  s+=path('M219,52 Q227,70 236,64 T250,62','none',{s:1.3,sc:'#d8413a'})+[[219,51.5],[236,64],[250,61.5]].map(([x,y])=>circ(x!,y!,1.7,'#d8413a',{s:.9})).join('');
  return g('corkboard',s);
}
function shelf(){
  let s=poly([[276,70],[352,66],[354,72],[277,76]],'#8f5a45',{s:2})+path('M284,76 l0,9 l8,-9z','#6b4226',{s:1.4})+path('M340,73 l0,9 l7,-9z','#6b4226',{s:1.4});
  // books, leaning on each other like colleagues
  const b: [number,number,number,string,number][]=[[279,44,6,'#d8413a',0],[286,48,5,'#2f8f83',0],[292,42,7,'#e0a33a',0],[300,47,5,'#6d5bd0',8]];
  for(const [x,y,w,c,r] of b) s+=`<g transform="rotate(${r} ${x} 69)"><rect x="${x}" y="${y}" width="${w}" height="${70-y}" fill="${c}" stroke="${INK}" stroke-width="1.5"/><path d="M${x+1.5},${y+5}h${w-3}" stroke="#fff" opacity=".5"/></g>`;
  return g('shelf',s);
}
function modem(){
  let s=path('M318,44 l-3,-18','none',{s:3})+path('M341,42 l5,-19','none',{s:3})+circ(315,25,2,'#3a3350',{s:1.2})+circ(346,22,2,'#3a3350',{s:1.2});
  s+=path('M311,48 Q312,42 318,42 L342,40 Q348,40 348,46 L350,66 L312,69Z','#4b4566',{s:2.2})+`<path d="M314,47 Q330,42 346,45" stroke="#7d75a0" stroke-width="2" fill="none"/>`;
  // it has the face of a thing on hold
  for(let i=0;i<4;i++) s+=`<circle class="led" cx="${319+i*7.6}" cy="${59-i*0.5}" r="2.3" fill="#ff3b30"/>`;
  return g('modem',s);
}
function sailboat(gone: boolean){
  if(gone) return g('print',`<g transform="rotate(3 400 50)"><polygon points="379,35 424,33 425,66 380,68" fill="#7d63b8"/><circle cx="401" cy="31" r="1.6" fill="${INK}"/></g>`);
  return g('print',poly([[378,34],[424,32],[425,66],[380,68]],'#d9b36a',{s:2.2})+poly([[383,38],[420,37],[421,62],[384,63]],'#bfe3e8',{s:1})+`<path d="M384,54 q9,-4 18,0 t19,-1 v9 l-37,1z" fill="#2f7fa0"/><path d="M402,41 v12 h-10z" fill="#fff"/><path d="M404,43 l8,10 h-8z" fill="#ffd9a0"/><path d="M391,54 h22 l-4,4 h-14z" fill="#b23a30"/>`,'transform="rotate(3 400 50)"');
}
function monitor(pts: [XY,XY,XY,XY],face: string,fill='url(#red)'){
  // outer bezel + red screen
  const [a,b,c,d]=pts,ins=(p: XY,q: XY,t: number): XY=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  const i=[ins(a,c,.055),ins(b,d,.055),ins(c,a,.055),ins(d,b,.055)];
  return poly(pts,'#241a38',{s:2.6})+poly(i,fill,{s:0})+face;
}
function monitors(){
  let s='';
  // stands
  s+=poly([[230,168],[240,168],[243,188],[226,188]],'#1d1530',{s:2})+poly([[303,172],[315,172],[319,190],[299,190]],'#1d1530',{s:2})+poly([[382,167],[392,167],[396,187],[379,187]],'#1d1530',{s:2});
  const bars=(x: number,y: number,w: number,sk: number)=>{let t='';[9,14,6,17,11,20,15].forEach((h,i)=>t+=`<rect x="${x+i*w}" y="${y-h+i*sk}" width="${w-2}" height="${h}" fill="#ffd0c4" opacity=".85"/>`);return t};
  s+=monitor([[200,118],[262,128],[262,172],[203,178]],bars(211,162,6.6,.2)+`<path d="M210,134 l12,6 8,-5 10,14 9,-3 8,15" stroke="#fff" stroke-width="2" fill="none"/>`);
  s+=monitor([[264,108],[354,106],[352,173],[267,175]],deadCloud(307,141,1.45));
  return g('monitors',s);
}
// The third screen. The only page on Earth still loading.
function page(v: View){
  const face=v.rackOff
    ? text('...',389,150,26,'#8d82a8',{align:'middle'})
    : text('ALL OK?',389,135,10.5,v.yes?'#0d3b2c':'#ffd0c4',{align:'middle',r:-9})+text(v.yes?'YES':'NO',390,164,v.yes?21:29,v.yes?'#eafff2':'#fff',{align:'middle',r:-3,s:1.6,sc:v.yes?'#0d3b2c':'#7c0f14'});
  return g('page',monitor([[358,127],[420,114],[418,176],[360,171]],face,v.rackOff?'#2a2342':v.yes?'#2fb574':'url(#red)'));
}
function desk(){
  let s=poly([[192,188],[430,186],[444,204],[180,207]],'#a8643f',{s:2.6})+poly([[180,207],[444,204],[443,212],[181,215]],'#7c4430',{s:2});
  s+=poly([[186,215],[198,215],[202,262],[191,263]],'#5f3326',{s:2})+poly([[426,212],[439,212],[436,259],[425,259]],'#5f3326',{s:2});
  // keyboard + mouse
  s+=poly([[278,191],[338,190],[342,199],[275,200]],'#d9cfe6',{s:1.6})+`<path d="M281,193.5h56M280,196.5h59" stroke="#8d82a8" stroke-width="1.3" stroke-dasharray="3.2 1.4"/>`+path('M352,192 q6,-3 9,2 q1,5 -5,5 q-6,0 -4,-7','#d9cfe6',{s:1.4});
  return g('desk',s);
}
function mugs(){
  // Nineteen, and the one in his hand makes twenty. Somebody will count.
  let s=mug(194,199,'#8be0d0',.8)+mug(263,199,'#eee2cf',.8)+mug(428,199,'#2f8f83',.8)+mug(462,48,'#6d5bd0',.75)+mug(482,47,'#e0a33a',.8)+mug(503,46,'#d8413a',.75)+mug(127,170,'#d8413a',.7)+mug(184,151,'#2f8f83',.72)+mug(116,284,'#eee2cf',.95)+mug(556,268,'#e0a33a',.85)+mug(361,198,'#e0a33a',.75);
  s+=mug(212,203,'#e0a33a',.95)+mug(229,201,'#2f8f83',.85)+mug(247,204,'#d8413a',1,`<g class="steam"><path d="M-2,-19 q3,-4 0,-8 q-3,-4 0,-8" fill="none" stroke="#fff" stroke-width="1.5" opacity=".0"/></g>`)+mug(375,201,'#6d5bd0',.9)+mug(392,203,'#eee2cf',1)+mug(410,200,'#d8413a',.8);
  s+=mug(150,152,'#eee2cf',.75)+mug(167,151,'#e0a33a',.8);
  // the one achieving self-governance
  s+=`<g transform="translate(392,203)"><path d="M-5,-15 q-2,-6 1,-8 M0,-15 q1,-8 4,-9 M4,-15 q3,-4 6,-4" stroke="#8fcf5a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="-4" cy="-24" r="2.2" fill="#8fcf5a"/><circle cx="4.6" cy="-25" r="2.4" fill="#b6e36f"/></g>`;
  return g('mugs',s);
}
function cabinet(open: boolean){
  let s=poly([[84,176],[134,172],[138,252],[90,259]],'#5f8a7d',{s:2.6})+poly([[84,176],[134,172],[128,167],[90,170]],'#86b3a2',{s:2});
  const dr=(y: number,h: number)=>poly([[89,y],[131,y-3.4],[133,y+h-4],[91,y+h]],'#6f9c8d',{s:1.8})+path(`M104,${y+h/2-2} l14,-1.2`,'none',{s:4})+path(`M104,${y+h/2-2} l14,-1.2`,'none',{s:1.8,sc:'#e8dcc0'});
  s+=dr(181,20)+dr(205,20);
  if(!open) s+=dr(229,22);
  else{ s+=poly([[91,229],[133,225],[134,247],[92,252]],'#20182f',{s:1.8});
    s+=poly([[91,231],[133,227],[146,240],[99,246]],'#2d2440',{s:1.8})+`<g fill="#f0e6cf" stroke="${INK}" stroke-width="1"><path d="M98,236 l10,-12 12,3 -8,13z"/><path d="M112,234 l9,-11 12,5 -8,11z"/></g>`+poly([[99,246],[146,240],[147,259],[101,266]],'#7fae9e',{s:2.2})+path('M116,254 l15,-2','none',{s:4})+path('M116,254 l15,-2','none',{s:1.8,sc:'#e8dcc0'}); }
  // a succulent that isn't
  s+=path('M98,168 l3,-11 h14 l2,10z','#c4633f',{s:1.8})+path('M108,157 q-3,-14 -12,-13 M108,157 q1,-18 8,-20 M109,157 q5,-9 13,-6','none',{s:2.6,sc:'#8a7a4a'});
  return g('cabinet',s);
}
function dock(){return g('dock',path('M225,256 V243 Q225,237 231,237 H257 Q263,237 263,243 V255Z','#645c88',{s:2.2})+poly([[223,256],[265,255],[271,262],[217,263]],'#4b4566',{s:2.2})+path('M231,259.6 h8 M249,259.2 h8','none',{s:2.4,sc:'#d9d4de'})+
  // its one job, drawn on the front
  circ(244,246.5,6.4,'#4b4566',{s:1.6})+path('M239.4,244.4 q4.6,-4 9.2,0','none',{s:1.4,sc:'#b9b4c4'})+circ(244,248,1.5,'#b9b4c4',{s:0}))}
function rack(off: boolean){
  let s=poly([[452,56],[526,52],[530,240],[456,243]],'#0f0a1a',{s:2.6})+poly([[446,50],[532,45],[531,54],[452,58]],'#7a4a3c',{s:2});
  s+=poly([[462,66],[519,63],[522,234],[465,237]],'#2a2342',{s:2});
  for(let i=0;i<11;i++){const y=71+i*14.6,k=i*.25;s+=poly([[466+k*.2,y],[516+k*.2,y-2.4],[517+k*.2,y+9],[467+k*.2,y+11.4]],i%3==1?'#3d3560':'#352d54',{s:1.2});
    if(i%4!==3){for(let j=0;j<5;j++) s+=`<rect class="ok" x="${471+j*5.4}" y="${y+3.2-j*.25}" width="3" height="3" fill="${off?'#1a1430':'#5dffa0'}"/>`;s+=`<rect x="501" y="${y+2}" width="12" height="3.6" fill="#1a1430"/>`}
    else s+=`<path d="M470,${y+5} h42" stroke="#1a1430" stroke-width="5" stroke-dasharray="4 2"/>`}
  // louvred door, folded open
  s+=poly([[527,52],[548,44],[551,252],[531,240]],'#8f5a45',{s:2.4});
  for(let i=0;i<14;i++) s+=`<path d="M531,${64+i*12.4} L546,${59+i*13}" stroke="#5f3326" stroke-width="2.4"/>`;
  return g('rack',s);
}
function ups(){return g('ups',path('M373,250 q-11,8 -11,-15','none',{s:2.6})+rect(357.5,226.5,9,9,'#d9cfe6',{s:1.6})+poly([[370,219],[420,217],[421,257],[372,260]],'#4b4566',{s:2.4})+poly([[371,220.4],[419,218.4],[419,221.4],[371,223.4]],'#7d75a0',{s:0})+
  // a battery, in case the box doesn't say so
  rect(414,226,2.6,5.4,'#ffd166',{s:1.2})+rect(400.6,222.6,13.8,12,'#ffd166',{s:1.8})+path('M408.6,223.6 l-4.6,5.6 h3.4 l-1.4,4.4 l5.2,-5.8 h-3.4z',INK,{s:0})+`<circle class="led" cx="408" cy="238.6" r="2.4" fill="#ffb020"/>`+
  `<g transform="rotate(-4 385 231)">`+rect(372.8,223.6,25,16,'#ffe45e',{s:1.4})+text('DO NOT',385.3,230.6,6,INK,{align:'middle',font:'soft'})+text('OPEN',385.3,237.2,6.4,'#b22a22',{align:'middle',font:'soft'})+`</g><g transform="rotate(3 397 249)">`+
  rect(378,241.6,37.4,15.2,'#fffaf0',{s:1.4})+text('SERIOUSLY,',396.7,248.6,6.1,'#2b3f7a',{align:'middle',font:'soft',r:-2})+text('MEL',397.6,255.2,6.4,'#2b3f7a',{align:'middle',font:'soft',r:-3})+'</g>')}
function chair(){
  let s=path('M318,262 v16','none',{s:6})+path('M318,278 l-26,12 M318,278 l27,11 M318,278 l3,17','none',{s:6,sc:INK})+path('M318,278 l-26,12 M318,278 l27,11 M318,278 l3,17','none',{s:2.6,sc:'#564c78'});
  ([[291,293],[346,292],[321,298]] as XY[]).forEach(([x,y])=>s+=circ(x,y,4,'#2d2640',{s:2}));
  s+=path('M286,250 q32,-10 64,0 q5,12 -5,15 q-27,6 -54,0 q-10,-4 -5,-15','#564c78',{s:2.6});
  s+=path('M292,200 q26,-12 52,0 q7,26 0,47 q-26,8 -52,0 q-7,-22 0,-47','#665b8c',{s:2.6})+path('M299,207 q19,-8 38,0 q5,18 0,34 q-19,5 -38,0 q-5,-17 0,-34','none',{s:1.6,sc:'#463d66'});
  return g('chair',s);
}
function hoodieOnChair(){
  let s=path('M290,206 q5,-18 28,-18 q23,0 28,18 l4,38 q-6,5 -11,1 l-3,-16 l-1,20 q-17,5 -34,0 l-1,-20 l-3,16 q-5,4 -11,-1z','#5b7a9c',{s:2.6});
  s+=path('M300,198 q18,-13 36,0 q-2,13 -18,14 q-16,-1 -18,-14','#46617f',{s:2})+path('M318,212 v39','none',{s:1.8})+path('M313.5,212 v7 M322.5,212 v7','none',{s:1.8,sc:'#e9f1fb'});
  s+=path('M304,241 v-9 l3.4,3 h4.4 l3.4,-3 v9 q-5.6,5 -11.2,0z','#ffd166',{s:1.4})+`<circle cx="307.4" cy="239" r="1" fill="${INK}"/><circle cx="311.8" cy="239" r="1" fill="${INK}"/>`;
  return g('hoodie',s);
}
function roomba(){return g('roomba',circ(232,306,25,'#1d1530',{ry:9.5,s:2.4})+circ(232,302,25,'#4b4566',{ry:9.5,s:2.4})+circ(232,301,13,'#645c88',{ry:4.6,s:1.4})+`<circle class="led" cx="232" cy="300" r="2.4" fill="#ff3b30"/>`+path('M212,304 q20,8 40,0','none',{s:1.4,sc:'#2b2440'}))}
function basket(){
  // Each one's been crumpled on its own merits.
  const ball=(x: number,y: number,r: number,a: number)=>`<g transform="translate(${x},${y}) rotate(${a}) scale(${r/8})">`+poly([[-8,.8],[-6,-5.6],[-.8,-8],[3.6,-5.6],[8,-2.8],[6.8,3.2],[2.8,8],[-3.2,6.8]],'#f0e6cf',{s:1.7})+'<path d="M-6,-5.6 L-.8,-.8 L3.6,-5.6 M-.8,-.8 L.8,4 L6.8,3.2 M-.8,-.8 L-4.8,2.4" stroke="#a99c80" stroke-width="1.2" fill="none" stroke-linejoin="round"/></g>';
  let s=ball(173,254,8,40)+ball(156,256,8,0)+ball(165,247,8.5,80)+ball(179,258,7,130)+path('M146,262 l5,36 q14,5 28,0 l6,-37z','#37506b',{s:2.4})+`<path d="M152,268 l4,30 M162,269 l1,32 M173,269 l-1,32 M181,267 l-4,30 M149,277 h33 M151,288 h29" stroke="#22364c" stroke-width="1.5"/>`;
  s+=ball(198,284,7.5,20)+ball(137,300,7.5,100);
  return g('basket',s);
}
function door(open: boolean){
  // Outside: a hill, the house across the road, a lawn, and the way over there.
  if(open) return g('door',poly([[592,66],[618,49],[618,287],[596,254]],'url(#dawn)',{s:0})+
    `<path d="M593,140 Q604,126 618,134 V176 H594Z" fill="#8a5a86"/><path d="M594,166 H618 V287 L596,254Z" fill="#6d8f5a"/><path d="M594,160 H618 V168 H594Z" fill="#4b3a66"/><path d="M604,168 h3.5 Q607,214 616,284 L603,264 Q607,206 604,168Z" fill="#e8c9a0"/>`+
    path('M599,161 V142 L597,143 L606,131 L616,143 L614,142 V161Z','#5b3a66',{s:1.4})+rect(603,146,6.4,7,'#ffc46b',{s:1})+poly([[592,66],[597,62.8],[601,261],[596,254]],'#7a4a3c',{s:1.4})+path('M618,49 L592,66 L596,254 L618,287','none',{s:2.8})+
    poly([[615,55],[641,33],[641,330],[617,288]],'#a55a3c',{s:2.6})+poly([[621,190],[636,193],[637,300],[622,274]],'#8a4631',{s:1.6})+circ(621.5,171,3.6,'#ffd166',{s:1.8}));
  return g('door',poly([[592,66],[632,40],[634,310],[596,254]],'#4a2a22',{s:2.8})+poly([[597,76],[627,56],[629,297],[601,248]],'#a55a3c',{s:2})+
    poly([[603,186],[622,190],[623,272],[605,238]],'#8a4631',{s:1.6})+circ(606,172,3.8,'#ffd166',{s:1.8}));
}
// It has a face so that you'll trust it. It goes where the door goes.
function lock(open: boolean){
  return g('lock',(open?'<g transform="matrix(.84 0 0 1 113.5 -2)">':'<g>')+path('M600,98 q0,-5 5,-6 l14,-4 q5,-1 5,5 l0,56 q0,5 -5,5 l-13,-2 q-5,-1 -5,-6z','#e9f1fb',{s:2.4})+
    path('M604,101 l15,-4 q2,0 2,3 l0,26 q0,2 -2,2 l-13,-1 q-2,0 -2,-2z','#173a4a',{s:1.6})+
    `<circle cx="609" cy="110" r="1.9" fill="#7df3e1"/><circle cx="616.5" cy="108.6" r="1.9" fill="#7df3e1"/><path d="M607,116 q5.5,6 12,-1" stroke="#7df3e1" stroke-width="1.9" fill="none" stroke-linecap="round"/>`+
    poly([[607,135],[617,134],[617,145],[607,145]],'#241a38',{s:1.6})+`<path d="M609.5,145v-4h5v4" fill="#e0a33a"/></g>`);
}
function coat(){return g('coat',circ(566,86,3,'#ffd166',{s:1.6})+path('M555,98 q-9,20 -9,48 q4,5 9,2 l3,-30z','#a0662e',{s:2.2})+path('M577,98 q9,20 8,48 q-4,5 -9,2 l-2,-30z','#8a5526',{s:2.2})+path('M566,88 q-13,5 -14,20 l-1,62 q8,7 15,3 q9,4 16,-2 l-2,-63 q-2,-15 -14,-20','#b8783a',{s:2.4})+path('M566,92 l-1,80 M559,96 l7,14 l8,-14','none',{s:1.6,sc:'#7c4a20'})+`<path d="M554,112 l-2,54 q4,4 7,3 l1,-60z" fill="#7c4a20" opacity=".45"/>`)}
const wire=(d: string,ends: XY[])=>path(d,'none',{s:5.4})+path(d,'none',{s:2.6,sc:'#3fa9ff'})+ends.map(([x,y])=>rect(x-5,y-5,10,9,'#dff1ff',{s:1.6})).join('');
function cable(v: View){
  // Off the end of the shelf and down behind the monitors, where everything goes.
  if(v.cableModem) return g('cable',wire('M356,57 C380,56 384,92 369,94 C355,95 358,74 370,79 C382,85 383,106 385,122 V140',[[354,56]]));
  if(v.cableDoor&&v.open) return g('cable',wire('M506,226 C508,262 548,274 572,262 S610,214 613,180 S618,146 627,141',[[506,222],[627,140]]));
  if(v.cableDoor) return g('cable',wire('M506,226 C508,262 548,268 566,252 S596,206 598,176 S606,150 612,144',[[506,222],[612,142]]));
  // The other end's in his hand. See fx.
  if(v.endDoor) return g('cable',v.open?wire('M627,141 C621,152 613,166 613,180',[[627,140]]):wire('M612,144 C608,152 600,166 600,180',[[612,142]]));
  if(v.endRack) return g('cable',wire('M506,226 C507,234 509,242 510,250',[[506,222]]));
  return '';
}
function ticket(){
  return g('ticket',`<g transform="rotate(5 253 84)">${rect(242,66,24,31,'#fff6ea',{s:1.8})}<path d="M246,73h15M246,78h16M246,83h11" stroke="#8d82a8" stroke-width="1.6"/><rect x="246" y="87" width="16" height="6" fill="none" stroke="#d8413a" stroke-width="1.6"/></g>`+circ(253,66,2.6,'#d8413a',{s:1.2}));
}
function draw(o: View): string {
  let s='';
  // shell
  s+=poly([[68,20],[572,12],[586,238],[58,234]],'url(#wall)',{s:0});
  let st='';for(let i=0;i<22;i++){const t=i/21,x1=68+504*t,x2=58+528*t;if(i%2)st+=`<polygon points="${x1},${20-8*t} ${x1+12},${20-8*t} ${x2+13},${234+4*t} ${x2},${234+4*t}" fill="#6a50a8" opacity=".16"/>`}s+=st;
  s+=poly([[0,0],[68,20],[58,234],[0,306]],'#33245c',{s:0})+poly([[640,0],[572,12],[586,238],[640,318]],'#3c2a68',{s:0})+poly([[0,0],[640,0],[572,12],[68,20]],'#1e1640',{s:0});
  s+=poly([[58,234],[586,238],[640,318],[640,360],[0,360],[0,306]],'url(#floor)',{s:0});
  // floorboards
  for(let i=0;i<15;i++){const t=i/14;s+=`<path d="M${58+528*t},${234+4*t} L${-190+1020*t},372" stroke="#2c1a3a" stroke-width="1.6" opacity=".45"/>`}
  // skirting
  s+=poly([[58,226],[586,230],[587,239],[57,235]],'#221746',{s:1.4})+poly([[0,294],[58,226],[57,235],[0,307]],'#1a1138',{s:1.4})+poly([[640,306],[586,230],[587,239],[640,319]],'#221746',{s:1.4});
  s+=`<path d="M68,20 L58,234 M572,12 L586,238 M68,20 L572,12" stroke="${INK}" stroke-width="2" fill="none"/>`;
  // rug
  s+=g('rug',circ(332,307,186,'#2f6f7a',{ry:38,s:2.6})+circ(332,306,163,'none',{ry:30,s:3,sc:'#f0b45a'})+circ(332,306,152,'none',{ry:26.5,s:1.4,sc:'#e2604f'}));
  s+=windowG()+corkboard()+(o.noTicket?'':ticket())+shelf()+modem()+sailboat(!!o.noBoat)+cabinet(!!o.drawer)+rack(!!o.rackOff)+coat()+door(!!o.open)+lock(!!o.open);
  s+=ups()+dock()+desk()+(o.cableModem?cable(o):'')+monitors()+page(o)+mugs()+chair()+(o.worn?'':hoodieOnChair())+basket()+(o.cableModem?'':cable(o))+roomba();
  return s;
}
function light(o: View): string {return `<ellipse cx="308" cy="160" rx="250" ry="150" fill="url(#glow)"/><ellipse cx="135" cy="150" rx="120" ry="130" fill="url(#warm)" opacity=".55"/><polygon points="97,160 178,152 300,352 120,360" fill="#ffc46b" opacity=".09"/>${o.rackOff?'':'<ellipse cx="494" cy="150" rx="80" ry="120" fill="url(#green)"/>'}${o.yes&&!o.rackOff?'<ellipse cx="392" cy="160" rx="90" ry="80" fill="url(#green)"/>':''}${o.open?'<polygon points="593,70 614,57 615,286 560,352 440,346" fill="#ffc46b" opacity=".2"/>':''}`}
function fore(): string {return `<rect x="0" y="0" width="640" height="360" fill="url(#vig)"/>`}