"""
Generate 3D .glb models from Pokemon sprites via microsoft/TRELLIS HF Space.

Usage:
    python scripts/gen3d.py pikachu charizard gengar
    python scripts/gen3d.py --force pikachu          # re-generate even if exists

Requires HF_TOKEN env var (HF read token).
"""
import argparse
import json
import os
import shutil
import time
import urllib.request
from pathlib import Path

import httpx
from gradio_client import Client, handle_file


SPACE = "microsoft/TRELLIS"
SPRITE_URL_TEMPLATE = (
    "https://raw.githubusercontent.com/PokeAPI/sprites/master/"
    "sprites/pokemon/other/official-artwork/{id}.png"
)
ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "pokemon.json"
OUT_DIR = ROOT / "public" / "models"
TMP_DIR = ROOT / "scripts" / "tmp"

PAUSE_BETWEEN_REQUESTS = 2.0
PAUSE_AFTER_FAILURE = 6.0


def load_pokemon() -> list[dict]:
    with DATA_PATH.open(encoding="utf-8") as f:
        return json.load(f)


def find_pokemon(name: str, data: list[dict]) -> dict | None:
    target = name.lower()
    return next((p for p in data if p["name"] == target), None)


def download_sprite(pokemon: dict) -> Path:
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    url = SPRITE_URL_TEMPLATE.format(id=pokemon["id"])
    target = TMP_DIR / f"{pokemon['name']}.png"
    urllib.request.urlretrieve(url, target)
    return target


def extract_glb_path(result) -> str | None:
    if isinstance(result, (list, tuple)):
        for item in result:
            if isinstance(item, str) and item.endswith(".glb"):
                return item
    elif isinstance(result, str) and result.endswith(".glb"):
        return result
    return None


def generate_one(client: Client, pokemon: dict, out_path: Path) -> int:
    sprite = download_sprite(pokemon)
    client.predict(api_name="/start_session")
    processed = client.predict(image=handle_file(str(sprite)), api_name="/preprocess_image")
    client.predict(
        image=handle_file(processed),
        multiimages=[],
        seed=0,
        ss_guidance_strength=7.5,
        ss_sampling_steps=12,
        slat_guidance_strength=3.0,
        slat_sampling_steps=12,
        multiimage_algo="stochastic",
        api_name="/image_to_3d",
    )
    extract = client.predict(
        mesh_simplify=0.95,
        texture_size=1024,
        api_name="/extract_glb",
    )
    src = extract_glb_path(extract)
    if not src:
        raise RuntimeError(f"No .glb in result: {extract!r}")
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy(src, out_path)
    return out_path.stat().st_size


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("names", nargs="+", help="Pokemon name(s)")
    parser.add_argument("--force", action="store_true", help="regenerate even if exists")
    args = parser.parse_args()

    hf_token = os.environ.get("HF_TOKEN")
    if not hf_token:
        raise SystemExit("HF_TOKEN env var required")

    from huggingface_hub import login as hf_login
    hf_login(token=hf_token, add_to_git_credential=False)

    print(f"Connecting to {SPACE} ...", flush=True)
    client = Client(
        SPACE,
        verbose=False,
        httpx_kwargs={"timeout": httpx.Timeout(600.0, connect=30.0)},
    )
    print("Connected.\n", flush=True)

    all_data = load_pokemon()
    success: list[str] = []
    skipped: list[str] = []
    failed: list[tuple[str, str]] = []

    total = len(args.names)
    overall_start = time.time()

    for i, name in enumerate(args.names, 1):
        slug = name.lower()
        out = OUT_DIR / f"{slug}.glb"
        prefix = f"[{i}/{total}] {slug}"

        if out.exists() and not args.force:
            print(f"{prefix} -> SKIP (exists, {out.stat().st_size/1024/1024:.2f} MB)", flush=True)
            skipped.append(slug)
            continue

        pokemon = find_pokemon(slug, all_data)
        if not pokemon:
            print(f"{prefix} -> FAIL (not in data/pokemon.json)", flush=True)
            failed.append((slug, "not in data"))
            continue

        print(f"{prefix} ... ", end="", flush=True)
        t0 = time.time()
        try:
            size = generate_one(client, pokemon, out)
            dur = time.time() - t0
            print(f"OK ({size/1024/1024:.2f} MB, {dur:.1f}s)", flush=True)
            success.append(slug)
            time.sleep(PAUSE_BETWEEN_REQUESTS)
        except Exception as e:
            msg = str(e).split("\n")[0][:200]
            print(f"FAIL: {msg}", flush=True)
            failed.append((slug, msg))
            time.sleep(PAUSE_AFTER_FAILURE)

    overall = time.time() - overall_start
    print("\n=== Summary ===")
    print(f"  total time: {overall/60:.1f} min")
    print(f"  success ({len(success)}): {success}")
    print(f"  skipped ({len(skipped)}): {skipped}")
    print(f"  failed  ({len(failed)}):")
    for n, m in failed:
        print(f"    {n}: {m}")


if __name__ == "__main__":
    main()
