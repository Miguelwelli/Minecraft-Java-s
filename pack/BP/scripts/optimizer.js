// SP Survival Plus - Otimização
// Ajustes leves aplicados por script, sem polling pesado.
// Nada é alterado no mundo sem o jogador ativar no Painel de Otimização.
import { world } from "@minecraft/server";
import { getWorldFlag } from "./util.js";

const FLAG_WEATHER = "sp:opt_weather";
const FLAG_INSOMNIA = "sp:opt_insomnia";
const FLAG_MOBSPAWN = "sp:opt_mobspawn";
const FLAG_FIRETICK = "sp:opt_firetick";

export function applyWorldTweaks() {
  const optWeather = getWorldFlag(FLAG_WEATHER, false) === true;
  const optInsomnia = getWorldFlag(FLAG_INSOMNIA, false) === true;
  const optMobSpawn = getWorldFlag(FLAG_MOBSPAWN, false) === true;
  const optFireTick = getWorldFlag(FLAG_FIRETICK, false) === true;

  try { world.gameRules.doWeatherCycle = !optWeather; } catch (e) {}
  try { world.gameRules.doInsomnia = !optInsomnia; } catch (e) {}
  try { world.gameRules.doFireTick = !optFireTick; } catch (e) {}
  // randomTickSpeed só muda se o jogador pedir "menos mobs": 1 reduz spawn natural
  // sem zerar a fauna. Sem a opção, respeita o valor que o mundo já tinha (padrão 3).
  try {
    if (optMobSpawn && world.gameRules.randomTickSpeed > 1) {
      world.gameRules.randomTickSpeed = 1;
    } else if (!optMobSpawn && world.gameRules.randomTickSpeed === 1) {
      world.gameRules.randomTickSpeed = 3;
    }
  } catch (e) {}
}

export function startOptimizer() {
  applyWorldTweaks();
}
