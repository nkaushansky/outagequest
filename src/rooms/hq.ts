// What the lobby and out front have in common: one wall of glass, one sign that
// can be on either door, and a truck you can see from both sides.
import type { Entry, Step } from "../types";
import { INK, at, text } from "../art/kit";
import { otherDoor } from "../art/door";

export const SIGN = at(0, 0, otherDoor((s, x, y, size) => text(s, x, y, size, INK, { align: "middle" })));
export const SIGN_BOX: [number, number, number, number] = [-34, -10, 68, 60];

export const hangSign: Step[] = [
  { lose: "sign" }, { set: "sign_swing" }, { sfx: "paper" },
  "You hang it on the swinging door. PLEASE USE OTHER DOOR. There's only one of those left.",
];
export const takeSign: Entry[] = [
  { if: "!trip_door", do: [
    ["loretta", "Leave that where it is. It's up there on account of March."],
    { set: "oiled" }, "You leave it where it is.",
  ] },
  { do: [
    { set: "sign_taken" }, { give: "sign" }, { sfx: "paper" },
    "You take down the sign. Loretta watches you do it. She doesn't say a word, and she puts down her crossword.",
  ] },
];

/** Things you can show somebody through the glass, while they're going past it. */
export const ACROSS = "You hold it up to the glass. She films about a third of it at a time.";
export const THUMBS = "You hold it up to the glass. He gives it a thumbs up, and goes around, and gives it another one.";
export const aWordATime: Step[] = [
  "You hold it up to the glass. She reads a bit more of it every time she goes by.",
  ["gail", "Sir, this says you were warned"], "They go around.", ["gail", "six years ago."],
  ["brayden", "And we take every warning"], "They go around.", ["brayden", "very, very seriously."],
  { ticket: "press" },
];
