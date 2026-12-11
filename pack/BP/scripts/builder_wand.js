// SP Survival Plus - Varinha do Construtor
// itemUseOn: constrói um padrão (parede/pilar/piso) a partir do bloco atingido,
// consumindo blocos do material na mão do jogador.
import { system } from "@minecraft/server";
import {
  playSound, particle, damageItemSlot, NS, getPlayerFlag, setPlayerFlag, isSurvivalLike,
} from "./util.js";

const MODES = ["Parede 3x3", "Pilar 4", "Piso 3x3"];

const NON_BLOCK_SUFFIXES = [
  "_sword", "_pickaxe", "_axe", "_shovel", "_hoe", "_spear",
  "_helmet", "_chestplate", "_leggings", "_boots",
];

function genericItem(typeId) {
  if (typeId === "") return true;
  if (typeId.startsWith(`${NS}:`)) return true;
  for (const s of NON_BLOCK_SUFFIXES) {
    if (typeId.endsWith(s)) return true;
  }
  if (typeId.includes("bucket") || typeId.includes("potion") || typeId.includes("arrow")) return true;
  if (typeId.includes("_seeds") || typeId === "minecraft:stick" || typeId === "minecraft:paper") return true;
  return false;
}

function offsetsForMode(mode) {
  const list = [];
  if (mode === 1) {
    for (let i = 0; i < 4; i++) list.push({ dx: 0, dy: i, dz: 0 });
    return list;
  }
  // 3x3 plano relativo ao plano da parede (dx horizontal, dy vertical)
  for (let a = -1; a <= 1; a++) {
    for (let b = -1; b <= 1; b++) {
      if (a === 0 && b === 0) continue;
      if (mode === 0) list.push({ dx: a, dy: b, dz: 0 });
      else list.push({ dx: a, dy: 0, dz: b });
    }
  }
  return list;
}

function rotateHorizontal(offsets, yaw) {
  const oct = Math.round((((yaw % 360) + 360) % 360) / 90) % 4;
  return offsets.map(({ dx, dy, dz }) => {
    switch (oct) {
      case 0: return { dx, dy, dz };
      case 1: return { dx: -dz, dy, dz: dx };
      case 2: return { dx: -dx, dy, dz: -dz };
      default: return { dx: dz, dy, dz: -dx };
    }
  });
}

function countMaterial(container, typeId) {
  let total = 0;
  try {
    for (let i = 0; i < container.size; i++) {
      const it = container.getItem(i);
      if (it && it.typeId === typeId) total += it.amount;
    }
  } catch (e) {}
  return total;
}

function consumeMaterial(container, typeId, amount) {
  let left = amount;
  try {
    for (let i = 0; i < container.size && left > 0; i++) {
      const it = container.getItem(i);
      if (!it || it.typeId !== typeId) continue;
      const take = Math.min(it.amount, left);
      left -= take;
      if (it.amount - take <= 0) container.setItem(i, undefined);
      else {
        it.amount -= take;
        container.setItem(i, it);
      }
    }
  } catch (e) {}
}

// Handler: usa a varinha em um bloco (itemUseOn)
export function onWandUseOn(ev) {
  const player = ev.source;
  const item = ev.itemStack;
  if (!player || !item || item.typeId !== `${NS}:builder_wand`) return;

  const hit = ev.block;
  if (!hit) return;
  const dim = hit.dimension;
  const face = String(ev.blockFace || "Up");

  const inv = player.getComponent("minecraft:inventory");
  if (!inv || !inv.container) return;

  // material = item na mão (se for bloco), senão o bloco atingido
  const held = inv.container.getItem(player.selectedSlotIndex);
  let materialId = null;
  if (held && held.typeId !== `${NS}:builder_wand` && !genericItem(held.typeId)) {
    materialId = held.typeId;
  }
  if (!materialId) materialId = hit.typeId;

  const mode = (getPlayerFlag(player, "sp:wand_mode", 0) | 0) % MODES.length;
  let yaw = 0;
  try { yaw = player.getRotation().y; } catch (e) {}

  let offsets = offsetsForMode(mode);
  if (mode !== 1) offsets = rotateHorizontal(offsets, yaw);

  // vetor da face
  const dir = { x: 0, y: 1, z: 0 };
  if (face === "Down") dir.y = -1;
  else if (face === "North") { dir.z = -1; dir.y = 0; }
  else if (face === "South") { dir.z = 1; dir.y = 0; }
  else if (face === "East") { dir.x = 1; dir.y = 0; }
  else if (face === "West") { dir.x = -1; dir.y = 0; }
  else { dir.y = 1; }

  // para paredes verticais, o plano 3x3 deve ser alinhado com a parede
  if (mode === 0 && dir.y === 0) {
    offsets = offsets.map((o) => ({ dx: o.dx, dy: o.dy, dz: 0 }));
  }
  if (mode === 2) {
    offsets = offsets.map((o) => ({ dx: o.dx, dy: 0, dz: o.dz }));
  }

  const available = countMaterial(inv.container, materialId);
  const creative = !isSurvivalLike(player);
  const maxPlace = creative ? offsets.length : Math.min(offsets.length, available);
  if (!creative && available <= 0) {
    player.onScreenDisplay.setActionBar(`§7Você não tem §f${materialId.split(":")[1].replace(/_/g, " ")}§7 para isso.`);
    return;
  }

  let placed = 0;
  const base = hit.location;
  const first = { x: base.x + dir.x, y: base.y + dir.y, z: base.z + dir.z };

  for (let layer = 0; layer < 2 && placed < maxPlace; layer++) {
    for (const o of offsets) {
      if (placed >= maxPlace) break;
      const loc = {
        x: first.x + o.dx + dir.x * layer,
        y: first.y + o.dy + dir.y * layer,
        z: first.z + o.dz + dir.z * layer,
      };
      let b;
      try { b = dim.getBlock(loc); } catch (e) { continue; }
      if (!b) continue;
      try {
        if (!b.isAir) continue;
      } catch (e) { continue; }
      try {
        b.setType(materialId);
        placed++;
      } catch (e) {}
    }
  }

  if (placed > 0) {
    if (!creative) consumeMaterial(inv.container, materialId, placed);
    try { damageItemSlot(player, 1); } catch (e) {}
    try {
      dim.spawnParticle("sp:sparkle", { x: first.x + 0.5, y: first.y + 0.8, z: first.z + 0.5 });
    } catch (e) {}
    playSound(player, "dig.stone", 1.2, 0.7);
    try {
      player.onScreenDisplay.setActionBar(`§d✨ ${MODES[mode]} §7· ${placed} blocos`);
    } catch (e) {}
  } else {
    try {
      player.onScreenDisplay.setActionBar("§7Sem espaço livre para construir.");
    } catch (e) {}
  }
}

// Agachado + usar no ar = alterna o modo
export function onWandUse(ev) {
  const player = ev.source;
  const item = ev.itemStack;
  if (!player || !item || item.typeId !== `${NS}:builder_wand`) return;
  let sneaking = false;
  try { sneaking = player.isSneaking === true; } catch (e) {}
  if (!sneaking) return;
  const cur = (getPlayerFlag(player, "sp:wand_mode", 0) | 0) % MODES.length;
  const next = (cur + 1) % MODES.length;
  setPlayerFlag(player, "sp:wand_mode", next);
  playSound(player, "random.click", 1.4, 0.6);
  try {
    player.onScreenDisplay.setActionBar(`§dVarinha do Construtor: §f${MODES[next]}`);
  } catch (e) {}
}
