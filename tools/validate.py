#!/usr/bin/env python3
"""Validação estrutural do pack (JSON, manifest, referências, .lang)."""
import json, os, re, sys, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BP = os.path.join(ROOT, "pack", "BP")
RP = os.path.join(ROOT, "pack", "RP")
errors, warnings = [], []

def load(p):
    try:
        return json.load(open(p, encoding="utf-8"))
    except Exception as e:
        errors.append(f"JSON inválido: {p}: {e}")
        return None

def check_manifest(path, pack_type):
    m = load(path)
    if not m: return None
    for k in ("format_version","header","modules"):
        if k not in m: errors.append(f"{path}: faltando {k}")
    h = m.get("header", {})
    for k in ("name","description","uuid","version"):
        if k not in h: errors.append(f"{path}: header.{k} ausente")
    if not re.match(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$", str(h.get("uuid",""))):
        errors.append(f"{path}: uuid inválido")
    types = [mo.get("type") for mo in m.get("modules", [])]
    if pack_type == "BP" and "data" not in types: errors.append(f"{path}: módulo data ausente")
    if pack_type == "RP" and "resources" not in types: errors.append(f"{path}: módulo resources ausente")
    return m

bp = check_manifest(os.path.join(BP,"manifest.json"), "BP")
rp = check_manifest(os.path.join(RP,"manifest.json"), "RP")

# dependências cruzadas
bp_deps = {d.get("uuid") for d in (bp or {}).get("dependencies",[]) if "uuid" in d}
if rp and (rp["header"]["uuid"] not in bp_deps):
    errors.append("BP não depende do RP (uuid do RP ausente nas dependências)")

# itens: ids únicos e ícones existentes
texture_map = load(os.path.join(RP,"textures","item_texture.json")) or {"texture_data":{}}
tex_paths = set()
for k,v in texture_map.get("texture_data",{}).items():
    t = v.get("textures")
    if isinstance(t,str): tex_paths.add(k)
    elif isinstance(t,list):
        for x in t: tex_paths.add(x)

item_ids=set()
for p in glob.glob(os.path.join(BP,"items","*.json")):
    d=load(p)
    if not d: continue
    it=d.get("minecraft:item",{})
    ident=it.get("description",{}).get("identifier")
    if not ident: errors.append(f"{p}: identifier ausente"); continue
    if ident in item_ids: errors.append(f"{p}: identifier duplicado {ident}")
    item_ids.add(ident)
    # ícone
    icon = it.get("components",{}).get("minecraft:icon")
    if icon is None:
        warnings.append(f"{p}: sem minecraft:icon")
    else:
        key = icon if isinstance(icon,str) else icon.get("textures",{}).get("default")
        if key and key not in tex_paths:
            errors.append(f"{p}: textura '{key}' não existe em item_texture.json")

# blocos: loot e terrain texture
terrain = load(os.path.join(RP,"textures","terrain_texture.json")) or {"texture_data":{}}
blocksjson = load(os.path.join(RP,"blocks.json")) or {}
for p in glob.glob(os.path.join(BP,"blocks","*.json")):
    d=load(p)
    if not d: continue
    b=d.get("minecraft:block",{})
    comps=b.get("components",{})
    for mi in comps.get("minecraft:material_instances",{}).values():
        tex=mi.get("texture")
        if tex and tex not in terrain.get("texture_data",{}):
            errors.append(f"{p}: textura de terreno '{tex}' ausente")
    ident = b.get("description",{}).get("identifier","")
    if ident and ident not in blocksjson:
        warnings.append(f"{p}: {ident} não está em RP/blocks.json (som/partículas padrão)")
    loot=comps.get("minecraft:loot")
    if loot:
        lp=os.path.join(BP,loot)
        if not os.path.exists(lp): errors.append(f"{p}: loot table inexistente: {loot}")
    tags=comps.get("minecraft:tags")
    if tags is not None and not isinstance(tags,list):
        errors.append(f"{p}: minecraft:tags deve ser array")

# receitas: itens/resultados existem (vanilla e custom)
vanilla_items = set()
unknown_ok = set()
for p in glob.glob(os.path.join(BP,"recipes","*.json")):
    d=load(p)
    if not d: continue
    key=list(d.keys())[1] if len(d)>1 else None
    rec=d.get(key,{}) if key else {}
    res=rec.get("result",{})
    items=[res.get("item")] if isinstance(res,dict) else []
    def collect(o):
        if isinstance(o,dict):
            if "item" in o: items.append(o["item"])
            for v in o.values(): collect(v)
        elif isinstance(o,list):
            for v in o: collect(v)
    collect(rec.get("key",{})); collect(rec.get("ingredients",[]))
    for it in items:
        if not it: continue
        if it.startswith("sp:") and it not in item_ids and not os.path.exists(os.path.join(BP,"blocks",it.split(":")[1]+".json")):
            if it not in ("sp:vein_pickaxe","sp:smelter_pickaxe","sp:lumber_axe","sp:builder_wand","sp:explorer_compass","sp:miner_torch","sp:guide_book","sp:prism_crystal","sp:vein_block","sp:vein_essence"):
                errors.append(f"{p}: item custom desconhecido {it}")

# lang: chaves de item presentes
lang_pt = open(os.path.join(RP,"texts","pt_BR.lang"),encoding="utf-8").read()
lang_en = open(os.path.join(RP,"texts","en_US.lang"),encoding="utf-8").read()
for ident in item_ids:
    key = f"item.{ident}="
    if key not in lang_pt: errors.append(f"pt_BR.lang: falta {key}")
    if key not in lang_en: errors.append(f"en_US.lang: falta {key}")

# scripts: imports relativos existem
for p in glob.glob(os.path.join(BP,"scripts","*.js")):
    src=open(p,encoding="utf-8").read()
    for m in re.finditer(r'from\s+"(\./[^"]+)"', src):
        tgt=os.path.join(os.path.dirname(p), m.group(1))
        if not os.path.exists(tgt): errors.append(f"{p}: import inexistente {m.group(1)}")

# manifest entry
if bp:
    entries=[mo.get("entry") for mo in bp["modules"] if mo.get("type")=="script"]
    for e in entries:
        if e and not os.path.exists(os.path.join(BP,e)):
            errors.append(f"entry de script não existe: {e}")

print(f"Itens: {len(item_ids)}")
print(f"Erros: {len(errors)}")
for e in errors: print("  ✗", e)
print(f"Avisos: {len(warnings)}")
for w in warnings[:10]: print("  !", w)
sys.exit(1 if errors else 0)
