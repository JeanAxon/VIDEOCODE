# Guía Oficial del Modo Fábrica (`escenas/1` · `papel2d` v1.2.0)

> **Propósito:** producir shorts completos en Papel 2D Cinético definiendo los beats en `escenas.json` con componentes cerrados de `@libreria/papel2d/`, **sin carpeta `beats/` ni `utileria/` custom frágil por proyecto** (salvo `anclasPalabras.js` generado y beats ★ estrella en modo `custom`).

---

## 1. Modo I+D vs. Modo Fábrica

| Dimensión | **Modo I+D** | **Modo Fábrica (producción diaria)** |
|---|---|---|
| **Qué toca** | `motor/`, `libreria/`, `scripts/`, validado en `proyectos/_pruebas/`. | Solo `proyectos/<id>/` (`borrador_guion.md`, `guion.json`, `escenas.json`, `proyecto.json`, `index.html`, `proyecto.js`). |
| **Código JS visual** | Nuevas plantillas, props SVG, temas o post-procesos reutilizables. | **0 archivos en `beats/`** y **0 `utileria/` custom** (solo `escenas.json` + `construirBeatsDeclarativos`). |
| **Validación** | Pruebas unitarias + Playwright en `_pruebas/` + retrocompatibilidad clásica. | `pre:vuelo` + `sincronizar:sfx` + `ver:beats` + `auditoria_qa` + `render:rapido`. |

---

## 2. Flujo oficial paso a paso (0 re-síntesis innecesarias)

1. **Narrativa natural (Fase 1):** redacta `proyectos/<id>/borrador_guion.md` sin SFX (ver `reglas/GUIA_BORRADOR_GUION.md`).
2. **Compilar guion:** `npm run compilar:guion -- --proyecto=<id>` → genera `guion.json` con voz y música oficial (`fondo_adictivo_v1` a `-10 dB`).
3. **Voz y anclas:** `npm run audio -- --proyecto=<id>` + `npm run anclas:palabras -- --proyecto=<id>` (llena el caché SHA-256 de Qwen3-TTS y `utileria/anclasPalabras.js`).
4. **Dirección visual declarativa:** escribe `proyectos/<id>/escenas.json` (`version: "escenas/1"`, `motor: "papel2d"`) declarando plantillas, props, temas/post-procesos y **SFX ligados a elementos animados**.
5. **Sincronizar SFX sin re-sintetizar voz:**
   - `npm run sincronizar:sfx -- --proyecto=<id>` (valida todos los SFX contra `libreria/audio/sfx/catalogo_sfx.json` y actualiza solo `beat.sfx[]` en `guion.json`).
   - `npm run audio -- --proyecto=<id>` (reutiliza **100 % del caché SHA-256 de voz** sin invocar Python y reconstruye `mezcla.wav`).
6. **Validación y verificación visual en vivo:**
   - `npm run pre:vuelo -- --proyecto=<id>` (0 tokens).
   - `npm run ver:beats -- --proyecto=<id> --beats=1..N` + revisión visual real de frames antes de aprobar (`estado_plan.mjs --visto=...`).
7. **Masterización y render incremental:** `npm run mezcla:pro -- --proyecto=<id> --publicar` → `npm run render:rapido -- --proyecto=<id>` (editar 1 beat en `escenas.json` invalida **solo** ese beat en caché).

---

## 3. Catálogo cerrado (`papel2d` v1.2.0)

### 10 plantillas + `custom`

| Plantilla | Uso principal | Campos clave en `datos` |
|---|---|---|
| `portada_gancho` | Frame 0 descubierto al 100 % (`entra: null`, titular visible desde `t = 0`). | `prop`, `insignia`, `sello` (`texto`, `dispararEn`, `sfx`). |
| `documento_sello` | Trámite/contrato con renglones, firma progresiva y golpe de sello. | `tituloDocumento`, `subtituloDocumento`, `conFirmas`, `sello`, `etiquetaPie`. |
| `cadena_pasos` | Secuencia causa-efecto de 2–3 nodos con flechas animadas. | `disposicion` (`vertical`/`diagonal`), `pasos[]` (`prop`, `etiqueta`, `dispararEn`, `sfx`). |
| `mito_tachado` | Afirmación/prop desmentido con `tachon_x` o `cortina_bloqueo`. | `prop`, `afirmacion`, `modo`, `dispararEn`, `sfxOverlay`. |
| `cierre_resumen` | Tarjeta guardable con 3–4 puntos con check progresivo + escudo remate. | `tituloTarjeta`, `propRemate`, `remate`, `puntos[]` (`texto`, `dispararEn`, `sfx`). |
| `paso_candado` | Paso `N` de `M` con ranuras de progreso + `candado_articulado`. | `pasoActual`, `totalPasos`, `prop`, `accion` (`abrir`/`cerrar`, `sfx`), `etiquetaAntes`/`etiquetaDespues`. |
| `balanza_debate` | Contraste A vs B (`balanza` inclinable o `dos_columnas` con `VS`). | `modo`, `inclinacion`/`ganador`, `ladoA`, `ladoB`, `sfxContraste`. |
| `mapa_pines` | `mapa_america` con 2–4 pines por región y foco secuencial. | `pines[]` (`region`, `etiqueta`, `subtexto`, `dispararEn`, `sfx`). |
| `medidor_impacto` | Dato/umbral (`odometro`, `velocimetro`, `cronometro`) con alerta. | `tipoMedidor`, `valorInicial`, `valorFinal`, `prefijo`, `sufijo`, `umbral` (`dispararEn`, `sfx`). |
| `ui_movil` | `smartphone` con `notificacion`, `interruptor` (1–3 toggles) o `boton_accion`. | `escenaPantalla`, `tituloPantalla`, `notificacion`/`interruptores[]`/`boton`. |
| `custom` | Escape hatch para beats ★ estrella con módulo JS puntual en `beats/`. | Se resuelve vía `opciones.modulosCustom[beat.id]`. |

- **Fondos ambientales (`fondo`):** `estudio_limpio`, `rejilla_tecnica`, `papel_editorial`, `alerta_nocturna`.
- **Tonos de bomba (`bomba.tono`):** `exito` (verde), `alerta` (rojo), `acento` (naranja alto contraste), `oscuro` (tinta).
- **27 props (`PROPS_FABRICA`):** 12 de `componentes.js`, 3 ligeros (`escudo`, `enchufe`, `alerta`) y 12 paramétricos/animables (`smartphone`, `banco_edificio`, `balanza`, `mapa_america`, `cronometro`, `velocimetro`, `interruptor`, `tarjeta_banco`, `nevera`, `regleta`, `rayo_energia`, `candado_articulado`).

---

## 4. Esquema mínimo de un beat `escenas/1` y reglas duras

```json
{
  "id": "beat_02",
  "plantilla": "mito_tachado",
  "fondo": "estudio_limpio",
  "transicion": { "entra": "X1", "sale": "X2" },
  "titular": { "texto": "CUANTO GASTA DE VERDAD", "palabraAcento": "VERDAD" },
  "bomba": { "texto": "MEDIO VATIO", "tono": "oscuro", "dispararEn": { "palabra": "vatio" }, "sfx": "pop_titulo" },
  "datos": {
    "prop": "enchufe",
    "afirmacion": "TE DISPARA LA FACTURA",
    "modo": "tachon_x",
    "dispararEn": { "palabra": "menos" },
    "sfxOverlay": "tachon_marcador"
  }
}
```

- **Reglas obligatorias:** `paleta: "tema"` para heredar `motor/temas.js`; `entra: null` en `beat_01`; **cero emojis** Unicode; **cero `X5`**; **SFX siempre dentro de eventos de elementos** (nunca en `beat.sfx` suelto ni en `borrador_guion.md`) y existentes en `catalogo_sfx.json`; verificación visual en vivo con Playwright antes de renderizar.
