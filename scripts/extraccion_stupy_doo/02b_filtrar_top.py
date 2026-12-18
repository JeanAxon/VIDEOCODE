"""Paso 2b: Clasifica los 181 Shorts en TOP_40, MEDIO y BOTTOM_40 usando canal_stats.csv
según vistas (log-normalizadas), tasa de interacción (likes + comentarios) y fecha reciente."""
from __future__ import annotations

import csv
import json
import math
from datetime import datetime
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
META_DIR = RAIZ / "referencias" / "Stupy_Doo_dataset" / "raw_metadata"
CSV_IN = META_DIR / "canal_stats.csv"
OUT_JSON = META_DIR / "grupos_rendimiento.json"
OUT_CSV = META_DIR / "canal_stats_grupos.csv"


def minmax(vals: list[float]) -> list[float]:
    lo, hi = min(vals), max(vals)
    if hi <= lo:
        return [0.5 for _ in vals]
    return [(v - lo) / (hi - lo) for v in vals]


def main() -> None:
    with CSV_IN.open("r", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))

    n = len(rows)
    if n == 0:
        raise RuntimeError("canal_stats.csv está vacío")

    # Parse numeric features
    log_views = []
    eng_rates = []
    recency_days = []

    dates = []
    for r in rows:
        ud = (r.get("upload_date") or "20250101").strip()
        try:
            dt = datetime.strptime(ud, "%Y%m%d")
        except ValueError:
            dt = datetime(2025, 1, 1)
        dates.append(dt)
    max_dt = max(dates)

    # Mediana de engagement para imputar si algún video solo vino del flat-playlist sin likes
    known_eng = [
        float(r.get("like_rate_pct") or 0) + 10.0 * float(r.get("comment_rate_pct") or 0)
        for r in rows
        if float(r.get("like_rate_pct") or 0) > 0
    ]
    med_eng = sorted(known_eng)[len(known_eng) // 2] if known_eng else 5.0

    for r, dt in zip(rows, dates):
        views = float(r.get("view_count") or 0)
        like_rate = float(r.get("like_rate_pct") or 0)
        comm_rate = float(r.get("comment_rate_pct") or 0)
        log_views.append(math.log10(max(views, 1.0)))
        eng = (like_rate + 10.0 * comm_rate) if like_rate > 0 else med_eng
        eng_rates.append(eng)
        age_days = max(0, (max_dt - dt).days)
        recency_days.append(-age_days)

    nv = minmax(log_views)
    ne = minmax(eng_rates)
    nr = minmax(recency_days)

    # Score compuesto: 55% vistas (log), 25% interacción, 20% recencia
    scored = []
    for r, sv, se, sr in zip(rows, nv, ne, nr):
        score = round(0.55 * sv + 0.25 * se + 0.20 * sr, 4)
        item = dict(r)
        item["score_views"] = round(sv, 4)
        item["score_engagement"] = round(se, 4)
        item["score_recency"] = round(sr, 4)
        item["score_total"] = score
        scored.append(item)

    scored.sort(key=lambda x: x["score_total"], reverse=True)

    for idx, item in enumerate(scored, 1):
        item["rank"] = idx
        if idx <= 40:
            item["grupo"] = "TOP_40"
        elif idx > n - 40:
            item["grupo"] = "BOTTOM_40"
        else:
            item["grupo"] = "MEDIO"

    top_40 = [x for x in scored if x["grupo"] == "TOP_40"]
    medio = [x for x in scored if x["grupo"] == "MEDIO"]
    bottom_40 = [x for x in scored if x["grupo"] == "BOTTOM_40"]

    def group_summary(grp: list[dict]) -> dict:
        views = [int(float(x["view_count"] or 0)) for x in grp]
        likes = [float(x["like_rate_pct"] or 0) for x in grp]
        durs = [float(x["duration_s"] or 0) for x in grp]
        return {
            "count": len(grp),
            "avg_views": round(sum(views) / len(views)),
            "median_views": sorted(views)[len(views) // 2],
            "min_views": min(views),
            "max_views": max(views),
            "avg_like_rate_pct": round(sum(likes) / len(likes), 2),
            "avg_duration_s": round(sum(durs) / len(durs), 1),
            "date_range": [min(x["upload_date"] for x in grp), max(x["upload_date"] for x in grp)],
        }

    out = {
        "formula_score": "0.55 * minmax(log10(views)) + 0.25 * minmax(like_rate_pct + 10*comment_rate_pct) + 0.20 * minmax(recency)",
        "total": n,
        "resumen": {
            "TOP_40": group_summary(top_40),
            "MEDIO": group_summary(medio),
            "BOTTOM_40": group_summary(bottom_40),
        },
        "TOP_40_ids": [x["id"] for x in top_40],
        "MEDIO_ids": [x["id"] for x in medio],
        "BOTTOM_40_ids": [x["id"] for x in bottom_40],
        "ranking": [
            {
                "rank": x["rank"],
                "grupo": x["grupo"],
                "id": x["id"],
                "upload_date": x["upload_date"],
                "title_es": x["title_es"],
                "view_count": int(float(x["view_count"] or 0)),
                "like_rate_pct": float(x["like_rate_pct"] or 0),
                "comment_rate_pct": float(x["comment_rate_pct"] or 0),
                "duration_s": float(x["duration_s"] or 0),
                "score_total": x["score_total"],
            }
            for x in scored
        ],
    }

    OUT_JSON.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

    with OUT_CSV.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=list(scored[0].keys()))
        writer.writeheader()
        writer.writerows(scored)

    print(f"[02b_filtrar_top] Clasificados {n} videos:", flush=True)
    for gname in ("TOP_40", "MEDIO", "BOTTOM_40"):
        s = out["resumen"][gname]
        print(
            f"  {gname:9s}: n={s['count']:3d} | med_views={s['median_views']:>9,} | "
            f"avg_views={s['avg_views']:>9,} | like%={s['avg_like_rate_pct']}% | "
            f"fechas={s['date_range'][0]}..{s['date_range'][1]}",
            flush=True,
        )
    print(f"[02b_filtrar_top] Top 5 ganadores:", flush=True)
    for x in top_40[:5]:
        print(f"  #{x['rank']} [{x['id']}] {x['upload_date']} | {int(float(x['view_count'])):,} vistas | {x['title_es']}", flush=True)


if __name__ == "__main__":
    main()
