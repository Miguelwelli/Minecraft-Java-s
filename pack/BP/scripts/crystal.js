// SP Survival Plus - Cristal Prismático
// Usado na forja (smithing) para melhorar a Picareta de Veios:
// espada/picareta -> coloca o cristal e a picareta na mesa de forja.
// Também serve como "bússola de tesouro": usar o cristal revela minérios num raio.
import { world, system } from "@minecraft/server";
import { tell, playSound, particle, NS } from "./util.js";

const NEARBY_ORES = [
  "minecraft:diamond_ore", "minecraft:deepslate_diamond_ore",
  "minecraft:emerald_ore", "minecraft:deepslate_emerald_ore",
  "minecraft:gold_ore", "minecraft:deepslate_gold_ore",
  "minecraft:iron_ore", "minecraft:deepslate_iron_ore",
  "minecraft:coal_ore", "minecraft:deepslate_coal_ore",
  "minecraft:copper_ore", "minecraft:deepslate_copper_ore",
  "minecraft:ancient_debris",
];

// Usar o cristal no ar = pulso de detecção de minérios
export function onCrystalUse(ev) {
  const player = ev.source;
  const item = ev.itemStack;
  if (!player || !item || item.typeId !== `${NS}:prism_crystal`) return;

  const p = player.location;
  const dim = player.dimension;
  const radius = 10;
  const counts = {};
  let total = 0;

  for (let dx = -radius; dx <= radius; dx += 2) {
    for (let dy = -6; dy <= 6; dy += 2) {
      for (let dz = -radius; dz <= radius; dz += 2) {
        let b;
        try {
          b = dim.getBlock({ x: Math.floor(p.x) + dx, y: Math.floor(p.y) + dy, z: Math.floor(p.z) + dz });
        } catch (e) {
          continue;
        }
        if (!b) continue;
        let t;
        try { t = b.typeId; } catch (e) { continue; }
        if (NEARBY_ORES.indexOf(t) === -1) continue;
        counts[t] = (counts[t] || 0) + 1;
        total++;
        if (counts[t] <= 3) {
          try { dim.spawnParticle("sp:vein_glint", { x: b.location.x + 0.5, y: b.location.y + 0.5, z: b.location.z + 0.5 }); } catch (e) {}
        }
      }
    }
  }

  if (total === 0) {
    tell(player, "§eNenhum minério por perto. Desça para camadas mais profundas!");
    playSound(player, "note.bass", 0.6, 0.6);
    return;
  }

  const parts = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([t, c]) => `§7• §f${t.split(":")[1].replace(/_/g, " ").replace("ore", "").trim()} §7x${c}`);

  tell(player, "§d🔮 Cristal Prismático: pulso concluído");
  tell(player, parts.join("\n"));
  playSound(player, "beacon.power", 1.8, 0.8);
}
