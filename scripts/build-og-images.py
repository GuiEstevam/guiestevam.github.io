"""
Gera as imagens Open Graph (1200x630, JPG) da home e dos estudos de caso.

Para cada projeto com `caseUrl` em assets/js/data/projects.js, monta uma
composição com o nome, a frase `summary`, a stack e a capa (`image`), no
tema escuro do site e com as fontes locais de assets/fonts/. A home usa a
foto, o nome e a frase do hero (lida de index.html).

Saída: public/images/og/<slug>.jpg (slug = última parte do caseUrl) e
public/images/og/home.jpg. Rode de novo quando mudar capa, nome ou frase:
  python scripts/build-og-images.py
Precisa de: pip install -r requirements.txt (Pillow + fontTools)
"""

import html
import re
import tempfile
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "assets" / "js" / "data" / "projects.js"
HOME = ROOT / "index.html"
IMAGES = ROOT / "public" / "images"
OUT_DIR = IMAGES / "og"
FONTS = ROOT / "assets" / "fonts"

WIDTH, HEIGHT = 1200, 630
SITE = "guiestevam.com.br"
# Frase do hero da home em inglês (en/index.html); manter igual ao h1 de lá.
HERO_PHRASE_EN = "I build web systems that companies use every day."

# Mesmas cores dos tokens de assets/css/dev-theme.css
BG = "#0a0f16"
BG_CARD = "#161e2b"
BORDER = "#2a3441"
TEXT = "#e6edf3"
TEXT_SECONDARY = "#8b949e"
TEXT_BODY = "#c9d1d9"
ACCENT = "#22d3ee"


def load_fonts():
    """Converte os WOFF2 variáveis para TTF temporário (o Pillow não lê WOFF2)."""
    tmp = Path(tempfile.mkdtemp(prefix="og-fonts-"))
    paths = {}
    for name in ("plus-jakarta-sans-latin", "jetbrains-mono-latin"):
        font = TTFont(FONTS / f"{name}.woff2")
        font.flavor = None
        paths[name] = tmp / f"{name}.ttf"
        font.save(paths[name])
    return paths


FONT_PATHS = None


def font(name: str, size: int, weight: int) -> ImageFont.FreeTypeFont:
    global FONT_PATHS
    if FONT_PATHS is None:
        FONT_PATHS = load_fonts()
    face = ImageFont.truetype(str(FONT_PATHS[name]), size)
    face.set_variation_by_axes([weight])
    return face


def sans(size, weight=400):
    return font("plus-jakarta-sans-latin", size, weight)


def mono(size, weight=400):
    return font("jetbrains-mono-latin", size, weight)


def wrap(text: str, face: ImageFont.FreeTypeFont, max_width: int, max_lines: int):
    """Quebra o texto em linhas que cabem em max_width; corta com reticências."""
    words = text.split()
    lines, current = [], ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if face.getlength(candidate) <= max_width or not current:
            current = candidate
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        while face.getlength(lines[-1] + "…") > max_width and " " in lines[-1]:
            lines[-1] = lines[-1].rsplit(" ", 1)[0]
        lines[-1] += "…"
    return lines


def draw_lines(draw, lines, x, y, face, fill, line_height):
    for line in lines:
        draw.text((x, y), line, font=face, fill=fill)
        y += line_height
    return y


def background() -> Image.Image:
    """Fundo escuro com um brilho suave do acento no canto superior direito."""
    image = Image.new("RGB", (WIDTH, HEIGHT), BG)
    glow = Image.new("RGB", (WIDTH, HEIGHT), BG)
    ImageDraw.Draw(glow).ellipse((760, -260, 1420, 300), fill="#0f3a44")
    glow = glow.filter(ImageFilter.GaussianBlur(140))
    image = Image.blend(image, glow, 0.9)
    return image


def rounded_mask(size, radius):
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius, fill=255)
    return mask


def paste_cover(canvas: Image.Image, cover_path: Path, box):
    """Capa recortada ao topo, com cantos arredondados, borda e sombra, dentro de box."""
    x, y, w, h = box
    with Image.open(cover_path) as source:
        cover = source.convert("RGB")
    scale = w / cover.width
    cover = cover.resize((w, round(cover.height * scale)), Image.Resampling.LANCZOS)
    cover = cover.crop((0, 0, w, min(h, cover.height)))
    y += (h - cover.height) // 2  # capas mais baixas ficam centralizadas no quadro
    h = cover.height

    shadow = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((x + 6, y + 26, x + w + 6, y + h + 26), 18, fill=(0, 0, 0, 170))
    shadow = shadow.filter(ImageFilter.GaussianBlur(28))
    canvas.paste(shadow, (0, 0), shadow)

    frame = Image.new("RGB", (w + 2, h + 2), BORDER)
    frame.paste(cover, (1, 1))
    canvas.paste(frame, (x - 1, y - 1), rounded_mask(frame.size, 18))


def header(draw, label):
    draw.text((72, 56), "</>", font=mono(26, 600), fill=ACCENT)
    draw.text((132, 58), SITE, font=mono(24, 500), fill=TEXT_SECONDARY)
    draw.text((72, 126), label.upper(), font=mono(20, 600), fill=ACCENT)


def case_image(project: dict) -> Image.Image:
    canvas = background()
    paste_cover(canvas, IMAGES / project["image"].removeprefix("images/"), (640, 118, 620, 420))
    draw = ImageDraw.Draw(canvas)
    header(draw, "Estudo de caso")

    title_font = sans(66, 800)
    title_lines = wrap(project["name"], title_font, 540, 2)
    y = draw_lines(draw, title_lines, 72, 168, title_font, TEXT, 74)

    summary_font = sans(28, 400)
    summary_lines = wrap(project["summary"], summary_font, 520, 3)
    draw_lines(draw, summary_lines, 72, y + 18, summary_font, TEXT_BODY, 40)

    stack = " · ".join(project["stack"])
    draw.text((72, HEIGHT - 86), stack, font=mono(22, 500), fill=TEXT_SECONDARY)
    return canvas


def home_image(name: str, role: str, phrase: str, label: str = "Portfólio") -> Image.Image:
    canvas = background()
    # Foto redonda com anel do acento
    diameter = 330
    cx, cy = 960, 300
    with Image.open(IMAGES / "guilherme-estevam.webp") as source:
        photo = source.convert("RGB").resize((diameter, diameter), Image.Resampling.LANCZOS)
    ring = Image.new("RGB", (diameter + 12, diameter + 12), ACCENT)
    ring_mask = Image.new("L", ring.size, 0)
    ImageDraw.Draw(ring_mask).ellipse((0, 0, ring.size[0] - 1, ring.size[1] - 1), fill=255)
    canvas.paste(ring, (cx - diameter // 2 - 6, cy - diameter // 2 - 6), ring_mask)
    photo_mask = Image.new("L", photo.size, 0)
    ImageDraw.Draw(photo_mask).ellipse((0, 0, diameter - 1, diameter - 1), fill=255)
    canvas.paste(photo, (cx - diameter // 2, cy - diameter // 2), photo_mask)

    draw = ImageDraw.Draw(canvas)
    header(draw, label)
    name_font = sans(64, 800)
    y = draw_lines(draw, wrap(name, name_font, 640, 2), 72, 168, name_font, TEXT, 72)
    draw.text((72, y + 4), role, font=mono(24, 500), fill=ACCENT)
    phrase_font = sans(30, 500)
    draw_lines(draw, wrap(phrase, phrase_font, 620, 3), 72, y + 60, phrase_font, TEXT_BODY, 42)
    draw.text((72, HEIGHT - 86), "Laravel · Vue.js · Python", font=mono(22, 500), fill=TEXT_SECONDARY)
    return canvas


def js_string(body: str, key: str) -> str:
    match = re.search(rf"\b{key}:\s*'((?:[^'\\]|\\.)*)'", body)
    return match.group(1).replace("\\'", "'") if match else ""


def js_list(body: str, key: str) -> list:
    match = re.search(rf"\b{key}:\s*\[([^\]]*)\]", body)
    return re.findall(r"'([^']+)'", match.group(1)) if match else []


def case_studies():
    """Lê os projetos com caseUrl direto do catálogo JS (fonte única)."""
    text = CATALOG.read_text(encoding="utf-8")
    projects = []
    for body in re.findall(r"\n {1,2}\{\n(.*?)\n {1,2}\},", text, re.S):
        case_url = js_string(body, "caseUrl")
        if not case_url:
            continue
        projects.append(
            {
                "slug": case_url.strip("/").rsplit("/", 1)[-1],
                "name": js_string(body, "name"),
                "summary": js_string(body, "summary") or js_string(body, "tagline"),
                "image": js_string(body, "image"),
                "stack": js_list(body, "stack"),
            }
        )
    return projects


def hero_phrase() -> str:
    text = HOME.read_text(encoding="utf-8")
    match = re.search(r'<h1 id="hero-heading"[^>]*>\s*(.*?)\s*</h1>', text, re.S)
    return html.unescape(re.sub(r"\s+", " ", match.group(1)))


def save(image: Image.Image, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, "JPEG", quality=86, optimize=True, progressive=True)
    print(f"{path.relative_to(ROOT)}: {path.stat().st_size / 1024:.1f} KB")


def main():
    for project in case_studies():
        save(case_image(project), OUT_DIR / f"{project['slug']}.jpg")
    save(home_image("Guilherme Estevam", "Desenvolvedor Full Stack", hero_phrase()), OUT_DIR / "home.jpg")
    # Home em inglês (/en/): mesma composição, frase do hero traduzida.
    save(
        home_image("Guilherme Estevam", "Full Stack Developer", HERO_PHRASE_EN, label="Portfolio"),
        OUT_DIR / "home-en.jpg",
    )


if __name__ == "__main__":
    main()
