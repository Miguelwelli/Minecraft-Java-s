import * as S from "@minecraft/server";
import { shownForms } from "@minecraft/server-ui";
const log=(...a)=>console.log(...a);
let fails=0;
const check=(n,c,e="")=>{ if(c) log("  OK  ",n); else { fails++; log("  FAIL",n,e); } };
await import("./scripts/main.js");
await new Promise(r=>setTimeout(r,80));
const p=new S.Player("Alex"); S.players.set("Alex",p);

log("=== fundidora ===");
S.events.beforeBreak[0] && null;
const bx=5,by=10,bz=5;
S.DIM.setBlock(bx,by,bz,"minecraft:iron_ore");
p._hand=new S.ItemStack("sp:smelter_pickaxe");
// smelter exige tier? vejamos: usa beforeBreak handler
S.events.beforeBreak[0]({ player:p, itemStack:p._hand, block:S.DIM.getBlock({x:bx,y:by,z:bz}), dimension:S.DIM });
await new Promise(r=>setTimeout(r,60));
check("fundidora virou ar", S.DIM.getBlock({x:bx,y:by,z:bz}).typeId==="minecraft:air");
check("fundidora dropou lingote", S.DIM.cmds.some(c=>String(c).includes("sp_smelter/")), S.DIM.cmds.filter(c=>String(c).includes("sp_smelter")));

log("=== varinha (itemUseOn) ===");
S.DIM.setBlock(30,40,30,"minecraft:stone");
p._hand=new S.ItemStack("sp:builder_wand");
p._hand.amount=1;
p._container.setItem(5, new S.ItemStack("minecraft:stone", 32));
p.selectedSlotIndex=5;
S.events.itemUseOn[0]({ source:p, itemStack:p._hand, block:S.DIM.getBlock({x:30,y:40,z:30}),
  face:"Up", faceLocation:{x:30,y:41,z:30} });
await new Promise(r=>setTimeout(r,60));
const around = [...S.DIM.blocks.entries()].filter(([k,b])=>b.typeId==="minecraft:stone" && b.y>=41);
check("varinha colocou blocos", around.length > 0, around.map(([k])=>k).slice(0,6));
check("varinha gastou durabilidade", (p._hand.getComponent?.("minecraft:durability")?.damage||0)>0, p._hand.getComponent?.("minecraft:durability")?.damage);

log("=== cristal ===");
S.DIM.setBlock(50,20,50,"minecraft:diamond_ore");
S.DIM.setBlock(52,20,52,"minecraft:gold_ore");
p._hand=new S.ItemStack("sp:prism_crystal");
p.x=50;p.y=22;p.z=50;
S.events.itemUse[0]({ source:p, itemStack:p._hand });
await new Promise(r=>setTimeout(r,80));
check("cristal reportou minérios", p.messages.some(m=>m.includes("diamante")||m.includes("Minério")||m.includes("minério")), p.messages.slice(-3));

log("=== tocha ===");
S.DIM.setBlock(70,30,70,"minecraft:stone");
p._hand=new S.ItemStack("sp:miner_torch");
p.x=70;p.y=30;p.z=70;
S.events.itemUse[0]({ source:p, itemStack:p._hand });
await new Promise(r=>setTimeout(r,40));
check("tocha setblock", S.DIM.cmds.some(c=>String(c).includes("torch")), S.DIM.cmds.filter(c=>String(c).includes("torch")).slice(0,2));

log("=== varinha: modos (sneak) ===");
p.isSneaking = true;
const before = S.DIM.cmds.length;
p.isSneaking=true;
S.events.itemUse[0]({ source:p, itemStack:new S.ItemStack("sp:builder_wand") });
await new Promise(r=>setTimeout(r,40));
check("troca de modo respondeu", p.actionBars.some(t=>t.includes("Varinha")||t.includes("Parede")||t.includes("Pilar")||t.includes("Piso")), p.actionBars.slice(-2));

log("\nFALHAS:", fails);
process.exit(fails?1:0);
