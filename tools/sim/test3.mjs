// Teste de navegação da UI: percorre todos os botões de todos os formulários.
import * as S from "@minecraft/server";
import { shownForms } from "@minecraft/server-ui";
const log=(...a)=>console.log(...a);
let fails=0;
const check=(n,c,e="")=>{ if(c) log("  OK  ",n); else { fails++; log("  FAIL",n,e); } };

// este teste injeta respostas nos forms
const ui = await import("./scripts/ui.js");
const p = new S.Player("Nav");
S.players.set("Nav", p);

const paths = [];
async function walk(openFn, name, depth=0) {
  if (depth > 4) return;
  const before = shownForms.length;
  await openFn(p);
  const f = shownForms[before];
  if (!f) return;
  paths.push(`${name}: ${f.title} (${f.buttons.length} botões)`);
  // percorre cada botão simulado respostas
  for (let i = 0; i < f.buttons.length; i++) {
    globalThis.__answer = { selection: i };
    await openFn(p);
  }
}

// mock responde como "cancelar" — então só validamos que os forms foram criados
await walk(ui.openRoot, "root");
await walk(ui.openGuide, "guide");
await walk(ui.openSection ? (pl)=>ui.openSection(pl,"build") : async()=>{}, "build");
await walk(ui.openSection ? (pl)=>ui.openSection(pl,"mine") : async()=>{}, "mine");
await walk(ui.openSection ? (pl)=>ui.openSection(pl,"crystal") : async()=>{}, "crystal");
await walk(ui.openOptimization, "opt");

log("\nFormulários criados:");
for (const p of paths) log("  •", p);

check("root tem 6 botões", paths.some(x=>x.startsWith("root") && x.includes("(6 botões)")), paths);
check("guia tem 3 botões", paths.some(x=>x.startsWith("guide") && x.includes("(3 botões)")), paths);
check("seções renderizam", paths.filter(x=>x.startsWith("build")||x.startsWith("mine")||x.startsWith("crystal")).length >= 3, paths);
check("painel de otimização tem 4 toggles", shownForms.some(f=>f.kind==="modal" && f.toggles.length===4), shownForms.filter(f=>f.kind==="modal").map(f=>f.toggles.length));

log("\nFALHAS:", fails);
process.exit(fails?1:0);
