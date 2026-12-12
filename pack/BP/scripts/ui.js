// SP Survival Plus - menus
import { ActionFormData, ModalFormData, MessageFormData } from "@minecraft/server-ui";
import { world } from "@minecraft/server";
import { tell, playSound, getWorldFlag, setWorldFlag } from "./util.js";

const TEX = {
  guide: "textures/items/sp_guide_book",
  opt: "textures/items/sp_miner_torch",
  kit: "textures/items/sp_vein_pickaxe",
  wand: "textures/items/sp_builder_wand",
  compass: "textures/items/sp_explorer_compass",
  crystal: "textures/items/sp_prism_crystal",
};

const FLAG_WEATHER = "sp:opt_weather";
const FLAG_INSOMNIA = "sp:opt_insomnia";
const FLAG_MOBSPAWN = "sp:opt_mobspawn";
const FLAG_FIRETICK = "sp:opt_firetick";

export function getOptimizationState() {
  return {
    weather: getWorldFlag(FLAG_WEATHER, false) === true,
    insomnia: getWorldFlag(FLAG_INSOMNIA, false) === true,
    mobspawn: getWorldFlag(FLAG_MOBSPAWN, false) === true,
    firetick: getWorldFlag(FLAG_FIRETICK, false) === true,
  };
}

export function saveOptimizationState(s) {
  setWorldFlag(FLAG_WEATHER, !!s.weather);
  setWorldFlag(FLAG_INSOMNIA, !!s.insomnia);
  setWorldFlag(FLAG_MOBSPAWN, !!s.mobspawn);
  setWorldFlag(FLAG_FIRETICK, !!s.firetick);
}

export async function openRoot(player) {
  const form = new ActionFormData()
    .title("§l§aSP§r §lSurvival Plus")
    .body("§7Otimização · Construção · Mineração\n§8Escolha uma opção:")
    .button("§fGuia do Pack", TEX.guide)
    .button("§fPainel de Otimização", TEX.opt)
    .button("§fKit Inicial", TEX.kit)
    .button("§fConstrução: dicas", TEX.wand)
    .button("§fMineração: dicas", TEX.compass)
    .button("§fCristal Prismático", TEX.crystal);
  let res;
  try {
    res = await form.show(player);
  } catch (e) {
    return;
  }
  if (res.canceled) return;
  switch (res.selection) {
    case 0: return openGuide(player);
    case 1: return openOptimization(player);
    case 2: return giveKit(player);
    case 3: return openSection(player, "build");
    case 4: return openSection(player, "mine");
    case 5: return openSection(player, "crystal");
  }
}

export async function openGuide(player) {
  const form = new ActionFormData()
    .title("§l§aGuia do Pack")
    .body(
      "§7Bem-vindo ao §aSurvival Plus§7!\n\n" +
      "§fItens principais:\n" +
      "§8• §bPicareta de Veios§7: mina o veio inteiro.\n" +
      "§8• §6Picareta Fundidora§7: já refina o minério.\n" +
      "§8• §aMachado Lenhador§7: derruba a árvore.\n" +
      "§8• §dVarinha do Construtor§7: constrói paredes.\n" +
      "§8• §eBússola do Explorador§7: acha estruturas.\n" +
      "§8• §fTocha do Minerador§7: luz e visão no subsolo.\n" +
      "§8• §dCristal Prismático§7: detecta minérios.\n\n" +
      "§fComandos:\n" +
      "§8• §f/scriptevent sp:menu §7— abre este menu\n" +
      "§8• §f/scriptevent sp:kit §7— kit inicial\n" +
      "§8• §f/scriptevent sp:opt §7— otimização\n\n" +
      "§8Receitas: capítulo §fBásicos§7 + Livro-Guia."
    )
    .button("§fDicas de Construção", TEX.wand)
    .button("§fDicas de Mineração", TEX.compass)
    .button("§7Fechar");
  let res;
  try {
    res = await form.show(player);
  } catch (e) {
    return;
  }
  if (res.canceled) return;
  if (res.selection === 0) return openSection(player, "build");
  if (res.selection === 1) return openSection(player, "mine");
}

export async function openSection(player, kind) {
  let title = "§l§eMineração";
  let body = "";
  if (kind === "build") {
    title = "§l§bConstrução";
    body =
      "§l§dVarinha do Construtor§r\n" +
      "§7• Olhe para bloco e use: constrói o padrão na face.\n" +
      "§7• O material vem do item na sua mão (ou do bloco alvo).\n" +
      "§7• Agachado + usar no ar: troca Parede 3x3 / Pilar 4 / Piso 3x3.\n" +
      "§7• Cada uso gasta 1 de durabilidade + blocos do inventário.\n\n" +
      "§l§fDicas§r\n" +
      "§7• Use pedra/tábuas baratas para muros rápidos.\n" +
      "§7• Combine com a Picareta de Veios para juntar material.\n" +
      "§7• O Bloco de Veio (§3luz§7) decora e ilumina bases.";
  } else if (kind === "crystal") {
    title = "§l§dCristal Prismático";
    body =
      "§7Use o cristal na mão para dar um §fpulso§7:\n" +
      "§7ele marca minérios em um raio de 10 blocos e lista o que achou.\n\n" +
      "§fComo obter:\n" +
      "§8• §7Mine veios grandes com a Picareta de Veios (§fEssência§7).\n" +
      "§8• §7Craft: essências + diamante (padrão em cruz).\n" +
      "§8• §7Ou compre do ferreiro/armeiro com esmeraldas + essência.";
  } else {
    body =
      "§l§bPicareta de Veios§r\n" +
      "§7Mina o veio inteiro. Fica mais forte conforme se desgasta:\n" +
      "§8• Nível 1 (100–76%): carvão/cobre · 12 blocos\n" +
      "§8• Nível 2 (75–46%): + ferro/ouro/redstone · 24\n" +
      "§8• Nível 3 (45–0%): + diamante/esmeralda · 40\n\n" +
      "§l§6Picareta Fundidora§r\n§7Ferro, ouro e cobre já saem em lingote.\n\n" +
      "§l§aMachado Lenhador§r\n§7Derruba a árvore toda. §fAgachado§7 = só o tronco.\n\n" +
      "§l§eBússola do Explorador§r\n§7Aponta até 2 estruturas com direção e distância.\n§fAgachado + usar§7 = coordenadas.\n\n" +
      "§l§fTocha do Minerador§r\n§7Planta luz e garante visão noturna num raio de 12 blocos por 6 minutos.\n" +
      "§7Não funciona no Nether-escuro? Acenda perto de veios para vê-los brilhar.";
  }
  const form = new ActionFormData()
    .title(title)
    .body(body)
    .button("§7Voltar ao menu");
  try {
    const res = await form.show(player);
    if (!res.canceled) return openRoot(player);
  } catch (e) {}
}

export async function openOptimization(player) {
  const s = getOptimizationState();
  const form = new ModalFormData()
    .title("§l§aPainel de Otimização")
    .toggle("§fParar chuva e trovões", s.weather)
    .toggle("§fSem Phantoms (desliga insônia)", s.insomnia)
    .toggle("§fMenos mobs naturais (bulk)", s.mobspawn)
    .toggle("§fSem propagação de fogo", s.firetick)
    .submitButton("§fAplicar");
  let res;
  try {
    res = await form.show(player);
  } catch (e) {
    return;
  }
  if (res.canceled || !res.formValues) return;
  const [weather, insomnia, mobspawn, firetick] = res.formValues;
  saveOptimizationState({ weather, insomnia, mobspawn, firetick });
  applyOptimization(player);
  tell(player, "§aConfigurações salvas e aplicadas!");
  playSound(player, "random.levelup", 1.4, 0.5);
}

function applyRules(s) {
  try { world.gameRules.doWeatherCycle = !s.weather; } catch (e) {}
  try { world.gameRules.doInsomnia = !s.insomnia; } catch (e) {}
  try { world.gameRules.doFireTick = !s.firetick; } catch (e) {}
  // "menos mobs" = reduz o tick de spawn natural sem zerar a fauna
  try {
    if (s.mobspawn) world.gameRules.randomTickSpeed = 1;
    else if (world.gameRules.randomTickSpeed === 1) world.gameRules.randomTickSpeed = 3;
  } catch (e) {}
}

export function applyOptimization(player) {
  const s = getOptimizationState();
  try {
    if (player && s.weather) player.runCommand("weather clear");
  } catch (e) {}
  applyRules(s);
}

export function applyOnStartup() {
  try { applyRules(getOptimizationState()); } catch (e) {}
}

export async function giveKit(player) {
  try {
    player.runCommand("function sp_kit");
    playSound(player, "random.levelup", 1.2, 0.6);
  } catch (e) {
    tell(player, "§cNão foi possível dar o kit agora. Tente novamente.");
  }
}
