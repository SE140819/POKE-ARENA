"""
Option B — Generate AI pixel art for Pokemon via HF Space.

This script is templated for `nerijs/pixel-art-xl` style spaces.
NOTE: when ZeroGPU quota resets, set HF_TOKEN and run.

Usage:
    set HF_TOKEN env var first
    python scripts/genpixel.py charizard mewtwo
    python scripts/genpixel.py --space-id <other/space> --prompt-template "..." charizard
"""
import argparse
import json
import os
import shutil
import time
from pathlib import Path

from gradio_client import Client, handle_file
import httpx

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "pokemon.json"
OUT_DIR = ROOT / "public" / "pixel-ai"

DEFAULT_SPACE = "nerijs/pixel-art-xl"
DEFAULT_PROMPT_TEMPLATE = (
    "pixel art sprite of {name}, a {types} type pokemon, "
    "16-bit GBA style, transparent background, full body, centered, clean palette"
)
DEFAULT_NEGATIVE = "3d, photorealistic, blurry, low quality, deformed, multiple subjects, text, watermark"


def load_pokemon():
    with DATA_PATH.open(encoding="utf-8") as f:
        return json.load(f)


def find_pokemon(name, all_data):
    target = name.lower()
    return next((p for p in all_data if p["name"] == target), None)


def find_image_in_result(result):
    """HF Spaces vary in output shape. Try to find a usable image filepath."""
    candidates = []
    if isinstance(result, str):
        candidates.append(result)
    elif isinstance(result, (list, tuple)):
        for item in result:
            if isinstance(item, str):
                candidates.append(item)
            elif isinstance(item, dict) and "image" in item:
                candidates.append(item["image"])
    elif isinstance(result, dict):
        for k in ("image", "path", "url", "filepath"):
            if k in result and isinstance(result[k], str):
                candidates.append(result[k])
    for c in candidates:
        if c.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
            return c
    return candidates[0] if candidates else None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("names", nargs="+", help="Pokemon names")
    parser.add_argument("--space-id", default=DEFAULT_SPACE)
    parser.add_argument("--prompt-template", default=DEFAULT_PROMPT_TEMPLATE)
    parser.add_argument("--negative", default=DEFAULT_NEGATIVE)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    hf_token = os.environ.get("HF_TOKEN")
    if not hf_token:
        raise SystemExit("HF_TOKEN env var required")
    from huggingface_hub import login as hf_login
    hf_login(token=hf_token, add_to_git_credential=False)

    print(f"Connecting to {args.space_id} ...", flush=True)
    client = Client(
        args.space_id,
        verbose=False,
        httpx_kwargs={"timeout": httpx.Timeout(300.0, connect=30.0)},
    )
    api_info = client.view_api(return_format="dict")
    endpoints = list(api_info.get("named_endpoints", {}).keys())
    print(f"  endpoints: {endpoints}", flush=True)
    main_endpoint = next((e for e in endpoints if "predict" in e or "infer" in e or "generate" in e), endpoints[0] if endpoints else None)
    if not main_endpoint:
        raise SystemExit("No usable endpoint found. Inspect with view_api manually.")
    print(f"  using: {main_endpoint}\n", flush=True)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    all_data = load_pokemon()

    for name in args.names:
        pokemon = find_pokemon(name, all_data)
        if not pokemon:
            print(f"FAIL  {name}: not in data")
            continue
        out = OUT_DIR / f"{pokemon['name']}.png"
        if out.exists() and not args.force:
            print(f"SKIP  {pokemon['name']} (exists)")
            continue
        prompt = args.prompt_template.format(
            name=pokemon["name"],
            types=" / ".join(pokemon["types"]),
        )
        print(f"GEN   {pokemon['name']:<14} prompt='{prompt[:80]}...'", flush=True)
        try:
            # Generic call — different spaces accept different params.
            # Adjust kwargs after inspecting view_api output for your space.
            result = client.predict(
                prompt,
                api_name=main_endpoint,
            )
            img_path = find_image_in_result(result)
            if not img_path:
                print(f"  FAIL: no image in result {result!r}")
                continue
            shutil.copy(img_path, out)
            size_kb = out.stat().st_size / 1024
            print(f"  OK -> {out.name} ({size_kb:.1f} KB)")
        except Exception as e:
            msg = str(e).split("\n")[0][:200]
            print(f"  FAIL: {msg}")
        time.sleep(2)


if __name__ == "__main__":
    main()
