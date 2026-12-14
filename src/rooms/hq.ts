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
    ["loretta", "Leave that where it is. Walt oiled that door. One push, and it goes till lunch."],
    { set: "oiled" }, "You leave it where it is.",
  ] },
  { do: [
    { set: "sign_taken" }, { give: "sign" }, { sfx: "paper" },
    "You take down the sign. Loretta watches you do it. She doesn't say a word, and she puts down her crossword.",
  ] },
];

export const brake: Step[] = [
  ["merle", "You want my foot on the brake. I'm parked."],
  "You tell him it's so a man will come out and talk to it.",
  ["merle", "Huh."],
  { set: "brake_on" }, { sfx: "clunk" }, { ticket: "brake" },
  "Two red lights come on. The dog puts a paw on Merle's boot, to help.",
];
