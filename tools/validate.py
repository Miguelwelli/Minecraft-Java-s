#!/usr/bin/env python3
"""Validação estrutural do pack SP Survival Plus.

Checa: manifests/UUIDs, ícones e texturas de bloco, loot tables,
receitas (itens e blocos), tabelas de comércio, chaves de idioma
e imports/entry dos scripts.
"""
import json, os, re, sys, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BP = os.path.join(ROOT, "pack", "BP")
RP = os.path.join(ROOT, "pack", "RP")
errors, warnings = [], []

NS_SAFE = ("minecraft:", "sp:")


def load(p):
    try:
        return json.load(open(p, encoding="utf-8"))
    except Exception as e:
        errors.append(f"JSON inválido: {os.path.relpath(p, ROOT)}: {e}")
        return None


def check_manifest(path, pack_type):
    m = load(path)
    if not m:
        return None
    for k in ("format_version", "header", "modules"):
        if k not in m:
            errors.append(f"{path}: faltando {k}")
    h = m.get("header", {})
    for k in ("name", "description", "uuid", "version"):
        if k not in h:
            errors.append(f"{path}: header.{k} ausente")
    if not re.match(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$", str(h.get("uuid", ""))):
        errors.append(f"{path}: uuid inválido")
    types = [mo.get("type") for mo in m.get("modules", [])]
    if pack_type == "BP" and "data" not in types:
        errors.append(f"{path}: módulo data ausente")
    if pack_type == "RP" and "resources" not in types:
        errors.append(f"{path}: módulo resources ausente")
    return m


bp = check_manifest(os.path.join(BP, "manifest.json"), "BP")
rp = check_manifest(os.path.join(RP, "manifest.json"), "RP")

# ---------- dependências cruzadas ----------
bp_deps = {d.get("uuid") for d in (bp or {}).get("dependencies", []) if "uuid" in d}
if rp and (rp["header"]["uuid"] not in bp_deps):
    errors.append("BP não depende do RP (uuid do RP ausente nas dependências)")
# dependências de script stable vs beta
if bp:
    for dep in bp.get("dependencies", []):
        name = dep.get("module_name")
        ver = str(dep.get("version", ""))
        if name and name.startswith("@minecraft/") and ver.endswith("-beta"):
            warnings.append(
                f"BP depende de {name} {ver} (beta): o mundo precisa do experimento 'Beta APIs'. "
                "Prefira a versão estável equivalente."
            )

if rp and bp:
    for dep in bp.get("dependencies", []):
        if dep.get("uuid") == rp["header"]["uuid"]:
            if list(dep.get("version", [])) != list(rp["header"]["version"]):
                errors.append(
                    f"dependência do RP no BP está em {dep.get('version')}, "
                    f"mas o RP está em {rp['header']['version']} (o jogo rejeita a dependência)"
                )

# ---------- itens ----------
texture_map = load(os.path.join(RP, "textures", "item_texture.json")) or {"texture_data": {}}
tex_keys = set(texture_map.get("texture_data", {}))

item_ids = set()
for p in glob.glob(os.path.join(BP, "items", "*.json")):
    d = load(p)
    if not d:
        continue
    it = d.get("minecraft:item", {})
    ident = it.get("description", {}).get("identifier")
    if not ident:
        errors.append(f"{os.path.relpath(p, ROOT)}: identifier ausente")
        continue
    if ident in item_ids:
        errors.append(f"{os.path.relpath(p, ROOT)}: identifier duplicado {ident}")
    item_ids.add(ident)

    fmt = str(d.get("format_version", ""))
    if fmt and tuple(int(x) for x in fmt.split(".") if x.isdigit()) < (1, 21, 30):
        components = it.get("components", {})
        if "minecraft:rarity" in components:
            errors.append(f"{os.path.relpath(p, ROOT)}: minecraft:rarity exige format_version >= 1.21.30 (é {fmt})")

    cc = it.get("components", {}).get("minecraft:custom_components")
    if cc:
        errors.append(
            f"{os.path.relpath(p, ROOT)}: declara custom_components {cc} mas nenhum módulo "
            "registra esse componente — remova a declaração"
        )

    icon = it.get("components", {}).get("minecraft:icon")
    if icon is None:
        warnings.append(f"{os.path.relpath(p, ROOT)}: sem minecraft:icon")
    elif isinstance(icon, str):
        if icon not in tex_keys:
            errors.append(f"{os.path.relpath(p, ROOT)}: textura '{icon}' não existe em item_texture.json")
    else:
        # schema 1.20.60+: objeto usa a chave "textures" (plural), não "texture"
        if "texture" in icon:
            errors.append(f"{os.path.relpath(p, ROOT)}: minecraft:icon deve usar 'textures' (plural), não 'texture'")
            key = icon.get("texture")
        else:
            key = (icon.get("textures") or {}).get("default")
        if key and key not in tex_keys:
            errors.append(f"{os.path.relpath(p, ROOT)}: textura '{key}' não existe em item_texture.json")

# ---------- tags de ferramenta (padrão canônico do Bedrock) ----------
VALID_TIERS = {
    "minecraft:wooden_tier", "minecraft:stone_tier", "minecraft:copper_tier",
    "minecraft:iron_tier", "minecraft:golden_tier", "minecraft:diamond_tier",
    "minecraft:netherite_tier", "minecraft:leather_tier", "minecraft:chainmail_tier",
}
TOOL_KINDS = {
    "minecraft:is_pickaxe": "pickaxe",
    "minecraft:is_axe": "axe",
    "minecraft:is_shovel": "shovel",
    "minecraft:is_hoe": "hoe",
    "minecraft:is_sword": "sword",
}
for p in glob.glob(os.path.join(BP, "items", "*.json")):
    d = load(p)
    if not d:
        continue
    rel = os.path.relpath(p, ROOT)
    comps = d.get("minecraft:item", {}).get("components", {})
    tags_comp = comps.get("minecraft:tags")
    if tags_comp is None:
        continue
    if not isinstance(tags_comp, dict) or not isinstance(tags_comp.get("tags"), list):
        errors.append(f"{rel}: minecraft:tags de ITEM deve ser um objeto com chave 'tags'")
        continue
    tags = tags_comp["tags"]
    kinds = [t for t in tags if t in TOOL_KINDS]
    if kinds:
        if "minecraft:is_tool" not in tags:
            errors.append(
                f"{rel}: ferramenta com {kinds} precisa também de 'minecraft:is_tool' "
                "(sem isso o item não é tratado como ferramenta)"
            )
        if not any(t in VALID_TIERS for t in tags):
            errors.append(
                f"{rel}: ferramenta sem tag de tier válida "
                f"(ex.: minecraft:diamond_tier); veja {sorted(VALID_TIERS)[:3]}…"
            )
    for t in tags:
        if t.endswith("_tier") and t not in VALID_TIERS:
            errors.append(f"{rel}: tag de tier desconhecida '{t}'")

# ---------- blocos ----------
terrain = load(os.path.join(RP, "textures", "terrain_texture.json")) or {"texture_data": {}}
blocksjson = load(os.path.join(RP, "blocks.json")) or {}
block_ids = set()

for p in glob.glob(os.path.join(BP, "blocks", "*.json")):
    d = load(p)
    if not d:
        continue
    b = d.get("minecraft:block", {})
    comps = b.get("components", {})
    rel = os.path.relpath(p, ROOT)

    for mi in comps.get("minecraft:material_instances", {}).values():
        tex = mi.get("texture")
        if tex and tex not in terrain.get("texture_data", {}):
            errors.append(f"{rel}: textura de terreno '{tex}' ausente")

    ident = b.get("description", {}).get("identifier", "")
    if ident:
        block_ids.add(ident)
    if ident and ident not in blocksjson:
        warnings.append(f"{rel}: {ident} não está em RP/blocks.json (som/partículas padrão)")

    loot = comps.get("minecraft:loot")
    if loot:
        if not os.path.exists(os.path.join(BP, loot)):
            errors.append(f"{rel}: loot table inexistente: {loot}")

    tags = comps.get("minecraft:tags")
    if tags is not None:
        warnings.append(
            f"{rel}: minecraft:tags não existe no schema de blocos 1.21.40 "
            "(só em versões mais novas); remova ou suba o format_version"
        )

    if "minecraft:destructible_by_mining" in comps:
        dbm = comps["minecraft:destructible_by_mining"]
        # 1.21.40 usa seconds_to_destroy; base_time_to_destroy só existe a partir de 1.26.70.
        if "base_time_to_destroy" in dbm:
            warnings.append(
                f"{rel}: base_time_to_destroy só é aceito em format_version >= 1.26.70; "
                "para 1.21.x use seconds_to_destroy"
            )
        if "seconds_to_destroy" not in dbm and "base_time_to_destroy" not in dbm:
            warnings.append(f"{rel}: destructible_by_mining sem tempo de quebra")

# ---------- receitas ----------
known_custom = item_ids | block_ids
for p in glob.glob(os.path.join(BP, "recipes", "*.json")):
    d = load(p)
    if not d:
        continue
    rec = next((v for k, v in d.items() if k.startswith("minecraft:recipe_")), {})
    if not rec:
        errors.append(f"{os.path.relpath(p, ROOT)}: nenhuma chave minecraft:recipe_*")
        continue

    refs = []

    def collect(o):
        if isinstance(o, dict):
            if "item" in o:
                refs.append(o["item"])
            for v in o.values():
                collect(v)
        elif isinstance(o, list):
            for v in o:
                collect(v)

    collect(rec.get("key", {}))
    collect(rec.get("ingredients", []))
    collect(rec.get("result", {}))
    if isinstance(rec.get("result"), list):
        collect(rec["result"])

    for it in refs:
        if not it:
            continue
        if not it.startswith(NS_SAFE):
            errors.append(f"{os.path.relpath(p, ROOT)}: item sem namespace válido: {it}")
        elif it.startswith("sp:") and it not in known_custom:
            errors.append(f"{os.path.relpath(p, ROOT)}: item/bloco custom desconhecido {it}")

# ---------- tabelas de comércio ----------
tdir = os.path.join(BP, "trading", "economy_trades")
if os.path.isdir(tdir):
    for p in glob.glob(os.path.join(tdir, "*.json")):
        d = load(p)
        if not d:
            continue
        rel = os.path.relpath(p, ROOT)
        tiers = d.get("tiers")
        if not isinstance(tiers, list) or not tiers:
            errors.append(f"{rel}: 'tiers' deve ser uma lista não vazia")
            continue
        for tier in tiers:
            groups = tier.get("groups")
            if not isinstance(groups, list):
                errors.append(f"{rel}: tier sem 'groups'")
                continue
            for group in groups:
                for trade in group.get("trades", []):
                    if not trade.get("wants") or not trade.get("gives"):
                        errors.append(f"{rel}: trade sem wants/gives")
                    for side in ("wants", "gives"):
                        for entry in trade.get(side, []):
                            item = str(entry.get("item", ""))
                            if not item.startswith(NS_SAFE):
                                errors.append(f"{rel}: {side} com item inválido '{item}'")
                            elif item.startswith("sp:") and item not in known_custom:
                                errors.append(f"{rel}: {side} referencia item desconhecido '{item}'")

# ---------- loot tables: JSON válido e type válido ----------
for p in glob.glob(os.path.join(BP, "loot_tables", "**", "*.json"), recursive=True):
    d = load(p)
    if not d:
        continue
    if "pools" not in d and "entries" not in d:
        warnings.append(f"{os.path.relpath(p, ROOT)}: sem pools/entries")

# ---------- texturas e partículas ----------
for label, json_name in (("item", "item_texture.json"), ("terreno", "terrain_texture.json")):
    data = load(os.path.join(RP, "textures", json_name)) or {"texture_data": {}}
    for key, entry in data.get("texture_data", {}).items():
        tex = entry.get("textures") if isinstance(entry, dict) else None
        if isinstance(tex, str) and not os.path.exists(os.path.join(RP, tex + ".png")):
            errors.append(f"{json_name}: {key} aponta para textura ausente ({tex}.png)")

# flipbook: valida estrutura (vanilla resolve os tiles)
flip_path = os.path.join(RP, "textures", "flipbook_textures.json")
if os.path.exists(flip_path):
    flip = load(flip_path)
    if flip is not None:
        if not isinstance(flip, list):
            errors.append("flipbook_textures.json: deve ser uma lista")
        else:
            for i, entry in enumerate(flip):
                if not isinstance(entry, dict):
                    errors.append(f"flipbook_textures.json[{i}]: entrada inválida")
                    continue
                for key in ("flipbook_texture", "atlas_tile", "frames"):
                    if key not in entry:
                        errors.append(f"flipbook_textures.json[{i}]: falta {key}")
                frames = entry.get("frames")
                if isinstance(frames, list) and frames and not all(isinstance(n, int) for n in frames):
                    errors.append(f"flipbook_textures.json[{i}]: 'frames' deve ser lista de inteiros")

pdir = os.path.join(RP, "particles")
declared_particles = set()
if os.path.isdir(pdir):
    for p in glob.glob(os.path.join(pdir, "*.json")):
        d = load(p) or {}
        ident = d.get("particle_effect", {}).get("description", {}).get("identifier")
        if ident:
            declared_particles.add(ident)

used_particles = set()
for p in glob.glob(os.path.join(BP, "scripts", "*.js")):
    src = open(p, encoding="utf-8").read()
    used_particles.update(re.findall(r'spawnParticle\(\s*"([^"]+)"', src))
    used_particles.update(re.findall(r'particle\([^,]+,\s*"([^"]+)"', src))

for pid in used_particles:
    if pid.startswith("minecraft:"):
        continue
    if pid not in declared_particles:
        errors.append(f"partícula '{pid}' usada nos scripts mas não declarada em RP/particles")

# ---------- idioma ----------
lang_pt = open(os.path.join(RP, "texts", "pt_BR.lang"), encoding="utf-8").read()
lang_en = open(os.path.join(RP, "texts", "en_US.lang"), encoding="utf-8").read()

for ident in item_ids:
    key = f"item.{ident}="
    if key not in lang_pt:
        errors.append(f"pt_BR.lang: falta {key}")
    if key not in lang_en:
        errors.append(f"en_US.lang: falta {key}")

for ident in block_ids:
    short = ident.split(":")[1]
    key = f"tile.{ident}.name.name="
    if key not in lang_pt:
        errors.append(f"pt_BR.lang: falta {key}")
    if key not in lang_en:
        errors.append(f"en_US.lang: falta {key}")

# ---------- scripts ----------
for p in glob.glob(os.path.join(BP, "scripts", "*.js")):
    src = open(p, encoding="utf-8").read()
    rel = os.path.relpath(p, ROOT)
    for m in re.finditer(r'from\s+"(\./[^"]+)"', src):
        if not os.path.exists(os.path.join(os.path.dirname(p), m.group(1))):
            errors.append(f"{rel}: import inexistente {m.group(1)}")
    for m in re.finditer(r'loot spawn [^`]*loot "(sp_[a-z_]+)/', src):
        if "/" in m.group(1) or "\n" in m.group(1):
            errors.append(f"{rel}: caminho de loot inválido {m.group(1)}")

loot_names = set()
for p in glob.glob(os.path.join(BP, "loot_tables", "**", "*.json"), recursive=True):
    rel = os.path.relpath(p, os.path.join(BP, "loot_tables"))[:-5].replace(os.sep, "/")
    loot_names.add(rel)
for p in glob.glob(os.path.join(BP, "scripts", "*.js")):
    src = open(p, encoding="utf-8").read()
    rel = os.path.relpath(p, ROOT)
    for m in re.finditer(r'loot "(sp_[a-z_]+)/([a-z_]+)\\"', src):
        expected = f"{m.group(1)}/{m.group(2)}"
        if expected not in loot_names:
            errors.append(f"{rel}: loot table inexistente '{expected}'")
    for m in re.finditer(r'loot "(sp_[a-z_]+)/(\$\{[a-z_]+\})', src):
        prefix = m.group(1)
        if not any(n.startswith(prefix + "/") for n in loot_names):
            errors.append(f"{rel}: diretório de loot inexistente '{prefix}'")

if bp:
    for mo in bp["modules"]:
        if mo.get("type") == "script":
            e = mo.get("entry")
            if e and not os.path.exists(os.path.join(BP, e)):
                errors.append(f"entry de script não existe: {e}")

# ---------- saída ----------
print(f"Itens: {len(item_ids)}")
print(f"Blocos: {len(block_ids)}")
print(f"Receitas: {len(glob.glob(os.path.join(BP, 'recipes', '*.json')))}")
print(f"Loot tables: {len(loot_names)}")
print(f"Erros: {len(errors)}")
for e in errors:
    print("  ✗", e)
print(f"Avisos: {len(warnings)}")
for w in warnings[:10]:
    print("  !", w)
sys.exit(1 if errors else 0)
