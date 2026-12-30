# PLAN MAESTRO EN 2 FASES VERIFICABLES — `<id_proyecto>`

> **Alcance:** Plantilla de los videos antiguos con PLAN_MAESTRO. Los nuevos no la usan: siguen su modo (`AGENTS.md`), con duración libre y el estilo que elige el dueño.

> **Plantilla canónica universal de producción en VIDEOCODE (`papel2d` / `editorial2d` / `3d` / `hibrido`).**
> **Fuente única de límites duros y perfiles:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No copies umbrales numéricos a mano; el motor resuelve el perfil (`stupy_doo`, `editorial2d`, `ingenieria_3d`, `hibrido`) desde `guion.json` (`perfil`/`estilo`) y `proyecto.json` (`modo`) y bloquea incumplimientos.
> **Catálogo cerrado de SFX:** [`libreria/audio/sfx/catalogo_sfx.json`](../../libreria/audio/sfx/catalogo_sfx.json).
>
> **Reglas operativas obligatorias:**
> 1. **Contexto mínimo:** lee solo [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) y [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No leas `libreria/*.js` completos ni `utileria/anclasPalabras.js` completo.
> 2. **Dos fases estrictas:** **Fase 1 (Guion y Línea Física)** se congela y aprueba en Compuerta 1 (`0` tokens visuales) antes de abrir **Fase 2 (Dirección Técnica)** y escribir código de `beats/`.
> 3. **Candado real `--visto`:** `estado_plan.mjs --visto=A-B` exige evidencia vigente en `salida/<id>/ver_beats_meta.json` (rango exacto cubierto + mismo hash SHA-1 de cada `beats/beat_XX.js` + PNG existente en disco + cero beats congelados). No se puede aprobar en ráfaga.
> 4. **Revisor 3D/Híbrido:** en `modo: "3d"` o `"hibrido"`, `ver:beats` ejecuta `motor/revisor.js` y escribe `salida/<id>/ver_beats_revisor3d.json` (encuadre de objetos marcados con `etiquetar()`, frames vacíos y variación entre beats).
> 5. **Respaldos y estado vivo:** no edites `AUTO:ESTADO_PLAN` a mano. Crea snapshot (`scripts/snapshots.mjs crear`) antes de cambios grandes.
> 6. **Escucha humana obligatoria antes de publicar:** `npm run auditar:audio` no sustituye escuchar completo `salida/<id>/mezcla_pro.wav` y revisar fotogramas clave del MP4 final.

<!-- AUTO:ESTADO_PLAN:INICIO -->
<!-- Se actualiza automáticamente al correr el pipeline o `npm run estado:plan -- --proyecto=<id_proyecto>` -->
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y perfil del motor

- **ID / Carpeta:** `<id_proyecto>` · `proyectos/<id_proyecto>/`
- **Modo en `proyecto.json`:** `<papel2d | editorial2d | 3d | hibrido>`
- **Perfil en `guion.json` (`perfil`/`estilo`):** `<stupy_doo | editorial2d | ingenieria_3d | hibrido>` *(debe ser coherente con `proyecto.json`)*
- **Resolución:** `720×1280` · `30 fps` *(coherente entre `proyecto.json` e `index.html`)*
- **Concepto visual rector:** *«Nombre del objeto/maqueta/metáfora central»*
- **Rigor editorial:** cero marcas reales, cero cifras sin verificar en `investigacion.md`, aviso informativo al cierre si aplica.

---

## FASE 1 — Guion y Línea Física *(se congela antes de TTS y 3D)*

> **Regla de congelamiento:** no se sintetiza audio definitivo ni se crea ningún archivo en `beats/` hasta que esta tabla esté cerrada y validada en Compuerta 1. Prohibidos los saltos cronológicos o inconsistencias físicas entre beats consecutivos.

### 1.1 Resumen cuantitativo contra `reglas/limites_duros.json`
- **Perfil activo:** `<stupy_doo | editorial2d | ingenieria_3d | hibrido>`
- **Total de beats:** `<N>`
- **Conteo real de palabras:** `<palabras>` *(solo informa: duración y palabras son libres)*
- **Duración estimada pre-TTS:** `<segundos>` s *(palabras ÷ WPM del perfil + suma de pausas)*
- **Música oficial:** `<pista>` de `libreria/audio/musica/` (`volumenDb`, ducking y fades de `limites_duros.json`; cero scripts generadores locales)
- **Voz:** oraciones completas dentro de cada beat (cero frases partidas entre beats), `sintetizarPorFrase: true`, pausas dentro de `limites_duros.json`.

### 1.2 Guion cerrado y tabla de estado físico (`antes → después`)

| Beat | Texto cerrado (oraciones completas) | Palabras | Estado físico ANTES | Cambio / acción en beat | Estado físico DESPUÉS |
|---|---|---:|---|---|---|
| `beat_01` | «...» | 0 | Estado inicial desde Frame 0 | Acción concreta sin saltos | Estado resultante que hereda `beat_02` |
| `beat_02` | «...» | 0 | Hereda estado final de `beat_01` | Acción concreta | Estado resultante que hereda `beat_03` |

### 1.3 Cierre obligatorio de Compuerta 1 (0 tokens visuales)

```bash
npm run pre:vuelo -- --proyecto=<id_proyecto> && npm run audio -- --proyecto=<id_proyecto> && npm run anclas:palabras -- --proyecto=<id_proyecto> && node scripts/auditoria_qa.mjs --proyecto=<id_proyecto> --solo-guion-audio
```

- [ ] `pre:vuelo` sin errores de sintaxis, coherencia `proyecto.json ↔ guion.json ↔ index.html`, palabras/duración proyectada ni SFX inexistentes.
- [ ] `qa_guion_audio.json` aprobado (`reglas_fallo === 0` y sin alertas de relleno en escalera ni SFX incoherentes con el perfil).

---

## FASE 2 — Dirección Técnica *(aterrizada al motor)*

> **Solo iniciar tras Compuerta 1 en verde.** Ningún beat puede inventar piezas fuera del inventario ni usar SFX ajenos a `libreria/audio/sfx/catalogo_sfx.json`.

### 2.0 Contrato verificable de dirección visual (obligatorio antes de crear código)
1. **Base 2D/2.5D Editorial (`papel2d`) por defecto:** ilustraciones limpias e icónicas con un **máximo de `2–3` elementos activos por beat**. Reservar Three.js (`modo: "3d"` o `"hibrido"`) **únicamente como excepción explícita** cuando un mecanismo exija rotación volumétrica imposible de aclarar en 2D.
2. **Progresión espacial obligatoria (prohibido abrir en esquema técnico abstracto):**
   - **Frame 0 (Ancla cotidiana):** objeto completo y reconocible en su contexto familiar.
   - **Puente espacial:** giro 2D limpio, apertura física o capa de **rayos X** (carcasa translúcida) que muestre dónde vive el mecanismo dentro del objeto real.
   - **Retorno a lo sólido:** al llegar a consejos prácticos o vida diaria, volver al objeto físico reconocible.
3. **Escenas limpias + *Match Cuts* (sin obligación de plano secuencia único):** usar cortes limpios o *match cuts* hacia escenas dedicadas cuando el guion cambie de concepto o use metáforas externas (p. ej. alcohol en la piel, billetes, encuestas), sin amontonar todo encima de un solo diagrama.
4. **Economía de texto y prohibición de micro-widgets HUD:** máximo **`2` capas de texto simultáneas**: Titular + Karaoke (más sello `bomba` breve solo en beats clave). **Prohibido** fabricar tarjetitas HUD con texto pequeño para rellenar beats o cumplir cuotas; si una idea importa, se anima grande y clara en el área héroe.
5. **Higiene técnica `@libreria/papel2d`:** velos protectores (`velo-sup` `y:0..248`, `velo-inf` `y:855..1030`) montados con `montarVelosProtectores` / `ui.velos` (`zIndex: 15`) encima de la escena y debajo de la UI (nunca en `capas.medio`); curvas expresivas deterministas (`anticiparSalida`, `llegadaConPeso`, `respirarSutil`); cero alias `crear*` en utilerías compartidas.

### 2.1 Inventario cerrado de piezas y utilería (desde Frame 0)
- **Módulos `@libreria/*` reutilizados:** *(no copiar módulos de `libreria/` dentro de `utileria/` ni declarar alias `crear*` compartidos)*
- **Excepción 3D/Híbrido (si aplica):** justificación explícita de rotación volumétrica + registro con `etiquetar(malla, { nombre, prioridad })` de `@motor/revisor.js`.
- **Piezas / escenas del proyecto (`utileria/`):**

| ID pieza / escena | Tipo (`SVG 2D` / `3D`) | Existe desde | Escenas donde actúa | Notas de estado / rayos X |
|---|---|---|---|---|
| `objeto_ancla` | SVG 2D | `beat_01` (Frame 0) | `exterior`, `rayos_x`, `resumen` | Carcasa reconocible antes de abrir rayos X |

### 2.2 Tabla obligatoria de dirección por beat (`720×1280`)
- **Zonas seguras (`reglas/limites_duros.json`):** titular `y: 64..236` (`<= 620 px` ancho útil), bomba `y: 240..340` *(solo beats clave)*, héroe `x: 36..674, y: 340..856`, subtítulos `y: 872..960`, prohibido Shorts `x >= 674, y >= 980`.
- **Valores permitidos:** `Escena` = `exterior | rayos_x | metafora | macro | resumen` · `Transición` = `corte | match_cut | rayos_x | giro_2d | camara`.

| Beat | Escena | Foco único (`100 %`; resto `15–20 %` o fondo limpio) | Transición | Acción física muda (causa-efecto en `1 s` sin audio: entra → cambia → sale) | Ritmo (anticipación + movimiento + *hold* lectura) | Cámara / Capas seguras |
|---|---|---|---|---|---|---|
| `beat_01` | `exterior` | Objeto completo en contexto cotidiano | `match_cut` | Entra objeto real; interacción cotidiana revela el síntoma físico visible | `anticiparSalida` + acción principal + `respirarSutil` (`hold`) | `[x, y, z]` · solo Titular + Karaoke |

### 2.3 Mapa de SFX verificado contra `libreria/audio/sfx/catalogo_sfx.json`
> **Reglas mecánicas de SFX:** todos los nombres deben existir en `catalogo_sfx.json`; evitar repetición excesiva (`> 4` veces o `> 25 %` de beats en perfiles técnicos), evitar patrón uniforme de `enProgreso` en escalera y prohibir categoría `papel_oficina` en `ingenieria_3d` / `hibrido` salvo excepción explícita (`permitirCategoria: true`).

| Beat | SFX (`nombre` exacto en `catalogo_sfx.json`) | Categoría | Momento (`enSeg` / ancla narrativa) | Justificación física/editorial |
|---|---|---|---|---|
| `beat_01` | `whoosh_corto`, `cimientos_subir` | `movimiento`, `madera_piedra` | `0.04 s`, `0.55 s` | Entrada y asentamiento de la pieza |

### 2.4 Generación de esqueletos, validación de frames iniciales y producción por tandas

```bash
npm run esqueleto:beat -- --proyecto=<id_proyecto> --modo=<modo_proyecto> --todos
```

1. **Compuerta de Styleframes (obligatoria antes de animar):** por cada escena nueva o tanda, generar y mostrar primero al usuario los **frames iniciales** (`ver:beats` / captura inicial) para aprobar estética, detalle de props y metáfora visual. Solo tras su visto bueno o ajustes, animar el resto de la escena (Fases A/B/C, cámara y transiciones).
2. Ejecuta cada tanda respetando el rango exacto que reporta `node scripts/estado_plan.mjs --proyecto=<id_proyecto>` (`SIGUIENTE PASO`). Abre visualmente cada `salida/<id_proyecto>/ver_beats.png` antes de aprobar `--visto=A-B`:

```bash
npm run pre:vuelo -- --proyecto=<id_proyecto> && npm run ver:beats -- --proyecto=<id_proyecto> --beats=A..B && node scripts/estado_plan.mjs --proyecto=<id_proyecto> --visto=A-B
```

---

## 3. Cierre, Auditoría Completa, Mezcla Pro y Render Final

```bash
npm run pre:vuelo -- --proyecto=<id_proyecto> && npm run qa -- --proyecto=<id_proyecto> && npm run auditar:audio -- --proyecto=<id_proyecto> && npm run mezcla:pro -- --proyecto=<id_proyecto> --publicar && npm run render:rapido -- --proyecto=<id_proyecto> && npm run tokens:runs && npm run aprendizajes
```

### Verificación final y escucha humana obligatoria previa a publicación
- [ ] Revisar visualmente en el MP4 final la hoja de contacto y cortes clave (cero solapes, cero recortes 3D, cero frames vacíos).
- [ ] Reproducir completo `salida/<id_proyecto>/mezcla_pro.wav` y `salida/<id_proyecto>/<id_proyecto>.mp4` (dicción, balance voz/música, pertinencia de SFX y subtítulos karaoke).
- [ ] Al confirmar el MP4 final, ejecutar: `node scripts/estado_plan.mjs --proyecto=<id_proyecto> --visto=mp4`.
