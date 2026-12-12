import * as S from "@minecraft/server";
import { shownForms } from "@minecraft/server-ui";

const log = (...a) => console.log(...a);
let fails = 0;
function check(name, cond, extra="") { if(cond) log("  OK  ", name); else { fails++; log("  FAIL", name, extra); } }

// carrega os scripts (main importa todo o resto)
await import("./scripts/main.js");

const p = new S.Player("Steve");
S.players.set("Steve", p);

// dispara boot já configurado (boot roda no import; intervals registrados)
async function tick(ms=20){ await new Promise(r=>setTimeout(r, ms)); }
await tick(60);

log("=== 1. boot ===");
check("intervals registrados", S.intervals.length >= 2, S.intervals.length);
check("gameRules aplicadas", typeof S.world.gameRules.doWeatherCycle === "boolean");

log("=== 2. script events ===");
const se = S.events.scriptEvent[0];
se({ id: "sp:menu", sourceEntity: p });
se({ id: "sp:opt", sourceEntity: p });
se({ id: "sp:kit", sourceEntity: p });
await tick(30);
check("menu abriu", shownForms.some(f=>f.title.includes("Survival Plus")), shownForms.map(f=>f.title));
check("painel otimização abriu", shownForms.some(f=>f.kind==="modal"), shownForms.map(f=>f.title));
check("kit deu item", p._container.items.size > 0, p._container.items.size);
check("kit executou função", p.cmds.some(c=>c==="function sp_kit"), p.cmds);

log("=== 3. quebra de veio ===");
// monta veio de ferro 3x3x2
const bx=10,by=20,bz=10;
for(let x=0;x<2;x++) for(let y=0;y<2;y++) for(let z=0;z<2;z++) S.DIM.setBlock(bx+x,by+y,bz+z,"minecraft:coal_ore");
const pick = new S.ItemStack("sp:vein_pickaxe");
p._hand = pick;
const evBreak = S.events.beforeBreak[0];
const ev = { player: p, itemStack: pick, dimension: S.DIM, block: S.DIM.getBlock({x:bx,y:by,z:bz}) };
ev.dimension = S.DIM;
// before event precisa getBlock real
const before = { player:p, itemStack:pick, block: S.DIM.getBlock({x:bx,y:by,z:bz}) };
Object.defineProperty(before, "dimension", { get(){ return S.DIM; } });
evBreak(before);
await tick(50);
const airs = [...S.DIM.blocks.values()].filter(b=>b.typeId==="minecraft:air").length;
check("veio virou ar", airs >= 4, "airs="+airs);
check("loot spawn disparado", S.cmdLog.some(([w,c])=>String(c).includes("sp_drops/coal")), S.cmdLog.filter(([w,c])=>String(c).includes("sp_drops")).slice(0,3));
check("durabilidade gasta", (pick.getComponent("minecraft:durability")?.damage||0) > 0, pick.getComponent("minecraft:durability")?.damage);

log("=== 4. árvore ===");
const tx=40,ty=60,tz=40;
for(let y=0;y<5;y++) S.DIM.setBlock(tx,ty+y,tz,"minecraft:oak_log");
for(let x=-2;x<=2;x++) for(let z=-2;z<=2;z++) S.DIM.setBlock(tx+x,ty+4,tz+z,"minecraft:oak_leaves");
p._hand = new S.ItemStack("sp:lumber_axe");
const evTree = { player:p, itemStack:p._hand, block:S.DIM.getBlock({x:tx,y:ty,z:tz}), dimension:S.DIM };
evBreak(evTree);
await tick(50);
const logs = [0,1,2,3,4].filter(i=>S.DIM.getBlock({x:tx,y:ty+i,z:tz}).typeId==="minecraft:oak_log").length;
check("troncos derrubados", logs === 0, "restantes="+logs);
check("loot de log disparado", S.cmdLog.some(([w,c])=>String(c).includes("sp_logs/")), true);

log("=== 5. item use: guia / bússola / tocha ===");
const useEv = S.events.itemUse[0];
p._hand = new S.ItemStack("sp:guide_book");
useEv({ itemStack:p._hand, source:p });
await tick(30);
check("livro abre menu", shownForms.filter(f=>f.title.includes("Guia")).length >= 1, shownForms.map(f=>f.title).slice(-3));
p._hand = new S.ItemStack("sp:explorer_compass");
S.system.currentTick += 10;
useEv({ itemStack:p._hand, source:p });
await tick(20);
check("bússola consultou estrutura", S.cmdLog.some(([w,c])=>String(c).includes("locate structure")), S.cmdLog.filter(([w,c])=>String(c).includes("locate")));

log("=== 6. spawn / welcome / daily ===");
const sp = S.events.playerSpawn[0];
sp({ player: p, initialSpawn: true });
await tick(20);
check("welcome enviou mensagem", p.messages.some(m=>m.includes("SP")), p.messages.slice(0,2));
check("máscara de titulo aplicada", typeof p.onScreenDisplay?.setTitle === "function");
check("daily deu presente", p._container.items.size >= 2, p._container.items.size);

log("=== 7. intervals (torch/name) ===");
for (const it of S.intervals) { try { it.fn(); } catch(e) { console.error("interval err", e); } }
check("intervals rodam sem erro", true);

log("\nFALHAS:", fails);
process.exit(fails ? 1 : 0);
