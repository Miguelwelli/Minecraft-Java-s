#!/usr/bin/env python3
"""
Gerador de assets gráficos do SP Modpack (Survival Plus) — arte 100% original.

Cria:
  - Ícones 16x16 dos itens customizados -> pack/RP/textures/items/*.png
  - Ícone do pack 256x256               -> pack/BP/pack_icon.png e pack/RP/pack_icon.png
  - Folha de contato para revisão       -> tools/preview.png (não vai para o jogo)

Requer Pillow: pip install pillow
Uso:           python3 tools/gen_assets.py
"""
from PIL import Image, ImageDraw
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RP_ITEMS = os.path.join(ROOT, "pack", "RP", "textures", "items")
BP_DIR = os.path.join(ROOT, "pack", "BP")
RP_DIR = os.path.join(ROOT, "pack", "RP")
TOOLS = os.path.join(ROOT, "tools")

C = {
    "k": (24, 22, 30, 255),
    "w": (8, 8, 12, 255),
    "h": (139, 90, 43, 255),
    "H": (184, 124, 66, 255),
    "u": (92, 58, 30, 255),
    "i": (201, 209, 217, 255),
    "I": (255, 255, 255, 240),
    "j": (107, 114, 128, 255),
    "t": (74, 237, 217, 255),
    "T": (176, 255, 246, 255),
    "v": (27, 143, 131, 255),
    "V": (12, 82, 76, 255),
    "e": (23, 221, 98, 255),
    "E": (150, 255, 189, 255),
    "f": (14, 122, 58, 255),
    "F": (7, 70, 33, 255),
    "o": (255, 158, 51, 255),
    "O": (255, 226, 140, 255),
    "r": (219, 68, 55, 255),
    "R": (120, 32, 30, 255),
    "y": (255, 210, 74, 255),
    "Y": (255, 240, 170, 255),
    "z": (184, 134, 11, 255),
    "Z": (110, 78, 8, 255),
    "p": (122, 80, 200, 255),
    "P": (170, 130, 245, 255),
    "q": (70, 42, 122, 255),
    "Q": (45, 24, 80, 255),
    "n": (236, 232, 220, 255),
    "N": (255, 255, 255, 255),
    "m": (176, 172, 160, 255),
    "b": (64, 140, 255, 255),
    "B": (140, 195, 255, 255),
    "c": (28, 70, 150, 255),
    "C": (15, 40, 90, 255),
    "s": (140, 140, 150, 255),
    "S": (196, 196, 206, 255),
}

PICKAXE_HEAD = [
    "................",
    "................",
    "......TTTT......",
    "....TtTtttTtt...",
    "...Ttttttttttt..",
    "....tt....kTtt..",
    "..........kHuk..",
    ".........kHuk...",
    "........kHuk....",
    ".......kHuk.....",
    "......kHuk......",
    ".....kHuk.......",
    "....kHuk........",
    "...kkHuk........",
    "....kkk.........",
    "................",
]

ART = {
    "sp_vein_pickaxe": (PICKAXE_HEAD, "#0c524c"),
    "sp_smelter_pickaxe": ([r.replace("T", "O").replace("t", "r") for r in PICKAXE_HEAD], "#5c1408"),
    "sp_lumber_axe": ([
        "................",
        "................",
        "......kkkkk.....",
        "....kkEEeeek....",
        "...kEEeeeeefk...",
        "...keeeeeeefk...",
        "...keeeeeffk....",
        "...keeefffkk....",
        "....kffkkHuk....",
        "......kHHuk.....",
        "......kHuk......",
        ".....kHuk.......",
        ".....kHuk.......",
        "....kHuk........",
        "...kkHukk.......",
        "....kkk.........",
    ], "#074621"),
    "sp_builder_wand": ([
        "................",
        "..........kk....",
        ".........kYYk...",
        "........kYyyYk..",
        ".........kYYk...",
        "........kHuk....",
        ".......kHuk.....",
        "......kHuk......",
        ".....kHuk.......",
        "....kHuk........",
        "...kHuk.........",
        "..kHeHk.........",
        "..kekk..........",
        "...k............",
        "................",
        "................",
    ], "#6e4e08"),
    "sp_explorer_compass": ([
        "................",
        ".....kkkkkk.....",
        "....kyyyZyyk....",
        "...kyNyyyyNyk...",
        "..kyyyyrryyyyk..",
        "..kyyyrrrryyyk..",
        ".kyyyyrNNryyyyk.",
        ".kyyyyrNNryyyZk.",
        ".kyyyyrNNryyyZk.",
        "..kyyyrNNryyyk..",
        "..kyNyrrryyNyk..",
        "...kyyyyyyyk....",
        "....kyyyyyk.....",
        ".....kkkkkk.....",
        "................",
        "................",
    ], "#6e4e08"),
    "sp_miner_torch": ([
        "................",
        "......OO........",
        ".....OyYO.......",
        "....kOrYOk......",
        "....krRRrk......",
        ".....kkkk.......",
        ".....kHuk.......",
        ".....kHuk.......",
        ".....kHuk.......",
        ".....kHuk.......",
        ".....kHuk.......",
        "....kkHukk......",
        "................",
        "................",
        "................",
        "................",
    ], "#5c1408"),
    "sp_guide_book": ([
        "................",
        "..kkkkkkkkkkkk..",
        "..kPPPPPPPPPPk..",
        "..kPqqqqqqqqPk..",
        "..kPqqYYYYqqPk..",
        "..kPqqYNNYqqPk..",
        "..kPqqYNNYqqPk..",
        "..kPqqYNNYqqPk..",
        "..kPqqYYYYqqPk..",
        "..kPqqqqqqqqPk..",
        "..kPPPPPPPPPPk..",
        "..knNNNNNNNNmk..",
        "..kmnnnnnnnnmk..",
        "..kkkkkkkkkkkk..",
        "................",
        "................",
    ], "#2d1850"),
    "sp_vein_essence": ([
        "................",
        "......kkk.......",
        ".....kijik......",
        ".....kSSSk......",
        "....kkjjjkk.....",
        "....kjtttjk.....",
        "...kjTtttTjk....",
        "...kjtTTTtjk....",
        "...kjtTtTtjk....",
        "...kjttTttjk....",
        "....kjtttjk.....",
        "....kkjjjkk.....",
        ".....kkkkk......",
        "................",
        "................",
        "................",
    ], "#0c524c"),
    "sp_prism_crystal": ([
        "................",
        ".......kk.......",
        "......kTTk......",
        ".....kTttTk.....",
        "....kTttttTk....",
        "...kTttvvttTk...",
        "...kttvvvvttk...",
        "...kTtttvvttTk...".ljust(16, "."),
        "....kTttttTk....",
        ".....kTttTk.....",
        "......kTTk......",
        ".......kk.......",
        "................",
        "................",
        "................",
        "................",
    ], "#1b8f83"),
    "sp_vein_block": ([
        "kkkkkkkkkkkkkkkk",
        "kTTttttttttttTTk",
        "kTtttttTTtttttTk",
        "kttkkttTTttkkktk",
        "kttkTTttttTTktkk",
        "kttttTTttTTtttk k".replace(" ",""),
        "ktttTTttttTTttk",
        "kTTttttTTttttTk",
        "kTtttttTTttttTk",
        "kttkktttttkkktk",
        "kttkTTtttTTktkk",
        "kttttTTtTTtttk k".replace(" ",""),
        "kttttttttttttk k".replace(" ",""),
        "kTTttttttttTTk k".replace(" ",""),
        "kTTttttttttTTk k".replace(" ",""),
        "kkkkkkkkkkkkkkkk",
    ], "#0c524c"),
    "sp_emerald_bricks": ([
        "kkkkkkkkkkkkkkkk",
        "kEEeeekEEeeekEEk",
        "keeeeekeeeeekeee".ljust(16, "k")[:16],
        "keeeefkeeeefkeee".ljust(16, "k")[:16],
        "kffffkfffffkffff".ljust(16, "k")[:16],
        "kkkkkkkkkkkkkkkk",
        "kEEeeekEEeeekEEk",
        "keeeeekeeeeekeee".ljust(16, "k")[:16],
        "keeeefkeeeefkeee".ljust(16, "k")[:16],
        "kffffkfffffkffff".ljust(16, "k")[:16],
        "kkkkkkkkkkkkkkkk",
        "kEEeeekEEeeekEEk",
        "keeeeekeeeeekeee".ljust(16, "k")[:16],
        "keeeefkeeeefkeee".ljust(16, "k")[:16],
        "kffffkfffffkffff".ljust(16, "k")[:16],
        "kkkkkkkkkkkkkkkk",
    ], "#074621"),
    "sp_crystal_bricks": ([
        "kkkkkkkkkkkkkkkk",
        "kTTtttkTTtttkTTk",
        "kttvttkttvttkttk",
        "ktttvtttttvttttk".ljust(16, "k")[:16],
        "kvvvvkvvvvvkvvvk".ljust(16, "k")[:16],
        "kkkkkkkkkkkkkkkk",
        "kTTtttkTTtttkTTk",
        "kttvttkttvttkttk",
        "ktttvtttttvttttk".ljust(16, "k")[:16],
        "kvvvvkvvvvvkvvvk".ljust(16, "k")[:16],
        "kkkkkkkkkkkkkkkk",
        "kTTtttkTTtttkTTk",
        "kttvttkttvttkttk",
        "ktttvtttttvttttk".ljust(16, "k")[:16],
        "kvvvvkvvvvvkvvvk".ljust(16, "k")[:16],
        "kkkkkkkkkkkkkkkk",
    ], "#0c524c"),
    "sp_moss_bricks": ([
        "kkkkkkkkkkkkkkkk",
        "kssSSkssssSkssSk",
        "kSsfsSkSSfsSkSsk".ljust(16, "k")[:16],
        "kssssskssssskssk",
        "ksfffsksffffsksk".ljust(16, "k")[:16],
        "kkkkkkkkkkkkkkkk",
        "kssSSkssssSkssSk",
        "kSsfsSkSSfsSkSsk".ljust(16, "k")[:16],
        "kssssskssssskssk",
        "ksfffsksffffsksk".ljust(16, "k")[:16],
        "kkkkkkkkkkkkkkkk",
        "kssSSkssssSkssSk",
        "kSsfsSkSSfsSkSsk".ljust(16, "k")[:16],
        "kssssskssssskssk",
        "ksfffsksffffsksk".ljust(16, "k")[:16],
        "kkkkkkkkkkkkkkkk",
    ], "#2f4a2f"),
}


def hexc(h, a=255):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def clean(rows):
    return [r[:16].ljust(16, ".") for r in rows]


def render_art(name, rows, outline):
    outline = hexc(outline) if isinstance(outline, str) else outline
    rows = clean(rows)
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    px = img.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch in (".", " "):
                continue
            px[x, y] = C[ch]
    base = img.copy()
    src = base.load()
    out = img.load()
    for y in range(16):
        for x in range(16):
            if src[x, y][3] != 0:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < 16 and 0 <= ny < 16 and src[nx, ny][3] != 0:
                    out[x, y] = outline
                    break
    return img


def pack_icon(size=256):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    top, bottom = (14, 30, 44), (6, 10, 18)
    for y in range(size):
        t = y / (size - 1)
        c = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        d.line([(0, y), (size, y)], fill=c + (255,))
    d.rectangle([7, 7, size - 8, size - 8], outline=(23, 221, 98, 255), width=3)
    d.rectangle([14, 14, size - 15, size - 15], outline=(23, 221, 98, 70), width=2)
    cx, cy = size // 2, size // 2
    r = 82
    d.polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)],
              fill=(10, 30, 26, 255), outline=(23, 221, 98, 255))
    d.polygon([(cx, cy - r + 13), (cx + r - 13, cy), (cx, cy + r - 13), (cx - r + 13, cy)],
              outline=(74, 237, 217, 150))
    pick = render_art("icon_pick", PICKAXE_HEAD, "#0c524c").resize((120, 120), Image.NEAREST)
    torch = render_art("icon_torch", ART["sp_miner_torch"][0], "#5c1408").resize((96, 96), Image.NEAREST)
    img.alpha_composite(pick, (cx - 88, cy - 46))
    img.alpha_composite(torch, (cx + 8, cy - 60))
    for (sx, sy, sr, col) in [(48, 52, 3, (255, 210, 74, 255)), (208, 58, 2, (74, 237, 217, 255)),
                              (210, 198, 3, (255, 210, 74, 255)), (44, 200, 2, (23, 221, 98, 255))]:
        d.rectangle([sx - sr, sy - sr, sx + sr, sy + sr], fill=col)
    d.rectangle([cx - 68, size - 38, cx - 26, size - 31], fill=(74, 237, 217, 255))
    d.rectangle([cx - 18, size - 38, cx + 24, size - 31], fill=(23, 221, 98, 255))
    d.rectangle([cx + 32, size - 38, cx + 74, size - 31], fill=(255, 210, 74, 255))
    return img


def main():
    os.makedirs(RP_ITEMS, exist_ok=True)
    os.makedirs(TOOLS, exist_ok=True)
    rendered = {}
    blocks_dir = os.path.join(ROOT, "pack", "RP", "textures", "blocks")
    os.makedirs(blocks_dir, exist_ok=True)
    for name, (rows, outline) in ART.items():
        img = render_art(name, rows, outline)
        rendered[name] = img
        if name.endswith("_block") or name.endswith("_bricks"):
            img.save(os.path.join(blocks_dir, name + ".png"))
        else:
            img.save(os.path.join(RP_ITEMS, name + ".png"))
    icon = pack_icon()
    icon.save(os.path.join(BP_DIR, "pack_icon.png"))
    icon.save(os.path.join(RP_DIR, "pack_icon.png"))

    scale, pad, cols = 6, 12, 4
    names = list(rendered.keys())
    rows_n = (len(names) + cols - 1) // cols
    cell = 16 * scale + pad * 2
    sheet = Image.new("RGBA", (cols * cell, rows_n * cell), (24, 27, 33, 255))
    for i, name in enumerate(names):
        x = (i % cols) * cell + pad
        y = (i // cols) * cell + pad
        sheet.alpha_composite(rendered[name].resize((16 * scale, 16 * scale), Image.NEAREST), (x, y))
    sheet.save(os.path.join(TOOLS, "preview.png"))
    gen_bricks()
    print("OK: %d itens + ícone do pack + preview" % len(rendered))


# --- blocos decorativos (tijolos) ---
DECOR_BRICKS = {
    "sp_emerald_bricks": [  # tijolos de esmeralda
        "kkkkkkkkkkkkkkkk",
        "kEEeeekEEeeekEEk",
        "keeeeekeeeeekeee",
        "keeeefkeeeefkeee",
        "kffffkfffffkffff",
        "kkkkkkkkkkkkkkkk",
        "kEEeeekEEeeekEEk",
        "keeeeekeeeeekeee",
        "keeeefkeeeefkeee",
        "kffffkfffffkffff",
        "kkkkkkkkkkkkkkkk",
        "kEEeeekEEeeekEEk",
        "keeeeekeeeeekeee",
        "keeeefkeeeefkeee",
        "kffffkfffffkffff",
        "kkkkkkkkkkkkkkkk",
    ],
    "sp_crystal_bricks": [
        "kkkkkkkkkkkkkkkk",
        "kTTtttkTTtttkTTk",
        "kttvttkttvttkttk",
        "ktttvtttttvttttk",
        "kvvvvkvvvvvkvvvk",
        "kkkkkkkkkkkkkkkk",
        "kTTtttkTTtttkTTk",
        "kttvttkttvttkttk",
        "ktttvtttttvttttk",
        "kvvvvkvvvvvkvvvk",
        "kkkkkkkkkkkkkkkk",
        "kTTtttkTTtttkTTk",
        "kttvttkttvttkttk",
        "ktttvtttttvttttk",
        "kvvvvkvvvvvkvvvk",
        "kkkkkkkkkkkkkkkk",
    ],
    "sp_moss_bricks": [
        "kkkkkkkkkkkkkkkk",
        "kssSSkssssSkssSk",
        "kSsfsSkSSfsSkSsk",
        "kssssskssssskssk",
        "ksfffsksffffsksk",
        "kkkkkkkkkkkkkkkk",
        "kssSSkssssSkssSk",
        "kSsfsSkSSfsSkSsk",
        "kssssskssssskssk",
        "ksfffsksffffsksk",
        "kkkkkkkkkkkkkkkk",
        "kssSSkssssSkssSk",
        "kSsfsSkSSfsSkSsk",
        "kssssskssssskssk",
        "ksfffsksffffsksk",
        "kkkkkkkkkkkkkkkk",
    ],
}

def gen_bricks():
    blocks_dir = os.path.join(ROOT, "pack", "RP", "textures", "blocks")
    os.makedirs(blocks_dir, exist_ok=True)
    for name, rows in DECOR_BRICKS.items():
        img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        px = img.load()
        for y, row in enumerate(rows):
            for x, ch in enumerate(row):
                if ch in (".", " "):
                    continue
                px[x, y] = C[ch]
        img.save(os.path.join(blocks_dir, name + ".png"))
        print("bloco:", name)


if __name__ == "__main__":
    main()

