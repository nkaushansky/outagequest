# Outage Quest

A point-and-click comedy. The entire internet is down, and Mel, who works in
IT, has to walk over and do something about it. Static site, headed for
outagequest.com (DreamHost).

Read `GDD.md` for the story (it's all spoilers) and `docs/ROOMS.md` before
touching a room.

## How involved Nate is: HANDS-OFF

Nate sets direction and plays. Claude makes the detail calls (jokes, puzzles,
names, art, sound), logs the ones worth a veto in the table at the bottom, and
keeps going.

**He wants to be surprised.** Don't put plot, puzzle answers, or jokes from
unplayed parts in chat, commit titles, or screenshots sent to him. Say what got
built and what needs a decision. Spoilers live in `GDD.md` and the room files.

## What "Sierra" means here

The feel, not the resolution. A deadpan narrator who likes you but won't help.
Puzzles you can reason out. Dying for touching the wrong thing, then getting
straight back up. 8-bit isn't the point, and neither is a text prompt.

## Rules that don't bend

- **Real puzzles, not errands.** The player forms a plan, tries it, gets an
  answer that says what's wrong with it, and tries something better. "Take X to
  Y because Z asked" is an errand. Each act needs more puzzles than errands.
- **Every wrong answer teaches or is funny.** Ideally both.
- **Everything you can see can be tapped, and has its own look line.**
- **The picture shows what happened.** Take it off the wall and it's off the wall.
- **No dead ends.** You can always still finish. Deaths cost nothing.
- **Tap first.** Phones are the main way to play. Typing is a desktop extra and
  nothing may depend on it.
- **Claude makes everything**: art, words, sound. No outside image generators,
  no asset files. It all lives in code and gets reviewed as code.
- Every colour explicit, `color-scheme` declared. Zero runtime dependencies.
  `dist/` works from any folder on any static host.

## Writing

Second person, deadpan, short. Aim under 35 words a line (the check stops at
42). One idea per line, joke last, and then stop. The narrator never explains
the joke and never winks.

- The target is tech culture: subscriptions, dashboards, apps for things that
  were fine. Never the person using it. Evergreen, no headlines.
- Mel is tired and competent, not stupid. The narrator's on his side.
- People at work don't know Mel's name. Machines sort of do.
- No dashes as punctuation, straight quotes only. Watch for tics: "nobody",
  "you've never", "somewhere". `npm run content -- --print` lists every line,
  so read them together now and then.

## How it's built

| | |
|---|---|
| `src/rooms/*.ts` | One room: what's in it, what it says, what it changes, how it's drawn |
| `src/story.ts` | Pockets, people, deaths, hints, fallback lines |
| `src/rooms/*.art.ts` | That room's drawing, when it's big enough to live by itself |
| `src/rooms/walkers.ts` `hq.ts` | The two people who walk around, and what the lobby and out front share |
| `src/art/` | `kit` (the pen), `mel`, `cast` (the town), `crew` and `staff` (headquarters), `title` |
| `src/engine.ts` | Runs the scripts. Knows nothing about any room |
| `src/scene.ts` | Draws, walks, and works out what you tapped |
| `src/ui.ts` `audio.ts` `parser.ts` `save.ts` | Words and buttons, sound, typing, saving |

Drawings are SVG written with `src/art/kit.ts`. Each `<g id>` is a thing you can
tap, so the picture is also the tap map. Flags turn into `view` switches, and
the room redraws itself.

```
npm run dev        play it
npm run check      types
npm run content    every line and id, no browser (--print lists the lines)
npm run smoke      the lot: content, full playthroughs, every death, phones
npm run smoke -- die     only the parts with "die" in the name
npm run look -- out.png 640 360 "office.draw({})" 2     see a drawing
npm run build      dist/
npm run single     dist/outage-quest.html, the whole game in one file
```

A room is done when: `npm run smoke` is green with that room in it, you've looked
at screenshots at all three sizes, and you've read its lines in one sitting.

## The old game

`archive/v1/` is the 2026 original: three acts, pixel backgrounds from an
image generator, JSON rooms. It's complete at commit `593a8b9`. Raid it for
jokes. Don't build on it.

## Decisions

| When | What | Who |
|---|---|---|
| Dec 2026 | Reboot from scratch instead of fixing the old one | Nate |
| Dec 2026 | Clean drawn look, not pixels | Nate |
| Dec 2026 | Hands-off, and surprised | Nate |
| Dec 2026 | Tap first. Four verbs: look, use, talk, lick | Claude |
| Dec 2026 | Title is OUTAGE QUEST, with "Single Point of Failure" under it | Claude |
| Dec 2026 | Three acts, about 15 rooms, about 90 minutes | Claude |
| Dec 2026 | No headphones on Mel. Shirt, tie, pajamas, mug | Nate spotted it |
| Dec 2026 | Points are help desk tickets, with a list that jokes about the closed ones and gives a clue for the open ones | Claude |
| Dec 2026 | Act 2 is four places, not six rooms. One puzzle runs through all of them | Claude |
| Dec 2026 | Merle asks before he drives off, and there's a card between the acts. There's no going back to town | Claude |
| Dec 2026 | An old save carries on. If you'd finished the first part, you're standing by the truck | Claude |
