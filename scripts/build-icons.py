"""
Gera um Font Awesome só com os ícones que o site usa.

Lê as classes `fa-*` do HTML e do JS, recorta as fontes originais
(vendor/fontawesome/*.ttf) e escreve:
  - assets/fonts/fa-{brands,regular,solid}.woff2
  - assets/css/icons.css (@font-face + uma regra por ícone)

Rode de novo sempre que usar um ícone novo:
  python scripts/build-icons.py
Precisa de: pip install fonttools brotli
"""

import re
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
VENDOR = ROOT / "vendor" / "fontawesome"
FONTS_OUT = ROOT / "assets" / "fonts"
CSS_OUT = ROOT / "assets" / "css" / "icons.css"

SOURCES = [ROOT / "index.html", *ROOT.glob("projetos/**/*.html"), *ROOT.glob("assets/js/**/*.js")]

# Classes utilitárias do FA que não são ícones
NOT_ICONS = {"fa-fw", "fa-lg", "fa-xs", "fa-sm", "fa-spin", "fa-pulse", "fa-border", "fa-ul", "fa-li"}

FACES = [
    # (família, peso, arquivo de origem, nome de saída)
    ("Font Awesome 5 Brands", 400, "fa-brands-400.ttf", "fa-brands.woff2"),
    ("Font Awesome 5 Free", 400, "fa-regular-400.ttf", "fa-regular.woff2"),
    ("Font Awesome 5 Free", 900, "fa-solid-900.ttf", "fa-solid.woff2"),
]


def used_icons():
    names = set()
    for path in SOURCES:
        names.update(re.findall(r"\bfa-[a-z0-9-]+", path.read_text(encoding="utf-8")))
    return sorted(names - NOT_ICONS)


def codepoints(names):
    css = (VENDOR / "fontawesome-all.min.css").read_text(encoding="utf-8")
    found = {}
    for name in names:
        match = re.search(r"\." + re.escape(name) + r':before\{content:"\\([0-9a-f]+)"\}', css)
        if match:
            found[name] = match.group(1)
        else:
            print(f"aviso: {name} não existe no Font Awesome 5")
    return found


def build_fonts(unicodes):
    FONTS_OUT.mkdir(parents=True, exist_ok=True)
    for _, _, source, out in FACES:
        options = subset.Options()
        options.flavor = "woff2"
        options.layout_features = []
        options.name_IDs = []
        options.notdef_outline = True
        font = subset.load_font(str(VENDOR / source), options)
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=[int(u, 16) for u in unicodes])
        subsetter.subset(font)
        subset.save_font(font, str(FONTS_OUT / out), options)


def build_css(icons):
    lines = [
        "/* Gerado por scripts/build-icons.py: não edite à mão.",
        " * Font Awesome Free 5.15.4 (https://fontawesome.com), ícones CC BY 4.0, fontes SIL OFL 1.1 */",
        "",
    ]
    for family, weight, _, out in FACES:
        lines.append(
            f'@font-face{{font-family:"{family}";font-style:normal;font-weight:{weight};'
            f'font-display:block;src:url(../fonts/{out}) format("woff2")}}'
        )
    lines.append("")
    for name, code in sorted(icons.items()):
        lines.append(f'.{name}:before{{content:"\\{code}"}}')
    CSS_OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    icons = codepoints(used_icons())
    build_fonts(set(icons.values()))
    build_css(icons)
    total = sum((FONTS_OUT / out).stat().st_size for *_, out in FACES)
    print(f"{len(icons)} ícones, {total / 1024:.1f} KB de fontes")


if __name__ == "__main__":
    main()
