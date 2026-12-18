"""Consolida los 4 lotes del pase visual VL en catalogo_visual_vl.json con estadísticas
exactas y tabla comparativa TOP_20 vs BOTTOM_20 (100% en español)."""
from __future__ import annotations

import json
import statistics
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CARPETA_VISUAL = RAIZ / "referencias" / "Stupy_Doo_dataset" / "visual_analysis"
ARCHIVO_MUESTRA = CARPETA_VISUAL / "muestra_visual_40.json"
ARCHIVO_SALIDA = CARPETA_VISUAL / "catalogo_visual_vl.json"

LOTES = [
    "lote_top_01_10.json",
    "lote_top_11_20.json",
    "lote_bottom_01_10.json",
    "lote_bottom_11_20.json",
]


def resumir_grupo(registros: list[dict], meta_por_id: dict[str, dict]) -> dict:
    n = len(registros)
    if n == 0:
        return {"n": 0}

    claves_planos = [
        "isometrico_3_4_general",
        "primer_plano_detalle_mecanico",
        "corte_transversal_o_explosion",
        "diagrama_2d_fondo_liso",
    ]
    planos_prom = {
        k: round(statistics.mean(float((r.get("planos_pct") or {}).get(k, 0) or 0) for r in registros), 1)
        for k in claves_planos
    }

    def contar_pct(extractor) -> dict[str, float]:
        conteo: dict[str, int] = {}
        for r in registros:
            val = extractor(r)
            if isinstance(val, list):
                for v in set(val):
                    if v:
                        conteo[str(v)] = conteo.get(str(v), 0) + 1
            elif val is not None and val != "":
                conteo[str(val)] = conteo.get(str(val), 0) + 1
        return {
            k: round((v / n) * 100, 1)
            for k, v in sorted(conteo.items(), key=lambda x: x[1], reverse=True)
        }

    brillos = [meta_por_id[r["id"]]["brillo"] for r in registros if r["id"] in meta_por_id and meta_por_id[r["id"]].get("brillo") is not None]
    contrastes = [meta_por_id[r["id"]]["contraste"] for r in registros if r["id"] in meta_por_id and meta_por_id[r["id"]].get("contraste") is not None]

    hex_fondos = [
        (r.get("estetica_y_contraste") or {}).get("hex_fondo_aprox")
        for r in registros
        if (r.get("estetica_y_contraste") or {}).get("hex_fondo_aprox")
    ]
    hex_piezas = [
        (r.get("estetica_y_contraste") or {}).get("hex_pieza_protagonista_aprox")
        for r in registros
        if (r.get("estetica_y_contraste") or {}).get("hex_pieza_protagonista_aprox")
    ]

    respeta_segura = sum(
        1 for r in registros if (r.get("anotaciones_en_pantalla") or {}).get("respeta_zona_segura_shorts") is True
    )

    return {
        "n": n,
        "brillo_mediana": round(statistics.median(brillos), 3) if brillos else None,
        "contraste_mediana": round(statistics.median(contrastes), 3) if contrastes else None,
        "planos_pct_promedio": planos_prom,
        "fondo_dominante_pct": contar_pct(lambda r: (r.get("estetica_y_contraste") or {}).get("fondo_dominante")),
        "estilo_contornos_pct": contar_pct(lambda r: (r.get("estetica_y_contraste") or {}).get("estilo_contornos_y_sombras")),
        "anotaciones_frecuencia_pct": contar_pct(lambda r: (r.get("anotaciones_en_pantalla") or {}).get("frecuencia")),
        "anotaciones_elementos_pct": contar_pct(lambda r: (r.get("anotaciones_en_pantalla") or {}).get("elementos_presentes") or []),
        "anotaciones_zona_pct": contar_pct(lambda r: (r.get("anotaciones_en_pantalla") or {}).get("zona_pantalla")),
        "respeta_zona_segura_pct": round((respeta_segura / n) * 100, 1),
        "movimiento_dominante_pct": contar_pct(lambda r: (r.get("movimiento_y_transiciones") or {}).get("patron_dominante")),
        "movimiento_detectados_pct": contar_pct(lambda r: (r.get("movimiento_y_transiciones") or {}).get("patrones_detectados") or []),
        "muestra_hex_fondos": hex_fondos[:12],
        "muestra_hex_piezas": hex_piezas[:12],
    }


def main() -> None:
    muestra = json.loads(ARCHIVO_MUESTRA.read_text(encoding="utf-8"))
    meta_por_id = {x["id"]: x for x in muestra["top_20"] + muestra["bottom_20"]}

    todos: list[dict] = []
    for nombre in LOTES:
        ruta = CARPETA_VISUAL / nombre
        datos = json.loads(ruta.read_text(encoding="utf-8"))
        if isinstance(datos, dict) and "videos" in datos:
            datos = datos["videos"]
        todos.extend(datos)

    top_20 = [r for r in todos if r.get("grupo") == "TOP_40"]
    bottom_20 = [r for r in todos if r.get("grupo") == "BOTTOM_40"]

    res_top = resumir_grupo(top_20, meta_por_id)
    res_bot = resumir_grupo(bottom_20, meta_por_id)

    deltas_planos = {
        k: round(res_top["planos_pct_promedio"][k] - res_bot["planos_pct_promedio"][k], 1)
        for k in res_top["planos_pct_promedio"]
    }

    salida = {
        "modelo_vl": "opencode/nemotron-3.5-super-vl-free",
        "descripcion": "Catálogo visual y de dirección de arte (20 TOP_40 vs 20 BOTTOM_40) consolidado en español",
        "resumen_comparativo": {
            "TOP_20": res_top,
            "BOTTOM_20": res_bot,
            "deltas_planos_top_menos_bottom": deltas_planos,
        },
        "videos": todos,
    }
    ARCHIVO_SALIDA.write_text(json.dumps(salida, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[08_consolidar] Guardado {ARCHIVO_SALIDA}: {len(top_20)} TOP + {len(bottom_20)} BOTTOM.", flush=True)
    print(json.dumps(salida["resumen_comparativo"], ensure_ascii=False, indent=2), flush=True)


if __name__ == "__main__":
    main()
