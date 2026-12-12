// SP Survival Plus - mensagens de boas-vindas
import { system } from "@minecraft/server";
import { tell, playSound, getPlayerFlag, setPlayerFlag } from "./util.js";
import { openRoot } from "./ui.js";

export function welcomePlayer(player, isFirst) {
  if (!isFirst) return;
  try {
    player.onScreenDisplay.setTitle("§l§aSP §fSurvival Plus", {
      subtitle: "§7Otimização · Construção · Mineração",
      fadeInDuration: 10,
      stayDuration: 60,
      fadeOutDuration: 20,
    });
  } catch (e) {}
  tell(player, "§aBem-vindo(a) ao §lSP Survival Plus§r§a!");
  tell(player, "§7Itens exclusivos: Picareta de Veios, Fundidora, Lenhador, Varinha, Bússola e Tocha.");
  tell(player, "§7Comece pelo §fKit Inicial§7 para receber os itens.");
  playSound(player, "random.levelup", 1.3, 0.7);

  // abre o menu uma única vez, depois que a tela de spawn sair
  try {
    if (getPlayerFlag(player, "sp:menu_seen", false) !== true) {
      setPlayerFlag(player, "sp:menu_seen", true);
      system.runTimeout(() => {
        try { openRoot(player); } catch (e) {}
      }, 60);
    }
  } catch (e) {}
}
