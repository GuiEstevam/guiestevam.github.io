"""
Gera public/sitemap.xml com a data real da última alteração de cada página.

Cada página tem uma lista de arquivos que mudam o conteúdo dela; o lastmod é a
data do commit mais recente que tocou qualquer um deles (git log). Páginas
novas entram em PAGINAS. Nada de data inventada: sem commit, sem lastmod.

Rode antes de publicar (ou deixe o CI rodar):
  python scripts/build-sitemap.py
"""

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "sitemap.xml"
BASE_URL = "https://guiestevam.com.br"

DADOS = ["assets/js/data/projects.js", "assets/js/data/experience.js", "assets/js/data/education.js"]

# (caminho público, prioridade, arquivos que definem o conteúdo)
PAGINAS = [
    ("/", "1.0", ["index.html", *DADOS]),
    ("/projetos/nerdola-miner/", "0.8", ["projetos/nerdola-miner/index.html"]),
    ("/projetos/pontocorte/", "0.8", ["projetos/pontocorte/index.html"]),
    ("/projetos/frota-segura/", "0.8", ["projetos/frota-segura/index.html"]),
    ("/projetos/pequeno-universo/", "0.8", ["projetos/pequeno-universo/index.html"]),
    ("/en/", "0.9", ["en/index.html", *DADOS]),
]


def last_commit_date(files: list) -> str:
    result = subprocess.run(
        ["git", "log", "-1", "--format=%cs", "--", *files],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    return result.stdout.strip()


def main():
    entries = []
    for path, priority, files in PAGINAS:
        if not (ROOT / files[0]).exists():
            print(f"{path} (página ainda não existe, fora do sitemap)")
            continue
        lastmod = last_commit_date(files)
        lastmod_tag = f"\n    <lastmod>{lastmod}</lastmod>" if lastmod else ""
        entries.append(
            f"  <url>\n    <loc>{BASE_URL}{path}</loc>{lastmod_tag}\n"
            f"    <changefreq>monthly</changefreq>\n    <priority>{priority}</priority>\n  </url>"
        )
        print(f"{path} {lastmod or '(sem commit)'}")
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(entries)
        + "\n</urlset>\n"
    )
    OUT.write_text(xml, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
