# Outage Quest: the design

> **Nate: stop here if you want to be surprised.** Everything below is spoilers.

## The story

Mel does IT support for Cumulonimbus, the company that runs the cloud. He
doesn't run the cloud. He resets the passwords of the people who do.

Six years ago he opened ticket 000417: *What if Walt goes on vacation?* There's
an old computer in the basement at headquarters. Every other computer asks it
for directions, and Walt is the only person who knows how it works. The ticket
was closed in four minutes. WORKING AS INTENDED.

Walt is on vacation.

On Tuesday at 6:47 a.m. everything stops, and Mel has to go there in person. He
can't call, because the phones are also the internet.

**Who Walt is.** He had a repair shop in Mel's own town, Uptime (pop. 2,114).
Mel has walked past it for nine years. He's never put the two Walts together,
and if he holds his ticket up to the shop he still won't ("It's a common name").
The postcard settles it.

**What broke.** Not an attack. Not the AI. The address the basement computer
answers to costs twelve dollars a year, it was on Walt's card, and the card
expired. Walt's postcard says so in the second room, in front of everybody.

**The fool.** Brayden, VP of Incident Excellence. He isn't evil. He's on
television, taking credit. In Act 2 that's the lever: he can be steered
anywhere, as long as it's toward a camera.

**How it ends.** Mel fixes it with twelve dollars. Brayden announces that he
did. The ticket is reopened, and closed again: WORKING AS INTENDED. This time
it's true. Walt gets a postcard.

**What it's about.** The thing holding everything up is one person nobody's
asked about lately. Mel is also that person. He gets to find out.

## Shape

| Act | Where | Rooms | Status |
|---|---|---|---|
| 1. Town | Mel's office, Main Street, the drive over | 2 | Built |
| 2. The company | Out front, the lobby, the second floor, the help desk | 4 | Built |
| 3. The basement | Stairs, cold aisle, Walt's room, the machine | 5 | |

About 90 minutes. Each act has one big chained puzzle, two or three smaller
ones, and a lot of things to lick.

## Act 1

**The door that needs the cloud (office).** The smart lock won't open until it
asks the cloud if everything's OK. It'll believe anything that's plugged into it.
Cable from the drawer, door to Mel's own server, and the server runs a status
page whose answer Mel types in himself. He types YES. The cable has two ends and
you place each one, so every wrong machine gets to answer the door. *Taught:
machines here believe what they're told, and you're allowed to lie to them.*

**The ad (street).** Merle will drive Mel over, but the pump won't pump until it
plays an ad, and it can't load one. It tells you what an ad is: something you
want, a price, a reason to hurry. So Mel builds one out of the boat picture (the
pump's profile says BOATS, and the office tells you why), the $12 tag off a
flamingo, and the LAST DAY! sign from a store that's been closing since 1994.
Every partial ad gets its own review. *Taught: it says exactly what it wants if
you ask. Also, twelve dollars.*

**The robot (inside the ad).** The sign's a foot too high, and the only thing to
stand on is a delivery robot that's lost its map. Climb on early and it delivers
you. Tell it where it is, and it's finished, but it wants to know how you know, so
go and read the number on the wall.

**Craig (optional).** The sign says DON'T WALK. He's running.

**Don't do a fourth one.** Every puzzle in Act 1 is telling a gullible machine
what it wants to hear. That's the theme of the act, and it's used up. Act 2 is
people, who want different things from what they say. Act 3 is one machine that
can't be lied to, because Walt built it.

## Act 2

**What it's about.** Everybody at headquarters is waiting for somebody else. Not
one of them is stupid, and you can't lie to any of them. They want something
they can't be seen wanting, and Mel gives them a way to have it. Then he's the
only one left who isn't waiting, so he goes to work.

**Who.**

| | Says | Wants |
|---|---|---|
| **Loretta**, front desk, 31 years | The rules | Somebody else to have noticed Walt's gone. Nine full coffees on her desk, all marked WALT |
| **Brayden** | To get back upstairs to his team | To not go upstairs. There's a floor of people up there who want a decision. The light only asks him how he feels |
| **Gail**, Channel 6 | Answers | Weather. They heard "cloud" and sent her. She's the whole crew |
| **Noreen**, help desk | Nothing's wrong, she's at zero | One thing on her list to be right, not closed. She closed 000417 |
| **Dennis**, in the lift | Help | To stay in there |
| **Second in line** | His desk | To keep his place. He's behind a coat rack |

**Getting in (out front).** Badges are down. "I'm Mel" doesn't work, because
Mel's already in there: he signed in nine years ago and never signed out.
Visitors can come and go, if there's somebody in there to see. So he signs in to
see himself. *The book outranks the badge. That's also why Brayden can come back
in.* The line can't do it: "We can't be visitors. We work here."

**The goal is in the picture.** A brown wooden door behind a banner that says
TRANSPARENCY, with MENT sticking out over the top, and Brayden in front of it,
live. Two legs, either order.

**The key (help desk).** The hook says SPARE KEY: ASK IT. ("I've asked it. It's a
hook.") IT's mail is on a desk Mel's never seen, and Noreen guards it from
everybody, including him, because she's never met IT. She's only talked to him on
the phone. So Mel picks up his own dead phone, eight feet from hers, and says
what he always says. The envelope's been there six years: he's Walt's backup.

**The door (everywhere).** Pull the camera's plug. Brayden goes to the NEAREST red
light, Gail goes to the wall and plugs back in, he comes back, and they meet in
the middle. The yardstick is how far Mel gets.

| Nearest red light | What happens | What it tells you | How to put it out |
|---|---|---|---|
| The lift's alarm | He visits Dennis. Mel gets as far as the stairs | He takes the nearest one | Dennis would rather be trapped alone. Tell him what the light does |
| The war room window | Up to his team, by mistake. Mel gets as far as the podium | Further is better | The room's on a sensor, so it has to be empty. Meetings don't end, they get replaced: bring the coat rack, and the line comes with it |
| None | "We believe in transp" ... "arency." | He needs somewhere to go | Light one outside. Ask Merle to stand on the brake. He can't hear through the glass, so you have to go out and say it |
| Merle's truck | They meet in the doorway. Mel gets his hand on the knob | It isn't distance. It's that doorway: it's wide enough to meet in | Hang PLEASE USE OTHER DOOR on it |
| The truck, by the revolving door | He goes out to get back, she comes in to get him. There isn't a middle | | They're still in there |

Loretta knows about the revolving door (Walt oiled it; two fellas in March), and
anybody who tries it goes all the way around. She won't let Mel move the sign
until those two have jammed up her doorway once. `src/rooms/walkers.ts` has the
trips.

**The end.** The key says WALT OR IT. "I'm Mel" and "I'm IT" are each half of it.
The ticket says both. She's left a light on for him for nine years. (It's the lamp
on his desk. Noreen works by it.)

**Optional.** The dog's a VISITOR. The vest that says INCIDENT COMMANDER goes on
the coat rack. Walt's expense form. Asking Brayden about the ticket.

**Used up now.** Red lights, plugs, people chasing each other, signs people obey,
lines, meetings, badges, being mistaken for nobody. Banked for Act 3: the steel
cloud out front is a fountain. When the machine comes back it rains, on one
fountain, and everybody yells that the cloud's back up. They're all still where
we left them: the line, the coat rack, Dennis, Merle's foot on the brake, the two
in the door.

## Running things

- **The $12.** The flamingo, the postcard, the fix. Plant it once an act. Mel can
  hold the price tag up to the postcard, and it feels like it ought to do something.
- **6:47.** Everything's frozen at the same minute.
- **Tickets are tickets.** Every point is a help desk ticket with a subject and a
  resolution ("User is cold." "Applied cat."). The list gives a clue for the ones
  still open, but only in rooms you've been to.
- **Brayden.** Always on a screen before he's in a room. Password: `Brayden1.`
- **Mel's name.** The door calls him Mel Home Two, off his wifi. Merle calls him IT. The
  battery backup is the only thing in town that gets it right.
- **Boats.** He bought one picture, one time.
- **The outfit.** Shirt and tie on top, pajamas and slippers below. Security in
  Act 2 has opinions. The hoodie should matter in the cold aisle, but
  never block anybody who left it at home.
- **The cloud.** There's a real one over the town. It's doing great.

## Seeds planted, to be paid off

- Walt's postcard asks about the twelve dollars (Act 3: the whole fix).
- Ticket 000417 is in Mel's pocket from the moment he leaves the house (Act 2:
  it's the only paper with both halves of him on it. Act 3: last shot of the game).
- "Haven't seen a computer in nine days" (Walt's been gone nine days, and it
  took the company until 6:47 to notice).
- Merle's fences (Act 3 needs one).
- The smaller team is one guy, and he's at the beach.
- There's a dog in the front seat. Merle doesn't know its name. "Hasn't said."
  (Act 2: if you give it the spare sticker, it's Visitor.)
- Walt's cards. KNOCK FIRST. I STARTLE. is on the basement door. He leaves them
  where somebody'll need them.
