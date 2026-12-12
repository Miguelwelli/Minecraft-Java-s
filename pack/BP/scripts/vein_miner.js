// SP Survival Plus - Picareta de Veios
// Mina um veio inteiro de minério, limitado pelo nível da picareta.
// Estratégia: no evento "before" cancelamos a quebra do bloco original;
// quebramos o veio inteiro manualmente e dropamos o loot vanilla via comando,
// evitando duplicação de drops.
import { world, system } from "@minecraft/server";
import {
  tell, playSound, damageItemSlot, getDurabilityPercent, NS,
} from "./util.js";

const ORE_TIERS = {
  "minecraft:coal_ore": 1,
  "minecraft:deepslate_coal_ore": 1,
  "minecraft:copper_ore": 1,
  "minecraft:deepslate_copper_ore": 1,
  "minecraft:quartz_ore": 1,
  "minecraft:iron_ore": 2,
  "minecraft:deepslate_iron_ore": 2,
  "minecraft:gold_ore": 2,
  "minecraft:deepslate_gold_ore": 2,
  "minecraft:redstone_ore": 2,
  "minecraft:lit_redstone_ore": 2,
  "minecraft:deepslate_redstone_ore": 2,
  "minecraft:lit_deepslate_redstone_ore": 2,
  "minecraft:lapis_ore": 2,
  "minecraft:deepslate_lapis_ore": 2,
  "minecraft:nether_gold_ore": 2,
  "minecraft:diamond_ore": 3,
  "minecraft:deepslate_diamond_ore": 3,
  "minecraft:emerald_ore": 3,
  "minecraft:deepslate_emerald_ore": 3,
  "minecraft:ancient_debris": 3,
};

const VEIN_GROUPS = {
  "minecraft:coal_ore": "coal",
  "minecraft:deepslate_coal_ore": "coal",
  "minecraft:copper_ore": "copper",
  "minecraft:deepslate_copper_ore": "copper",
  "minecraft:iron_ore": "iron",
  "minecraft:deepslate_iron_ore": "iron",
  "minecraft:gold_ore": "gold",
  "minecraft:deepslate_gold_ore": "gold",
  "minecraft:redstone_ore": "redstone",
  "minecraft:lit_redstone_ore": "redstone",
  "minecraft:deepslate_redstone_ore": "redstone",
  "minecraft:lit_deepslate_redstone_ore": "redstone",
  "minecraft:lapis_ore": "lapis",
  "minecraft:deepslate_lapis_ore": "lapis",
  "minecraft:diamond_ore": "diamond",
  "minecraft:deepslate_diamond_ore": "diamond",
  "minecraft:emerald_ore": "emerald",
  "minecraft:deepslate_emerald_ore": "emerald",
  "minecraft:quartz_ore": "quartz",
  "minecraft:nether_gold_ore": "nether_gold",
  "minecraft:ancient_debris": "debris",
};

// loot para veios (respeita fortuna/seda aplicando multiplicador no script)
const ORE_DROPS = {
  "coal": { id: "minecraft:coal", min: 1, max: 1, fortune: true },
  "copper": { id: "minecraft:raw_copper", min: 2, max: 5, fortune: true },
  "iron": { id: "minecraft:raw_iron", min: 1, max: 2, fortune: true },
  "gold": { id: "minecraft:raw_gold", min: 1, max: 2, fortune: true },
  "redstone": { id: "minecraft:redstone", min: 4, max: 5, fortune: true },
  "lapis": { id: "minecraft:lapis_lazuli", min: 4, max: 9, fortune: true },
  "diamond": { id: "minecraft:diamond", min: 1, max: 1, fortune: true },
  "emerald": { id: "minecraft:emerald", min: 1, max: 1, fortune: true },
  "quartz": { id: "minecraft:quartz", min: 1, max: 1, fortune: false },
  "nether_gold": { id: "minecraft:gold_nugget", min: 2, max: 6, fortune: true },
  "debris": { id: "minecraft:ancient_debris", min: 1, max: 1, fortune: false },
};

const MAX_BLOCKS = { 1: 12, 2: 24, 3: 40 };
const MAX_SCAN = { 1: 64, 2: 128, 3: 256 };

export function isVeinOre(typeId) {
  return VEIN_GROUPS[typeId] !== undefined;
}

// Nível da picareta: quem tem MAIS durabilidade é mais forte.
// (antes era o inverso — a picareta quase quebrada minerava mais, o que não fazia sentido)
export function tierOfPickaxe(item) {
  const pct = getDurabilityPercent(item);
  if (pct > 0.75) return 3;
  if (pct > 0.45) return 2;
  return 1;
}


function collectVein(dim, startLoc, group, limit) {
  const start = {
    x: Math.floor(startLoc.x),
    y: Math.floor(startLoc.y),
    z: Math.floor(startLoc.z),
  };
  const visited = new Set();
  const result = [];
  const stack = [start];
  const key = (l) => `${l.x},${l.y},${l.z}`;
  visited.add(key(start));
  let guard = 0;
  while (stack.length > 0 && result.length < limit && guard < 2048) {
    guard++;
    const loc = stack.pop();
    result.push(loc);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (dx === 0 && dy === 0 && dz === 0) continue;
          const n = { x: loc.x + dx, y: loc.y + dy, z: loc.z + dz };
          const k = key(n);
          if (visited.has(k)) continue;
          visited.add(k);
          let nb;
          try {
            nb = dim.getBlock(n);
          } catch (e) {
            continue;
          }
          if (!nb) continue;
          let t;
          try {
            t = nb.typeId;
          } catch (e) {
            continue;
          }
          if (VEIN_GROUPS[t] !== group) continue;
          stack.push(n);
        }
      }
    }
  }
  return result;
}

// Handler do evento ANTES da quebra
export function onVeinBreakBefore(event) {
  const player = event.player;
  const item = event.itemStack;
  if (!player || !item || item.typeId !== `${NS}:vein_pickaxe`) return false;
  let blockType;
  try {
    blockType = event.block.typeId;
  } catch (e) {
    return false;
  }
  if (!isVeinOre(blockType)) return false;

  const group = VEIN_GROUPS[blockType];
  const tier = tierOfPickaxe(item);
  const oreTier = ORE_TIERS[blockType] || 1;
  if (tier < oreTier) {
    return false; // deixa a mineração normal acontecer
  }

  event.cancel = true;
  const dim = event.dimension;
  const origin = {
    x: Math.floor(event.block.location.x),
    y: Math.floor(event.block.location.y),
    z: Math.floor(event.block.location.z),
  };

  system.runTimeout(() => {
    const max = MAX_BLOCKS[tier] || 12;
    const locs = collectVein(dim, origin, group, Math.min(max, MAX_SCAN[tier] || 64));
    if (locs.length === 0) return;

    const drop = ORE_DROPS[group];

    let mined = 0;
    for (const loc of locs) {
      let b;
      try {
        b = dim.getBlock(loc);
      } catch (e) {
        continue;
      }
      if (!b) continue;
      try {
        if (b.typeId !== blockType && VEIN_GROUPS[b.typeId] !== group) continue;
      } catch (e) {
        continue;
      }
      try {
        b.setType("minecraft:air");
      } catch (e) {
        continue;
      }
      mined++;
      // desgaste proporcional: veios grandes gastam mais, mas nunca 1 por bloco
      try {
        if (mined % 2 === 0) damageItemSlot(player, 1);
      } catch (e) {}

      if (drop) {
        try {
          const cmd = `loot spawn ${loc.x} ${loc.y} ${loc.z} loot "sp_drops/${group}\"`;
          dim.runCommand(cmd);
        } catch (e) {
          try {
            dim.runCommand(`summon item ${loc.x} ${loc.y} ${loc.z} ${drop.id}`);
          } catch (e2) {}
        }
      }

      if (mined % 3 === 0) {
        try {
          dim.spawnParticle("sp:vein_glint", { x: loc.x + 0.5, y: loc.y + 0.85, z: loc.z + 0.5 });
        } catch (e) {}
      }
    }

    if (mined > 0) {
      try {
        dim.spawnParticle("sp:sparkle", { x: origin.x + 0.5, y: origin.y + 0.5, z: origin.z + 0.5 });
      } catch (e) {}
      playSound(player, "random.orb", 1.4, 0.35);
      try {
        player.onScreenDisplay.setActionBar(`§b⛏ Veio de ${group} §7(${mined} blocos) §8· Nível ${tier}`);
      } catch (e) {}
      // chance de essência em veios grandes
      try {
        if (mined >= 6 && Math.random() < Math.min(0.35, mined / 40)) {
          dim.runCommand(`loot spawn ${origin.x} ${origin.y} ${origin.z} loot "sp_drops/vein_essence"`);
          playSound(player, "beacon.activate", 1.6, 0.4);
        }
      } catch (e) {}
    } else {
      // fallback: quebra só o bloco original e deixa o vanilla processar
      try {
        dim.runCommand(`setblock ${origin.x} ${origin.y} ${origin.z} air destroy`);
      } catch (e) {}
    }
  }, 1);

  return true;
}

export function refreshPickaxeName(player) {
  try {
    const eq = player.getComponent("minecraft:equippable");
    if (!eq) return;
    const item = eq.getEquipment("Mainhand");
    if (!item || item.typeId !== `${NS}:vein_pickaxe`) return;
    const tier = tierOfPickaxe(item);
    const names = {
      1: "§bPicareta de Veios §7[Nível 1]",
      2: "§bPicareta de Veios §7[Nível 2]",
      3: "§bPicareta de Veios §7[§eNível 3§7]",
    };
    const next = names[tier];
    if (item.nameTag !== next) {
      item.nameTag = next;
      eq.setEquipment("Mainhand", item);
    }
  } catch (e) {}
}
