# Guía Oficial del Modo Fábrica (`escenas/1` · `papel2d` v1.2.0)

> **Alcance:** Papel 2D está retirado: esta guía solo sirve para mantener videos que ya lo usan. En 2D, los nuevos usan `vc-laboratorio2d`.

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
2. **Compilar guion:** `npm run compilar:guion -- --proyecto=<id>` → genera `guion.json` con voz y fondo de Stupy Doo (a `-10 dB`).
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

### Planos maestros (obligatorios en proyectos nuevos · fase 2)

Desde el 2026-12-22, **los proyectos nuevos solo usan planos maestros**. Las 11 plantillas clásicas de abajo componen sobre fondo plano o pizarra y puntúan 20–25 en `auditar:estetica`; solo se aceptan en `escenas.json` con `"legado": true` (proyectos anteriores). `custom` exige aprobación del dueño por beat (`npm run aprobar:custom -- --proyecto=<id> --beat=beat_XX`, terminal interactiva; si el beat cambia, hay que volver a aprobar).

El modelo **solo llena datos**: no hay `x`, `y`, `escala`, `zoom` ni `camara` (el esquema los rechaza). El motor (`libreria/papel2d/planosMaestros.js`) pone el encuadre por línea de ojos, decorado a sangre, un mueble en primer plano en los planos medios, dos planos con corte seco en la palabra `golpe` (en el primer beat, a más tardar a 1,5 s), movimiento hasta el final y los textos de los objetos fuera de la franja del subtítulo (y 872–960).

| Plano maestro | Planos que compone | `datos` |
|---|---|---|
| `situacion_cercana` | PM del personaje hablando → PP con su reacción y el objeto que la provoca. | `escenario`, `personaje` (`cabello`, `camisa`, `rol`, `lentes`, `barba`, `expresionInicial`, `accion`, `expresion`), `objeto` (`prop`, `texto` ≤ 10, `subtexto` ≤ 8), `lado` (`izquierda`/`derecha`), `golpe`. |
| `objeto_heroe` | El objeto sube en las manos (vista subjetiva) → detalle que llena el cuadro. | `escenario`, `objeto` (solo de mano: `celular_pro`, `billetera_monedas`, `llave_casa`, `contrato_legal`, `pastilla_salud`, `caja_paquete`, `bolsa_compras`), `manga`, `golpe`. |
| `dos_personas` | PM de los dos (izquierda actúa) → PP de quien reacciona. | `escenario`, `izquierda`, `derecha` (mismos campos que `personaje`), `reacciona`, `golpe`. |
| `comparacion` | PP del personaje ANTES → PP espejado AHORA (ficha de color arriba, lejos de la cara). | `escenario`, `personaje`, `antes` y `despues` (`etiqueta` ≤ 10, `expresion`, `accion`, `objeto`, `despues.escenario`), `golpe`. |
| `dato_grande` | PM del personaje contándolo → la cifra cae en el tercio superior y él reacciona. | `escenario`, `personaje` (`expresion` de la reacción), `dato` (`valor` 1–8 caracteres, `unidad` ≤ 14, `color`), `golpe`. |
| `lugar` | Entra caminando al sitio → PM cuando llega y actúa (por defecto `pensar`). | `escenario`, `personaje` (`accion`, `expresion`), `golpe`. |

- `escenario`: `sala`, `oficina`, `calle`, `tienda`, `clinica`, `carretera`.
- `accion`: `reaccionar`, `hablar`, `senalar`, `pensar`, `celebrar`, `frustrarse`.
- Los planos medios llevan un mueble en primer plano (piedra en exteriores, escritorio en oficina y clínica, madera en casa y tienda) y los pisos de calle, oficina, tienda y clínica tienen detalle en perspectiva: el tercio inferior nunca queda liso.
- Proyecto de referencia: `proyectos/_pruebas/fabrica_planos/` (6 planos maestros; juez estético 57–79 por cuadro).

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
