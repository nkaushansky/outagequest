// Everything that isn't in a room: what's in Mel's pockets, who can talk,
// how it ends for him, and what the narrator says when a room has nothing.
import type { Cond, Death, Item, Person, Room, Thing, Ticket, Verb } from "./types";
import { INK, at, circ, path, rect, text } from "./art/kit";
import { brayden, craig, doorFace, merle, pumpFace, robot } from "./art/cast";
import { gail } from "./art/crew";
import * as staff from "./art/staff";
import office, { TICKET, mouth } from "./rooms/office";
import street from "./rooms/street";
import front from "./rooms/front";
import lobby from "./rooms/lobby";
import second from "./rooms/second";
import helpdesk from "./rooms/desk";

export const ROOMS: Record<string, Room> = { office, street, front, lobby, second, helpdesk };
export const START = "office";

// ------------------------------------------------------------ in your pockets

export const ITEMS: Record<string, Item> = {
  cable: {
    name: "network cable", also: ["cable", "wire", "ethernet", "ethernet cable"],
    icon: circ(23, 25, 15, "none", { s: 9 }) + circ(23, 25, 15, "none", { s: 5, sc: "#3f9be8" }) + circ(23, 25, 9, "none", { s: 5 }) + circ(23, 25, 9, "none", { s: 2.4, sc: "#3f9be8" }) +
      at(37, 37, rect(-5, -4, 11, 9, "#e9f1fb", { s: 2 }) + path("M-1,-4 v4 M2,-4 v4", "none", { s: 1.2, sc: "#c98a3a" }), 1, 40),
    look: "Fourteen feet of network cable. It'll connect any two things in this room. One of them could be you.",
    lick: "Both ends click on your tongue. You now have a connection.",
    miss: "You check it for somewhere to plug in a cable. You check for longer than you should.",
  },
  end: {
    name: "other end", also: ["cable", "wire", "loose end", "other end of cable", "end of cable", "end", "network cable"],
    icon: path("M2,44 Q6,20 22,26", "none", { s: 8 }) + path("M2,44 Q6,20 22,26", "none", { s: 4, sc: "#3f9be8" }) +
      at(30, 22, rect(-11, -9, 23, 19, "#e9f1fb", { s: 2.4 }) + path("M-5,-9 v7 M0,-9 v7 M5,-9 v7", "none", { s: 1.8, sc: "#c98a3a" }) + rect(-5, 10, 11, 5, "#b9c6d6", { s: 1.8 }), 1, 62),
    look: [
      { if: "end_door", say: "The other end of the cable. The front door's on the far side of it, waiting for somebody to say something." },
      "The other end of the cable. The server's on the far side of it, saying the same thing it always says.",
    ],
    lick: mouth,
    miss: [
      { if: "end_door", loop: [
        [["door", "Hello? Is this the cloud?"], "It isn't. You take it back out, and the door says it'll hold."],
        [["door", "Cloud? Is everything OK?"], "There's no answer. The door says it didn't want to be a bother."],
      ] },
      "You check it for somewhere to plug in a cable. You check for longer than you should.",
    ],
  },
  ticket: {
    name: "old ticket", also: ["ticket", "printout"],
    icon: at(24, 24, path("M-14,-19 h28 v38 h-28z", "#fffaf0", { s: 2.4 }) + path("M-14,-19 h28 v6 h-28z", "#2f8f83", { s: 0 }) + path("M-9,-7 h18 M-9,-2 h18 M-9,3 h11", "none", { s: 2, sc: "#9a8f80" }) + path("M-9,9 h18 v6 h-18z", "none", { s: 2, sc: "#b22a22" }), 1, -8),
    held: "It's the best thing you ever wrote. They closed it in four minutes.",
    look: [{ do: [{ doc: TICKET }] }],
    lick: "Six years of being right. It tastes like toner.",
    miss: [{ loop: [
      "You hold up the ticket. That's two that have seen it now. The first one closed it.",
      "You hold up the ticket and wait to be told you were right. It isn't going to be here.",
    ] }],
  },
  boat: {
    name: "boat picture", also: ["boat", "picture", "sailboat"],
    icon: rect(4, 8, 40, 32, "#a0653a", { s: 2.4 }) + rect(8, 12, 32, 24, "#8fd0ea", { s: 1.6 }) + path("M8,30 q8,-4 16,0 t16,0 v6 h-32z", "#2f7fb0", { s: 0 }) + path("M17,28 h15 l-4,5 h-8z", "#c8394a", { s: 1.6 }) + path("M24,27 v-13 l8,11z", "#fff", { s: 1.6 }),
    look: "A picture of a sailboat. You can't see who's on it, but you can tell they've never reset a password.",
    lick: "Glass. The sea remains a mystery.",
    miss: [{ loop: [
      "You hold the boat up against it. It's an improvement, but not one you can leave here.",
      "You check for a nail to hang it on. There isn't one. There's never one when you're holding a boat.",
    ] }],
  },
  tag: {
    name: "price tag", also: ["tag", "price", "twelve dollar tag"],
    icon: at(24, 25, path("M-21,0 L-12,-13 H21 V13 H-12Z", "#fff6e6", { s: 2.4 }) + path("M-14,0 q-8,-12 0,-19", "none", { s: 1.8, sc: "#fff" }) + circ(-14, 0, 2.2, INK, { s: 0 }) + text("$12", 4.4, 4.6, 12.4, "#c83a4a", { align: "middle" }), 1, -10),
    look: "It says $12. Away from the flamingo, it could be for anything.",
    lick: "String, and a little flamingo.",
    miss: [{ loop: [
      "You hold the tag up to it. Twelve dollars. Somebody'd be getting robbed, and you can't tell who.",
      "You try the tag on it, stand back, and squint. Twelve dollars. No.",
    ] }],
  },
  banner: {
    name: "LAST DAY sign", also: ["sign", "last day", "banner", "last day banner"],
    icon: at(24, 25, path("M-21,-13 Q0,-9 21,-14 L20,12 Q0,15 -20,12Z", "#ff5547", { s: 2.4 }) + text("LAST", 0, -1, 11.5, "#fff6ea", { align: "middle" }) + text("DAY!", 0, 10, 11.5, "#ffd166", { align: "middle" }), 1, -6),
    look: "LAST DAY! It's never been right, and it's never lost confidence.",
    lick: "Thirty years of weather. It's holding up better than the mattresses.",
    miss: [{ loop: [
      "You hold the sign up to it. LAST DAY! That seems like a lot to put on it. You take the sign away.",
      "LAST DAY! Nothing around here hurries.",
    ] }],
  },
  sticker: {
    name: "spare sticker", also: ["sticker", "visitor sticker"],
    icon: at(24, 25, rect(-19, -13, 38, 27, "#fffdf6", { s: 2.4, x: 'rx="3"' }) + rect(-17.8, -11.8, 35.6, 9, "#2f6bd0", { s: 0 }) + text("VISITOR", 0, -4.6, 7.4, "#fff", { align: "middle" }) + path("M-12,4 h24 M-12,9 h15", "none", { s: 1.8, sc: "#8d95a6" }), 1, -8),
    look: "VISITOR, with a blank for a name. You know somebody out front who hasn't got one.",
    lick: "Glue. It's for a second you, or a friend.",
    miss: [{ loop: [
      "You hold the sticker up to it. It'd have to be here to see somebody.",
      "It's not visiting. It lives here. You keep the sticker for somebody who's just passing through.",
    ] }],
  },
  sign: {
    name: "laminated sign", also: ["sign", "please use other door", "door sign"],
    icon: at(24, 22, path("M-15,-6 L0,-17 L15,-6", "none", { s: 2, sc: "#fff" }) + rect(-20, -6, 40, 27, "#fffdf4", { s: 2.4, x: 'rx="2"' }) + rect(-17, -3.4, 34, 6, "#f2b632", { s: 0 }) + text("OTHER", 0, 10.4, 7.8, INK, { align: "middle" }) + text("DOOR", 0, 18.6, 7.8, INK, { align: "middle" }), 1, 6),
    look: "PLEASE USE OTHER DOOR. It doesn't say which door. It's true wherever you put it, as long as there's another one.",
    lick: "Plastic, sealed on all four sides. You've licked the rules, and they don't taste of anything.",
    miss: [{ loop: [
      "You hold the sign up to it. PLEASE USE OTHER DOOR. It isn't a door, so it's already doing its part.",
      "It'd look very official there. It'd also be a lie, and there's enough of that going around.",
    ] }],
  },
  rack: {
    name: "coat rack", also: ["rack", "coat", "first in line", "man", "him", "hat"],
    icon: at(24, 25, path("M0,21 V-6 M0,15 L-9,21 M0,15 L9,21", "none", { s: 5.4 }) + path("M0,21 V-6 M0,15 L-9,21 M0,15 L9,21", "none", { s: 2.4, sc: "#c98a5c" }) +
      path("M-7,-12 Q-14,-9 -16,5 L-11,6.4 L-7,-3Z M7,-12 Q14,-9 16,5 L11,6.4 L7,-3Z", "#b98548", { s: 2 }) + path("M-5,-13 Q-9,-12 -9,-5 L-8.6,9 Q0,11.4 8.6,9 L9,-5 Q9,-12 5,-13Z", "#d3a365", { s: 2.2 }) + path("M0,-11 V9.6", "none", { s: 1.6 }) + circ(3, -4, 1.1, INK, { s: 0 }) + circ(3, 2, 1.1, INK, { s: 0 }) +
      path("M-13,-14 Q0,-19 13,-14 L12,-11 Q0,-9 -12,-11Z M-7,-15 Q-7,-23 0,-22 Q7,-23 7,-15Z", "#7a4a34", { s: 2 })),
    towed: true,
    look: "You've got hold of the man at the front of the line. The line's got hold of you.",
    lick: "Wool, rain, a little mothball.",
    miss: [{ loop: [
      "You stand him in front of it. Six people wait to see what happens. Nothing does. They nod, and you pick him up again.",
      "You put him down there. The line closes up behind him. Somebody says 'finally.' You pick him up again.",
    ] }],
  },
  vest: {
    name: "orange vest", also: ["vest", "safety vest", "incident commander"],
    icon: at(24, 24, path("M-15,-17 L-6,-19 L0,-4 L6,-19 L15,-17 L17,17 Q0,22 -17,17Z", "#ff7a2a", { s: 2.4 }) + path("M-16,4 Q0,9 16,4 M-16,11 Q0,16 16,11", "none", { s: 4, sc: "#fff3a8" }) + path("M0,-4 V19", "none", { s: 2 })),
    look: "INCIDENT COMMANDER. The tag's still on it. It says ONE SIZE FITS WHOEVER'S LEFT.",
    lick: "New plastic, and a faint taste of hearings.",
    miss: [{ loop: [
      "You hold the vest up to it. It doesn't want to be responsible. You respect that.",
      "You try the vest on it. It looks like it did something. You take the vest off again, fast.",
    ] }],
  },
  coffee: {
    name: "old coffee", also: ["coffee", "walts coffee", "cup", "cold coffee"],
    icon: at(24, 26, path("M-12,-13 H12 L9,18 H-9Z", "#fffaf0", { s: 2.4 }) + path("M-14,-19 H14 V-12 H-14Z", "#5a3320", { s: 2.2 }) + path("M-11,-3 H11 L10,8 H-10Z", "#c98a3a", { s: 0 }) + text("WALT", 0, 4.6, 5.8, "#fff", { align: "middle" }), 1, 5),
    look: "It says WALT. It's nine days old, and something in there's getting organized.",
    lick: "You put your tongue on it. It puts something on your tongue.",
    miss: [{ loop: [
      "You offer it a coffee. It's holding out for a fresh one.",
      "You nearly pour it on that. Then you think about what this stuff did to the cup.",
    ] }],
  },
  key: {
    name: "basement key", also: ["key", "spare key", "walts key"],
    icon: at(25, 23, circ(-9, -5, 8, "none", { s: 7 }) + circ(-9, -5, 8, "none", { s: 3.4, sc: "#e0a33a" }) + path("M-2,1 L14,14 M8,9 l-5,5 M13,13 l-4,5", "none", { s: 6.4 }) + path("M-2,1 L14,14 M8,9 l-5,5 M13,13 l-4,5", "none", { s: 3, sc: "#e0a33a" })) + at(12, 33, rect(-9, -6, 19, 13, "#fff6e6", { s: 1.8 }) + text("IT", 0, 4, 9, INK, { align: "middle" }), 1, 12),
    look: "A brass key with a paper tag on it. The tag says WALT, OR IT.",
    lick: "Brass, and six years in an envelope.",
    miss: [{ loop: [
      "You look it over for a keyhole. You've got a key now. You're going to be like this for a while.",
      "It doesn't fit. It's only got one job. You know the feeling.",
    ] }],
  },
};

// -------------------------------------------------------------- who can talk

export const PEOPLE: Record<string, Person> = {
  door: { name: "Front door", portrait: doorFace, box: [-46, -78, 92, 92], back: "#8a5a6e", pitch: 420 },
  pump: { name: "Pump 2", portrait: pumpFace, box: [-50, -76, 100, 100], back: "#ffc98a", pitch: 210 },
  merle: { name: "Merle", portrait: (talk) => merle({ talk }), box: [-48, -82, 96, 96], back: "#f08a8a", pitch: 104 },
  brayden: { name: "Brayden", portrait: (talk) => brayden({ talk }), box: [-48, -86, 96, 96], back: "#5f90d4", pitch: 168 },
  reporter: {
    name: "Reporter", pitch: 236, box: [-48, -82, 96, 96], back: "#5f90d4",
    portrait: () => path("M-34,20 Q-30,-14 -8,-16 L10,-12 L12,20Z", "#b3202c", { s: 2.6 }) + path("M-12,-22 q16,-8 24,2 q4,12 -6,16 q-16,4 -20,-4z", "#b9794f", { s: 2.6 }) +
      at(2, -24, rect(-6, -18, 12, 34, "#2d2640", { s: 2.4 }) + rect(-14, -32, 28, 22, "#ffd166", { s: 2.6 }) + text("6", 0, -14, 20, INK, { align: "middle" }) + circ(0, -42, 13, "#57506e", { s: 2.6 }) + path("M-11,-46 h22 M-12,-40 h24 M-4,-54 v22 M5,-54 v22", "none", { s: 1.2 }), 1, 14),
  },
  loretta: { name: "Loretta", portrait: (talk, on) => staff.loretta({ talk, up: true, done: on("looped") }), box: [-48, -80, 96, 96], back: "#8f86d6", pitch: 188 },
  gail: { name: "Gail", portrait: (talk) => gail({ talk }), box: [-49, -90, 98, 98], back: "#5f90d4", pitch: 236 },
  dennis: { name: "Dennis", portrait: (talk) => staff.dennis({ talk }), box: [-46, -76, 92, 92], back: "#57506e", pitch: 142 },
  noreen: { name: "Noreen", portrait: (talk, on) => staff.noreen({ talk, oneCoat: on("heater_on") }), box: [-50, -96, 100, 100], back: "#6fa39a", pitch: 260 },
  second: { name: "Second in line", portrait: (talk) => staff.second({ talk }), box: [-48, -70, 96, 96], back: "#86b8ad", pitch: 128 },
  meeting: { name: "The meeting", portrait: (talk) => staff.meeting({ talk }), box: [-50, -86, 100, 100], back: "#7a1526", pitch: 175 },
  line: { name: "The line outside", portrait: () => at(-20, 170, staff.lineup()), box: [-52, -16, 88, 88], back: "#8fd0ea", pitch: 200 },
  robot: { name: "Delivery robot", portrait: (talk) => robot({ face: true, talk }), box: [-42, -70, 84, 84], back: "#b07aa0", pitch: 330 },
  craig: { name: "Craig", portrait: (talk) => craig({ bust: true, talk }), box: [-46, -190, 92, 92], back: "#f0a98a", pitch: 150 },
};

// ---------------------------------------------------------------- how it ends

export const DEATHS: Record<string, Death> = {
  ups: { title: "You have been disconnected", text: "The sticker did what it could.", button: "Turn Mel off and on again", hint: "There's a box in your office with instructions on it." },
  lick_ups: { title: "Taste test", text: "Pennies, then purple, then nothing.", button: "Rinse", hint: "The same box. You know what you did." },
  road: { title: "Hourly service", text: "This road gets one car an hour. That was it.", button: "Look both ways", hint: "Main Street is very quiet." },
  robot: { title: "Out for delivery", text: "Your package has arrived in the road. How did we do?", button: "Return to sender", hint: "Some packages climb on by themselves." },
  tv: { title: "Died of exposure", text: "You were exposed to Brayden for six straight minutes.", button: "Change the channel", hint: "There's a man on television who won't stop. You could, though." },
  bolt: { title: "Struck by lightning", text: "It was mostly decorative.", button: "Flatten hair", hint: "Out front, there's some weather you can reach." },
  air: { title: "Dead air", text: "The whole county's now seen your pajama bottoms. Channel 6 would like a minute.", button: "We'll be right back", hint: "There's a live camera in the lobby. Try not to surprise anybody." },
  shaft: { title: "Going down", text: "You did reach the basement. You just didn't use the door.", button: "Take the stairs", hint: "The elevator's stuck. The shaft isn't." },
  cycle: { title: "Caught in the news cycle", text: "You went in for a second. You're on again at eleven.", button: "Get off", hint: "Some doors are busier than others." },
  recurring: { title: "Recurring event", text: "You're in the meeting now. You're in it every week, until somebody finds out who set it up.", button: "Decline", hint: "Up on two, there's one empty chair." },
  vest: { title: "Incident closed", text: "The investigation took four minutes. It was the man in the vest.", button: "Reopen ticket", hint: "Up on two, there's a job opening. Nobody's taken it." },
  noshow: { title: "No show", text: "You waited all day to see IT. He never turned up.", button: "Stop waiting", hint: "The help desk has a very comfortable chair." },
};

// ---------------------------------------------------------- what got done

export const TICKETS: Record<string, Ticket> = {
  hoodie: { title: "User is cold", fix: "Applied cat.", hint: "It's a little cold in here, and something on your chair has a cat on it." },
  drawer: { title: "Drawer sticks shut", fix: "It now sticks open. Closing this one anyway.", hint: "Something in the office has been holding out on you since 2009." },
  door: { title: "Front door won't open", fix: "It isn't broken. It's worried.", hint: "Try going outside. Just try it." },
  wire: { title: "The cloud's too far away", fix: "Moved it to the closet.", hint: "The front door wants to talk to the cloud. You have a closet." },
  page: { title: "Status page says NO", fix: "Changed it to YES. Nothing else was changed.", hint: "One of your monitors will take your word for anything." },
  out: { title: "User trapped in own home", fix: "Lied to door.", hint: "There's a whole town out there." },
  ticket: { title: "What if Walt goes on vacation?", fix: "Reopened. Six years late, but reopened.", hint: "Your oldest one. It's on the corkboard." },
  rack: { title: "Last working website in the world", fix: "Turned it off.", hint: "There's one server left on Earth that works. You have a thumb." },
  everybody: { title: "Is it just me?", fix: "It's everybody.", hint: "Nobody's really blamed the modem until they've plugged straight into it." },
  dialup: { title: "Strange noise on the line", fix: "It was you.", hint: "A cable has two ends, and you do a very good modem." },
  tag: { title: "Flamingo overpriced", fix: "Removed the price.", hint: "Somebody on Main Street has been marked down." },
  postcard: { title: "Where's Walt?", fix: "The beach.", hint: "There's mail for everybody, and you're everybody." },
  quarter: { title: "Meter won't take cash", fix: "Meter has never seen cash. Showed it some.", hint: "You could pay for parking. You don't have a car, but you could pay." },
  robot: { title: "Package delayed", fix: "Package was already there.", hint: "Somebody on Main Street is closer than it thinks." },
  banner: { title: "Store has been closing since 1994", fix: "Took the sign down. Store's still open.", hint: "The last day could end today, if you could reach it." },
  craig: { title: "User can't cross the road", fix: "User was running.", hint: "Somebody's waiting for permission. Read him the sign again, slowly." },
  ride: { title: "Headquarters is eleven miles away", fix: "Asked a person.", hint: "One thing on this street still runs. You could just ask." },
  pumped: { title: "Pump won't pump", fix: "Told it what it wanted to hear.", hint: "Pump 2 only wants what everybody wants." },
  signin: { title: "User has no badge", fix: "He's not a user. He's visiting one.", hint: "There's more than one way into headquarters, and one of them has a pen." },
  dog: { title: "Dog doesn't have a name", fix: "It's Visitor. He never said.", hint: "You've got a spare sticker, and there's somebody out front who's just passing through." },
  unplug: { title: "Channel 6 has no picture", fix: "Somebody kicked the cord. It's being looked into by IT.", hint: "There's an orange cord in the lobby. It's holding up a lot of television." },
  lift: { title: "Man trapped in elevator", fix: "Turned off the light. Left the man.", hint: "Somebody in the lobby is asking for help. Ask him how much." },
  meeting: { title: "Meeting won't end", fix: "Somebody was waiting. He's a coat rack.", hint: "There's a room on two that needs to be somebody else's." },
  brake: { title: "Can't see tail lights", fix: "Put a foot on it.", hint: "Merle's parked. He could be parked harder." },
  loop: { title: "VP won't leave doorway", fix: "He's leaving it continuously.", hint: "A man's standing in front of the one door you need." },
  heater: { title: "Heater isn't broken", fix: "It isn't broken anymore.", hint: "Somebody at the help desk is cold, and won't say so to your face." },
  key: { title: "Can't find the spare key", fix: "It was in the mail. Delivery took six years.", hint: "There's an empty hook in the lobby. It says who to ask." },
  t417: { title: "My ticket was closed without a reason", fix: "There was a reason. It didn't fit in the box.", hint: "Once you've got your mail, there's something you could ask the person who closed it." },
  form: { title: "What's the $12 for?", fix: "The internet. Denied. Too vague.", hint: "Somebody on the second floor has a very full mail slot." },
  vest: { title: "Nobody's in charge", fix: "Applied vest to coat rack. Morale is up.", hint: "There's a vest on two that nobody wants to wear. Somebody up there wouldn't mind." },
  press: { title: "Leadership hasn't commented", fix: "He has now. Sorry.", hint: "You've got a piece of paper the television might like to see." },
  ficus: { title: "Plant not responding", fix: "Applied coffee.", hint: "Something in the lobby hasn't been watered since Walt left. It's not fussy." },
  basement: { title: "Who has the key to the basement?", fix: "Mel does. He works here.", hint: "Walt's computer's behind the last door in the lobby." },
};

// ------------------------------------------------------ when there's nothing

export const MEL: Thing = {
  name: "Mel", also: ["me", "myself", "self", "you", "pajamas", "tie", "pants", "slippers"], hand: "Pat down",
  look: [
    { if: ["sticker_on", "worn"], loop: ["That's you. Hoodie, tie, pajama bottoms, and a sticker that says VISITOR. You've never looked more like you don't work here.", "Still you. You're here to see Mel. So far, so good."] },
    { if: "sticker_on", loop: ["That's you. Shirt, tie, pajama bottoms, and a sticker that says VISITOR. HERE TO SEE: MEL.", "Still you. You're here to see Mel. So far, so good."] },
    { if: "worn", loop: ["That's you, in a hoodie, a tie and pajama bottoms. Each part made sense at the time.", "Still you. Up since yesterday, no outages."] },
    { loop: ["That's you. Shirt, tie, pajama bottoms. The webcam stops at the belt, and so did you.", "Still you. Up since yesterday, no outages."] },
  ],
  use: [
    { if: "has:key", say: "You pat yourself down. One of them's a key. You do it again, just to feel it." },
    { if: { any: ["has:cable", "has:end", "has:ticket", "has:boat", "has:tag", "has:banner"] }, say: "You pat yourself down. It's all still in there. None of it's keys." },
    "You pat yourself down. No signal, no keys, some lint.",
  ],
  talk: "You give yourself a little pep talk. It's mostly pauses.",
  lick: "Coffee, mostly.",
  with: {
    end: mouth,
    vest: [{ do: ["You put the vest on. It fits. That's the first bad sign.", { scene: "vest" }, { die: "vest" }] }],
    sticker: [{ if: "sticker_on", say: "You've got one on. Two would look like you were here to see yourself twice." }, "You just took one of those off. You work here. It's going to take some getting used to."],
    coffee: "You've had worse. You try to remember when, and you can't, and you put it down.",
    key: "You hold it up against yourself. WALT, OR IT. It's half right, and that's half more than usual.",
    sign: "You hold it in front of you. PLEASE USE OTHER DOOR. It's most of what you say at work.",
    rack: "You stand next to him and try to look like him. He's better at it.",
  },
};

export const DEFAULTS: Record<Verb | "with" | "gone", string[]> = {
  look: ["You look at it. It lets you."],
  use: [
    "You poke it. It has now been poked.",
    "You try it. Nothing happens, and it does it very confidently.",
    "You look for an off switch, out of habit. It doesn't have one. It must be nice.",
  ],
  talk: [
    "You say hello. You wait a polite amount of time.",
    "It doesn't answer. You leave it a voicemail, out loud.",
    "You ask if it's tried restarting. It's the only thing you know how to say to strangers.",
  ],
  lick: [
    "You lick it. Nobody stops you, and that's sort of the whole problem.",
    "Salty. That might've been you.",
    "You've had worse delivered.",
    "You lick it. Now it's yours, by the oldest rule there is.",
  ],
  with: [
    "You hold one up to the other. They've got nothing in common.",
    "Those two don't need to know each other.",
    "That doesn't go there. You try it the other way around, to be fair. It doesn't go there either.",
  ],
  gone: ["That isn't here anymore."],
};

// ------------------------------------------------------------------- a nudge

/** First one that fits. Each has a soft nudge, then a plain answer. */
export const HINTS: { room?: string; if?: Cond; say: string[] }[] = [
  { room: "office", if: ["!door_open", "!door_asked"], say: ["You're not getting anywhere in here. Literally. Try leaving.", "Use the front door. See what it has to say."] },
  { room: "office", if: ["!door_open", "end_door"], say: ["The door will believe whoever's on the other end of that cable. Think of somebody in this room who knows how to say yes.", "Plug the other end into the server in the closet."] },
  { room: "office", if: ["!door_open", "end_rack"], say: ["That's a computer with an opinion about whether everything's OK. Who in this room keeps asking?", "Plug the other end into the front door."] },
  { room: "office", if: ["!door_open", "!has:cable", "!cable_door", "!cable_modem"], say: ["The door wants to talk to the cloud. There's a place to plug one in, right under its face.", "You need a cable. The file cabinet's been trying to tell you about its bottom drawer."] },
  { room: "office", if: ["!door_open", "cable_modem"], say: ["The modem isn't doing anything with that cable. Neither is anybody else.", "Unplug the cable from the modem. You need it for the door."] },
  { room: "office", if: ["!door_open", "!cable_door"], say: ["The door has never met the cloud. It wouldn't know it from any other computer.", "Run the cable from the front door to the server in the closet."] },
  { room: "office", if: ["!door_open", "rack_off"], say: ["The door's plugged into a computer that's off.", "Turn the server back on."] },
  { room: "office", if: ["!door_open", "page_yes"], say: ["The page says YES now. The door doesn't know that. It only asks when somebody tries to leave.", "Open the front door."] },
  { room: "office", if: ["!door_open"], say: ["The door's asking your server if everything's OK. Your server only knows what you've told it.", "Edit the status page on the third monitor. Tell it YES."] },
  { room: "office", if: ["pump_rules", "!boat_taken"], say: ["The pump thinks you want a boat. It got that idea from something on your wall.", "Take the boat picture down."] },
  { room: "office", say: ["The front door's open. It's the one with the town behind it."] },
  { room: "street", if: "pumped", say: ["Merle's got gas. Get in the truck."] },
  { room: "street", if: "!merle_asked", say: ["Headquarters is eleven miles away, and there's exactly one thing on this street that runs.", "Talk to Merle, in the truck. Ask him to drive you to Cumulonimbus."] },
  { room: "street", if: ["!pump_rules", "!ad_boat", "!ad_tag", "!ad_last"], say: ["The pump wants something before it'll pump. You could ask it what.", "Talk to the pump. Ask it what counts as an ad."] },
  { room: "street", if: ["!ad_boat", "!has:boat"], say: ["The pump thinks you want a boat. It has a reason. You know where the reason is hanging.", "Go back home and take the boat picture off the wall."] },
  { room: "street", if: ["!ad_tag", "!has:tag"], say: ["An ad needs a price. Somebody on this street is selling something.", "Take the price tag off the flamingo."] },
  { room: "street", if: ["!ad_last", "!has:banner", "!robot_done"], say: [
    "An ad needs a reason to hurry. Mattress Kingdom has been in a hurry since 1994, but you can't reach it without something to stand on.",
    "That robot would make a good step, if it'd stop trying to get somewhere. It only wants to know where it is. Look for a number on the wall.",
    "The 40's over the automatic door. Once you've read it, tell the robot that's where it is.",
  ] },
  { room: "street", if: ["!ad_last", "!has:banner"], say: ["The robot isn't going anywhere now. Take the sign down."] },
  { room: "street", say: ["You've got everything an ad needs. There's a frame on top of the pump.", "It takes a boat, a price and a LAST DAY. Whatever's still in your pocket goes in the frame."] },
  { room: "front", if: ["!visitor", "!mel_inside"], say: ["You haven't got a badge, and badges are down anyway. One person did get in this morning without one.", "She signed the visitors' book. You have to be here to see somebody, and that somebody has to be inside. Look through the book."] },
  { room: "front", if: "!visitor", say: ["You need somebody to be here to see. There's one person Loretta's sure is in the building.", "Sign the visitors' book. You're here to see Mel."] },
  { room: "front", if: ["red_rule", "alarm_off", "wall_dark", "!brake_on"], say: ["Brayden goes to the nearest red light, and there aren't any left inside. You could use one out here.", "Merle's truck has two. Ask him to put his foot on the brake."] },
  { room: "front", if: ["trip_door", "!sign_taken"], say: ["They keep meeting in the plain door. The other one's a lot harder to meet in.", "Take the sign off the revolving door, and hang it on the plain one."] },
  { room: "front", if: "has:sign", say: ["That sign's true on either door.", "Hang it on the plain door."] },
  { room: "front", say: ["You're signed in. The front door's open. The basement's in there."] },
  { room: "lobby", if: ["looped", "!banner_up"], say: ["There's nobody in front of that door now. There's just the banner.", "Roll up the banner."] },
  { room: "lobby", if: ["looped", "!has:key"], say: ["The door's clear, and it's locked. The hook by the front desk says who's got the spare.", "Ask IT. IT's mail goes to the help desk, up on the second floor."] },
  { room: "lobby", if: "looped", say: ["You've got the key, and there's nobody in the way.", "Open the basement door. When Loretta asks who you are, the whole answer's on your old ticket."] },
  { room: "lobby", if: "!trip_lift", say: ["Brayden won't move while that light's on him. The light's on a camera, and the camera's on a cord.", "Follow the orange cord to the wall, and unplug it. See where he goes."] },
  { room: "lobby", if: "!alarm_off", say: ["He goes to the nearest red light. The elevator's is much too close.", "The man in the elevator wants help to stay away. He doesn't know what that light's been attracting. Tell him."] },
  { room: "lobby", if: "!wall_dark", say: ["The nearest red light's upstairs now, in the war room window. It's still too close.", "Go up to the second floor and get that wall turned off."] },
  { room: "lobby", if: "!brake_on", say: ["With no red lights, he just stands there. You want one a long way from that door.", "Look at the tail lights, through the glass by the front doors. Then ask Merle to put his foot on the brake."] },
  { room: "lobby", if: "!trip_door", say: ["There's a red light out front now. That's forty yards from the door.", "Pull the plug again."] },
  { room: "lobby", if: "!sign_taken", say: ["It's far enough. The trouble is that plain door. They can both stop in it. Loretta knows a door where you can't.", "Take the sign off the revolving door."] },
  { room: "lobby", if: "!sign_swing", say: ["Brayden does what signs tell him. You've got a sign.", "Hang PLEASE USE OTHER DOOR on the plain door."] },
  { room: "lobby", say: ["Everything's where you want it. The camera isn't.", "Pull the plug."] },
  { room: "second", if: ["!wall_dark", "has:rack"], say: ["You've got the front of a line in your hands. Who'd get out of the way for a line?", "Take the coat rack to the war room."] },
  { room: "second", if: "!wall_dark", say: ["The red wall goes off when the room's empty. They'll only leave if somebody's waiting, and one person doesn't count.", "There's a whole line of people here, and they'll follow whoever's in front. Pick him up."] },
  { room: "second", if: "!env_taken", say: ["The red wall's off. There's still the key. The hook says to ask IT, and IT's mail goes to the help desk.", "Go in the door that says HELP DESK."] },
  { room: "second", say: ["You're done up here. Everything else is down in the lobby."] },
  { room: "helpdesk", if: "!is_it", say: [
    "Noreen's never seen IT. She's only ever talked to him. Think about how.",
    "Pick up the phone on IT's desk, and answer it the way IT would.",
    "It's 'IT, what seems to be the trouble,' and then it's 'Have you tried turning it off and on again?'",
  ] },
  { room: "helpdesk", if: "!env_taken", say: ["She knows who you are now. Your mail's on your desk.", "Take the thick envelope."] },
  { room: "helpdesk", if: "looped", say: ["You've got the key, and there's nobody in front of the door it goes to. It's down in the lobby."] },
  { room: "helpdesk", say: ["You've got the key. The door it goes to is in the lobby, behind Brayden."] },
];

// --------------------------------------------- for people who type at it

export const SAYINGS: Record<string, string> = {
  help: "Click things, or type: look at the window, take the hoodie, lick the modem, use cable on door. There are four verbs. Most jobs only need one.",
  ls: "hoodie  mugs  regrets",
  "ls -la": "hoodie  mugs  regrets  .more_regrets",
  whoami: "mel. Nobody at work knows that.",
  pwd: "/home/mel. You never leave it.",
  ping: "Request timed out. Request timed out. Request timed out. You start to take it personally.",
  top: "CPU: 4%. Mel: 100%.",
  date: "Tuesday. It's going to be Tuesday for a while.",
  uptime: "Population 2,114.",
  clear: "You clear your throat.",
  man: "No manual entry for Mel.",
  vim: "You're not doing that again. It took two days to get out.",
  xyzzy: "A hollow voice says, 'Have you tried the knowledge base?'",
  reboot: "You close your eyes for five seconds and open them. Same Tuesday.",
  quit: "You can't quit. You've looked into it.",
  hello: "Hello. That's one more than you usually get.",
  "sing": "You hum a little. It's the hold music.",
  wait: "You wait. You're a professional.",
  jump: "You jump. Your slippers stay where they are, and then you're back in them.",
  sleep: "You've got the pajamas for it, but no.",
  inventory: "Check your pockets. They're at the bottom of the screen.",
  pants: "You're wearing the bottom half of a good night's sleep.",
};
export const SUDO = "You're not an administrator here. You're barely a resident.";
export const LOST = [
  "You're not sure what that means, and you've read a lot of tickets.",
  "That isn't one of the four verbs. You've got look, use, talk and lick. Lick's the one people forget.",
  "That's not in your job description. Neither is most of this.",
];
export const END = {
  title: "To be continued",
  text: "There's a light bulb, a flight of stairs, and a hum. The basement hasn't been drawn yet. Mind your head.",
  stay: "Go back and look around", leave: "Back to the title",
};
