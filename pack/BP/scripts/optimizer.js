// SP Survival Plus - Otimização
// Ajustes leves que rodam por script, com zero polling pesado.
import { world, system } from "@minecraft/server";
import { getWorldFlag } from "./util.js";

const FLAG_BATS = "sp:opt_bats";
const FLAG_WEATHER = "sp:opt_weather";
const FLAG_INSOMNIA = "sp:opt_insomnia";

export function applyWorldTweaks() {
  const optWeather = getWorldFlag(FLAG_WEATHER, false) === true;
  const optInsomnia = getWorldFlag(FLAG_INSOMNIA, false) === true;
  try {
    // Reduz a taxa de ticks aleatórios (crescimento/folhas) para performance
    // Valor padrão é 3; 2 diminui bastante o custo sem quebrar farms.
    if (typeof world.gameRules.randomTickSpeed === "number" && world.gameRules.randomTickSpeed > 2) {
      world.gameRules.randomTickSpeed = 2;
    }
  } catch (e) {}
  try {
    world.gameRules.doInsomnia = !optInsomnia;
  } catch (e) {}
  try {
    world.gameRules.doWeatherCycle = !optWeather;
  } catch (e) {}
  try {
    // Sempre reduz partículas de dano? Não dá para setar por script; deixamos ao cliente.
    world.gameRules.showTags = false;
  } catch (e) {}
}

// Remove morcegos periodicamente (leve, 1x por 30s) se a opção estiver ativa
export function cleanupBats() {
  if (getWorldFlag(FLAG_BATS, false) !== true) return;
  for (const dimId of ["minecraft:overworld", "minecraft:nether", "minecraft:the_end"]) {
    try {
      const dim = world.getDimension(dimId);
      const bats = dim.getEntities({ type: "minecraft:bat" });
      for (const bat of bats) {
        try { bat.remove(); } catch (e) {}
      }
    } catch (e) {}
  }
}

export function startOptimizer() {
  applyWorldTweaks();
  system.runInterval(cleanupBats, 20 * 30);
}
