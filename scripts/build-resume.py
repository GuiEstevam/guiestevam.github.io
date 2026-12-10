"""Gera public/curriculo-guilherme-estevam.pdf a partir de resume/curriculo.html.

Usa o Chrome (ou Edge) em modo headless. Uso: python scripts/build-resume.py
"""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "resume" / "curriculo.html"
OUTPUT = ROOT / "public" / "curriculo-guilherme-estevam.pdf"

CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "google-chrome",
    "chromium",
]


def find_browser():
    for candidate in CANDIDATES:
        if Path(candidate).exists() or shutil.which(candidate):
            return candidate
    sys.exit("Chrome/Edge não encontrado.")


def main():
    # Perfil temporário: evita que o Chrome já aberto absorva o comando sem gerar o PDF.
    with tempfile.TemporaryDirectory() as tmp:
        target = Path(tmp) / "curriculo.pdf"
        subprocess.run(
            [
                find_browser(),
                "--headless=new",
                "--disable-gpu",
                "--no-pdf-header-footer",
                f"--user-data-dir={Path(tmp) / 'profile'}",
                f"--print-to-pdf={target}",
                SOURCE.as_uri(),
            ],
            check=True,
            capture_output=True,
        )
        if not target.exists():
            sys.exit("O Chrome não gerou o PDF.")
        try:
            shutil.copyfile(target, OUTPUT)
        except PermissionError:
            sys.exit(f"{OUTPUT.name} está aberto em outro programa. Feche o PDF e rode de novo.")
    print(f"PDF gerado em {OUTPUT}")


if __name__ == "__main__":
    main()
