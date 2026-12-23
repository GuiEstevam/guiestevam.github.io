"""
Baixa e recorta as fontes de texto do site (Plus Jakarta Sans e JetBrains Mono).

Passos, todos reproduzíveis:
  1. Pede à API do Google Fonts a folha de estilo com um user-agent moderno, para
     receber as versões variáveis em WOFF2 (uma por família e estilo, já com o
     eixo de peso completo).
  2. Baixa só os arquivos do subconjunto "latin" (suficiente para pt-BR).
  3. Passa cada arquivo pelo subsetter do fontTools com o mesmo intervalo latin,
     mantendo eixo variável, hinting e todas as features OpenType.
  4. Grava em assets/fonts/, copia a licença OFL de cada família e gera
     assets/css/fonts.css com os @font-face (font-display: swap).

Rode de novo quando uma fonte mudar de versão:
  python scripts/build-fonts.py
Precisa de: pip install -r requirements.txt (fontTools + brotli)
"""

import io
import re
import sys
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONTS_OUT = ROOT / "assets" / "fonts"
CSS_OUT = ROOT / "assets" / "css" / "fonts.css"

# Pedir pesos separados faz a API devolver a fonte variável completa de cada estilo.
GOOGLE_CSS_URL = (
    "https://fonts.googleapis.com/css2"
    "?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400"
    "&family=JetBrains+Mono:wght@400;500;600"
    "&display=swap"
)
# User-agent de um Chrome atual: sem ele a API devolve TTF estático por peso.
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)

# Intervalo "latin" publicado pela própria API do Google Fonts.
LATIN_RANGE = (
    "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, "
    "U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, "
    "U+FEFF, U+FFFD"
)

FAMILIES = {
    # família: (slug do arquivo, URL da licença OFL no repositório oficial)
    "Plus Jakarta Sans": (
        "plus-jakarta-sans",
        "https://raw.githubusercontent.com/tokotype/PlusJakartaSans/master/OFL.txt",
    ),
    "JetBrains Mono": (
        "jetbrains-mono",
        "https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/OFL.txt",
    ),
}

# Fallbacks iguais aos tokens --font-sans / --font-mono de dev-theme.css.
FALLBACKS = {
    "Plus Jakarta Sans": 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    "JetBrains Mono": 'ui-monospace, "Cascadia Code", monospace',
}


def download(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def latin_faces(css: str):
    """Um item por (família, estilo) do subconjunto latin: {family, style, url}."""
    faces = {}
    for subset_name, body in re.findall(r"/\*\s*(\S+)\s*\*/\s*@font-face\s*{([^}]*)}", css):
        if subset_name != "latin":
            continue
        family = re.search(r"font-family:\s*'([^']+)'", body).group(1)
        style = re.search(r"font-style:\s*(\w+)", body).group(1)
        url = re.search(r"url\(([^)]+)\)", body).group(1)
        faces[(family, style)] = {"family": family, "style": style, "url": url}
    return list(faces.values())


def parse_unicodes(ranges: str):
    codepoints = []
    for part in ranges.split(","):
        part = part.strip().removeprefix("U+")
        start, _, end = part.partition("-")
        codepoints.extend(range(int(start, 16), int(end or start, 16) + 1))
    return codepoints


def subset_font(raw: bytes) -> TTFont:
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]  # mantém kern, liga, calt, tnum etc.
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]  # inclui copyright e licença
    options.notdef_outline = True
    font = subset.load_font(io.BytesIO(raw), options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=parse_unicodes(LATIN_RANGE))
    subsetter.subset(font)
    return font


def weight_range(font: TTFont) -> str:
    if "fvar" in font:
        for axis in font["fvar"].axes:
            if axis.axisTag == "wght":
                return f"{axis.minValue:g} {axis.maxValue:g}"
    return str(font["OS/2"].usWeightClass)


def font_version(font: TTFont) -> str:
    version = font["name"].getDebugName(5) or ""
    match = re.search(r"\d+\.\d+", version)
    return match.group(0) if match else version


def main():
    FONTS_OUT.mkdir(parents=True, exist_ok=True)
    css = download(GOOGLE_CSS_URL).decode("utf-8")
    faces = latin_faces(css)
    if not faces:
        sys.exit("A API do Google Fonts não devolveu blocos latin; confira o user-agent.")

    declarations = []
    total = 0
    for face in sorted(faces, key=lambda item: (item["family"], item["style"])):
        slug, _ = FAMILIES[face["family"]]
        suffix = "" if face["style"] == "normal" else f"-{face['style']}"
        out_name = f"{slug}{suffix}-latin.woff2"
        font = subset_font(download(face["url"]))
        subset.save_font(font, str(FONTS_OUT / out_name), subset.Options(flavor="woff2"))
        size = (FONTS_OUT / out_name).stat().st_size
        total += size
        print(f"{out_name}: {size / 1024:.1f} KB, peso {weight_range(font)}, v{font_version(font)}")
        declarations.append(
            "@font-face {\n"
            f'  font-family: "{face["family"]}";\n'
            f"  font-style: {face['style']};\n"
            f"  font-weight: {weight_range(font)};\n"
            "  font-display: swap;\n"
            f'  src: url(../fonts/{out_name}) format("woff2");\n'
            f"  unicode-range: {LATIN_RANGE};\n"
            "}"
        )

    for family, (slug, license_url) in FAMILIES.items():
        (FONTS_OUT / f"OFL-{slug}.txt").write_bytes(download(license_url))

    header = (
        "/* Gerado por scripts/build-fonts.py: não edite à mão.\n"
        " * Plus Jakarta Sans (Tokotype) e JetBrains Mono (JetBrains), SIL Open Font\n"
        " * License 1.1: licenças em assets/fonts/OFL-*.txt. Subconjunto latin, fontes\n"
        " * variáveis (um arquivo por estilo cobre todos os pesos usados no site).\n"
        " * Fallbacks: " + "; ".join(f"{name}: {stack}" for name, stack in FALLBACKS.items()) + " */\n"
    )
    CSS_OUT.write_text(header + "\n" + "\n\n".join(declarations) + "\n", encoding="utf-8", newline="\n")
    print(f"{len(declarations)} faces, {total / 1024:.1f} KB de fontes, CSS em {CSS_OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
