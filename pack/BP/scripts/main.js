// ============================================================
//  SP Survival Plus - ponto de entrada dos scripts
//  Otimização | Construção | Mineração
//  API: @minecraft/server 1.12.0 (estável, Minecraft 1.21+)
// ============================================================
import { world, system } from "@minecraft/server";
import { openRoot, openOptimization, applyOnStartup, giveKit } from "./ui.js";
import { onVeinBreakBefore, refreshPickaxeName } from "./vein_miner.js";
import { onTreeBreakBefore } from "./lumberjack.js";
import { onSmeltBreakBefore } from "./smelter.js";
import { onWandUseOn, onWandUse } from "./builder_wand.js";
import { onCompassUse } from "./explorer.js";
import { onTorchUse, torchAuraTick } from "./torch.js";
import { onGuideUse } from "./guide.js";
import { onCrystalUse } from "./crystal.js";
import { welcomePlayer } from "./welcome.js";
import { checkDaily } from "./daily.js";
import { startOptimizer } from "./optimizer.js";
import { LOG, playSound } from "./util.js";

let booted = false;

function boot() {
  if (booted) return;
  booted = true;

  startOptimizer();

  // ---- quebra de blocos: usamos o evento ANTES e cancelamos quando o item
  //      tem poder especial. Assim controlamos os drops manualmente.
  try {
    world.beforeEvents.playerBreakBlock.subscribe((ev) => {
      try {
        if (onVeinBreakBefore(ev)) return;
        if (onSmeltBreakBefore(ev)) return;
        if (onTreeBreakBefore(ev)) return;
      } catch (e) {
        console.warn(`${LOG} break before: ${e}`);
      }
    });
  } catch (e) {
    console.warn(`${LOG} playerBreakBlock(before): ${e}`);
  }

  // ---- uso de itens no ar
  try {
    world.afterEvents.itemUse.subscribe((ev) => {
      try { onWandUse(ev); } catch (e) {}
      try { onCompassUse(ev); } catch (e) {}
      try { onTorchUse(ev); } catch (e) {}
      try { onGuideUse(ev); } catch (e) {}
      try { onCrystalUse(ev); } catch (e) {}
    });
  } catch (e) { console.warn(`${LOG} itemUse: ${e}`); }

  // ---- uso em bloco: varinha constrói
  try {
    world.afterEvents.itemUseOn.subscribe((ev) => {
      try { onWandUseOn(ev); } catch (e) {}
    });
  } catch (e) { console.warn(`${LOG} itemUseOn: ${e}`); }

  // ---- entrada no mundo
  try {
    world.afterEvents.playerSpawn.subscribe((ev) => {
      try { welcomePlayer(ev.player, ev.initialSpawn); } catch (e) {}
      try { checkDaily(ev.player); } catch (e) {}
    });
  } catch (e) { console.warn(`${LOG} playerSpawn: ${e}`); }

  // ---- scriptevents: /scriptevent sp:menu | sp:kit | sp:opt
  try {
    system.afterEvents.scriptEventReceive.subscribe((ev) => {
      const p = ev.sourceEntity;
      if (!p) return;
      try {
        if (ev.id === "sp:menu" || ev.id === "sp:open") openRoot(p);
        else if (ev.id === "sp:kit") giveKit(p);
        else if (ev.id === "sp:opt") openOptimization(p);
      } catch (e) {}
    });
  } catch (e) { console.warn(`${LOG} scriptEventReceive: ${e}`); }

  // ---- loops leves
  try {
    system.runInterval(() => {
      try { torchAuraTick(); } catch (e) {}
    }, 100);
    system.runInterval(() => {
      try {
        for (const p of world.getAllPlayers()) refreshPickaxeName(p);
      } catch (e) {}
    }, 120);
  } catch (e) {}

  try { applyOnStartup(); } catch (e) {}

  console.warn(`${LOG} Survival Plus v1.0 carregado.`);
}

try { boot(); } catch (e) { console.warn(`${LOG} boot: ${e}`); }
system.runTimeout(() => {
  try { boot(); } catch (e) { console.warn(`${LOG} boot2: ${e}`); }
}, 5);
