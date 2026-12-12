// SP Survival Plus - Livro-Guia
import { openGuide } from "./ui.js";
import { NS } from "./util.js";

export function onGuideUse(event) {
  const item = event.itemStack;
  if (!item || item.typeId !== `${NS}:guide_book`) return;
  openGuide(event.source);
}
