# SP Survival Plus — Modpack para Minecraft Bedrock

> **Otimização · Construção · Mineração** — um add-on completo para Minecraft Bedrock Edition **1.21.40+** que deixa o jogo mais leve, a mineração mais inteligente e a construção muito mais rápida.

Feito 100% em packs de comportamento + recursos (sem mods externos, sem clientes modificados). Funciona em **Android, iOS, Windows e consoles** — basta importar o `.mcaddon`.

---

## 📦 Download e instalação

### Opção 1 — `.mcaddon` (recomendado)
1. Baixe **[SP-Survival-Plus.mcaddon](dist/SP-Survival-Plus.mcaddon)**
   (também disponível na [release v1.0.0](../../releases/tag/sp-v1.0.0)).
2. Toque duas vezes / abra o arquivo → o Minecraft importa os dois packs automaticamente.
3. Crie ou edite um mundo → **Pacotes de Comportamento** → ative *SP Survival Plus (BP)*. O pack de recursos é ativado junto.
4. **Nenhum experimento é necessário.** O pack usa apenas APIs estáveis
   (`@minecraft/server` 1.12.0 / `server-ui` 1.2.0) — não precisa ligar "Beta APIs".
5. Entre no mundo. O menu inicial abre sozinho na primeira entrada.

### Opção 2 — pastas soltas (dev / servidor)
Copie `pack/BP` para `development_behavior_packs/SP_Survival_Plus_BP` e `pack/RP` para `development_resource_packs/SP_Survival_Plus_RP`, depois ative o BP no mundo.

> Servidores dedicados (Bedrock Dedicated Server): não há nada extra a configurar. Os packs já declaram `@minecraft/server` **1.12.0** e `@minecraft/server-ui` **1.2.0**, ambas versões **estáveis** — não exigem o experimento "Beta APIs".

---

## ✨ O que vem no pack

### ⚡ Otimização
| Recurso | O que faz |
|---|---|
| **Painel de Otimização** (`/scriptevent sp:opt`) | Quatro chaves liga/desliga: **parar chuva e trovões**, **sem Phantoms**, **menos mobs naturais** e **sem propagação de fogo**. |
| **Regras de mundo** | `doWeatherCycle`, `doInsomnia`, `doFireTick` e `randomTickSpeed` controlados por flag persistente (salva no mundo, reaplica no boot). Nada muda sem você ativar. |
| **Tocha do Minerador** | Substitui dezenas de tochas por uma luz portátil + visão noturna no subsolo. |
| **Animações reduzidas** | O RP usa flipbooks enxutos para fogo/água/lava e mantém o resto igual → menos trabalho de GPU. |
| **Scripts enxutos** | A lógica de veios/árvores só roda quando o jogador quebra um bloco; a tocha atualiza a cada 5 s, com no máximo 24 ativas. Zero *ticking* constante. |

### 🧱 Construção
| Item / bloco | Função |
|---|---|
| **Varinha do Construtor** | Constrói **Parede 3×3**, **Pilar 4** ou **Piso 3×3** a partir do bloco atingido. Agachado + usar no ar troca o modo. Consome blocos do inventário (modo survival) — no criativo é grátis. |
| **3 blocos decorativos** | **Tijolos de Esmeralda**, **Tijolos de Cristal** (transparentes) e **Tijolos Musgosos**, todos craftáveis e com receita própria. |
| **Bloco de Veio** | Bloco luminoso (luz 9) que combina com as Essências — ótimo para detalhes e iluminação de base. |

### ⛏️ Mineração
| Item | Função |
|---|---|
| **Picareta de Veios** | Ao quebrar um minério, mina o **veio inteiro** conectado. O poder acompanha a **durabilidade**: picareta cheia = Nível 3 (40 blocos, inclui diamante/esmeralda); abaixo de 75% = Nível 2 (24 blocos); abaixo de 45% = Nível 1 (12 blocos, só minérios comuns). **Conserte na bigorna** para voltar ao topo. |
| **Picareta Fundidora** | Minérios de ferro, ouro e cobre já saem **refinados** (lingote). |
| **Machado Lenhador** | Derruba a **árvore inteira** com um golpe. Agachado = corta só o tronco. |
| **Bússola do Explorador** | Encontra até 2 estruturas próximas (vilarejo, portal em ruínas, naufrágio, tesouro enterrado, posto de pillagers, monumento, fortaleza, cidades antigas…) com direção e distância. Agachado = coordenadas. |
| **Cristal Prismático** | Pulso de detecção que marca minérios num raio de 10 blocos e lista os 5 mais próximos. |
| **Essência de Veio** | Drop raro de veios grandes. Usada para craftar o Cristal e o Bloco de Veio — ou trocada com ferreiros. |

---

## 🎮 Comandos e atalhos

| Comando | Ação |
|---|---|
| `/scriptevent sp:menu` | Abre o menu principal |
| `/scriptevent sp:kit` | Entrega o kit inicial |
| `/scriptevent sp:opt` | Abre o painel de otimização |
| `/function sp_kit` | Versão por função (para comand blocks) |

**Atalhos no jogo:**
- Segurar o **Livro-Guia** e usar → abre o menu.
- Agachar + usar a **Varinha** → troca o modo de construção.
- Agachar + usar a **Bússola** → mostra coordenadas em vez de direção.
- Minerar um veio de 6+ blocos → chance de **Essência de Veio** (até 35%).
- Entrar no mundo após 20h → **presente diário** (2 Essências + 2 Tochas).

---

## 🧪 Receitas

<details>
<summary><b>Ver todas as receitas</b></summary>

### Itens
- **Picareta de Veios** — 2 diamantes + 1 esmeralda em D-E-D, com 2 gravetos embaixo.
- **Picareta Fundidora** — 3 bastões de blaze no topo + 2 gravetos.
- **Machado Lenhador** — padrão de machado com 3 esmeraldas + 2 gravetos.
- **Varinha do Construtor** — Esmeralda + Pó de Glowstone / Esmeralda + Graveto / Graveto.
- **Bússola do Explorador** — anel de ouro ao redor de uma bússola.
- **Tocha do Minerador** — carvão sobre uma tocha → 2 unidades.
- **Livro-Guia** — livro + esmeralda (sem forma).
- **Cristal Prismático** — 4 Essências de Veio em cruz + 1 diamante no centro.

### Blocos
- **Bloco de Veio** — anel 3×3 de Essências + Bloco de Diamante no centro.
- **Tijolos de Esmeralda** — 4 esmeraldas em 2×2 → 4 blocos.
- **Tijolos de Cristal** — 4 Cristais Prismáticos em 2×2 → 4 blocos.
- **Tijolos Musgosos** — Bloco de Musgo + Tijolos de Pedra em xadrez → 4 blocos.

</details>

---

## 💱 Comércio

As tabelas **`trading/economy_trades/tool_smith_trades.json`** e **`weapon_smith_trades.json`** substituem as dos ferreiros vanilla e liberam os itens do pack em troca de esmeraldas + materiais:

| Tier (XP do villager) | Item do pack adicionado |
|---|---|
| **0** (novato) | Picareta de Veios, Tocha do Minerador *(ferreiro)* · Varinha, Livro-Guia *(armeiro)* |
| **10** (aprendiz) | Machado Lenhador *(ferreiro)* |
| **70** (oficial) | Picareta Fundidora *(ferreiro)* |
| **150** (mestre) | Bússola do Explorador *(ferreiro)* |
| **250** (lenda) | Cristal Prismático — 14 esmeraldas + 1 Essência *(ferreiro)* / 10 + 1 *(armeiro)* |

Todas as trades **vanilla** dos dois vilões foram preservadas: os itens do pack entram como grupos extras em cada tier.

> As tabelas seguem o esquema vanilla (`tiers → groups → trades`) e **substituem** as originais: no Bedrock, basta colocar um arquivo com o mesmo nome e caminho do vanilla dentro do behavior pack para sobrescrevê-lo. As tabelas do pack incluem as trades originais do ferreiro/armeiro **mais** os itens do SP.
>
> ⚠️ Villagers **já existentes** no mundo mantêm as trades antigas — gere novos villagers (ou novos vilarejos) para ver as trades do pack.

---

## 🗂️ Estrutura do repositório

```
pack/
├── BP/                        # Behavior Pack (lógica, itens, blocos, loot)
│   ├── manifest.json
│   ├── items/                 # 9 itens customizados
│   ├── blocks/                # 4 blocos customizados
│   ├── recipes/               # 12 receitas
│   ├── loot_tables/           # sp_drops / sp_logs / sp_smelter
│   ├── functions/sp_kit.mcfunction
│   ├── trading/economy_trades/ # ferreiro e armeiro (esquema vanilla)
│   └── scripts/               # 14 módulos JS (main, ui, vein_miner, …)
└── RP/                        # Resource Pack (texturas, sons, textos)
    ├── manifest.json
    ├── textures/              # ícones de itens + texturas de blocos
    ├── textures/item_texture.json
    ├── textures/terrain_texture.json
    ├── textures/flipbook_textures.json   # animações enxutas (otimização)
    ├── blocks.json
    ├── particles/
    └── texts/                 # pt_BR.lang / en_US.lang
tools/
├── gen_assets.py              # gerador de pixel art (sem dependências externas de arte)
├── validate.py                # validador estrutural do pack
├── build.sh                   # empacota o .mcaddon
└── sim/                       # simulador de runtime (mock da API + smoke tests)
dist/
└── SP-Survival-Plus.mcaddon   # artefato pronto para importar (versionado)
```

---

## 🛠️ Desenvolvimento

```bash
npm install          # typescript + typings oficiais (@minecraft/server 1.12.0)

npm run assets       # gera/atualiza texturas (pixel art procedural)
npm run validate     # manifests, itens, blocos, receitas, loot, trades, lang
npm run check        # typecheck dos scripts contra a API 1.12.0
npm run sim          # executa os scripts com um mock da API (smoke tests)
npm run build        # empacota dist/SP-Survival-Plus.mcaddon
npm run ci           # tudo acima, em sequência
```

### Testes

- **`npm run validate`** — validador estrutural (`tools/validate.py`): UUIDs, ícones,
  texturas de bloco, loot tables, receitas, tabelas de comércio, chaves de idioma e imports.
- **`npm run check`** — TypeScript em `checkJs` contra os `.d.ts` oficiais de
  `@minecraft/server` 1.12.0 e `@minecraft/server-ui` 1.2.0 (pega método/API inexistente).
- **`npm run sim`** — `tools/sim/run.mjs` roda os scripts reais contra um mock da API
  e valida o fluxo: menu, kit, veio, árvore, fundidora, varinha, bússola, tocha, cristal,
  welcome e presente diário. Não substitui teste em jogo, mas pega erros de lógica e de API.

> Os testes pegaram bugs reais: `player.id` (não existe em 1.12.0), `minecraft:icon`
> com `texture` em vez de `textures`, `custom_components` órfãos e regras de mundo inexistentes.

**Tipos e scripts:** o pack usa ES Modules com `@minecraft/server` **1.12.0** e `@minecraft/server-ui` **1.2.0**. `min_engine_version` está em **1.21.40** (itens usam `minecraft:rarity`, que exige format 1.21.30+, e os blocos usam o schema 1.21.40).

---

## 📜 Créditos e licença

- Texturas, scripts e receitas: **SP Modpack Team** (MIT).
- Minecraft é marca da Mojang/Microsoft. Este pack não é afiliado nem endossado pela Mojang.
- Ícones gerados proceduralmente por `tools/gen_assets.py` — sem assets de terceiros.

**Dúvidas ou bugs?** Abra uma *issue* no repositório.
