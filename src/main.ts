import "./style.css";
import { Engine } from "./engine";
import { readLocal } from "./save";
import { logo, picture } from "./art/title";

const game = new Engine(document.getElementById("game")!);

async function title(): Promise<void> {
  const old = readLocal();
  const ok = !!old && game.use(old);
  if (!ok) game.fresh();
  const ready = game.show();
  game.sound.music("title");
  const wake = () => game.sound.wake();
  addEventListener("pointerdown", wake, { once: true });
  const choice = await game.ui.title(picture(), logo(), ok && old.snap.flags.length > 0);
  removeEventListener("pointerdown", wake);
  game.sound.wake();
  await ready;
  if (choice === "continue") return game.resume();
  return old ? game.restart() : game.arrive();
}

game.onTitle = () => void title();
// For the test suite, and for anybody who opens the console looking for it.
Object.assign(window, { oq: game });
void title();
