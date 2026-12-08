"""Build Network_Project_Presentation.html: one offline, self-contained file
with CSS/JS inlined and images/fonts embedded as base64."""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
ASSETS = ROOT / "assets"
FONTS = ASSETS / "fonts"
OUT = ROOT / "Network_Project_Presentation.html"

MIME = {".png": "image/png", ".woff2": "font/woff2"}


def b64(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode("ascii")


def data_uri(path: Path) -> str:
    return f"data:{MIME[path.suffix]};base64,{b64(path)}"


def inline_css_fonts(css: str) -> str:
    def repl(m):
        rel = m.group(1)
        p = SRC / rel
        return f"url({data_uri(p)})"
    return re.sub(r"url\('fonts/([^']+)'\)".replace("fonts/", "fonts/"), lambda m: repl(type("M", (), {"group": lambda s, i: f"fonts/{m.group(1)}"})()), css) if False else _inline_fonts(css)


def _inline_fonts(css: str) -> str:
    def repl(m):
        p = ASSETS / m.group(1)
        return f"url({data_uri(p)})"
    return re.sub(r"url\('(fonts/[^']+)'\)", repl, css)


def build_asset_map():
    """name -> data URI, for every png in assets/."""
    out = {}
    for p in sorted(ASSETS.glob("*.png")):
        out[p.stem] = data_uri(p)
    return out


def main():
    html = (SRC / "index.html").read_text(encoding="utf-8")
    css = _inline_fonts((SRC / "styles.css").read_text(encoding="utf-8"))
    topo_js = (SRC / "topology.js").read_text(encoding="utf-8")
    slides_js = (SRC / "slides.js").read_text(encoding="utf-8")
    slides_ar_js = (SRC / "slides-ar.js").read_text(encoding="utf-8")
    deck_js = (SRC / "deck.js").read_text(encoding="utf-8")

    asset_map = build_asset_map()
    assets_js = "window.ASSETS = " + "{" + ",".join(
        f'"{k}":"{v}"' for k, v in asset_map.items()
    ) + "};"

    html = html.replace(
        '<link rel="stylesheet" href="styles.css">',
        f"<style>\n{css}\n</style>",
    )
    html = html.replace(
        '<script src="topology.js"></script>\n<script src="slides.js"></script>\n<script src="slides-ar.js"></script>\n<script src="deck.js"></script>',
        f"<script>\n{assets_js}\n</script>\n"
        f"<script>\n{topo_js}\n</script>\n"
        f"<script>\n{slides_js}\n</script>\n"
        f"<script>\n{slides_ar_js}\n</script>\n"
        f"<script>\n{deck_js}\n</script>",
    )

    OUT.write_text(html, encoding="utf-8")
    size = OUT.stat().st_size
    print(f"Wrote {OUT} ({size/1024:.0f} KB, {size/1024/1024:.2f} MB)")


if __name__ == "__main__":
    main()
