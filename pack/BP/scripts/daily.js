// SP Survival Plus - Recompensa diária
// Ao entrar, se passaram 20h+ desde o último presente, entrega essências + uma tocha.
import { world } from "@minecraft/server";
import { tell, playSound, getPlayerFlag, setPlayerFlag, NS } from "./util.js";

const COOLDOWN_MS = 20 * 60 * 60 * 1000;

export function checkDaily(player) {
  let last = 0;
  try {
    last = Number(getPlayerFlag(player, "sp:daily_last", 0)) || 0;
  } catch (e) {
    last = 0;
  }
  const now = Date.now();
  if (last > 0 && now - last < COOLDOWN_MS) return;

  setPlayerFlag(player, "sp:daily_last", now);
  try {
    player.runCommand("give @s sp:vein_essence 2");
    player.runCommand("give @s sp:miner_torch 2");
  } catch (e) {}
  tell(player, "§a🎁 Presente diário: §f2x Essência de Veio §7+ §f2x Tocha do Minerador");
  playSound(player, "random.levelup", 1.5, 0.6);
}
