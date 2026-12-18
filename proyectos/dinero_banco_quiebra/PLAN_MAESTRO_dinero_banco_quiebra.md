# PLAN MAESTRO VIRAL EN 2 FASES — `dinero_banco_quiebra` (v4 · Estándar Cinematográfico Papel 2D + Plano Secuencia)

> **Plan de producción replicable en VIDEOCODE (`@libreria/papel2d/index.js`). Ejecutable de punta a punta por cualquier LLM agente sin contexto previo para replicar exactamente el resultado final de `dinero_banco_quiebra`.**
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No inventes parámetros fuera de ese archivo; el motor valida automáticamente contra él.
>
> **Qué define esta v4 (estándar definitivo aprobado por el autor):**
> 1. **Narración clara frase por frase:** `generar_audio.mjs` usa **`sintetizarPorFrase: true`** por defecto (`dividirEnFrases` + pausa limpia interna `pausaEntreFrasesSeg: 0.18 s`, caché SHA-256 por oración), perfil `narrador_principal`, `velocidadVoz: 1.0`, `nivelarRitmoPorBeat: true`, `wpmObjetivoBeat: 190` y tope estricto **`velocidadMaxBeat: 1.06`** (nunca doble `atempo` sobre derivados de caché). Pausas por beat `0.44–0.50 s` (media ~`0.455 s`).
> 2. **Audio musical a `-8 dB` e ingeniería SFX de estudio:** música oficial a **`volumenDb: -8`** (estándar global en `limites_duros.json` y `catalogo.json`), **1 SFX temático distinto por beat** en `tBomba` (nunca repetir `bomba_riser_hit` 24 veces) y mezcla maestra con `mezcla_pro.mjs` (rotación anti-repetición por familias, paneo estéreo inteligente dejando el centro libre para la voz, variación espectral, micro-Haas y reverb diferenciada por bus).
> 3. **CTA explícito a mitad del video (estilo Facebook):** el beat central (`beat_12`) rompe abiertamente la cuarta pared (*«Pausa un segundo. Si te gusta este contenido, compártelo…»*) con panel estilo **Facebook** (`#1877F2`, `PAUSA RÁPIDA`, 3 botones grandes `ME GUSTA` / `COMENTAR` / `COMPARTIR` con iconos separados de las letras y **20 likes/corazones voladores** SVG). Nunca esconder un CTA dentro de un beat explicativo.
> 4. **Plano secuencia real con zoom y permanencia (`crearPlanoSecuencia2D`):** cero cortinillas opacas (`TRANSICIONES = {}`). Durante `0.72 s` entre beats (`durViajeMitad = 0.36`), **ambas escenas están visibles simultáneamente** alternando **`zoomIn`**, **`zoomOut`** y desplazamientos verticales/laterales con empate exacto al píxel en `u = 0.5`, además de `closeup` intra-beat.
> 5. **Avatar estilizado en primer plano + fondo pintura fluida azul-verde:** `crearAvatarAutorEstilizado` de `@libreria/papel2d/index.js` (`primerPlano: true`, `zIndex: 19`, `y: 976`, `s: 1.12`, `drop-shadow` 2.5D) montado **sobre** la explicación sin ensuciarla y **estable por bloques/actos** (≤ 5 cambios de costado en todo el video para no marear). Fondo con `PALETAS_PINTURA_AZUL_VERDE` + `crearFondoPinturaFluida` (4 manchas radiales sin `filter: blur`, velo superior de legibilidad y mini-bóveda testigo en `x: 618, y: 276`).
> 6. **Densidad pedagógica continua (cero beats «solo temblando»):** cada idea/frase del guion dentro de un beat (cada 2–3 s) dispara su propia representación visual sincronizada con `palabra(...)`, replegando el prop previo a plano secundario mientras el nuevo toma protagonismo. Usa **4 subagentes paralelos por tandas** (`1..6`, `7..12`, `13..18`, `19..24`) y audita visualmente todas las hojas PNG de `ver:beats` antes de renderizar.
>
> **Reglas operativas obligatorias:**
> 1. Lee [`reglas/ESTUDIO_PAPEL2D.md`](../../reglas/ESTUDIO_PAPEL2D.md), [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) y [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No leas `utileria/anclasPalabras.js` completo ni los `.js` internos de `libreria/`.
> 2. **Compuerta 1 verde antes de animar (`0` tokens visuales):** `pre:vuelo` → `audio` → `anclas:palabras` → `auditoria_qa --solo-guion-audio`.
> 3. **Determinismo y zonas seguras:** cero `Math.random()`, `Date.now()`, CSS `transition`, emojis Unicode ni `X5`; `lim(v, min, max)` ya admite 3 argumentos en `@libreria/papel2d/fx2d.js`.
> 4. **Estado vivo automático:** no edites el bloque `AUTO:ESTADO_PLAN` a mano. Refresca con `estado_plan.mjs`.
> 5. **Respaldos y escucha humana obligatoria:** crea snapshot antes de grandes cambios (`scripts/snapshots.mjs crear`) y realiza escucha humana completa de `salida/dinero_banco_quiebra/mezcla_pro.wav` antes de publicar.

<!-- AUTO:ESTADO_PLAN:INICIO -->
## Estado vivo automático *(0 tokens · actualizado: 12/12/2026, 01:18:42)*
> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=dinero_banco_quiebra` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-24`, `--visto=mp4`.

**Progreso:** **9/9 pasos listos** · **Gasto:** 2,888,962 tokens (estimados) · 429% más vs. `cuenta_congelada` (545,827)

### ✅ PROYECTO COMPLETO — Listo para publicar en Facebook Reels *(pendiente escucha humana final de `mezcla_pro.wav`)* .

| Hecho | ID | Paso | Evidencia real en disco |
|---|---|---|---|
| [x] | C1.1 | Guion y manifiesto (`proyecto.json` + `guion.json`) | 24 beats · música: stupy_doo_audio_1_original |
| [x] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | audio OK · anclas OK |
| [x] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | puertas 7/7 · Stupy Doo 64/100 (VERDE) |
| [x] | C2.0 | Base visual + esqueletos (`--modo=papel2d`) + utilería SVG | index:OK · proyecto.js:OK · utilería:3 · beats:24/24 |
| [x] | C2.1 | Tanda visual beats 1..6 + visión | revisado con visión (hash 55198a61add4) |
| [x] | C2.2 | Tanda visual beats 7..12 + visión | revisado con visión (hash f7fe96e10c7d) |
| [x] | C2.3 | Tanda visual beats 13..18 + visión | revisado con visión (hash 094384392305) |
| [x] | C2.4 | Tanda visual beats 19..24 + visión | revisado con visión (hash 0bc061843d1d) |
| [x] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | qa:puertas 14/14 (80/100) · mezcla_pro:OK · mp4:OK y verificado |
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y concepto rector

- **ID / Carpeta:** `dinero_banco_quiebra` · `proyectos/dinero_banco_quiebra/`.
- **Título de trabajo:** «Qué pasa con tu dinero en el banco si el banco quiebra (y cómo evitar perderlo)».
- **Concepto visual rector (v4):** *«LA BÓVEDA Y EL COLCHÓN · CLASE EN PLANO SECUENCIA»* — el **Avatar Estilizado del Autor** (`crearAvatarAutorEstilizado` de `@libreria/papel2d/index.js`: sombrero de copa con brillo y hebilla dorada, monóculo minimalista, bigote, frac azul marino, chaleco esmeralda, corbatín dorado y puntero con destello) guía al espectador en **primer plano** por un tablero continuo de pintura fluida **azul y verde** donde cada frase del guion cobra vida con metáforas de papel recortado, acercamientos de cámara (`closeup`) y transiciones `zoomIn`/`zoomOut`/travelling sin cortinillas opacas.
- **Voz (configuración validada):** perfil `narrador_principal` (`Qwen/Qwen3-TTS-12Hz-0.6B-Base`), **`sintetizarPorFrase: true`** (48 oraciones completas sintetizadas por separado, pausa interna `0.18 s`), `velocidadVoz: 1.0`, `nivelarRitmoPorBeat: true`, `wpmObjetivoBeat: 190`, `velocidadMaxBeat: 1.06` → ritmo natural `~164.7 WPM`, precisión Whisper `97.9 %`.
- **Música de fondo:** `stupy_doo_audio_1_original` (`libreria/audio/musica/stupy_doo_audio_1_original.wav`, loop, **`volumenDb: -8`**, ducking `threshold: 0.02`, `ratio: 5.5`, `attack: 12`, `release: 260`, fades `0.4 / 0.7 s`).
- **SFX de estudio:** 20 SFX temáticos distintos asignados al `tBomba` de cada beat (`puerta_boveda`, `babilonia_cofre_tesoro`, `babilonia_monedas_bolsa`, `puerta_golpe_cara`, `glitch_error`, `hielo_crujir`, `sello_goma`, `babilonia_gong_oro`, `tachon_marcador`, `tictac_reloj`, `confeti_pop`, `disco_drop`, `babilonia_vidrio_roto`, `llave_abrir`, `succion_boveda`, `pluma_firma`, `sello_llenado`, `telefono_vibra`, `babilonia_pergamino_sello`, `encaje_pvc`, `babilonia_fanfarria_oro`, `cierre_feliz`) + rotación anti-repetición, paneo estéreo, filtro de color espectral y micro-Haas en `scripts/mezcla_pro.mjs`.
- **CTA explícito en mitad del video (`beat_12`):** ruptura clara de cuarta pared (*«Pausa un segundo. Si te gusta este contenido, compártelo con alguien que tenga ahorros en el banco y cuéntame en los comentarios si viviste ese feriado.»*) con panel visual estilo Facebook + 20 likes/corazones voladores. Cero CTA mezclados en beats explicativos (se limpió el `beat_03`).
- **Rigor editorial:** cero marcas reales («Banco Ejemplo»); cifras solo `$12.000` (ficticio, etiquetado) y `$32.000` (verificado en `fuentes.md`); feriado rotulado `MARZO 1999` (verificado). Aviso al cierre: «Informativo — no es asesoría financiera».
- **Límites técnicos:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).

---

## 1. Compuerta 1 — Guion, Audio Frase por Frase, Anclas y QA (0 tokens visuales)

1. Redacta `guion.json` asegurando:
   - Cada beat contiene **1 a 3 oraciones completas** (empieza en mayúscula/`¿` y termina en `.`/`?`/`!`; **nunca** partir una frase entre dos beats).
   - `voz`: `velocidadVoz: 1.0`, `nivelarRitmoPorBeat: true`, `wpmObjetivoBeat: 190`, `velocidadMaxBeat: 1.06` (`sintetizarPorFrase: true` y `pausaEntreFrasesSeg: 0.18` ya vienen por defecto en `scripts/generar_audio.mjs`).
   - Pausas por beat: `0.08 + 0.36 = 0.44 s` normal y `0.08 + 0.42 = 0.50 s` en los 6 beats de respiro (media `~0.455 s`, dentro de `0.37–0.47 s`). En `beat_12` (CTA): `0.14 + 0.36 = 0.50 s`.
   - `musica.volumenDb: -8`.
   - Asigna un **SFX temático distinto** al golpe principal de cada beat (respeta la curva crescendo `formula_curva_sfx_crescendo`).
2. Ejecuta Compuerta 1 completa (en Windows PowerShell usa `npm.cmd` si `npm.ps1` está restringido):
   ```bash
   npm run pre:vuelo -- --proyecto=dinero_banco_quiebra && npm run audio -- --proyecto=dinero_banco_quiebra && npm run anclas:palabras -- --proyecto=dinero_banco_quiebra && node scripts/auditoria_qa.mjs --proyecto=dinero_banco_quiebra --solo-guion-audio
   ```
3. Verifica dicción con Whisper (objetivo ≥ 95 % de precisión media); si una sola frase suena rara, borra únicamente su `.hash` en `salida/<id>/cache_audio/frases/<beat>__f<k>.wav.hash` y corre `npm run audio` (re-sintetiza solo esa frase en ~10 s).

---

## 2. Compuerta 2 — Arquitectura Visual, Plano Secuencia y Producción por Tandas

### Paso 2.0 — Base visual conectada al motor `@libreria/papel2d/index.js`

1. **`proyecto.js` + `index.html` + `utileria/fuentes.js`:** cableado estándar Papel 2D (`crearEscenaBase`, `crearTimeline`, `sincronizarBeatsConProyecto`, fuentes **Poppins 800/900** y **JetBrains Mono 800**).
2. **`utileria/quiebra.js` (fábrica `armarBeat` sobre primitivas del motor):**
   - Importa del motor: `crearAvatarAutorEstilizado` y `crearPlanoSecuencia2D` de `@libreria/papel2d/index.js`, más `crearFXPantalla` de `@libreria/fxPantalla.js`.
   - **Fondo vivo azul-verde (`ACTOS`):** 6 actos diferenciados en gama azul cielo, cobalto, cian, aguamarina, turquesa, esmeralda y menta con **4 manchas radiales de pintura fluida** (`radial-gradient`, cero `filter: blur`) orbitando con `tiempoEnActo`, velo luminoso superior (`y: 0..280`) para legibilidad del titular, líneas diagonales, horizonte de suelo continuo, 6 motas de papel y **mini-bóveda testigo** (`x: 618, y: 276`) con puntos de progreso del acto.
   - **Plano secuencia real (`PLANO_SEC = crearPlanoSecuencia2D({ totalBeats: 24, durViajeMitad: 0.36 })`):**
     - `TRANSICIONES = {}` (cero cortinillas opacas).
     - En cada frontera (`0.72 s`), renderiza **simultáneamente** la escena saliente y la entrante alternando **`zoomIn`**, **`zoomOut`**, `der`, `izq`, `abajo`, `arriba`, con empate exacto al píxel en `u = 0.5` (`tRenderEsc = n > 1 && tLocal < DUR_VIAJE_MITAD ? DUR_VIAJE_MITAD : tLocal`) e interpolación suave de color de fondo (`mezclaColor`) al cambiar de acto.
   - **Avatar estable en primer plano (`capaAvatar`, `zIndex: 19`):**
     - `crearAvatarAutorEstilizado(capaAvatar, C, { primerPlano: true })`, montado **sobre** la explicación (`y: 976`, `s: 1.12`, `drop-shadow` 2.5D), en `x: 92` (izq) o `x: 628` (der).
     - **Regla anti-mareo (`COREOGRAFIA_AVATAR`):** se mantiene anclado por bloques/actos (máx. 5 cambios de costado en todo el video: `1: izq · 2–5: der · 6–12: izq · 13–16: der · 17–19: izq · 20–21: der · 22–24: izq`); en `zoomIn`/`zoomOut` ajusta sutilmente su escala sin cruzar la pantalla; en `beat_12` y `beat_24` usa `modo: 'saludo'` levantando el sombrero.
3. **`utileria/componentesBanco.js`:** repertorio SVG de papel recortado (bóveda, mini-banco, colchón, balanza, tarjeta, cajero, bloque de hielo, termómetro, megáfono, calendario, escudo, lista, gráficos, Don Carlos). `montarGuia` y `montarPregunton` devuelven proxy silencioso para no duplicar al Avatar Persistente.

### Paso 2.A — Dirección gráfica canónica (reglas no negociables)

#### 2.A.1 Paleta cerrada y fondos azul-verde
- **Props y significados (inmutables):** Papel `#FDF6E8` · Tinta `#1A1A1A` (trazos 5–7 px) · Oro dinero `#E8A92C`/`#F6C95A` · Azul protección `#1D4E89`/`#D6E4F5` · Rojo alerta `#C43B2E` · Verde acción `#2E8B57` · Hielo `#BFE3F2`/`#7FB8D4` · Violeta pregunta `#6B4E9B` · Ámbar Don Carlos/plazo `#E07B2E` · Blanco `#FFFFFF` · Social Facebook (solo `beat_12`): `#1877F2`, `#E7F3FF`, `#E41E3F`.
- **Fondos por acto (pintura fluida azul-verde):** Acto 1 (`1–4`) `#C6E4FF` · Acto 2 (`5–8`) `#C4F2E8` · Acto 3 (`9–12`) `#BFD9FF` · Acto 4 (`13–16`) `#C8F5DC` · Acto 5 (`17–19`) `#B9F2D4` · Acto 6 (`20–24`) `#C2EAFF`.

#### 2.A.2 Zonas seguras, tipografía y cero solapes (720×1280)
- Titular: `y 64–236` · Bomba: `y 240–340` · Mini-bóveda testigo: `x: 618, y: 276` · Área de explicación: `x 50–660, y 355–805` · Subtítulos karaoke: `y 872–960` · Avatar primer plano: `x: 92` o `628, y: 976` (despeja explicación y karaoke centrado).
- Textos dentro de props: mayúsculas breves (1–4 palabras), tipografía grande (`font-size >= 20`, `font-weight="900"`). **Prohibido** montar iconos encima de letras (separación mínima ≥ 14 px o icono arriba + texto abajo).

#### 2.A.3 Regla de oro de retención: representación visual por frase + `closeup`
- **Prohibido** dejar los mismos objetos solo temblando con `Math.sin` por más de `2.5 s` mientras el narrador avanza a otro concepto.
- Cada beat (6.4–10.4 s) se divide en **3 a 4 sub-momentos visuales** amarrados a `palabra('...', occ, respaldo)`: cuando entra una idea nueva, el prop anterior se aparta o achica suavemente a plano secundario y el nuevo toma el protagonismo con `camara: (t, ctxT) => ({ closeup: { tIni, tFin, orig: [x, y], zoom: 1.12..1.18, vuelta: true } })`.

#### 2.A.4 Orquestación con 4 subagentes paralelos (tandas exclusivas)
Para máxima velocidad y calidad constante sin conflictos de edición, divide los 24 beats en **4 subagentes en paralelo** (cada uno dueño exclusivo de sus 6 archivos):
- **Subagente 1:** `beat_01.js`..`beat_06.js`
- **Subagente 2:** `beat_07.js`..`beat_12.js` (incluye el rediseño Facebook de `beat_12`)
- **Subagente 3:** `beat_13.js`..`beat_18.js`
- **Subagente 4:** `beat_19.js`..`beat_24.js`

### Tabla de dirección por beat (24 beats sincronizados palabra a palabra)

| Beat | Acto · Fondo | Secuencia de representaciones visuales (por frase) + `closeup` | Titular · Bomba |
|---|---|---|---|
| 01 | A1 `#C6E4FF` | Bóveda central → grieta + sello `QUIEBRA` (`tBomba`) → billete `TU DINERO` + `?` → duelo bóveda izq `VS` colchón der (`closeup` 1.15×/1.14×) | **SI EL BANCO QUIEBRA** · `QUIEBRA` (rojo) |
| 02 | A1 `#C6E4FF` | Banco + tachón `NO` + monedas a billetera `TUYO` → persiana `CERRADO` → escudo `SEGURO $12.000` (`closeup` 1.18×) → barra tope `MONTO LÍMITE $32.000` llenándose | **NO SE QUEDA TU DINERO** · `SEGURO` (azul) |
| 03 | A1 `#C6E4FF` | Don Carlos + tarjeta `$0 → $12.000` → sello `CUENTA FICTICIA` (`closeup` 1.15×) → embudo `TODO SU AHORRO` → `1 SOLO BANCO` (`100% EN 1 BANCO`) | **EJEMPLO: DON CARLOS** · `FICTICIO` (violeta) |
| 04 | A1 `#C6E4FF` | Don Carlos llega a agencia → cadena + sello `CERRADO` (`closeup` 1.20×) → grieta + rayo en fachada → barrera roja `NO SE ENTRA` + tarjeta `SIN RETIROS` | **LA PUERTA CERRADA** · `CERRADO` (rojo) |
| 05 | A2 `#C4F2E8` | Fila real de 3 personas (Don Carlos + 2 siluetas) → cajero `SIN RED` + bandeja `$0 CAJERO VACÍO` (`closeup` 1.15×) → 3 globos `?` en cascada + `¿MI PLATA?` | **LA FILA DEL CAJERO** · `SIN RED` (rojo) |
| 06 | A2 `#C4F2E8` | Bloque de hielo `$` + check `EXISTE` → hielo se aparta y entra ficha `REGISTRO OFICIAL (DON CARLOS)` con lupa (`closeup` 1.15×) → candado `NO TOCAR` → barra `1 REGISTRO → 2 REVISIÓN → 3 PAGO` | **CONGELADO, NO PERDIDO** · `CONGELADO` (hielo) |
| 07 | A2 `#C4F2E8` | Bloque gris `EL MITO DICE $0` + sello `FALSO` → se aparta y entra `BANCO PRIVADO` (check azul) → escudo `DEPÓSITOS` + monedas → barra `MONTO VIGENTE CUBIERTO` (`closeup` 1.14×) | **MITO: LO PIERDES TODO** · `FALSO` (rojo) |
| 08 | A2 `#C4F2E8` | Sede `CORPORACIÓN` → sello `LIQUIDACIÓN FORZOSA` (dispara monedas parabólicas) → placa gigante `COBERTURA MÁXIMA $32.000` → tarjetas `× 1 PERSONA` + `× 1 BANCO` (`closeup` 1.13×) | **QUIÉN PAGA: EL SEGURO** · `$32.000` (azul) |
| 09 | A3 `#BFD9FF` | 3 fichas (`INVERSIONES`, `FUERA PAÍS`, `EXCESO`) con X rojas separadas + panel derecho rotativo: gráfico cayendo `MERCADO` → globo/pasaporte tachado `FUERA DEL PAÍS` → barra rebasando `$32.000` (`SOBRE EL TOPE`, `closeup` 1.14×) | **LO QUE NO CUBRE** · `NO CUBRE` (rojo) |
| 10 | A3 `#BFD9FF` | Calendario `AL DÍA SIGUIENTE · DÍA 1` tachado con X roja → cede plano a línea de 3 pasos grandes (`1. LIQUIDACIÓN` → `2. VALIDACIÓN` → `3. PAGO` con monedas y `closeup` 1.14×) | **NADIE COBRA AL DÍA SIGUIENTE** · `PLAZO` (ámbar) |
| 11 | A3 `#BFD9FF` | Insignia bandera `ECUADOR` sube a contexto → calendario `MARZO 1999` + golpe sello `FERIADO` (`closeup` 1.13×) → placa `DEPÓSITOS` congelándose con cristales SVG + termómetro a `0°C` | **EL FERIADO BANCARIO** · `1999` (rojo) |
| 12 | A3 `#BFD9FF` | **CTA FACEBOOK:** panel blanco + barra azul `#1877F2` (`f · PAUSA RÁPIDA`), pregunta grande `¿TE SIRVE ESTE CONTENIDO?`, contadores vivos, 3 botones Facebook (`ME GUSTA`, `COMENTAR`, `COMPARTIR`, icono arriba / texto abajo sin solapes) iluminándose en su palabra + **20 burbujas SVG voladoras** de likes `#1877F2` y corazones `#E41E3F` (`closeup` 1.12×) | **PAUSA: COMPÁRTELO** · `COMPÁRTELO` (`#1877F2`) |
| 13 | A4 `#C8F5DC` | Rayo divisor central en balanza → lado izq `BANCO` crece e ilumina (`closeup` izq) → lado der `COLCHÓN` pesa más + badge candado `MI CONTROL` (`closeup` der) | **BANCO O COLCHÓN** · `COLCHÓN` (violeta) |
| 14 | A4 `#C8F5DC` | Colchón `TENTADOR` con brillo → se agrieta → gráfico `VALOR` cae + billete encoge `$100 → $80 → $60` (`closeup`) → ladrón con antifaz + bolsa robando monedas → escudo tachado `SIN SEGURO` | **EL COLCHÓN TAMBIÉN FALLA** · `INFLACIÓN` (rojo) |
| 15 | A4 `#C8F5DC` | 3 estaciones secuenciales con triple `closeup`: `1. RASTRO DIGITAL` (huella + recibo `$12.000`) → `2. PAGA INTERESES` (`+% INTERÉS`) → `3. SEGURO ACTIVO` (escudo bloqueando rayo rojo `QUIEBRA`) | **A FAVOR DEL BANCO** · `SEGURO` (azul) |
| 16 | A4 `#C8F5DC` | Falso dilema `BANCO VS COLCHÓN` tachados (`NO ES ESTO`) → alcancía gigante central con 4 flechas convergentes (`100% EN UN LUGAR`) + grieta y triángulo de peligro (`closeup` con sacudida) | **EL RIESGO ES CONCENTRAR** · `CONCENTRAR` (rojo) |
| 17 | A5 `#B9F2D4` | Lista `SISTEMA CUBIERTO` recorrida por lupa grande marcando checks (`closeup` 1) → mini-agencia + globo `¿TIENE SEGURO?` → `RESPUESTA OFICIAL` firmada con sello verde `POR ESCRITO ✓` (`closeup` 2) | **PROTECCIÓN 1: VERIFICA** · `VERIFICA` (verde) |
| 18 | A5 `#B9F2D4` | 1 banco sobrecargado temblando (`100%`) → se separa en `BANCO A (50%)` y `BANCO B (50%)` con monedas en arco → Banco A se agrieta (`FALLA`) mientras Banco B brilla verde (`A SALVO ✓`, `closeup`) | **PROTECCIÓN 2: REPARTE** · `REPARTE` (verde) |
| 19 | A5 `#B9F2D4` | Barra `$12.000 < $32.000` bajo cinta `LÍMITE` → sube compacta (`s: 0.48`) al girar engranaje `ACTUALIZA DATOS` → lista `REVISA` marca 1 a 1 `SALDOS` / `DOCUMENTOS` / `BENEFICIARIOS` + badge `CADA AÑO ✓` (`closeup` 1.15×) | **PROTECCIÓN 3: REVISA** · `LÍMITE` (verde) |
| 20 | A6 `#C2EAFF` | Gráfica baja `QUIEBRAS: RARAS` → estalla megáfono rojo `PÁNICO` → banco disparando billetes + reloj `EN HORAS` → fila larga de 4 personas con `!` rojos (`closeup` 1.15×) | **EL PÁNICO SÍ RETIRA** · `PÁNICO` (rojo) |
| 21 | A6 `#C2EAFF` | Banco con cartel `CIERRE` → carpeta `COMPROBANTES` + sello `GUÁRDALOS ✓` → ruta punteada guía a Don Carlos hacia `AGENCIA PAGADORA` + sello azul `OFICIAL ✓` (`closeup` 1.15×) | **SI CIERRAN TU BANCO** · `PROCESO` (azul) |
| 22 | A6 `#C2EAFF` | Balanza equilibrándose (`USO DIARIO` izq vs `PARTE FUERA` der, despejada bajo `COMPARA`) → 3 píldoras inferiores encendiéndose 1 a 1 (`MONTOS`, `PLAZOS`, `CALMA`, `closeup` 1.13×) | **COMPARA CON CALMA** · `COMPARA` (azul) |
| 23 | A6 `#C2EAFF` | Tarjetas balanceadas `ESTADO: NO TODO` y `BANCO: NO SE QUEDA` se despejan → 3 columnas grandes encendiéndose 1 a 1 (`1. SEGURO`, `2. LÍMITE $32K`, `3. PROCESO OFICIAL`, `closeup` 1.14×) | **NI TODO NI NADA** · `LÍMITE` (violeta) |
| 24 | A6 `#C2EAFF` | Aviso `INFORMATIVO · NO ES ASESORÍA` → lista `VERIFICA / REPARTE / REVISA` + marcador dorado → flecha de compartir hacia mini-colchón → luna/estrellas cálidas + badge verde `TRANQUILO ✓` (`closeup` 1.12×) | **GUARDA ESTA LISTA** · `LISTA` (verde) |

#### Autoverificación visual obligatoria antes de aprobar `--visto=A-B`
- [ ] Abrir **las 4 hojas PNG** de `ver:beats` (`1..6`, `7..12`, `13..18`, `19..24`) con visión y confirmar: cero textos tapados por iconos/bombas/mini-bóveda, cero beats vacíos o estáticos (`puntaje: 100`, `congelados: []`).
- [ ] En el MP4 renderizado, extraer y revisar con visión al menos: 1 cruce `zoomIn` (ej. `beat_01 → beat_02`) y 1 frame directo del CTA Facebook (`beat_12`).

### Tandas — NO hardcodear claves; leer el rango real y `SIGUIENTE PASO`

`estado_plan.mjs` calcula las tandas con `calcularTandas(totalBeats)`: **24 beats → `1-6`, `7-12`, `13-18`, `19-24`**.

```bash
npm run pre:vuelo -- --proyecto=dinero_banco_quiebra && npm run ver:beats -- --proyecto=dinero_banco_quiebra --beats=A..B && node scripts/estado_plan.mjs --proyecto=dinero_banco_quiebra --visto=A-B
```

---

## 3. Cierre, Auditoría de Audio, Mezcla Pro y Render Final

```bash
npm run pre:vuelo -- --proyecto=dinero_banco_quiebra && npm run qa -- --proyecto=dinero_banco_quiebra && npm run auditar:audio -- --proyecto=dinero_banco_quiebra && npm run mezcla:pro -- --proyecto=dinero_banco_quiebra --publicar && npm run render:rapido -- --proyecto=dinero_banco_quiebra && npm run tokens:runs && npm run aprendizajes
```

### Escucha humana obligatoria previa a publicación
- [ ] Reproducir completo `salida/dinero_banco_quiebra/mezcla_pro.wav` y `salida/dinero_banco_quiebra/dinero_banco_quiebra.mp4` (confirmar claridad de la síntesis frase por frase, balance con la música a `-8 dB`, variedad estéreo de SFX, legibilidad del CTA Facebook en `beat_12` y fluidez de los zooms en plano secuencia).
- [ ] Al confirmar el MP4 final, ejecutar: `node scripts/estado_plan.mjs --proyecto=dinero_banco_quiebra --visto=mp4`.
