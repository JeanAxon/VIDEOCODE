"""Fase 4: Extracción visual ligera — cortes de escena, storyboards 4x4 WebP, paleta dominante y sync AV."""
from __future__ import annotations

import json
import re
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import numpy as np
from PIL import Image

SHORTS_DIR = Path(r"c:\Users\Jean\Desktop\VIDEOCODE\referencias\Stupy_Doo_shorts")
BASE_OUT = Path(r"c:\Users\Jean\Desktop\VIDEOCODE\referencias\Stupy_Doo_dataset")
VIS_DIR = BASE_OUT / "visual_analysis"
GRID_DIR = BASE_OUT / "storyboards"
AUDIO_DIR = BASE_OUT / "audio_analysis"
FFPROBE_PATH = BASE_OUT / "raw_metadata" / "ffprobe_tech.json"

VIS_DIR.mkdir(parents=True, exist_ok=True)
GRID_DIR.mkdir(parents=True, exist_ok=True)

ID_RE = re.compile(r"^(\d{8}) - (.+) \[([A-Za-z0-9_-]{11})\]\.mp4$")
PTS_RE = re.compile(r"pts_time:([0-9.]+)")


def dominant_palette_and_stats(webp_path: Path) -> dict:
    img = Image.open(webp_path).convert("RGB")
    small = img.resize((270, 480))
    arr = np.asarray(small, dtype=np.float32)

    # Brightness & contrast (luma)
    luma = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    brightness = round(float(np.mean(luma) / 255.0), 3)
    contrast = round(float(np.std(luma) / 255.0), 3)

    # Saturation (HSV S)
    cmax = arr.max(axis=2)
    cmin = arr.min(axis=2)
    sat = np.where(cmax > 0, (cmax - cmin) / np.maximum(cmax, 1e-5), 0.0)
    saturation = round(float(np.mean(sat)), 3)

    # Top 5 dominant colors via PIL median-cut quantization
    q = small.quantize(colors=6, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()
    counts = sorted(q.getcolors(), reverse=True)
    total_px = sum(c for c, _ in counts) or 1
    top_colors = []
    for cnt, idx in counts[:5]:
        r, g, b = pal[idx * 3 : idx * 3 + 3]
        top_colors.append({
            "hex": f"#{r:02X}{g:02X}{b:02X}",
            "pct": round((cnt / total_px) * 100, 1),
        })

    return {
        "brightness_0_1": brightness,
        "contrast_0_1": contrast,
        "saturation_0_1": saturation,
        "dominant_colors": top_colors,
    }


def process_one(item: tuple[str, str, str, Path], duration_s: float) -> tuple[str, str]:
    vid, udate, title, mp4_path = item
    grid_path = GRID_DIR / f"{vid}_grid.webp"
    vis_path = VIS_DIR / f"{vid}.json"

    # 1. Generate 4x4 storyboard grid (16 frames evenly spaced, fast keyframe/low-fps decode)
    if not grid_path.exists():
        fps_grid = max(16.0 / max(duration_s, 1.0), 0.1)
        cmd_grid = [
            "ffmpeg", "-y", "-v", "error", "-hwaccel", "auto", "-i", str(mp4_path),
            "-vf", f"fps={fps_grid:.4f},scale=270:480:force_original_aspect_ratio=decrease,pad=270:480:(ow-iw)/2:(oh-ih)/2,tile=4x4",
            "-frames:v", "1", "-c:v", "libwebp", "-quality", "75",
            str(grid_path),
        ]
        subprocess.run(cmd_grid, check=True)

    # 2. Detect scene cuts via FFmpeg at 4fps + 320px width (15x faster than full 60fps 1080p)
    cmd_scene = [
        "ffmpeg", "-v", "info", "-hwaccel", "auto", "-i", str(mp4_path),
        "-vf", "fps=4,scale=320:-2,select='gt(scene,0.22)',showinfo",
        "-f", "null", "-",
    ]
    res = subprocess.run(cmd_scene, capture_output=True, text=True, encoding="utf-8", errors="replace")
    raw_cuts = [round(float(m), 3) for m in PTS_RE.findall(res.stderr)]
    # Deduplicate cuts closer than 0.25s
    cuts = []
    for t in raw_cuts:
        if not cuts or (t - cuts[-1]) >= 0.25:
            cuts.append(t)

    cut_count = len(cuts)
    cuts_per_min = round((cut_count / duration_s) * 60, 1) if duration_s > 0 else 0.0
    avg_shot_s = round(duration_s / (cut_count + 1), 2) if duration_s > 0 else 0.0
    first_cut_s = cuts[0] if cuts else None

    # 3. Color & lighting metrics from grid
    color_stats = dominant_palette_and_stats(grid_path)

    # 4. Audio-video sync if audio_analysis exists
    av_sync = None
    audio_json = AUDIO_DIR / f"{vid}.json"
    if audio_json.exists() and cuts:
        adata = json.loads(audio_json.read_text(encoding="utf-8"))
        sfx_times = [e["t_s"] for e in adata.get("sfx", {}).get("events", [])]
        if sfx_times:
            matched = sum(1 for c in cuts if any(abs(c - s) <= 0.25 for s in sfx_times))
            av_sync = {
                "cuts_with_sfx_250ms": matched,
                "cuts_with_sfx_pct": round((matched / len(cuts)) * 100, 1),
            }

    out = {
        "id": vid,
        "upload_date": udate,
        "title": title,
        "duration_s": duration_s,
        "storyboard_webp": f"storyboards/{vid}_grid.webp",
        "editing": {
            "cut_count": cut_count,
            "cuts_per_minute": cuts_per_min,
            "avg_shot_duration_s": avg_shot_s,
            "first_cut_s": first_cut_s,
            "cut_timestamps": cuts,
        },
        "visual": color_stats,
        "av_sync": av_sync,
    }
    vis_path.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    return vid, f"cuts={cut_count} ({cuts_per_min}/min)"


def main() -> None:
    tech = json.loads(FFPROBE_PATH.read_text(encoding="utf-8")) if FFPROBE_PATH.exists() else {}
    grupos_path = BASE_OUT / "raw_metadata" / "grupos_rendimiento.json"
    priority_ids = None
    if grupos_path.exists():
        gdata = json.loads(grupos_path.read_text(encoding="utf-8"))
        priority_ids = set(gdata.get("TOP_40_ids", []) + gdata.get("BOTTOM_40_ids", []))

    files = []
    for p in sorted(SHORTS_DIR.glob("*.mp4")):
        if re.search(r"\.f\d+\.mp4$", p.name):
            continue
        m = ID_RE.match(p.name)
        if m:
            if priority_ids is None or m.group(3) in priority_ids:
                files.append((m.group(3), m.group(1), m.group(2), p))

    pending = [f for f in files if not (VIS_DIR / f"{f[0]}.json").exists()]
    print(f"[04_visual] Objetivo TOP_40+BOTTOM_40: {len(files)} | Pendientes: {len(pending)}", flush=True)
    if not pending:
        return

    t0 = time.perf_counter()
    done = 0
    with ThreadPoolExecutor(max_workers=2) as ex:
        futs = {
            ex.submit(process_one, item, float(tech.get(item[0], {}).get("duration_s", 55.0) or 55.0)): item[0]
            for item in pending
        }
        for fut in as_completed(futs):
            vid = futs[fut]
            try:
                _, msg = fut.result()
                done += 1
                if done % 15 == 0 or done == len(pending):
                    elapsed = time.perf_counter() - t0
                    print(f"[04_visual] {done}/{len(pending)} ({vid}: {msg}) | {elapsed:.1f}s", flush=True)
            except Exception as e:
                print(f"[04_visual] ERROR en {vid}: {e}", flush=True)


if __name__ == "__main__":
    main()
