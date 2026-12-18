"""Pase visual VL con OpenCode (opencode/nemotron-3.5-super-vl-free) sobre una muestra
equilibrada de 20 videos TOP_40 vs 20 videos BOTTOM_40.
Todo el código, rutas, variables y salidas están en español."""
from __future__ import annotations

import json
import re
import statistics
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

RAIZ_PROYECTO = Path(r"c:\Users\Jean\Desktop\VIDEOCODE")
CARPETA_DATASET = RAIZ_PROYECTO / "referencias" / "Stupy_Doo_dataset"
CARPETA_VISUAL = CARPETA_DATASET / "visual_analysis"
CARPETA_GRILLAS = CARPETA_DATASET / "storyboards"
ARCHIVO_GRUPOS = CARPETA_DATASET / "raw_metadata" / "grupos_rendimiento.json"
ARCHIVO_SALIDA = CARPETA_VISUAL / "catalogo_visual_vl.json"

MODELO_VL = "opencode/nemotron-3.5-super-vl-free"

PROMPT_SISTEMA = """Eres un director de arte y analista técnico de animación 3D (Three.js / cel-shading) para Shorts educativos.
Observa la grilla 4x4 (16 cuadros cronológicos) del video adjunto y devuelve ÚNICAMENTE un objeto JSON válido en español (sin markdown, sin texto fuera del JSON) con esta estructura exacta:
{
  "planos_pct": {
    "isometrico_3_4_general": 0,
    "primer_plano_detalle_mecanico": 0,
    "corte_transversal_o_explosion": 0,
    "diagrama_2d_fondo_liso": 0
  },
  "estetica_y_contraste": {
    "fondo_dominante": "pastel_brillante | gris_neutro | diagrama_casi_negro | escenario_completo",
    "hex_fondo_aprox": "#RRGGBB",
    "hex_pieza_protagonista_aprox": "#RRGGBB",
    "estilo_contornos_y_sombras": "cel_shading_lineas_negras | lineas_negras_sombras_planas | 3d_suave_sin_contorno | 2d_vectorial_plano | mixto",
    "motivo_contraste": "explicación breve en 1 frase del nivel de contraste entre fondo y sujeto"
  },
  "anotaciones_en_pantalla": {
    "frecuencia": "nula | baja | media | alta",
    "elementos_presentes": ["flechas_direccionales", "lineas_de_cota", "etiquetas_texto", "circulos_enfasis_o_lupas"],
    "zona_pantalla": "tercio_superior | centro | tercio_inferior | multiple",
    "respeta_zona_segura_shorts": true
  },
  "movimiento_y_transiciones": {
    "patron_dominante": "rotacion_orbital | zoom_progresivo_detalle | ensamblaje_desensamblaje | cambio_seco_escena | mixto",
    "patrones_detectados": ["rotacion_orbital", "zoom_progresivo_detalle"]
  }
}
Reglas estrictas:
- Los 4 valores numéricos dentro de planos_pct deben ser enteros entre 0 y 100 y sumar exactamente 100.
- En elementos_presentes usa solo valores de la lista dada (o lista vacía [] si no hay anotaciones).
- En patrones_detectados usa solo valores de: rotacion_orbital, zoom_progresivo_detalle, ensamblaje_desensamblaje, cambio_seco_escena.
- Responde SOLO el JSON puro."""


def extraer_json(texto: str) -> dict | None:
    texto = texto.strip()
    # Quitar cercas ```json si aparecieran
    texto = re.sub(r"^```(?:json)?\s*", "", texto)
    texto = re.sub(r"\s*```$", "", texto)
    inicio = texto.find("{")
    fin = texto.rfind("}")
    if inicio == -1 or fin == -1 or fin <= inicio:
        return None
    try:
        return json.loads(texto[inicio : fin + 1])
    except Exception:
        return None


def extraer_texto_ndjson(stdout: str) -> tuple[str, str | None]:
    textos: list[str] = []
    error_detectado: str | None = None
    for linea in stdout.splitlines():
        linea = linea.strip()
        if not linea:
            continue
        try:
            ev = json.loads(linea)
        except Exception:
            continue
        if not isinstance(ev, dict):
            continue
        if ev.get("type") == "error" or ev.get("error"):
            err = ev.get("error")
            if isinstance(err, dict):
                error_detectado = str((err.get("data") or {}).get("message") or err.get("message") or err)
            else:
                error_detectado = str(err or ev.get("message") or "error")
        parte = ev.get("part") or {}
        if isinstance(parte, dict) and parte.get("type") == "text" and parte.get("text"):
            textos.append(str(parte["text"]))
        elif ev.get("type") == "text" and ev.get("text"):
            textos.append(str(ev["text"]))
    return "\n".join(textos).strip(), error_detectado


def analizar_un_video(registro: dict) -> dict:
    ruta_grilla = registro["ruta_grilla"].replace("\\", "/")
    mensaje = (
        f"Usa la herramienta read para ver la imagen {ruta_grilla}. "
        f"Es el video [{registro['id']}] ({registro['grupo']}, rango #{registro['rango']}): "
        f"'{registro['titulo']}'. Brillo={registro['brillo']}, contraste={registro['contraste']}. "
        "No edites archivos ni pidas confirmación. Devuelve ÚNICAMENTE el objeto JSON puro en español con las claves exactas: "
        "planos_pct (isometrico_3_4_general, primer_plano_detalle_mecanico, corte_transversal_o_explosion, diagrama_2d_fondo_liso; enteros que sumen 100), "
        "estetica_y_contraste (fondo_dominante: pastel_brillante|gris_neutro|diagrama_casi_negro|escenario_completo, hex_fondo_aprox, hex_pieza_protagonista_aprox, estilo_contornos_y_sombras: cel_shading_lineas_negras|lineas_negras_sombras_planas|3d_suave_sin_contorno|2d_vectorial_plano|mixto, motivo_contraste), "
        "anotaciones_en_pantalla (frecuencia: nula|baja|media|alta, elementos_presentes lista de [flechas_direccionales, lineas_de_cota, etiquetas_texto, circulos_enfasis_o_lupas], zona_pantalla: tercio_superior|centro|tercio_inferior|multiple, respeta_zona_segura_shorts booleano), "
        "movimiento_y_transiciones (patron_dominante: rotacion_orbital|zoom_progresivo_detalle|ensamblaje_desensamblaje|cambio_seco_escena|mixto, patrones_detectados lista)."
    )
    comando = [
        "opencode.cmd", "run",
        "--format", "json",
        "--auto",
        "--model", MODELO_VL,
        mensaje,
    ]
    res = subprocess.run(
        comando,
        cwd=str(RAIZ_PROYECTO),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=90,
    )
    texto_resp, err_ndjson = extraer_texto_ndjson(res.stdout or "")
    combinado = (err_ndjson or "") + " " + (res.stderr or "")
    if "content safety" in combinado.lower() or "rejected" in combinado.lower():
        return {**registro, "estado": "rechazado_filtro_seguridad", "analisis_vl": None}

    datos = extraer_json(texto_resp)
    if not datos or "planos_pct" not in datos:
        return {
            **registro,
            "estado": "error_parseo",
            "error_detalle": (err_ndjson or texto_resp or res.stderr or "")[-250:].strip(),
            "analisis_vl": None,
        }

    # Normalizar suma de planos_pct a 100
    planos = datos.get("planos_pct") or {}
    claves_planos = [
        "isometrico_3_4_general",
        "primer_plano_detalle_mecanico",
        "corte_transversal_o_explosion",
        "diagrama_2d_fondo_liso",
    ]
    valores = {k: max(0, int(round(float(planos.get(k, 0) or 0)))) for k in claves_planos}
    total = sum(valores.values())
    if total > 0 and total != 100:
        mayor = max(valores, key=valores.get)
        valores[mayor] += 100 - total
    datos["planos_pct"] = valores

    return {**registro, "estado": "ok", "analisis_vl": datos}


def construir_candidatos(ranking: list[dict], grupo: str, invertir: bool = False) -> list[dict]:
    lista = [r for r in ranking if r["grupo"] == grupo]
    if invertir:
        lista = list(reversed(lista))
    candidatos = []
    for r in lista:
        vid = r["id"]
        grilla = CARPETA_GRILLAS / f"{vid}_grid.webp"
        vis_json = CARPETA_VISUAL / f"{vid}.json"
        if not grilla.exists():
            continue
        vis = json.loads(vis_json.read_text(encoding="utf-8")) if vis_json.exists() else {}
        candidatos.append({
            "rango": r["rank"],
            "grupo": grupo,
            "id": vid,
            "fecha_subida": r["upload_date"],
            "titulo": r["title_es"],
            "vistas": r["view_count"],
            "duracion_s": r["duration_s"],
            "brillo": (vis.get("visual") or {}).get("brightness_0_1"),
            "contraste": (vis.get("visual") or {}).get("contrast_0_1"),
            "saturacion": (vis.get("visual") or {}).get("saturation_0_1"),
            "colores_dominantes": (vis.get("visual") or {}).get("dominant_colors", []),
            "cortes_por_minuto": (vis.get("editing") or {}).get("cuts_per_minute"),
            "ruta_grilla": f"referencias/Stupy_Doo_dataset/storyboards/{vid}_grid.webp",
        })
    return candidatos


def resumir_grupo(registros: list[dict]) -> dict:
    validos = [r for r in registros if r.get("estado") == "ok" and r.get("analisis_vl")]
    n = len(validos)
    if n == 0:
        return {"n_validos": 0}

    claves_planos = [
        "isometrico_3_4_general",
        "primer_plano_detalle_mecanico",
        "corte_transversal_o_explosion",
        "diagrama_2d_fondo_liso",
    ]
    prom_planos = {
        k: round(statistics.mean(r["analisis_vl"]["planos_pct"][k] for r in validos), 1)
        for k in claves_planos
    }

    def contar_pct(extractor) -> dict[str, float]:
        conteo: dict[str, int] = {}
        for r in validos:
            val = extractor(r["analisis_vl"])
            if isinstance(val, list):
                for v in set(val):
                    conteo[v] = conteo.get(v, 0) + 1
            elif val is not None:
                conteo[str(val)] = conteo.get(str(val), 0) + 1
        return {
            k: round((v / n) * 100, 1)
            for k, v in sorted(conteo.items(), key=lambda x: x[1], reverse=True)
        }

    return {
        "n_validos": n,
        "brillo_mediana": round(statistics.median(r["brillo"] for r in validos if r["brillo"] is not None), 3),
        "contraste_mediana": round(statistics.median(r["contraste"] for r in validos if r["contraste"] is not None), 3),
        "planos_pct_promedio": prom_planos,
        "fondo_dominante_pct": contar_pct(lambda a: a["estetica_y_contraste"].get("fondo_dominante")),
        "estilo_contornos_pct": contar_pct(lambda a: a["estetica_y_contraste"].get("estilo_contornos_y_sombras")),
        "anotaciones_frecuencia_pct": contar_pct(lambda a: a["anotaciones_en_pantalla"].get("frecuencia")),
        "anotaciones_elementos_pct": contar_pct(lambda a: a["anotaciones_en_pantalla"].get("elementos_presentes", [])),
        "anotaciones_zona_pct": contar_pct(lambda a: a["anotaciones_en_pantalla"].get("zona_pantalla")),
        "respeta_zona_segura_pct": round(
            (sum(1 for r in validos if r["analisis_vl"]["anotaciones_en_pantalla"].get("respeta_zona_segura_shorts")) / n) * 100,
            1,
        ),
        "movimiento_dominante_pct": contar_pct(lambda a: a["movimiento_y_transiciones"].get("patron_dominante")),
        "movimiento_detectados_pct": contar_pct(lambda a: a["movimiento_y_transiciones"].get("patrones_detectados", [])),
    }


def procesar_lote(candidatos: list[dict], previos: dict[str, dict], objetivo: int, etiqueta: str) -> list[dict]:
    resultados: list[dict] = []
    pendientes: list[dict] = []

    for c in candidatos:
        vid = c["id"]
        if vid in previos and previos[vid].get("estado") == "ok":
            resultados.append(previos[vid])
        elif vid not in previos:
            pendientes.append(c)

    faltantes = max(0, objetivo - len(resultados))
    if faltantes == 0:
        print(f"[07_visual_vl] {etiqueta}: ya completos {objetivo}/{objetivo}.", flush=True)
        return resultados[:objetivo]

    # Tomar candidatos con margen de respaldo por si alguno cae en filtro de seguridad
    cola = pendientes[: faltantes + 6]
    print(f"[07_visual_vl] {etiqueta}: existentes={len(resultados)} | procesando hasta {len(cola)} candidatos para llegar a {objetivo}...", flush=True)

    rechazados = 0
    with ThreadPoolExecutor(max_workers=2) as ejecutor:
        futuros = {ejecutor.submit(analizar_un_video, c): c["id"] for c in cola}
        for fut in as_completed(futuros):
            vid = futuros[fut]
            try:
                res = fut.result()
            except Exception as e:
                res = {"id": vid, "estado": "error_excepcion", "error_detalle": str(e), "analisis_vl": None}
            previos[vid] = res
            if res.get("estado") == "ok":
                resultados.append(res)
                print(
                    f"[07_visual_vl] {etiqueta} OK ({len(resultados)}/{objetivo}): "
                    f"[{vid}] fondo={res['analisis_vl']['estetica_y_contraste']['fondo_dominante']} | "
                    f"mov={res['analisis_vl']['movimiento_y_transiciones']['patron_dominante']}",
                    flush=True,
                )
            else:
                rechazados += 1
                print(f"[07_visual_vl] {etiqueta} OMITIDO [{vid}]: {res.get('estado')}", flush=True)

    resultados.sort(key=lambda x: x["rango"])
    print(f"[07_visual_vl] {etiqueta} finalizado: {len(resultados)} válidos ({rechazados} omitidos).", flush=True)
    return resultados[:objetivo]


def main() -> None:
    t0 = time.perf_counter()
    grupos = json.loads(ARCHIVO_GRUPOS.read_text(encoding="utf-8"))
    ranking = grupos["ranking"]

    previos: dict[str, dict] = {}
    if ARCHIVO_SALIDA.exists():
        datos_prev = json.loads(ARCHIVO_SALIDA.read_text(encoding="utf-8"))
        for v in datos_prev.get("videos", []):
            previos[v["id"]] = v

    cand_top = construir_candidatos(ranking, "TOP_40", invertir=False)
    cand_bottom = construir_candidatos(ranking, "BOTTOM_40", invertir=True)

    res_top = procesar_lote(cand_top, previos, objetivo=20, etiqueta="TOP_20")
    res_bottom = procesar_lote(cand_bottom, previos, objetivo=20, etiqueta="BOTTOM_20")

    resumen_top = resumir_grupo(res_top)
    resumen_bottom = resumir_grupo(res_bottom)

    deltas_planos = {}
    if resumen_top.get("n_validos") and resumen_bottom.get("n_validos"):
        for k in resumen_top["planos_pct_promedio"]:
            deltas_planos[k] = round(
                resumen_top["planos_pct_promedio"][k] - resumen_bottom["planos_pct_promedio"][k], 1
            )

    salida = {
        "modelo_vl": MODELO_VL,
        "descripcion": "Catálogo visual y de dirección de arte (TOP_20 vs BOTTOM_20) sobre grillas WebP 4x4",
        "resumen_comparativo": {
            "TOP_20": resumen_top,
            "BOTTOM_20": resumen_bottom,
            "deltas_planos_top_menos_bottom": deltas_planos,
        },
        "videos": res_top + res_bottom,
    }
    ARCHIVO_SALIDA.write_text(json.dumps(salida, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"[07_visual_vl] Guardado {ARCHIVO_SALIDA} con {len(res_top)} TOP + {len(res_bottom)} BOTTOM "
        f"en {time.perf_counter() - t0:.1f}s.",
        flush=True,
    )


if __name__ == "__main__":
    main()
