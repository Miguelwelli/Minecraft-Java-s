// SP Survival Plus - Picareta Fundidora
// Ao minerar, entrega o material refinado; usa before-event para evitar drop duplo.
import { system } from "@minecraft/server";
import { NS, damageItemSlot } from "./util.js";

const SMELT_MAP = {
  "minecraft:iron_ore": "iron",
  "minecraft:deepslate_iron_ore": "iron",
  "minecraft:gold_ore": "gold",
  "minecraft:deepslate_gold_ore": "gold",
  "minecraft:copper_ore": "copper",
  "minecraft:deepslate_copper_ore": "copper",
};

export function onSmeltBreakBefore(event) {
  const player = event.player;
  const item = event.itemStack;
  if (!player || !item || item.typeId !== `${NS}:smelter_pickaxe`) return false;
  let blockType;
  try { blockType = event.block.typeId; } catch (e) { return false; }
  const group = SMELT_MAP[blockType];
  if (!group) return false;

  const dim = event.dimension;
  const loc = {
    x: Math.floor(event.block.location.x),
    y: Math.floor(event.block.location.y),
    z: Math.floor(event.block.location.z),
  };
  event.cancel = true;

  system.runTimeout(() => {
    try {
      const b = dim.getBlock(loc);
      if (b && !b.isAir) b.setType("minecraft:air");
    } catch (e) {}
    try {
      dim.runCommand(`loot spawn ${loc.x} ${loc.y} ${loc.z} loot "sp_smelter/${group}\"`);
    } catch (e) {}
    // a Fundidora também gasta durabilidade ao processar o minério
    try { damageItemSlot(player, 1); } catch (e) {}
  }, 1);
  return true;
}
