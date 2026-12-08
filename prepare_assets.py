"""Copy the original screenshots into presentation/assets with clean names.

Originals are only read. The copies drop the Windows taskbar (bottom 40 px of
full-desktop shots) and are palette-compressed. Pixel coordinates are unchanged,
so the highlight boxes in slides.js use original screenshot coordinates.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(__file__).resolve().parent / "assets"
P1, P2 = "part 1", "part 2"
P3, P4 = "part 3 portection A", "part 4 portection B"

FILES = {
    "p1-01-pc1-baseline": (P1, "123619"),
    "p1-02-srv-ip": (P1, "124313"),
    "p1-03-r1-ospf": (P1, "124414"),
    "p1-04-r2-config": (P1, "124514"),
    "p1-05-r3-config": (P1, "124546"),
    "p1-06-r1-neighbors": (P1, "124931"),
    "p2-01-rogue-interface": (P1, "125120"),
    "p2-02-rogue-showrun": (P1, "125424"),
    "p2-03-rogue-attack": (P2, "130456"),
    "p2-04-rogue-neighbors": (P2, "130614"),
    "p2-05-r1-neighbors": (P2, "130647"),
    "p2-06-r2-neighbors": (P2, "130732"),
    "p2-07-r1-poisoned": (P2, "130919"),
    "p2-08-pc1-attack": (P2, "131103"),
    "p3-01-rogue-shutdown": (P3, "203812"),
    "p3-02-r2-passive": (P3, "204223"),
    "p3-03-pc1-restored": (P3, "204645"),
    "p3-04-rogue-noshut": (P3, "204829"),
    "p4-01-r2-md5": (P4, "211106"),
    "p4-02-r1-md5": (P4, "212439"),
    "p4-03-rogue-noshut": (P4, "213433"),
    "p4-04-r1-verify": (P4, "213608"),
    "p4-05-r2-verify": (P4, "213711"),
    "p4-06-pc1-verify": (P4, "213812"),
    "ws-01-capture-start": ("", "220824"),
    "ws-02-capture-later": ("", "221036"),
}


def main():
    OUT.mkdir(exist_ok=True)
    total = 0
    for name, (folder, stamp) in FILES.items():
        src = ROOT / folder / f"Screenshot 2026-12-05 {stamp}.png"
        im = Image.open(src).convert("RGB")
        if im.size == (1920, 1080):
            im = im.crop((0, 0, 1920, 1040))
        dst = OUT / f"{name}.png"
        im.quantize(colors=128, method=Image.Quantize.MEDIANCUT,
                    dither=Image.Dither.NONE).save(dst, optimize=True)
        total += dst.stat().st_size
        print(f"{dst.name:34s} {im.size[0]}x{im.size[1]}  {dst.stat().st_size // 1024} KB")
    print(f"total {total // 1024} KB")


if __name__ == "__main__":
    main()
