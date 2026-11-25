"""Prepare scan references from the supplied, upright magnet photos."""
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / "original_identify_image"
CROPS = {
    "daguanlou": ("大观楼", (425, 290, 2900, 2860)),
    "hongyadong": ("洪崖洞", (395, 220, 2920, 2790)),
    "huanghelou": ("黄鹤楼", (215, 205, 2850, 2890)),
}

for slug, (name, bounds) in CROPS.items():
    target = ROOT / "public" / slug
    target.mkdir(parents=True, exist_ok=True)
    with Image.open(SOURCE / name / f"{name}.jpg") as source:
        image = ImageOps.exif_transpose(source).convert("RGB").crop(bounds)
        image.thumbnail((1050, 1050), Image.Resampling.LANCZOS)
        image.save(target / f"{slug}-target.png", dpi=(220, 220), optimize=True)
