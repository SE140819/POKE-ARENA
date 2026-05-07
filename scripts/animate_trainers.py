"""
Generate animated WebP for trainers by applying a bob+breath animation
to their static Showdown sprite.

Usage:
    python scripts/animate_trainers.py              # all trainers from data/trainers.json
    python scripts/animate_trainers.py red lance    # specific ids only
    python scripts/animate_trainers.py --force      # overwrite existing files
"""
import argparse
import io
import json
import sys
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "trainers.json"
OUT_DIR = ROOT / "public" / "trainers"
SHOWDOWN_BASE = "https://play.pokemonshowdown.com/sprites/trainers"

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pixelize import make_animated_webp  # noqa: E402


def fetch_image(url: str) -> Image.Image:
    req = urllib.request.Request(url, headers={"User-Agent": "POKE-ARENA/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return Image.open(io.BytesIO(r.read())).convert("RGBA")


def crop_alpha(img: Image.Image, padding: int = 2) -> Image.Image:
    bbox = img.getchannel("A").getbbox()
    if not bbox:
        return img
    left, top, right, bottom = bbox
    w, h = img.size
    return img.crop((
        max(0, left - padding),
        max(0, top - padding),
        min(w, right + padding),
        min(h, bottom + padding),
    ))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("ids", nargs="*", help="Trainer ids (default: all)")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--frames", type=int, default=14)
    parser.add_argument("--bob", type=int, default=2)
    parser.add_argument("--breath", type=float, default=2.0)
    parser.add_argument("--duration", type=int, default=80, help="ms per frame")
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    trainers = json.loads(DATA_PATH.read_text(encoding="utf-8"))

    if args.ids:
        wanted = set(i.lower() for i in args.ids)
        trainers = [t for t in trainers if t["id"] in wanted]

    if not trainers:
        print("No matching trainers.")
        return

    success: list[str] = []
    failed: list[tuple[str, str]] = []

    for t in trainers:
        slug = t["spriteSlug"]
        out = OUT_DIR / f"{slug}.webp"
        if out.exists() and not args.force:
            print(f"SKIP   {slug:<22} (exists)")
            success.append(slug)
            continue

        url = f"{SHOWDOWN_BASE}/{slug}.png"
        try:
            img = fetch_image(url)
        except Exception as e:
            print(f"FAIL   {slug:<22} download error -- {e}")
            failed.append((slug, str(e)))
            continue

        img = crop_alpha(img, padding=2)
        try:
            make_animated_webp(
                img,
                out,
                frames=args.frames,
                bob=args.bob,
                breath_pct=args.breath,
                duration_ms=args.duration,
            )
            size_kb = out.stat().st_size / 1024
            print(f"OK     {slug:<22} -> {size_kb:.1f} KB ({args.frames} frames @ {args.duration}ms)")
            success.append(slug)
        except Exception as e:
            print(f"FAIL   {slug:<22} animation error -- {e}")
            failed.append((slug, str(e)))

    print(f"\nDone. success={len(success)}, failed={len(failed)}")
    for s, m in failed:
        print(f"   {s}: {m}")


if __name__ == "__main__":
    main()
