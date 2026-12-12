// SP Survival Plus - Bússola do Explorador
// Usa "locate structure" nativo e devolve direção/distância calculada do jogador.
import { world } from "@minecraft/server";
import { tell, playSound, particle, damageItemSlot, isSurvivalLike } from "./util.js";
import { NS } from "./util.js";

let lastUseTick = new Map();

function parseLocate(statusMessage) {
  if (!statusMessage) return undefined;
  const m = /(-?\d+),\s*(-?\d+),\s*(-?\d+)/.exec(String(statusMessage));
  if (!m) return undefined;
  return { x: parseInt(m[1], 10), y: parseInt(m[2], 10), z: parseInt(m[3], 10) };
}

function directionTo(from, to) {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const dist = Math.round(Math.sqrt(dx * dx + dz * dz));
  const dirs = ["Norte", "Nordeste", "Leste", "Sudeste", "Sul", "Sudoeste", "Oeste", "Noroeste"];
  const angle = Math.atan2(dx, -dz) * (180 / Math.PI);
  const idx = Math.round((((angle % 360) + 360) % 360) / 45) % 8;
  return { dir: dirs[idx], dist };
}

const STRUCTURES = [
  { cmd: "locate structure village", label: "Vila" },
  { cmd: "locate structure ruined_portal", label: "Portal em Ruínas" },
  { cmd: "locate structure shipwreck", label: "Naufrágio" },
  { cmd: "locate structure buried_treasure", label: "Tesouro" },
  { cmd: "locate structure pillager_outpost", label: "Posto Saqueador" },
  { cmd: "locate structure monument", label: "Monumento" },
  { cmd: "locate structure stronghold", label: "Fortaleza do End" },
  { cmd: "locate structure trial_chambers", label: "Câmaras de Desafio" },
  { cmd: "locate structure ancient_city", label: "Cidade Ancestral" },
  { cmd: "locate structure fortress", label: "Fortaleza do Nether" },
];

function dimAllowedForPlayer(player, cmd) {
  const dim = player.dimension.id;
  const netherOnly = cmd.includes("fortress");
  if (netherOnly) return dim.includes("nether");
  return !dim.includes("nether") && !dim.includes("the_end");
}

export function onCompassUse(ev) {
  const player = ev.source;
  const item = ev.itemStack;
  if (!player || !item || item.typeId !== `${NS}:explorer_compass`) return;

  let sneaking = false;
  try { sneaking = player.isSneaking === true; } catch (e) {}
  if (sneaking) {
    showPosition(player);
    return;
  }

  const now = world?.getAbsoluteTime ? world.getAbsoluteTime() : Date.now();
  // Player não tem .id na API 1.12.0 — usa o nome como chave estável
  const key = player.name;
  const last = lastUseTick.get(key) || 0;
  if (now - last < 3) return;
  lastUseTick.set(key, now);

  const found = [];
  for (const s of STRUCTURES) {
    if (found.length >= 2) break;
    if (!dimAllowedForPlayer(player, s.cmd)) continue;
    try {
      const r = player.runCommand(s.cmd);
      if (!r || !r.successCount) continue;
      const loc = parseLocate(r.statusMessage);
      if (loc) found.push({ label: s.label, loc });
    } catch (e) {}
  }

  if (found.length === 0) {
    tell(player, "§eNenhuma estrutura mapeada por aqui. Vá mais longe ou suba para um ponto alto!");
    playSound(player, "note.bass", 0.7, 0.6);
    return;
  }

  let msg = "§b🧭 Bússola do Explorador:";
  const here = player.location;
  for (const f of found) {
    const d = directionTo(here, f.loc);
    msg += `\n§7• §f${f.label} §7— ${d.dir}, §f${d.dist}m §8(${f.loc.x}, ${f.loc.y}, ${f.loc.z})`;
  }
  tell(player, msg);
  if (!isSurvivalLike(player)) return;
  damageItemSlot(player, 1);
  particle(player.dimension, "sp:sparkle", {
    x: player.location.x,
    y: player.location.y + 1.2,
    z: player.location.z,
  });
  playSound(player, "random.orb", 1.2, 0.5);
}

function showPosition(player) {
  const p = player.location;
  const dim = player.dimension.id.split(":")[1] || player.dimension.id;
  tell(player, `§e📍 X §f${Math.floor(p.x)} §eY §f${Math.floor(p.y)} §eZ §f${Math.floor(p.z)} §7| §f${dim}`);
}
