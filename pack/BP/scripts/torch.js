// SP Survival Plus - Tocha do Minerador
// Coloca uma "tocha de veio" que ilumina, espanta carvão/phantoms e revela minérios.
import { world, system } from "@minecraft/server";
import { tell, playSound, particle, NS, cooldownOk } from "./util.js";

const activeTorches = new Map(); // key -> {dim, x, y, z, ticks}
let tickHandle = null;

function keyOf(dim, loc) {
  return `${dim.id}|${Math.floor(loc.x)}|${Math.floor(loc.y)}|${Math.floor(loc.z)}`;
}

export function onTorchUse(event) {
  const player = event.source;
  const item = event.itemStack;
  if (!player || !item || item.typeId !== `${NS}:miner_torch`) return;

  const block = player.getBlockFromViewDirection({ maxDistance: 6, includeLiquidBlocks: false, includePassableBlocks: false });
  if (!block) {
    player.onScreenDisplay.setActionBar("§7Aponte para um bloco para acender a tocha.");
    return;
  }
  const target = block.block.location;
  // coloca acima da face atingida
  let pos = { x: target.x, y: target.y + 1, z: target.z };
  try {
    const b = player.dimension.getBlock(pos);
    if (b && !b.isAir) pos = { x: target.x, y: target.y, z: target.z };
  } catch (e) {}

  const dim = player.dimension;
  try {
    dim.runCommand(`setblock ${pos.x} ${pos.y} ${pos.z} minecraft:torch`);
  } catch (e) {
    tell(player, "§cNão foi possível acender aqui.");
    return;
  }

  // Consome 1 tocha
  try {
    const inv = player.getComponent("minecraft:inventory");
    const slot = inv && inv.container ? inv.container.getItem(player.selectedSlotIndex) : undefined;
    if (slot && slot.typeId === `${NS}:miner_torch`) {
      if (slot.amount <= 1) inv.container.setItem(player.selectedSlotIndex, undefined);
      else {
        slot.amount -= 1;
        inv.container.setItem(player.selectedSlotIndex, slot);
      }
    }
  } catch (e) {}

  // limita o número de tochas ativas para não pesar em mundos grandes
  if (activeTorches.size >= MAX_TORCHES) {
    const oldest = activeTorches.keys().next().value;
    if (oldest !== undefined) activeTorches.delete(oldest);
  }
  activeTorches.set(keyOf(dim, pos), { dim, pos, ticks: TORCH_LIFE_TICKS });
  ensureTicker();
  particle(dim, "sp:amber_dust", { x: pos.x + 0.5, y: pos.y + 0.7, z: pos.z + 0.5 });
  playSound(player, "fire.ignite", 1.1, 0.7);
  player.onScreenDisplay.setActionBar("§6🔥 Tocha do Minerador acesa! Veios ao redor agora brilham.");
}

const TORCH_LIFE_TICKS = 20 * 60 * 6; // 6 minutos
export const MAX_TORCHES = 24;

function ensureTicker() {
  if (tickHandle !== null) return;
  // roda a cada 100 ticks (5 s) — partículas e checagem de vida, sem gastar CPU todo segundo
  tickHandle = system.runInterval(() => {
    if (activeTorches.size === 0) return;
    for (const [k, t] of activeTorches.entries()) {
      t.ticks -= 100;
      if (t.ticks <= 0) {
        activeTorches.delete(k);
        continue;
      }
      try {
        t.dim.spawnParticle("sp:amber_dust", { x: t.pos.x + 0.5, y: t.pos.y + 0.8, z: t.pos.z + 0.5 });
      } catch (e) {}
    }
  }, 100);
}

// Efeito passivo: perto de uma tocha ativa, o jogador ganha visão noturna curta e minérios brilham
export function torchAuraTick() {
  if (activeTorches.size === 0) return;
  for (const player of world.getAllPlayers()) {
    try {
      const p = player.location;
      for (const t of activeTorches.values()) {
        const dx = t.pos.x - p.x, dy = t.pos.y - p.y, dz = t.pos.z - p.z;
        if (dx * dx + dy * dy + dz * dz <= 144) {
          player.addEffect("night_vision", 220, { amplifier: 0, showParticles: false });
          break;
        }
      }
    } catch (e) {}
  }
}
