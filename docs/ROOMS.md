# Making a room

A room is one file in `src/rooms/`. If the drawing is big it can live next door
(`street.ts` and `street.art.ts`). The engine doesn't know any room by name. If
a room needs something the engine can't do, add it to `src/types.ts` first, as
small as possible.

## The order that works

1. **The puzzle, on paper.** What does the player want? What do they believe
   that's wrong? What does each wrong try tell them? Write the answers to the
   wrong tries before anything else. If there aren't any, it's an errand.
2. **The drawing.** 360 tall, 640 wide or more (the camera follows Mel).
   Every object goes in `g("id", ...)`. Look at it with `npm run look`.
3. **The things.** One entry per id. `look` is required.
4. **The changes.** A flag, a `view` switch, and the drawing checks the switch.
5. Add the room to `ROOMS` in `src/story.ts`, add hints, extend
   `tools/smoke/smoke.mjs`, run it, look at all three screen sizes.
6. **The second pass.** Walk around with every flag set and reread every look
   line. Most of the bugs in the first two rooms were lines that hadn't heard
   what the player did: a full tank that still needed gas, a door that still
   said no. Then try every item on every person.

## Scripts

Anything that says something is a `Response`: a line, or a list where the first
entry whose `if` passes wins.

```ts
look: "One line.",
look: [
  { if: "taken", say: "A clean square where it was." },
  { seq: ["First time.", "Second time, and every time after."] },
],
use: [{ do: [{ set: "taken" }, { give: "boat" }, { sfx: "paper" }, "You take the boat down."] }],
```

| `if` | |
|---|---|
| `"flag"`, `"!flag"` | is it set? |
| `"has:boat"`, `"!has:boat"` | is it in his pocket? |
| `"died:road"` | has he ever? |
| `["a", "!b"]` | all of them |
| `{ any: ["a", "b"] }` | any of them |

| Step | |
|---|---|
| `"A line."` | the narrator |
| `["merle", "Morning."]` | somebody in `PEOPLE` |
| `{ set }` `{ clear }` `{ give }` `{ lose }` | change something |
| `{ hold: "item" }` | put it in his hand, so the next tap uses it |
| `{ ticket: "id" }` | points. Each id counts once, and needs an entry in `TICKETS`: a subject, how it was closed, and a clue |
| `{ ask: [{ say, if, do }] }` | the player has to pick |
| `{ check: [...] }` | decide now, with what's just changed |
| `{ doc }` | hold up a piece of paper |
| `{ card: { title, text, button } }` | a card between two acts |
| `{ sfx }` `{ wait }` `{ pose }` `{ walk }` | timing |
| `{ scene: "name" }` | a cutscene from the room's `scenes` |
| `{ die: "id" }` | one of `DEATHS` |
| `{ go: "room" }` | leave |

Changes land with the line that comes after them, so write the change and then
the line that describes it. If there's no line left, they land with the last one.
A `scene`, a `pose` or a `walk` in between keeps the two apart.

`{ pose }` is `"reach"`, `"up"`, `"call"` or `"phone"`. Using something picks one
by itself: `"up"` if the thing's above his head, or else `"reach"`. `"call"` is a
desk phone. Draw the real one off its hook while he's got it (`offhook` in
`desk.ts`).

An item with `towed: true` is too big for a pocket. Mel puts an arm out behind
him, and the room draws the thing on the end of it.

Other parts of a thing: `with` (an item used on it, `"*"` catches the rest),
`topics` (conversation, offered after `talk`), `stand` (where Mel stands, so he
isn't in front of what he's looking at, or what's about to change. Never in
front of a person: they talk from behind his head. A list if the thing moves:
`[{ if, at }, { at }]`. The sweep fails if he's hiding most of what he's using),
`hand` (what the Use button says, or a list if it changes. It has to fit a small
phone: about eleven letters),
`also` (other words for people who type).

**The button can't be cleverer than the player.** If pressing Use on something
carries out a plan, the plan's the button's. Knocking on a window used to ask
Merle for the whole third act of the lobby. And it goes the other way: if the
right idea is "take this to that", pressing Use on *that* with *this* in your
pocket has to work, too.

**When something's fixed, go around the room.** Every line that mentions it, every
topic, every hint. Two people leave a room, and six things still talk about them.

Flags belong to the whole game, not the room. Two rooms both had a `door_open`
once, and the second door started out unlocked. `grep` before you name one.

A script can't contain itself. If a conversation goes around, build it out of a
function that leaves out what's been said (`who` in `lobby.ts`, `diagnose` in
`desk.ts`).

## Things that move

An `actor` is a set of frames and a `play(t, s)` that says which frame, where,
and which way round (`sx: -1` flips it, `x: GONE` puts it away). `s` has the
`view`, where Mel is, `talking`, and `still` for people who've asked for less
motion: with `still` on, put everything where it would've ended up.

- `glass: true` means a tap goes to whoever's behind it, if somebody is.
- Two actors can share an id. The line on the second floor is eleven of them.
- Tapping to walk cancels a `pan` that's still going. Walking inside a scene
  (`walkMel`) doesn't.
- The scene also calls `play` to ask where something is. `s.asking` is set then.
  If `play` keeps its own state, don't move anything.
- An actor called `"mel"` borrows Mel's frames. That's how he gets into a
  revolving door. It doesn't need an entry in `things`.
- `play` can return a `clip`, a box in the room that nothing shows outside of.
  It's how you get somebody through a doorway: walk them out of the box.
- State outside the room object has to be put back by the room's `reset()`. It
  runs every time the room's set up.
- `music` can be a list with `if`s, like everything else.

Scenes get a `Stage`. `walkMel`, `flipMel`, `pan`, `fade`, `art` and `over` do
what they say. `follow(() => x)` keeps the camera on somebody who's moving, until
the scene ends. It calls off any `pan` still going. `set(flag, on)` changes a flag
in the middle of things, when the picture has to change before the next line
does. When somebody talks, the camera gets them both in by itself if
there's room. If there isn't, and it matters, write a scene with a `pan`.

Long walks go wrong on slow phones. Never wait a fixed time for somebody to get
there: wait for the walk (`walkers.ts`, `cue`).

## Drawing

- Ink is `INK`, 2 to 3 wide. Flat colour, one shadow shape, light from the window.
- Curves need to come from somewhere: hands go on arms, hoods go behind necks.
- Letters are outlines (`text()`), so nothing depends on a font loading. Keep
  about 4 units of space inside a sign.
- Anything that moves on its own is an `actor`. Blinking lights go in `fx`.
- Somebody who talks needs a frame for it, and it has to read from the sofa: a
  mouth that opens under a moustache doesn't.
- If he sits down, draw him sitting down (`rest` in `desk.ts`). Hiding him and
  fading is for when there isn't a chair.
- Mel is about 180 tall. Feet go on the `floor` band. Leave it clear.
- `rug`, `road` and `sky` are background: they only get the tap if nothing else
  is close.
