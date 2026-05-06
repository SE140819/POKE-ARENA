"""
Pixelize Pokemon official artwork into retro pixel sprite (deterministic, no AI).

Usage:
    python scripts/pixelize.py charizard mewtwo gengar
    python scripts/pixelize.py --style gen1 pikachu        # tiny 8-bit style
    python scripts/pixelize.py --style gen5 charizard      # default, 16-bit GBA-ish
    python scripts/pixelize.py --in path/to/art.png --out path/to/sprite.png

Pipeline:
    1. Load source RGBA
    2. Crop to non-transparent bbox + add small padding
    3. Resize to target (LANCZOS)
    4. Threshold alpha to hard edges
    5. Quantize colors (median cut)
    6. Save PNG with alpha
"""
import argparse
import io
import json
import math
import urllib.request
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "pokemon.json"
OUT_DIR = ROOT / "public" / "pixel-generated"
TMP_DIR = ROOT / "scripts" / "tmp"

PRESETS = {
    "gen1": {"size": 56, "colors": 8,  "alpha_threshold": 200},
    "gen3": {"size": 80, "colors": 32, "alpha_threshold": 160},
    "gen5": {"size": 96, "colors": 64, "alpha_threshold": 128},
}


def load_pokemon():
    with DATA_PATH.open(encoding="utf-8") as f:
        return json.load(f)


def find_pokemon(name, all_data):
    target = name.lower()
    return next((p for p in all_data if p["name"] == target), None)


def fetch_image(url):
    with urllib.request.urlopen(url) as r:
        return Image.open(io.BytesIO(r.read())).convert("RGBA")


def crop_to_content(img, padding=4):
    """Crop to non-transparent bounding box + add a small even padding."""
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


def square_canvas(img):
    """Letterbox into a square so aspect ratio is preserved when resized."""
    w, h = img.size
    side = max(w, h)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(img, ((side - w) // 2, (side - h) // 2))
    return canvas


def pixelize(src: Image.Image, size: int, colors: int, alpha_threshold: int) -> Image.Image:
    src = crop_to_content(src)
    src = square_canvas(src)

    small = src.resize((size, size), Image.Resampling.LANCZOS)

    alpha = small.getchannel("A")
    hard_alpha = alpha.point(lambda v: 255 if v >= alpha_threshold else 0)

    rgb = small.convert("RGB")
    quantized = rgb.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    rgb = quantized.convert("RGB")
    rgb.putalpha(hard_alpha)
    return rgb


def _build_animation_frames(
    sprite: Image.Image,
    frames: int,
    bob: int,
    breath_pct: float,
) -> list[Image.Image]:
    """Bob (vertical translation) + breath (Y-axis squash/stretch anchored at feet)."""
    w, h = sprite.size
    canvas_h = h + bob * 2 + 2  # extra room for stretch
    canvas_w = w

    out: list[Image.Image] = []
    for i in range(frames):
        t = i / frames  # 0..1 (one full cycle)
        bob_offset = int(round(bob * math.sin(2 * math.pi * t)))  # +bob = down in img coords
        # Breath out-of-phase with bob so it feels alive: peak stretch when at the top
        breath = 1.0 + (breath_pct / 100.0) * math.cos(2 * math.pi * t)
        new_h = max(1, int(round(h * breath)))
        scaled = sprite.resize((w, new_h), Image.Resampling.NEAREST)

        canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
        # Feet anchored to bottom of canvas, then nudged by bob
        feet_y = canvas_h - 1
        top_y = feet_y - new_h - bob_offset
        canvas.paste(scaled, (0, top_y), scaled.getchannel("A"))
        out.append(canvas)
    return out


def make_animated_webp(
    sprite: Image.Image,
    out_path: Path,
    frames: int = 16,
    bob: int = 3,
    breath_pct: float = 2.5,
    duration_ms: int = 60,
) -> None:
    """Animated WebP with full alpha (no chroma key), smoother than GIF."""
    rgba_frames = _build_animation_frames(sprite, frames, bob, breath_pct)
    rgba_frames[0].save(
        out_path,
        save_all=True,
        append_images=rgba_frames[1:],
        duration=duration_ms,
        loop=0,
        lossless=True,
        method=6,
    )


def make_bobbing_gif(
    sprite: Image.Image,
    out_path: Path,
    frames: int = 16,
    bob: int = 3,
    breath_pct: float = 2.5,
    duration_ms: int = 60,
) -> None:
    """Animated GIF (1-bit alpha via chroma key) — kept as fallback for legacy clients."""
    CHROMA = (255, 0, 255)
    rgba_frames = _build_animation_frames(sprite, frames, bob, breath_pct)

    rgb_frames: list[Image.Image] = []
    for f in rgba_frames:
        bg = Image.new("RGB", f.size, CHROMA)
        bg.paste(f, mask=f.getchannel("A"))
        rgb_frames.append(bg)

    palette_master = rgb_frames[0].convert("P", palette=Image.Palette.ADAPTIVE, colors=255)
    palette_list = palette_master.getpalette()

    def nearest_idx(target: tuple[int, int, int]) -> int:
        n = len(palette_list) // 3
        best_i, best_d = 0, 10**9
        for i in range(n):
            r, g, b = palette_list[i*3], palette_list[i*3+1], palette_list[i*3+2]
            d = (r - target[0])**2 + (g - target[1])**2 + (b - target[2])**2
            if d < best_d:
                best_d, best_i = d, i
        return best_i

    chroma_idx = nearest_idx(CHROMA)
    p_frames = [palette_master] + [
        f.quantize(palette=palette_master, dither=Image.Dither.NONE) for f in rgb_frames[1:]
    ]
    p_frames[0].save(
        out_path,
        save_all=True,
        append_images=p_frames[1:],
        duration=duration_ms,
        loop=0,
        disposal=2,
        transparency=chroma_idx,
        optimize=False,
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("names", nargs="*", help="Pokemon names (looked up in data/pokemon.json)")
    parser.add_argument("--style", choices=list(PRESETS), default="gen5")
    parser.add_argument(
        "--anim",
        choices=["none", "webp", "gif", "both"],
        default="webp",
        help="Animation format (default: webp — smoother + full alpha)",
    )
    parser.add_argument("--in", dest="in_path", help="Custom input image path (skips pokemon lookup)")
    parser.add_argument("--out", dest="out_path", help="Custom output path (used with --in)")
    args = parser.parse_args()

    preset = PRESETS[args.style]
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)

    def write_outputs(result: Image.Image, base: Path) -> list[str]:
        produced: list[str] = []
        result.save(base.with_suffix(".png"))
        produced.append(base.with_suffix(".png").name)
        if args.anim in ("webp", "both"):
            webp_out = base.with_suffix(".webp")
            make_animated_webp(result, webp_out)
            produced.append(webp_out.name)
        if args.anim in ("gif", "both"):
            gif_out = base.with_suffix(".gif")
            make_bobbing_gif(result, gif_out)
            produced.append(gif_out.name)
        return produced

    if args.in_path:
        out = Path(args.out_path) if args.out_path else OUT_DIR / (Path(args.in_path).stem + f".{args.style}.png")
        src = Image.open(args.in_path).convert("RGBA")
        result = pixelize(src, **preset)
        produced = write_outputs(result, out.with_suffix(""))
        for p in produced:
            print(f"  -> {p}")
        return

    if not args.names:
        parser.error("Provide pokemon names or --in path")

    all_data = load_pokemon()
    for name in args.names:
        pokemon = find_pokemon(name, all_data)
        if not pokemon:
            print(f"FAIL  {name}: not in data/pokemon.json")
            continue
        url = pokemon["sprites"]["official"] or pokemon["sprites"]["default"]
        try:
            src = fetch_image(url)
        except Exception as e:
            print(f"FAIL  {name}: download error -- {e}")
            continue
        result = pixelize(src, **preset)
        produced = write_outputs(result, OUT_DIR / pokemon["name"])
        print(f"OK    {pokemon['name']:<14} -> {', '.join(produced)}  ({preset['size']}x{preset['size']}, {preset['colors']} colors)")


if __name__ == "__main__":
    main()
