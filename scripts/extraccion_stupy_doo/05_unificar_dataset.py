"""Paso 4b: Unifica metadatos, grupos, transcripciones, audio (TOP_40) y visual (TOP_40 + BOTTOM_40)
en dataset_maestro.json y genera resumen_comparativo_top_vs_bottom.json con la fórmula numérica,
curvas por segundo y correlación con heatmaps para alimentar a AgentMesh + OpenCode."""
from __future__ import annotations

import json
import statistics
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
BASE = RAIZ / "referencias" / "Stupy_Doo_dataset"
META_DIR = BASE / "raw_metadata"
TRANS_DIR = BASE / "transcripts"
AUDIO_DIR = BASE / "audio_analysis"
VIS_DIR = BASE / "visual_analysis"


def safe_stats(vals: list[float]) -> dict:
    clean = [float(v) for v in vals if v is not None]
    if not clean:
        return {"n": 0}
    clean.sort()
    n = len(clean)
    return {
        "n": n,
        "mean": round(statistics.mean(clean), 2),
        "median": round(statistics.median(clean), 2),
        "p10": round(clean[max(0, int(n * 0.10))], 2),
        "p25": round(clean[max(0, int(n * 0.25))], 2),
        "p75": round(clean[min(n - 1, int(n * 0.75))], 2),
        "p90": round(clean[min(n - 1, int(n * 0.90))], 2),
        "min": round(clean[0], 2),
        "max": round(clean[-1], 2),
    }


def main() -> None:
    yt = json.loads((META_DIR / "youtube_metadata.json").read_text(encoding="utf-8"))
    tech = json.loads((META_DIR / "ffprobe_tech.json").read_text(encoding="utf-8"))
    grupos = json.loads((META_DIR / "grupos_rendimiento.json").read_text(encoding="utf-8"))
    rank_info = {r["id"]: r for r in grupos["ranking"]}

    master = []
    for r in grupos["ranking"]:
        vid = r["id"]
        y = yt.get(vid, {})
        t = tech.get(vid, {})
        tr_p = TRANS_DIR / f"{vid}.json"
        au_p = AUDIO_DIR / f"{vid}.json"
        vi_p = VIS_DIR / f"{vid}.json"

        tr = json.loads(tr_p.read_text(encoding="utf-8")) if tr_p.exists() else {}
        au = json.loads(au_p.read_text(encoding="utf-8")) if au_p.exists() else {}
        vi = json.loads(vi_p.read_text(encoding="utf-8")) if vi_p.exists() else {}

        # Compute AV sync if both audio & visual exist
        av_sync = vi.get("av_sync")
        if av_sync is None and au and vi:
            cuts = vi.get("editing", {}).get("cut_timestamps", [])
            sfx_t = [e["t_s"] for e in au.get("sfx", {}).get("events", [])]
            if cuts and sfx_t:
                matched = sum(1 for c in cuts if any(abs(c - s) <= 0.25 for s in sfx_t))
                av_sync = {
                    "cuts_with_sfx_250ms": matched,
                    "cuts_with_sfx_pct": round((matched / len(cuts)) * 100, 1),
                }

        # Heatmap peaks (top 3 most-replayed moments if YouTube provides heatmap)
        heatmap = y.get("heatmap") or []
        hm_peaks = []
        if heatmap:
            top_hm = sorted(heatmap, key=lambda h: h.get("value", 0), reverse=True)[:3]
            hm_peaks = [
                {
                    "start_s": round(h.get("start_time", 0), 1),
                    "end_s": round(h.get("end_time", 0), 1),
                    "value": round(h.get("value", 0), 3),
                }
                for h in top_hm
            ]

        # Hook duration: time of first sentence end or first pause >= 300ms within first 6s
        words = tr.get("words") or []
        hook_end_s = None
        for w in words:
            if w["e"] <= 8.0 and re_end_punct(w["w"]):
                hook_end_s = w["e"]
                break
        if hook_end_s is None and tr.get("pauses"):
            for p in tr["pauses"]:
                if 1.0 <= p["at_s"] <= 8.0:
                    hook_end_s = p["at_s"]
                    break

        rec = {
            "id": vid,
            "rank": r["rank"],
            "grupo": r["grupo"],
            "score_total": r["score_total"],
            "upload_date": r["upload_date"],
            "title_es": r["title_es"],
            "title_yt": y.get("title"),
            "view_count": y.get("view_count") or 0,
            "like_count": y.get("like_count") or 0,
            "comment_count": y.get("comment_count") or 0,
            "like_rate_pct": y.get("like_rate_pct") or 0,
            "comment_rate_pct": y.get("comment_rate_pct") or 0,
            "duration_s": t.get("duration_s") or y.get("duration") or 0,
            "tags": y.get("tags") or [],
            "has_heatmap": bool(heatmap),
            "heatmap_peaks": hm_peaks,
            "transcript": {
                "hook_3s": tr.get("hook_3s"),
                "hook_5s": tr.get("hook_5s"),
                "hook_first_sentence_end_s": hook_end_s,
                "metrics": tr.get("metrics"),
                "full_text": tr.get("full_text"),
            } if tr else None,
            "audio": {
                "voice_stem_mp3": au.get("voice_stem_mp3"),
                "voice": au.get("voice"),
                "background": au.get("background"),
                "sfx_count": au.get("sfx", {}).get("count"),
                "sfx_per_minute": au.get("sfx", {}).get("per_minute"),
            } if au else None,
            "visual": {
                "storyboard_webp": vi.get("storyboard_webp"),
                "editing": {k: v for k, v in (vi.get("editing") or {}).items() if k != "cut_timestamps"},
                "visual": vi.get("visual"),
                "av_sync": av_sync,
            } if vi else None,
        }
        master.append(rec)

    (BASE / "dataset_maestro.json").write_text(
        json.dumps(master, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    # Build comparative summary TOP_40 vs BOTTOM_40
    top40 = [m for m in master if m["grupo"] == "TOP_40"]
    bot40 = [m for m in master if m["grupo"] == "BOTTOM_40"]

    def group_metrics(grp: list[dict]) -> dict:
        return {
            "count": len(grp),
            "views": safe_stats([m["view_count"] for m in grp]),
            "like_rate_pct": safe_stats([m["like_rate_pct"] for m in grp]),
            "comment_rate_pct": safe_stats([m["comment_rate_pct"] for m in grp]),
            "duration_s": safe_stats([m["duration_s"] for m in grp]),
            "wpm": safe_stats([(m["transcript"] or {}).get("metrics", {}).get("wpm") for m in grp]),
            "word_count": safe_stats([(m["transcript"] or {}).get("metrics", {}).get("word_count") for m in grp]),
            "speech_ratio": safe_stats([(m["transcript"] or {}).get("metrics", {}).get("speech_ratio") for m in grp]),
            "avg_words_per_sentence": safe_stats([(m["transcript"] or {}).get("metrics", {}).get("avg_words_per_sentence") for m in grp]),
            "pause_count": safe_stats([(m["transcript"] or {}).get("metrics", {}).get("pause_count_ge_300ms") for m in grp]),
            "hook_first_sentence_end_s": safe_stats([(m["transcript"] or {}).get("hook_first_sentence_end_s") for m in grp]),
            "cuts_per_minute": safe_stats([(m["visual"] or {}).get("editing", {}).get("cuts_per_minute") for m in grp]),
            "avg_shot_duration_s": safe_stats([(m["visual"] or {}).get("editing", {}).get("avg_shot_duration_s") for m in grp]),
            "first_cut_s": safe_stats([(m["visual"] or {}).get("editing", {}).get("first_cut_s") for m in grp]),
            "brightness": safe_stats([(m["visual"] or {}).get("visual", {}).get("brightness_0_1") for m in grp]),
            "saturation": safe_stats([(m["visual"] or {}).get("visual", {}).get("saturation_0_1") for m in grp]),
            "contrast": safe_stats([(m["visual"] or {}).get("visual", {}).get("contrast_0_1") for m in grp]),
            "voice_f0_mean_hz": safe_stats([(m["audio"] or {}).get("voice", {}).get("f0_mean_hz") for m in grp]),
            "voice_f0_range_st": safe_stats([(m["audio"] or {}).get("voice", {}).get("f0_range_semitones") for m in grp]),
            "voice_snr_db": safe_stats([(m["audio"] or {}).get("voice", {}).get("snr_vs_bg_db") for m in grp]),
            "bg_bpm": safe_stats([(m["audio"] or {}).get("background", {}).get("estimated_bpm") for m in grp]),
            "sfx_per_minute": safe_stats([(m["audio"] or {}).get("sfx_per_minute") for m in grp]),
            "cuts_with_sfx_pct": safe_stats([(m["visual"] or {}).get("av_sync", {}).get("cuts_with_sfx_pct") for m in grp if (m["visual"] or {}).get("av_sync")]),
            "heatmaps_available": sum(1 for m in grp if m["has_heatmap"]),
        }

    # Per-second rhythm curve for TOP_40 (normalized to 0..60s and relative 0%..100% progress buckets)
    buckets_10pct = {f"{i*10}-{(i+1)*10}%": {"v_db": [], "bg_db": [], "sfx_hits": 0, "cut_hits": 0, "hm_vals": []} for i in range(10)}
    for m in top40:
        vid = m["id"]
        dur = max(float(m["duration_s"] or 1.0), 1.0)
        au_p = AUDIO_DIR / f"{vid}.json"
        vi_p = VIS_DIR / f"{vid}.json"
        if au_p.exists():
            au = json.loads(au_p.read_text(encoding="utf-8"))
            for pt in au.get("timeline_1s", []):
                idx = min(9, int((pt["s"] / dur) * 10))
                k = f"{idx*10}-{(idx+1)*10}%"
                buckets_10pct[k]["v_db"].append(pt["v_db"])
                buckets_10pct[k]["bg_db"].append(pt["bg_db"])
            for ev in au.get("sfx", {}).get("events", []):
                idx = min(9, int((ev["t_s"] / dur) * 10))
                buckets_10pct[f"{idx*10}-{(idx+1)*10}%"]["sfx_hits"] += 1
        if vi_p.exists():
            vi = json.loads(vi_p.read_text(encoding="utf-8"))
            for ct in vi.get("editing", {}).get("cut_timestamps", []):
                idx = min(9, int((ct / dur) * 10))
                buckets_10pct[f"{idx*10}-{(idx+1)*10}%"]["cut_hits"] += 1
        hm = yt.get(vid, {}).get("heatmap") or []
        for h in hm:
            mid = (h.get("start_time", 0) + h.get("end_time", 0)) / 2.0
            idx = min(9, int((mid / dur) * 10))
            buckets_10pct[f"{idx*10}-{(idx+1)*10}%"]["hm_vals"].append(h.get("value", 0))

    rhythm_curve_top40 = {}
    for k, b in buckets_10pct.items():
        rhythm_curve_top40[k] = {
            "avg_voice_db": round(statistics.mean(b["v_db"]), 2) if b["v_db"] else None,
            "avg_bg_db": round(statistics.mean(b["bg_db"]), 2) if b["bg_db"] else None,
            "sfx_per_video": round(b["sfx_hits"] / max(len(top40), 1), 2),
            "cuts_per_video": round(b["cut_hits"] / max(len(top40), 1), 2),
            "avg_heatmap": round(statistics.mean(b["hm_vals"]), 3) if b["hm_vals"] else None,
        }

    # Compact prompt-ready tables of TOP_40 and BOTTOM_40 for OpenCode
    def compact_list(grp: list[dict]) -> list[dict]:
        out = []
        for m in grp:
            out.append({
                "rank": m["rank"],
                "id": m["id"],
                "date": m["upload_date"],
                "title": m["title_es"],
                "views": m["view_count"],
                "like_pct": m["like_rate_pct"],
                "dur_s": m["duration_s"],
                "wpm": (m["transcript"] or {}).get("metrics", {}).get("wpm"),
                "cuts_pm": (m["visual"] or {}).get("editing", {}).get("cuts_per_minute"),
                "hook_3s": (m["transcript"] or {}).get("hook_3s"),
                "hook_5s": (m["transcript"] or {}).get("hook_5s"),
                "hook_end_s": (m["transcript"] or {}).get("hook_first_sentence_end_s"),
                "sfx_pm": (m["audio"] or {}).get("sfx_per_minute") if m["audio"] else None,
                "f0_hz": (m["audio"] or {}).get("voice", {}).get("f0_mean_hz") if m["audio"] else None,
                "heatmap_peaks": m["heatmap_peaks"],
                "text_excerpt": ((m["transcript"] or {}).get("full_text") or "")[:450],
            })
        return out

    summary = {
        "TOP_40_stats": group_metrics(top40),
        "BOTTOM_40_stats": group_metrics(bot40),
        "TOP_40_rhythm_curve_by_10pct": rhythm_curve_top40,
        "TOP_40_videos": compact_list(top40),
        "BOTTOM_40_videos": compact_list(bot40),
    }

    (BASE / "resumen_comparativo_top_vs_bottom.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"[05_unificar] dataset_maestro.json ({len(master)} videos) y resumen_comparativo_top_vs_bottom.json generados.", flush=True)


def re_end_punct(word: str) -> bool:
    return bool(word) and word[-1] in ".!?"


if __name__ == "__main__":
    main()
