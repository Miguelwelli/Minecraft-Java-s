// SP Survival Plus - Machado Lenhador
// Derruba a árvore inteira (before-event, cancelando a quebra original para não duplicar drops)
import { world, system } from "@minecraft/server";
import { playSound, damageItemSlot, getDurabilityPercent, NS } from "./util.js";

const LOG_BLOCKS = {
  "minecraft:oak_log": "oak", "minecraft:spruce_log": "spruce", "minecraft:birch_log": "birch",
  "minecraft:jungle_log": "jungle", "minecraft:acacia_log": "acacia", "minecraft:dark_oak_log": "dark_oak",
  "minecraft:mangrove_log": "mangrove", "minecraft:cherry_log": "cherry", "minecraft:pale_oak_log": "pale_oak",
  "minecraft:crimson_stem": "crimson", "minecraft:warped_stem": "warped",
  "minecraft:oak_wood": "oak", "minecraft:spruce_wood": "spruce", "minecraft:birch_wood": "birch",
  "minecraft:jungle_wood": "jungle", "minecraft:acacia_wood": "acacia", "minecraft:dark_oak_wood": "dark_oak",
  "minecraft:mangrove_wood": "mangrove", "minecraft:cherry_wood": "cherry", "minecraft:pale_oak_wood": "pale_oak",
  "minecraft:stripped_oak_log": "oak", "minecraft:stripped_spruce_log": "spruce",
  "minecraft:stripped_birch_log": "birch", "minecraft:stripped_jungle_log": "jungle",
  "minecraft:stripped_acacia_log": "acacia", "minecraft:stripped_dark_oak_log": "dark_oak",
  "minecraft:stripped_mangrove_log": "mangrove", "minecraft:stripped_cherry_log": "cherry",
  "minecraft:stripped_pale_oak_log": "pale_oak",
  "minecraft:stripped_crimson_stem": "crimson", "minecraft:stripped_warped_stem": "warped",
};

function logFamily(t) {
  return LOG_BLOCKS[t];
}

function collectTree(dim, start, family, maxBlocks) {
  const visited = new Set();
  const found = [];
  const stack = [{ x: Math.floor(start.x), y: Math.floor(start.y), z: Math.floor(start.z) }];
  const key = (l) => `${l.x},${l.y},${l.z}`;
  visited.add(key(stack[0]));
  let guard = 0;
  while (stack.length > 0 && found.length < maxBlocks && guard < 2048) {
    guard++;
    const loc = stack.pop();
    found.push(loc);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (dx === 0 && dy === 0 && dz === 0) continue;
          const n = { x: loc.x + dx, y: loc.y + dy, z: loc.z + dz };
          const k = key(n);
          if (visited.has(k)) continue;
          visited.add(k);
          let nb;
          try { nb = dim.getBlock(n); } catch (e) { continue; }
          if (!nb) continue;
          let t;
          try { t = nb.typeId; } catch (e) { continue; }
          if (logFamily(t) !== family) continue;
          stack.push(n);
        }
      }
    }
  }
  return found;
}

export function onTreeBreakBefore(event) {
  const player = event.player;
  const item = event.itemStack;
  if (!player || !item || item.typeId !== `${NS}:lumber_axe`) return false;
  let blockType;
  try { blockType = event.block.typeId; } catch (e) { return false; }
  const family = logFamily(blockType);
  if (!family) return false;
  try { if (player.isSneaking) return false; } catch (e) {}

  event.cancel = true;
  const dim = event.dimension;
  const origin = { x: Math.floor(event.block.location.x), y: Math.floor(event.block.location.y), z: Math.floor(event.block.location.z) };

  // não derruba troncos sustentando construções: limite de 64
  system.runTimeout(() => {
    const pct = getDurabilityPercent(item);
    const limit = pct > 0.66 ? 64 : pct > 0.33 ? 40 : 24;
    const locs = collectTree(dim, origin, family, limit);
    let removed = 0;
    for (const loc of locs) {
      let b;
      try { b = dim.getBlock(loc); } catch (e) { continue; }
      if (!b) continue;
      let t;
      try { t = b.typeId; } catch (e) { continue; }
      // confirma que ainda é o mesmo tipo de tronco (evita apagar blocos colocados)
      if (logFamily(t) !== family) continue;
      try { b.setType("minecraft:air"); } catch (e) { continue; }
      // se o chunk descarregar no meio do loop, um erro aqui não pode abortar o resto
      try {
        dim.runCommand(`loot spawn ${loc.x} ${loc.y} ${loc.z} loot "sp_logs/${family}\"`);
      } catch (e) {}
      removed++;
      if (removed % 2 === 0) damageItemSlot(player, 1);
      if (removed % 3 === 0) {
        try { dim.spawnParticle("sp:sparkle", { x: loc.x + 0.5, y: loc.y + 0.5, z: loc.z + 0.5 }); } catch (e) {}
      }
    }
    if (removed > 0) {
      playSound(player, "dig.wood", 1.1, 0.8);
      try {
        player.onScreenDisplay.setActionBar(`§a🪓 ${family.replace("_", " ")} §7(${removed} troncos)`);
      } catch (e) {}
    }
  }, 1);

  return true;
}
