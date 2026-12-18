<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 12/12/2026, 15:43:45)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=zhou_qunfei_cristal` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-21`, `--visto=mp4`.

**Progreso:** **3/9 pasos listos** · **Gasto:** sin medición aún (`npm run tokens:runs` al cerrar cada fase)

### ▶ SIGUIENTE PASO: `C2.0` — Base visual + esqueletos (`--modo=papel2d`) + utilería SVG
```bash
npm run esqueleto:beat -- --proyecto=zhou_qunfei_cristal --modo=papel2d --todos
```

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 21 beats · música: fondo_tension_v1 |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 64/100 (VERDE) |
| [ ] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:no · proyecto.js:no · utilería:0 · beats:0/21 |
| [ ] | C2.1 | Tanda visual beats 1..6 + visión | 0/6 beats en disco |
| [ ] | C2.2 | Tanda visual beats 7..12 + visión | 0/6 beats en disco |
| [ ] | C2.3 | Tanda visual beats 13..18 + visión | 0/6 beats en disco |
| [ ] | C2.4 | Tanda visual beats 19..21 + visión | 0/3 beats en disco |
| [ ] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:no · mezcla_pro:OK · mp4:no |
<!-- AUTO:ESTADO_PLAN:FIN -->

# PLAN MAESTRO — `zhou_qunfei_cristal` · «La obrera que convirtió un cristal de reloj en el imperio de tu pantalla»

> **Arquitectura aprobada por el autor:** **Híbrido VIDEOCODE (Compuerta 1: guion, voz `Qwen3-TTS`, anclas `faster_whisper`, SFX, `mezcla_pro`) + HyperFrames con gramática `vox-explainer` (`720×1280`, 30 fps, fotos reales descargadas, cutouts transparentes, 5 ilustraciones editoriales de archivo, plano secuencia y permanencia por *carriers* + `ledger.json`).**
> **Fuente única de límites duros de Compuerta 1:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).
> **Reglas obligatorias de plano secuencia y continuidad:** [vox-explainer/references/motion-continuity.md](file:///C:/Users/Jean/.agents/skills/vox-explainer/references/motion-continuity.md) + `seam-stamp.mjs` / `seam-gate.mjs`.

---

## 1. Ficha editorial y concepto rector

| Dimensión | Decisión fija |
|---|---|
| **ID / Carpeta** | `zhou_qunfei_cristal` · `proyectos/zhou_qunfei_cristal/` |
| **Formato** | Vertical 9:16 (`720×1280`, 30 fps), ~2,5 min (21 beats, Compuerta 1 VIDEOCODE) |
| **Objeto portador permanente (*Carrier*)** | **El cristal:** nace como pantalla táctil en la mano del espectador (beat 1) → se convierte en el cristal circular de reloj en Shenzhen (beats 6–11) → bandeja de lentes del taller de 1993 (beats 12–13) → pantalla del **Motorola RAZR V3** (beats 14–17) → vidrio del **iPhone 2007**, **Samsung** y **Tesla** (beats 18–20) → cierra en la misma pantalla del beat 1 (bucle circular en beat 21). |
| **Voz** | `narrador_principal` (`Qwen3-TTS`, `velocidadVoz: 1.10`, sin `duracionMinSeg`) |
| **Música** | `fondo_tension_v1` (pista oficial permitida en `limites_duros.json`, 100→112 BPM Dm→F, no repetida en los últimos proyectos, `volumenDb: -8`, ducking oficial) |
| **Paleta editorial («Cristal y Tinta»)** | Papel archivo `#FBFAF8` / `#F4F1EA` · Tinta `#1A1A1A` · Pizarra industrial (actos de fábrica/crisis) `#12161E` · Amarillo portador Vox `#FFE619` · Cian óptico cristal `#45B6E8` · Rojo ultimátum/alerta `#D93B2B` · Gris espécimen `#EFECE4` |
| **Tipografía** | `Archivo Black` / `Montserrat 900` (titulares) · `Georgia` serif (fechas/recortes de prensa) · `JetBrains Mono 800` (telemetría: `1993`, `HK$20,000`, `2003`, `$18B`) |
| **Política de activos (Mix documental honesto)** | **15 fotos reales verificadas** de Wikimedia Commons (CC / CC0, con registro en `hyperframes/assets/CREDITOS_FOTOS.json`), **3 cutouts transparentes** (`recorte_razr_v3.png`, `recorte_cristal_reloj.png`, `recorte_zhou_retrato.png` + `foto_samsung_pantalla.png` y `foto_paginas_amarillas.png` ya sin fondo) y **5 ilustraciones editoriales gouache/tinta** solo para escenas históricas sin archivo fotográfico libre. **Slot de reemplazo editorial:** si más adelante consigues una foto de prensa con licencia de Zhou Qunfei, basta sustituir `assets/ilustraciones/ilust_zhou_retrato.jpg` (variable `data-var-src`). |

---

## 2. Verificación de hechos (Investigación)

Fuentes verificadas: *The New York Times* (perfil de David Barboza, 2015), *Forbes* (perfil y lista tiempo real 2025–2026), *Hurun Rich List* (2025–2026), *South China Morning Post*, *Wikipedia* (en/zh) y *Inc.*.

| # | Dato del borrador | Veredicto | Evidencia / Matiz aplicado en `guion.json` |
|---|---|---|---|
| 1 | Aldea rural en Hunan, madre muerta a los 5 años, cerdos y patos | **Confirmado** | Xiangxiang, Hunan (n. 1970); madre falleció a los 5 años; crió cerdos y patos para sostener la casa. |
| 2 | Padre casi ciego y sin dedos por accidente industrial; hábito de precisión milimétrica | **Confirmado (cita real)** | Cita directa en *NYT*: *"My father had lost his eyesight, so if we placed something somewhere, it had to be in the right spot, exactly, or something could go wrong. That's the attention to detail I demand at the workplace."* |
| 3 | A los 16 deja la escuela y migra a Shenzhen; fábrica de cristales de reloj, 16–18 h, ~$1/día | **Confirmado** | Reportado en *NYT* / *Forbes* / *Leaders League* (~1 dólar diario, jornadas de hasta 16–18 h). |
| 4 | Clases nocturnas cerca de Univ. de Shenzhen: contabilidad, computadoras, aduanas, licencia de conducir | **Confirmado** | Confirmado en biografía de *NYT* / *Wikipedia* / *Tatler Asia*. |
| 5 | Carta de renuncia a los 3 meses → jefe la asciende hasta dirigir la planta | **Confirmado** | Carta educada diciendo que quería aprender más; el gerente la promovió repetidamente hasta dirigir la operación. |
| 6 | 1993, 22 años, HK\$20,000 (~USD \$2,600–\$3,000), departamento con familiares | **Confirmado** | En el guion se cita exacto **"veinte mil dólares de Hong Kong"** (dato primario sin redondeo impreciso). |
| 7 | Páginas amarillas puerta a puerta; vendió su casa dos veces para pagar nómina | **Confirmado** | Reportado en *Forbes* / *Leaders League*. |
| 8 | 2003, Motorola RAZR V3, ultimátum "solo responde sí o no", tinta se desprendía del cristal, fusión con serigrafía de relojería | **Confirmado** | Reportado en *NYT* / *Inc.* / *Forbes*. En 2003 funda Lens Technology y en 2007 despega con el primer iPhone. |
| 9 | Fabrica cristal táctil para Apple, Samsung, Huawei y Tesla | **Confirmado** | Confirmado en *Forbes* / *Tatler* / listado dual de Hong Kong 2025. |
| 10 | Patrimonio superando los \$18,000 millones | **Confirmado con matiz temporal** | *Forbes* fluctúa entre \$12–13B según bolsa; *Hurun Rich List* (2025–2026) estimó ~127–128B yuanes (~**\$18–19B USD**). Por rigor, el guion dice **"llegó a superar los dieciocho mil millones de dólares"** (pasado verificado, no cifra fija perpetua). |

---

## 3. Inventario de activos verificados (`hyperframes/assets/`)

### 3.1 Fotos reales descargadas (Wikimedia Commons · CC / CC0)
* `assets/fotos/foto_silicon_valley.jpg` — Stanford Main Quad & Hoover Tower (contraste mito Silicon Valley)
* `assets/fotos/foto_hunan_aldea.jpg` — Aldea rural y colinas de Hunan, China
* `assets/fotos/foto_fabrica_shenzhen.jpg` — Línea de ensamblaje industrial de precisión en Shenzhen
* `assets/fotos/foto_universidad_shenzhen.jpg` — Campus de la Universidad de Shenzhen
* `assets/fotos/foto_cristal_reloj.jpg` — Macro real de cristal facetado de reloj
* `assets/fotos/foto_billetes_hk.jpg` — Billete histórico de dólar de Hong Kong (HSBC)
* `assets/fotos/foto_paginas_amarillas.png` — Directorio Páginas Amarillas (PNG transparente)
* `assets/fotos/foto_motorola_razr_v3.jpg` — Motorola RAZR V3 (primer plano de pantalla de cristal)
* `assets/fotos/foto_cristal_roto.jpg` — Pantalla de teléfono agrietada/rayada (contraste)
* `assets/fotos/foto_iphone_2007.jpg` — Primer iPhone 2007 en dock (vidrio frontal brillante)
* `assets/fotos/foto_samsung_pantalla.png` — Smartphone pantalla cristal curvo (PNG transparente)
* `assets/fotos/foto_tesla_pantalla.jpg` — Pantalla táctil de vidrio de Tesla Model 3
* `assets/fotos/foto_lens_tech_entrada.jpg` — Entrada monumental real de **LENS 蓝思科技** (Changsha, Hunan)
* `assets/fotos/foto_lens_tech_campus.jpg` — Complejo industrial real de Lens Technology
* `assets/fotos/foto_liuyang_parque.jpg` — Edificio con letrero **蓝思科技 (Lens Technology)** en Liuyang, Hunan

### 3.2 Recortes sin fondo (*Carriers* para plano secuencia y *zoom-isolation*)
* `assets/recortes/recorte_cristal_reloj.png` — Cristal circular de reloj (654×654 PNG limpio)
* `assets/recortes/recorte_razr_v3.png` — Motorola RAZR V3 recortado a píxel exacto (779×1400 PNG limpio)
* `assets/recortes/recorte_zhou_retrato.png` — Retrato editorial recortado con la mano libre para sostener el *carrier* SVG animado
* *(Además `foto_samsung_pantalla.png` y `foto_paginas_amarillas.png` ya son transparentes nativos)*

### 3.3 Ilustraciones editoriales gouache y tinta (solo pasajes sin archivo libre)
* `assets/ilustraciones/ilust_zhou_retrato.jpg` — Retrato editorial de Zhou Qunfei con halo amarillo Vox y placa de cristal
* `assets/ilustraciones/ilust_hunan_precision.jpg` — Niña en Hunan alineando taza, palillos, cuchillo y bambú para su padre casi ciego
* `assets/ilustraciones/ilust_clases_nocturnas.jpg` — Obrera de 16 años estudiando contabilidad, PC y aduanas de noche en Shenzhen
* `assets/ilustraciones/ilust_carta_renuncia.jpg` — Entrega de la carta de renuncia sobre bandejas de cristales de reloj
* `assets/ilustraciones/ilust_taller_1993.jpg` — Taller familiar de 1993 en departamento rentado de 3 cuartos con rasqueta de serigrafía

---

## 4. Arquitectura de Plano Secuencia y Permanencia (21 beats)

### Reglas cinematográficas aplicadas
1. **Corriente dominante (`LEFT`, `x: -1`):** los avances cronológicos fluyen hacia la izquierda (`power4.in` salida → `power4.out` entrada, corte en medio del movimiento, **cero crossfades**).
2. **Vectores reservados con significado:**
   * **`Z +1` (*zoom-isolation push*):** entrar físicamente dentro de una foto para aislar un objeto real (p. ej., pantalla del teléfono → interior de fábrica; cristal de reloj → serigrafía; Motorola RAZR → lupa sobre la tinta).
   * **`Z -1` (*inverse zoom-through*):** llegada de revelación grande (taller pequeño que retrocede para revelar el campus real de Lens Technology y la grilla Apple/Samsung/Huawei/Tesla).
   * **`Y -1` (ascenso):** golpe de autoridad (carta de renuncia → directora de planta; fortuna récord).
3. **Permanencia del *Carrier* (El Cristal + Círculo Amarillo `#FFE619`):** el círculo óptico amarillo y la silueta del cristal viajan de un beat al siguiente con coordenadas registradas en `hyperframes/ledger.json`, verificables con `seam-gate.mjs` (`≤ 30 px` centro / `≤ 10 %` tamaño en *zoom-isolation*, `≤ 12 px / 5 %` en empalmes sellados).
4. **Contrato de densidad (`vox-explainer`):** ningún beat permanece estático > 2,5 s; elementos con paso editorial a 12 fps (`stepEase`), cámara suave a 30 fps, mínimo 2 eventos visuales sincronizados a palabras clave de `anclasPalabras.js` por beat.

### Mapa de 21 beats (Receta + Activo + Vector de Plano Secuencia)

| Beat | Acto | Receta `vox-explainer` | Activos reales / editoriales | Vector salida → siguiente | *Carrier* permanente |
|---|---|---|---|---|---|
| **01** | Gancho | **Zoom-isolation entry** | `foto_samsung_pantalla.png` + `foto_silicon_valley.jpg` | `Z +1` (entra al cristal de la pantalla) | Pantalla cristal negro + halo `#FFE619` |
| **02** | Mito vs. Realidad | **Two-panel compare** | `foto_silicon_valley.jpg` (tachada) vs `ilust_zhou_retrato.jpg` + `foto_fabrica_shenzhen.jpg` | `X -1` (corriente LEFT) | Línea de fractura / reflejo cristal |
| **03** | Hunan | **Newsprint layering + Evidence stack** | `foto_hunan_aldea.jpg` + sello de archivo `HUNAN · 1970` | `Z +1` (entra a una casa de la aldea) | Ventana de luz cálida |
| **04** | El padre | **Full-frame hold + callouts** | `ilust_hunan_precision.jpg` + cotas milimétricas SVG (`0.0 mm`) sobre taza/cuchillo/bambú | `X -1` (paneo sobre la mesa alineada) | Regla/eje de alineación amarillo |
| **05** | El arma | **Zoom-isolation swap** | Detalle de objetos alineados → morfosis geométrica a lente circular (`recorte_cristal_reloj.png`) | `Z +1` (atraviesa la lente) | **Lente circular de reloj** |
| **06** | Shenzhen 16 años | **Zoom-isolation arrival** | `foto_fabrica_shenzhen.jpg` + `recorte_cristal_reloj.png` + contador `$1 / DÍA` | `X -1` (cinta transportadora) | Cristal de reloj rodando en línea |
| **07** | 18 horas | **Specimen / Shift clock** | `foto_cristal_reloj.jpg` + dial SVG `18 HORAS` girando + tachón rojo | `Z +1` (entra a la noche por la ventana) | Aguja / destello relojero |
| **08** | Clases nocturnas | **Full-frame hold + callouts** | `ilust_clases_nocturnas.jpg` + `foto_universidad_shenzhen.jpg` + 4 sellos (`CONTABILIDAD`, `PC`, `ADUANAS`, `LICENCIA`) | `X -1` | Lámpara cálida / hoja de planos |
| **09** | Plano completo | **Blueprint diagram overlay** | Esquema de fábrica SVG sobre `foto_fabrica_shenzhen.jpg` (flujo insumo → aduana → cliente) | `X -1` | Plano azul cian `#45B6E8` |
| **10** | Carta de renuncia | **Zoom-isolation (spotlight)** | `ilust_carta_renuncia.jpg` (zoom hacia la carta blanca en círculo `#FFE619`) | `Y -1` (ascenso de autoridad) | Carta doblada / banda amarilla |
| **11** | Ascenso | **Lower-third + organigrama** | `recorte_zhou_retrato.png` + escalera jerárquica SVG (`OBRERA → DIRECTORA`) sobre `foto_fabrica_shenzhen.jpg` | `X -1` | Placa de cargo + cristal de reloj |
| **12** | Taller 1993 | **Evidence stack + hold** | `foto_billetes_hk.jpg` (`HK$20,000`) + `ilust_taller_1993.jpg` (`1993 · 3 CUARTOS`) | `X -1` | Bandeja de cristales circulares |
| **13** | Páginas amarillas y 2 casas | **Two-panel + strike tension** | `foto_paginas_amarillas.png` (drive-past) + 2 tarjetas de casa tachadas en rojo `#D93B2B` (`NÓMINA PAGADA`) | `Z +1` (vibración telefónica) | Silueta de teléfono entrando |
| **14** | Llamada 2003 | **Circle reveal + shatter** | `foto_cristal_roto.jpg` (rayaduras plásticas) + año `2003` + `recorte_razr_v3.png` asomando | `Z +1` (entra a la pantalla del RAZR) | **Motorola RAZR V3 cutout** |
| **15** | Ultimátum Motorola | **Full-frame cutout + binary gate** | `recorte_razr_v3.png` flotando sobre fondo `#12161E` + compuerta gigante `[ SÍ ] / [ NO ]` | `Z +1` (pulsa `[ SÍ ]`) | Marco rectangular de pantalla RAZR |
| **16** | Muro técnico | **Diagrama de falla (tinta)** | Macro SVG de gota de tinta desprendiéndose del vidrio + `foto_motorola_razr_v3.jpg` | `X -1` | Corte transversal del vidrio |
| **17** | Mecanismo (Fusión) | **Two-panel mechanism demo** | `recorte_cristal_reloj.png` (serigrafía relojera) + `recorte_razr_v3.png` → **fusión verificable en pantalla** (capas adheridas) | `Z -1` (inverse zoom-through payoff) | Vidrio óptico sellado brillando |
| **18** | 2007 iPhone + Lens Tech | **Inverse zoom-through arrival** | `recorte_razr_v3.png` → `foto_iphone_2007.jpg` → apertura a `foto_lens_tech_entrada.jpg` (`LENS 蓝思科技`) | `X -1` | Placa de vidrio táctil |
| **19** | Imperio invisible | **Specimen grid (4 celdas llenas)** | Grid 2×2 sobre azul espécimen `#58BCEC`: `foto_iphone_2007.jpg` (Apple), `foto_samsung_pantalla.png` (Samsung), `foto_lens_tech_campus.jpg` (Huawei/Plantas), `foto_tesla_pantalla.jpg` (Tesla) | `Y -1` (elevación bursátil) | Cuadrícula de pantallas |
| **20** | \$18,000 millones | **Circle reveal + odómetro** | `foto_liuyang_parque.jpg` + `recorte_zhou_retrato.png` + círculo `#FFE619` + contador `$18,000 M` | `Z -1` (regreso circular al inicio) | Círculo amarillo + placa cristal |
| **21** | Cierre circular | **Mirror of the open** | Regreso a `ilust_hunan_precision.jpg` (flash rápido) fundido en el reflejo de `foto_samsung_pantalla.png` (misma pantalla del beat 01) | Bucle perfecto al beat 01 | **Pantalla cristal (loop)** |

---

## 5. Protocolo de ejecución (por fases verificadas)

1. **Compuerta 1 (VIDEOCODE — 0 tokens visuales):**
   * `npm run pre:vuelo -- --proyecto=zhou_qunfei_cristal`
   * `npm run audio -- --proyecto=zhou_qunfei_cristal`
   * `npm run anclas:palabras -- --proyecto=zhou_qunfei_cristal`
   * `node scripts/auditoria_qa.mjs --proyecto=zhou_qunfei_cristal --solo-guion-audio` (exigir `estado_general === "aprobado"`, cero fallos y cero alertas).
2. **Design Pass (Hoja de Contactos estática — parada de aprobación antes de animar los 21 beats):**
   * Generar hoja de contactos visual con los activos reales y el diseño de estilo editorial + piloto de empalme (`beat_01 → beat_02` y `beat_14 → beat_15` con *zoom-isolation*).
3. **Producción en HyperFrames + `seam-stamp` / `seam-gate`:**
   * Construir beats por actos en `hyperframes/compositions/beat_01..21.html` con `ledger.json`, verificar con `npx hyperframes check --json` y `seam-gate.mjs`.
4. **Masterización y render final:**
   * `npm run mezcla:pro -- --proyecto=zhou_qunfei_cristal --publicar` → copiar `mezcla_pro.wav` a `hyperframes/assets/mezcla.wav` → render final en HyperFrames + revisión humana de audio e imagen.
