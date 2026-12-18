"""Fase 1: Extracción de metadatos de YouTube (yt-dlp) y técnicos (ffprobe) para los 181 Shorts."""
from __future__ import annotations

import csv
import json
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
SHORTS_DIR = RAIZ / "referencias" / "Stupy_Doo_shorts"
OUT_DIR = RAIZ / "referencias" / "Stupy_Doo_dataset" / "raw_metadata"
OUT_DIR.mkdir(parents=True, exist_ok=True)

YT_JSON_PATH = OUT_DIR / "youtube_metadata.json"
FFPROBE_PATH = OUT_DIR / "ffprobe_tech.json"
CSV_PATH = OUT_DIR / "canal_stats.csv"

ID_RE = re.compile(r"^(\d{8}) - (.+) \[([A-Za-z0-9_-]{11})\]\.mp4$")


def scan_local_mp4s() -> list[dict]:
    items = []
    for p in sorted(SHORTS_DIR.glob("*.mp4")):
        if re.search(r"\.f\d+\.mp4$", p.name):
            continue
        m = ID_RE.match(p.name)
        if not m:
            continue
        items.append({
            "upload_date_file": m.group(1),
            "title_file": m.group(2),
            "id": m.group(3),
            "filename": p.name,
            "path": str(p),
            "size_bytes": p.stat().st_size,
        })
    return items


def probe_one(item: dict) -> tuple[str, dict]:
    cmd = [
        "ffprobe", "-v", "quiet", "-print_format", "json",
        "-show_format", "-show_streams", item["path"],
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0:
        return item["id"], {"error": res.stderr.strip()}
    data = json.loads(res.stdout)
    fmt = data.get("format", {})
    vstream = next((s for s in data.get("streams", []) if s.get("codec_type") == "video"), {})
    astream = next((s for s in data.get("streams", []) if s.get("codec_type") == "audio"), {})
    fps_str = vstream.get("r_frame_rate", "0/1")
    try:
        num, den = fps_str.split("/")
        fps = round(float(num) / float(den), 3) if float(den) else 0.0
    except Exception:
        fps = 0.0
    return item["id"], {
        "id": item["id"],
        "filename": item["filename"],
        "size_mb": round(item["size_bytes"] / (1024 * 1024), 2),
        "duration_s": round(float(fmt.get("duration", 0) or 0), 3),
        "bitrate_kbps": round(float(fmt.get("bit_rate", 0) or 0) / 1000, 1),
        "width": vstream.get("width"),
        "height": vstream.get("height"),
        "fps": fps,
        "vcodec": vstream.get("codec_name"),
        "acodec": astream.get("codec_name"),
        "audio_sample_rate": int(astream.get("sample_rate", 0) or 0),
        "audio_channels": astream.get("channels"),
    }


def fetch_yt_one(vid: str) -> tuple[str, dict]:
    url = f"https://www.youtube.com/shorts/{vid}"
    cmd = [sys.executable, "-m", "yt_dlp", "--dump-json", "--skip-download", "--no-warnings", url]
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0 or not res.stdout.strip():
        return vid, {"id": vid, "error": res.stderr.strip()[:300]}
    try:
        raw = json.loads(res.stdout.splitlines()[0])
    except Exception as e:
        return vid, {"id": vid, "error": str(e)}
    keep_keys = [
        "id", "title", "fulltitle", "upload_date", "timestamp", "duration",
        "view_count", "like_count", "comment_count", "description", "tags",
        "categories", "age_limit", "language", "heatmap", "webpage_url",
        "channel_follower_count", "availability",
    ]
    clean = {k: raw.get(k) for k in keep_keys}
    views = clean.get("view_count") or 0
    likes = clean.get("like_count") or 0
    comments = clean.get("comment_count") or 0
    clean["like_rate_pct"] = round((likes / views) * 100, 3) if views else 0.0
    clean["comment_rate_pct"] = round((comments / views) * 100, 4) if views else 0.0
    return vid, clean


def main() -> None:
    items = scan_local_mp4s()
    locales = {it["id"]: it for it in items}
    print(f"[01_metadata] Shorts locales: {len(items)}.", flush=True)

    # 1. ffprobe (solo hace falta con el mp4 presente; los ya medidos se conservan)
    tech: dict[str, dict] = {}
    if FFPROBE_PATH.exists():
        tech = json.loads(FFPROBE_PATH.read_text(encoding="utf-8"))
    missing_tech = [it for it in items if it["id"] not in tech or "error" in tech[it["id"]]]
    if missing_tech:
        print(f"[01_metadata] Ejecutando ffprobe en {len(missing_tech)} videos...", flush=True)
        with ThreadPoolExecutor(max_workers=8) as ex:
            for vid, info in ex.map(probe_one, missing_tech):
                tech[vid] = info
        FFPROBE_PATH.write_text(json.dumps(tech, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[01_metadata] ffprobe listo: {len(tech)} videos.", flush=True)

    # 2. yt-dlp metadata (lista completa: locales + ya registrados, aunque el mp4 ya no esté)
    yt_data: dict[str, dict] = {}
    if YT_JSON_PATH.exists():
        yt_data = json.loads(YT_JSON_PATH.read_text(encoding="utf-8"))
    todos_ids = sorted(set(locales) | set(yt_data) | set(tech))
    missing_yt = [vid for vid in todos_ids if vid not in yt_data or "error" in yt_data[vid]]
    if missing_yt:
        print(f"[01_metadata] Descargando metadatos de YouTube para {len(missing_yt)} videos...", flush=True)
        done = 0
        with ThreadPoolExecutor(max_workers=6) as ex:
            futs = {ex.submit(fetch_yt_one, vid): vid for vid in missing_yt}
            for fut in as_completed(futs):
                vid, info = fut.result()
                yt_data[vid] = info
                done += 1
                if done % 20 == 0 or done == len(missing_yt):
                    YT_JSON_PATH.write_text(json.dumps(yt_data, ensure_ascii=False, indent=2), encoding="utf-8")
                    print(f"[01_metadata] YouTube metadata: {done}/{len(missing_yt)}", flush=True)
    else:
        print(f"[01_metadata] Metadatos de YouTube ya completos ({len(yt_data)}).", flush=True)

    # 3. Export CSV con todos los ids conocidos (no se encoge si los mp4 se borran)
    if not todos_ids:
        print("[01_metadata] Sin videos conocidos todavía; nada que exportar.", flush=True)
        return
    rows = []
    for vid in todos_ids:
        y = yt_data.get(vid, {})
        t = tech.get(vid, {})
        it = locales.get(vid, {})
        rows.append({
            "id": vid,
            "upload_date": y.get("upload_date") or it.get("upload_date_file") or "",
            "timestamp": y.get("timestamp") or "",
            "title_es": it.get("title_file") or y.get("title") or "",
            "title_yt": y.get("title") or "",
            "duration_s": t.get("duration_s") or y.get("duration") or 0,
            "view_count": y.get("view_count") or 0,
            "like_count": y.get("like_count") or 0,
            "comment_count": y.get("comment_count") or 0,
            "like_rate_pct": y.get("like_rate_pct") or 0,
            "comment_rate_pct": y.get("comment_rate_pct") or 0,
            "size_mb": t.get("size_mb") or 0,
            "width": t.get("width") or 0,
            "height": t.get("height") or 0,
            "fps": t.get("fps") or 0,
            "tags": "|".join(y.get("tags") or []),
            "has_heatmap": bool(y.get("heatmap")),
            "filename": it.get("filename") or t.get("filename") or "",
        })
    rows.sort(key=lambda r: (r["upload_date"], r["id"]))
    with CSV_PATH.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    print(f"[01_metadata] CSV exportado en {CSV_PATH} ({len(rows)} filas).", flush=True)


if __name__ == "__main__":
    main()
