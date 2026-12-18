"""Prepara la muestra equilibrada de 20 videos TOP_40 y 20 videos BOTTOM_40
con sus rutas de grilla WebP y métricas base para el pase visual con OpenCode VL."""
from __future__ import annotations

import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
BASE = RAIZ / "referencias" / "Stupy_Doo_dataset"
GRUPOS_JSON = BASE / "raw_metadata" / "grupos_rendimiento.json"
VIS_DIR = BASE / "visual_analysis"
GRID_DIR = BASE / "storyboards"
SALIDA = VIS_DIR / "muestra_visual_40.json"


def construir_registro(item: dict) -> dict | None:
    vid = item["id"]
    grilla = GRID_DIR / f"{vid}_grid.webp"
    vis_json = VIS_DIR / f"{vid}.json"
    if not grilla.exists():
        return None
    vis = json.loads(vis_json.read_text(encoding="utf-8")) if vis_json.exists() else {}
    return {
        "rango": item["rank"],
        "grupo": item["grupo"],
        "id": vid,
        "fecha_subida": item["upload_date"],
        "titulo": item["title_es"],
        "vistas": item["view_count"],
        "duracion_s": item["duration_s"],
        "brillo": (vis.get("visual") or {}).get("brightness_0_1"),
        "contraste": (vis.get("visual") or {}).get("contrast_0_1"),
        "saturacion": (vis.get("visual") or {}).get("saturation_0_1"),
        "colores_dominantes": (vis.get("visual") or {}).get("dominant_colors", []),
        "cortes_por_minuto": (vis.get("editing") or {}).get("cuts_per_minute"),
        "ruta_grilla": f"referencias/Stupy_Doo_dataset/storyboards/{vid}_grid.webp",
    }


def main() -> None:
    grupos = json.loads(GRUPOS_JSON.read_text(encoding="utf-8"))
    ranking = grupos["ranking"]

    top_candidatos = [r for r in ranking if r["grupo"] == "TOP_40"]
    # Los 20 peores ordenados desde el último hacia arriba
    bottom_candidatos = [r for r in reversed(ranking) if r["grupo"] == "BOTTOM_40"]

    muestra_top = []
    for r in top_candidatos:
        reg = construir_registro(r)
        if reg:
            muestra_top.append(reg)
        if len(muestra_top) == 20:
            break

    muestra_bottom = []
    for r in bottom_candidatos:
        reg = construir_registro(r)
        if reg:
            muestra_bottom.append(reg)
        if len(muestra_bottom) == 20:
            break

    salida = {
        "descripcion": "Muestra equilibrada 20 TOP_40 vs 20 BOTTOM_40 para análisis visual VL",
        "total_top": len(muestra_top),
        "total_bottom": len(muestra_bottom),
        "top_20": muestra_top,
        "bottom_20": muestra_bottom,
    }
    SALIDA.write_text(json.dumps(salida, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[06_preparar_muestra_visual] Listo: {len(muestra_top)} TOP y {len(muestra_bottom)} BOTTOM en {SALIDA}", flush=True)


if __name__ == "__main__":
    main()
