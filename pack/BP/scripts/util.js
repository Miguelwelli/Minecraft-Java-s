// SP Survival Plus - utilitarios compartilhados
import { world, system, ItemStack } from "@minecraft/server";

export const NS = "sp";
export const LOG = "[SP]";

export function tell(player, msg) {
  try {
    player.sendMessage(`§7[§aSP§7] §f${msg}`);
  } catch (e) {}
}

export function playSound(player, id, pitch = 1, volume = 0.8) {
  try {
    player.playSound(id, { pitch, volume });
  } catch (e) {}
}

export function particle(dimension, id, location) {
  try {
    if (dimension && location) dimension.spawnParticle(id, location);
  } catch (e) {}
}

export function isSurvivalLike(player) {
  try {
    const mode = player.getGameMode();
    return mode !== "creative" && mode !== "spectator";
  } catch (e) {
    return true;
  }
}

export function getEquipment(player) {
  try {
    return player.getComponent("minecraft:equippable");
  } catch (e) {
    return undefined;
  }
}

export function getMainhand(player) {
  try {
    const eq = getEquipment(player);
    if (!eq) return undefined;
    return eq.getEquipment("Mainhand");
  } catch (e) {
    return undefined;
  }
}

export function damageItemSlot(player, amount = 1) {
  try {
    const eq = getEquipment(player);
    if (!eq) return;
    const slot = eq.getEquipmentSlot ? eq.getEquipmentSlot("Mainhand") : undefined;
    const item = slot ? slot.getItem() : eq.getEquipment("Mainhand");
    if (!item) return;
    const dur = item.getComponent("minecraft:durability");
    if (!dur) return;
    dur.damage = Math.min(dur.maxDurability, dur.damage + amount);
    if (dur.damage >= dur.maxDurability) {
      if (slot) slot.setItem(undefined);
      else eq.setEquipment("Mainhand", undefined);
      playSound(player, "random.break", 0.9, 1.0);
    } else {
      if (slot) slot.setItem(item);
      else eq.setEquipment("Mainhand", item);
    }
  } catch (e) {}
}

export function damageItemStack(itemStack, amount = 1) {
  try {
    const dur = itemStack.getComponent("minecraft:durability");
    if (!dur) return false;
    dur.damage = Math.min(dur.maxDurability, dur.damage + amount);
    return dur.damage >= dur.maxDurability;
  } catch (e) {
    return false;
  }
}

export function getDurabilityPercent(itemStack) {
  try {
    const dur = itemStack.getComponent("minecraft:durability");
    if (!dur || dur.maxDurability <= 0) return 1;
    return 1 - dur.damage / dur.maxDurability;
  } catch (e) {
    return 1;
  }
}

export function isAirBlock(block) {
  try {
    return !block || block.isAir;
  } catch (e) {
    return true;
  }
}

export function samePos(a, b) {
  return a && b && Math.floor(a.x) === Math.floor(b.x) && Math.floor(a.y) === Math.floor(b.y) && Math.floor(a.z) === Math.floor(b.z);
}

export function makeItem(id, amount = 1) {
  try {
    return new ItemStack(id, amount);
  } catch (e) {
    return undefined;
  }
}

export function getWorldFlag(key, fallback) {
  try {
    const v = world.getDynamicProperty(key);
    return v === undefined ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

export function setWorldFlag(key, value) {
  try {
    world.setDynamicProperty(key, value);
  } catch (e) {}
}

export function getPlayerFlag(player, key, fallback) {
  try {
    const v = player.getDynamicProperty(key);
    return v === undefined ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

export function setPlayerFlag(player, key, value) {
  try {
    player.setDynamicProperty(key, value);
  } catch (e) {}
}

export function cooldownOk(map, key, ticks) {
  const now = system.currentTick;
  const last = map.get(key) || -9999;
  if (now - last < ticks) return false;
  map.set(key, now);
  return true;
}

export function cleanMap(map, maxAge, now = system.currentTick) {
  if (map.size < 64) return;
  for (const [k, v] of map.entries()) {
    if (now - v > maxAge) map.delete(k);
  }
}
