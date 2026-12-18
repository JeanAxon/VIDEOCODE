# PLAN MAESTRO EN 2 FASES VERIFICABLES — `portero_penal_quieto`

> **Proyecto basado y mejorado a partir del referente Stupy Doo `8UvHbB7Eyeg`** (*«Al portero le conviene no moverse en un penal ⚽»*, 1,170,200 vistas, grupo `MEDIO`, rank 57/181).
> **Fuente única de límites duros y perfiles:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No copies umbrales numéricos a mano; el motor resuelve el perfil `stupy_doo` (`modo: "papel2d"`) y bloquea incumplimientos.
> **Catálogo cerrado de SFX:** [`libreria/audio/sfx/catalogo_sfx.json`](../../libreria/audio/sfx/catalogo_sfx.json).
>
> **Reglas operativas obligatorias:**
> 1. **Contexto mínimo:** lee solo [`reglas/API_LIBRERIA.md`](../../reglas/API_LIBRERIA.md) y [`reglas/limites_duros.json`](../../reglas/limites_duros.json). No leas `libreria/*.js` completos ni `utileria/anclasPalabras.js` completo.
> 2. **Dos fases estrictas:** **Fase 1 (Guion y Línea Física)** se congela y aprueba en Compuerta 1 (`0` tokens visuales) antes de abrir **Fase 2 (Dirección Técnica)** y escribir código de `beats/`.
> 3. **Compuerta de Styleframes con el usuario:** antes de animar cada escena o tanda en Compuerta 2, mostrar primero los frames iniciales para validar estética, props y metáfora visual.
> 4. **Candado real `--visto`:** `estado_plan.mjs --visto=A-B` exige evidencia vigente en `salida/portero_penal_quieto/ver_beats_meta.json` (cero beats congelados).
> 5. **Escucha humana obligatoria antes de publicar:** escuchar completo `salida/portero_penal_quieto/mezcla_pro.wav` y revisar el MP4 final.

<!-- AUTO:ESTADO_PLAN:INICIO -->
<!-- Se actualiza automáticamente al correr el pipeline o `npm run estado:plan -- --proyecto=portero_penal_quieto` -->
<!-- AUTO:ESTADO_PLAN:FIN -->

---

## 0. Ficha editorial y diagnóstico de mejora frente al referente Stupy Doo

- **ID / Carpeta:** `portero_penal_quieto` · `proyectos/portero_penal_quieto/`
- **Referente analizado:** `referencias/Stupy_Doo_shorts/20261024 - Al portero le conviene no moverse en un penal ⚽ [8UvHbB7Eyeg].mp4` · transcripción en `referencias/Stupy_Doo_dataset/transcripts/8UvHbB7Eyeg.json`
- **Modo en `proyecto.json`:** `papel2d`
- **Perfil en `guion.json` (`perfil`/`estilo`):** `stupy_doo`
- **Resolución:** `720×1280` · `30 fps`
- **Concepto visual rector:** *«La Portería en Rayos X del Penal»* — arco frontal con zona central iluminada vs. esquinas en reloj de décimas de segundo, lenguaje corporal del tirador (pie de apoyo, cadera, hombro) y tablero de teoría de juegos.
- **Rigor editorial:** cero marcas/clubes reales; todas las cifras físicas y académicas quedan documentadas en la sección `1.0 Fuentes y verificación` antes de pasar a Compuerta 1.

### 0.1 Por qué el original quedó en `MEDIO` (rank 57) y cómo lo mejoramos

| Dimensión | Referente `8UvHbB7Eyeg` | Problema detectado | Mejora aplicada en `portero_penal_quieto` |
|---|---|---|---|
| **Duración / Palabras** | `118.55 s` · `325` palabras | Debajo del rango `stupy_doo` (`136–177 s`, `436–559` palabras). | **20 beats · 470 palabras · ~145–150 s** (en el centro de `limites_duros.json`). |
| **Ritmo (WPM) y pausas** | `164.5` WPM · pausa máx `0.83 s` · media `0.531 s` | Demasiado pausado; falla `ritmo_wpm` y `pausa_maxima`. | `velocidadVoz: 1.1` (~195 WPM), pausa media ~`0.40 s`, pausa máx ≤ `0.60 s`. |
| **Estructura del gancho** | 9 palabras (`3.1 s`), sin giro | Gancho seco, sin fricción ni re-ganchos entre bloques. | Gancho visceral de **19 palabras (~5.8 s)** (`Si… pero…`) + **6 re-ganchos continuos** cada ~20–25 s (beats 2, 6, 8, 12, 14 y 17). |
| **Explicación de «cómo sí tapan»** | Solo dice «llega en menos de medio segundo» | Omite la física real (11 m, >100 km/h, 0.2 s de reacción) y **cómo sí atajan** los porteros (lectura de pie de apoyo, cadera y hombro antes del golpeo). | Acto 2 dedicado (Beats 4–8): cuello de botella neurológico + 3 pistas biomecánicas de anticipación. |
| **Frases y conectores** | `8.8` pal/frase · solo 2 `pero` (`0.61 %`) | Frases muy cortadas; falla `palabras_por_frase` y `conectores_giro` (≥ `1.2 %`). | **39 frases · 12.05 pal/frase** · **11 conectores** literales (`8` «pero» + `3` «entonces» = **2.34 %**). |
| **Cierre** | Pregunta abierta sin ritual | Falla `cierre_ritual` (`felicidades` / `ya puedes`). | Cierre ritual en `beat_20`: *«Felicidades, ya puedes ver cada penal…»*. |
| **Visual / Edición** | Contraste alto (`0.369`), brillo gris (`0.299`), 1.er corte a los `27.75 s` | Estático en el arranque y en banda gris intermedia que penaliza retención. | **Papel 2D Cinético** con 4 capas activas, velos protectores, paleta pizarra profunda + acentos lima/coral/crema sin gris sucio, y cambio visual activo en cada beat. |

---

## FASE 1 — Guion y Línea Física *(se congela antes de TTS y 2D)*

> **Regla de congelamiento:** no se sintetiza audio definitivo ni se crea ningún archivo en `beats/` hasta que esta tabla esté cerrada y validada en Compuerta 1. Prohibidos los saltos cronológicos o inconsistencias físicas entre beats consecutivos.

### 1.0 Fuentes y verificación de datos (rigor editorial)
- **Estudio principal (ya citado en el original):** Michael Bar-Eli, Ofer H. Azar, Ilana Ritov, Yael Keidar-Levin y Galit Schein (2007), *«Action bias among elite soccer goalkeepers: The case of penalty kicks»*, *Journal of Economic Psychology* — 286 penales de élite, reparto cercano a tercios, porteros se quedan al centro ~6.3 % (18 veces), tasa de atajada ~33.3 % al centro vs. ~14.2 % a los lados, encuesta a 32 porteros (25 confirman norma de lanzarse).
- **Réplica de teoría de juegos (ya citada en el original):** Roger Berger y Rupert Hammer (2007/2009), análisis de >1,000 penales de la Bundesliga sobre equilibrio estratégico en juegos de suma cero.
- **Física reglamentaria y biomecánica (añadido de valor):**
  - Distancia del punto penal a la línea de gol: **11 m** (Regla 14 IFAB).
  - Velocidad típica de penal profesional: **~100–112 km/h** → tiempo de vuelo **< 0.4 s** `[VERIFICAR rango exacto en literatura antes de publicar fuentes.md]`.
  - Tiempo de reacción visual simple/de elección humano: **~0.20–0.25 s** `[VERIFICAR]`.
  - Indicadores anticipatorios del tirador (pie de apoyo, orientación de cadera y hombro): literatura de percepción-acción en porteros (Savelsbergh et al.) `[VERIFICAR]`.

### 1.1 Resumen cuantitativo contra `reglas/limites_duros.json`
- **Perfil activo:** `stupy_doo` (`modo: "papel2d"`)
- **Total de beats:** `20`
- **Conteo real de palabras:** `470` palabras *(rango `limites_duros.json`: `436–559`, objetivo `478`)*
- **Oraciones y densidad:** `39` oraciones · `12.05` palabras/frase *(rango `10.7–15.9`)*
- **Conectores de giro literales (`pero` / `entonces`):** `11` (`8` «pero» + `3` «entonces» = `2.34 %`, umbral ≥ `1.2 %`)
- **Gancho (`beat_01` completo) + re-ganchos:** `19` palabras (`~5.8 s` a `195 WPM`, dentro de `3.2–6.9 s`) con `Si… pero…` + **6 micro-ganchos de retención** en los cortes de acto (`beat_02`, `beat_06`, `beat_08`, `beat_12`, `beat_14`, `beat_17`)
- **Cierre ritual:** contiene literal `Felicidades` y `ya puedes` en `beat_20`
- **Duración estimada pre-TTS:** `~145–150 s` (`470 ÷ 195 × 60 = 144.6 s` + pausas breves, con `velocidadVoz: 1.1` y pausas `pausaPreSeg + pausaPostSeg ≤ 0.55 s`, media `~0.38 s`; sin `duracionMinSeg`)
- **Música oficial:** `stupy_doo_audio_1_original` (o `fondo_adictivo_v1`) de `libreria/audio/musica/` (`volumenDb`, ducking y fades de `limites_duros.json`; cero scripts generadores locales)
- **Voz:** oraciones completas dentro de cada beat (cero frases partidas entre beats), `sintetizarPorFrase: true`.

### 1.2 Guion cerrado y tabla de estado físico (`antes → después`)

| Beat | Texto cerrado (oraciones completas) | Palabras | Estado físico ANTES | Cambio / acción en beat | Estado físico DESPUÉS |
|---|---|---:|---|---|---|
| `beat_01` | «Si un portero no moviera un solo músculo en un penal, atajaría más del doble, pero nadie se atreve.» | 19 | Portería frontal completa en estadio limpio (Frame 0, sin iris negro) | Portero permanece rígido como estatua al centro mientras un balón choca en sus guantes con aura verde «2X» | Portero quieto al centro con marcador `2X` estable |
| `beat_02` | «De cada cien penales, el arquero se lanza a un lado en noventa y cuatro. Y no es por valentía: la física lo acorrala.» | 24 | Portería con silueta del portero al centro | La silueta se desdobla en 100 iconos: 94 salen disparados a las esquinas, solo 6 quedan al centro; flechas físicas encierran al arquero | 94 % en bordes laterales, 6 % iluminados al centro |
| `beat_03` | «Ponte bajo la portería y mira al tirador. ¿De verdad un humano puede ver el disparo y alcanzar el poste?» | 20 | Vista frontal externa de la portería | La cámara gira a vista subjetiva (guantes en primer plano frente al punto penal) | Guantes del espectador encuadrando al tirador a 11 m |
| `beat_04` | «El punto penal está a once metros y un tiro profesional supera cien kilómetros por hora. El balón llega en menos de cuatro décimas.» | 24 | Guantes frente al tirador en el punto penal | Corte a plano cenital/táctico: cinta métrica marca `11 m`, el balón dispara con estela y cronómetro `0.38 s` | Cronómetro clavado en `< 0.4 s` sobre la línea de gol |
| `beat_05` | «Pero tu cerebro tarda dos décimas solo en procesar hacia dónde salió la pelota. Cuando tus piernas despegan, el balón ya infló la red.» | 24 | Cronómetro en `0.38 s` con balón en trayectoria | Capa rayos X en la cabeza del portero: barra cerebral consume `0.20 s` antes de que las piernas despeguen; red se abomba | Balón dentro de la red mientras el portero queda a mitad de vuelo |
| `beat_06` | «Entonces, ¿cómo logran los porteros tapar balones imposibles cada semana? No reaccionan al vuelo: adivinan antes del impacto.» | 18 | Balón en la red y portero a destiempo | La jugada rebobina (`rewind`) hasta antes del golpeo; foco ilumina al tirador en congelado táctico | Tirador congelado justo antes de patear |
| `beat_07` | «Mientras el tirador corre, el arquero lee tres pistas biomecánicas en milisegundos. Mira el pie de apoyo, la cadera y el ángulo del hombro.» | 24 | Tirador congelado antes del golpeo | Zoom secuencial de 3 marcadores limpios sobre el cuerpo del tirador: (1) pie de apoyo, (2) cadera, (3) hombro | Los 3 vectores apuntan a la esquina izquierda |
| `beat_08` | «Pero si el tirador finta con la cadera, el portero queda vendido. Y aquí viene el dato que ningún entrenador quiere admitir.» | 22 | Vectores apuntando a la izquierda | El portero despega anticipado a la izquierda, pero el tirador gira el tobillo al último instante y cruza el tiro al lado opuesto | Portero volando a un lado, balón entrando por el opuesto |
| `beat_09` | «En dos mil siete, el psicólogo Michael Bar-Eli analizó doscientos ochenta y seis penales de élite. Anotó a dónde fue el balón y el salto.» | 25 | Portería con balón en red opuesta | Match cut a libreta de campo/pizarra táctica `2007`: contador sube a `286` penales con dos columnas (Balón vs. Portero) | Pizarra con `286` registros listos para agrupar |
| `beat_10` | «El resultado rompió el mito de que todos buscan las esquinas. Un tercio fue a cada lado y casi otro tercio al centro.» | 23 | Pizarra `286` penales | La portería se divide en 3 franjas verticales casi iguales (`~1/3` izq, `~1/3` centro, `~1/3` der) que se llenan de impactos | Las 3 franjas de la portería aparecen balanceadas |
| `beat_11` | «Pero los porteros dejaron esa zona central vacía casi todo el tiempo. Apenas se quedaron quietos dieciocho veces en toda la muestra.» | 22 | Tres franjas con impactos balanceados | Se superpone el mapa de saltos del portero: laterales saturados, franja central casi vacía con sello `18 / 286` | Contraste extremo: tiros al centro vs. ausencia de portero |
| `beat_12` | «En esas dieciocho veces atajaron uno de cada tres, contra uno de cada siete lanzándose. Entonces, ¿por qué siguen eligiendo la peor opción?» | 23 | Contraste de franja central `18 / 286` | Gráfico comparativo `pendiente` / barras limpias: `1 de 3` (centro, verde) aplasta a `1 de 7` (lados, rojo) | Comparativa `1/3` vs `1/7` fijada con bomba `2X+` |
| `beat_13` | «Bar-Eli lo llamó sesgo de acción tras entrevistar a treinta y dos porteros. Si te meten gol volando cumples, pero parado parece que no hiciste nada.» | 26 | Comparativa `1/3` vs `1/7` | Escena dividida: arriba portero volando bajo aplauso/aprobación; abajo portero quieto bajo focos rojos y miradas (`25 / 32`) | Contraste emocional entre volar y quedarse parado |
| `beat_14` | «El gol vale lo mismo, pero la culpa pública duele el doble. Y justo cuando crees que todos son irracionales, aparece un giro brutal.» | 24 | Escena dividida de aprobación vs. culpa | Balanza editorial: en ambos platos el marcador marca `0 - 1`, pero el plato de la «culpa» se hunde al doble | Balanza desequilibrada por la culpa, signo `!` abre giro |
| `beat_15` | «En dos mil nueve, el sociólogo Roger Berger revisó más de mil penales de la Bundesliga. Descubrió que el penal es un juego de dos.» | 25 | Balanza desequilibrada con giro | Match cut a tablero de dos fichas (Tirador vs. Portero) sobre mapa `2009 · +1,000` penales | Dos fichas enfrentadas conectadas por líneas de estrategia |
| `beat_16` | «Si los arqueros se quedaran siempre al centro, los tiradores dejarían de patear ahí. Entonces esa ventaja moriría y las esquinas serían indefendibles.» | 23 | Dos fichas enfrentadas en tablero | Portero fija candado al centro; las flechas del tirador giran todas hacia las esquinas vacías y el centro queda en `0` | Esquinas acribilladas y centro sin disparos |
| `beat_17` | «Por eso los mejores mezclan lectura corporal, saltos y pausas al centro. Pero espera, porque tú caes en esta misma trampa todos los días.» | 24 | Esquinas acribilladas en tablero | Dial de mezcla estratégica gira entre «Lectura», «Salto» y «Centro»; el foco rompe hacia el espectador | Equilibrio dinámico que conecta con la vida diaria |
| `beat_18` | «Lo haces al picar diez veces el botón del elevador o al cambiar de fila en el súper. Moverte te da la ilusión de controlar el resultado.» | 27 | Equilibrio dinámico del portero | Match cut a escena cotidiana limpia: dedo pulsando repetidamente botón de elevador iluminado + carrito cambiando a fila más lenta | Dos viñetas cotidianas sincronizadas con el mismo impulso |
| `beat_19` | «Aunque las probabilidades jueguen en tu contra, esperar se siente como rendirte. Pero muchas veces quedarte quieto es la jugada que más ataja.» | 23 | Viñetas cotidianas de impaciencia | Retorno a lo sólido: la puerta del elevador se funde en el marco de la portería; portero sereno detiene el balón al centro | Portero tranquilo sosteniendo el balón al centro |
| `beat_20` | «Felicidades, ya puedes ver cada penal como un duelo de física y teoría de juegos. La próxima vez sabrás si el portero leyó la cadera o cayó en la trampa.» | 30 | Portero sosteniendo el balón al centro | Plano final limpio: el balón gira en sus guantes mientras aparecen los dos sellos finales («Física» + «Teoría de Juegos») | Cuadro de cierre icónico con respiración sutil |

### 1.3 Cierre obligatorio de Compuerta 1 (0 tokens visuales)

```bash
npm run pre:vuelo -- --proyecto=portero_penal_quieto && npm run audio -- --proyecto=portero_penal_quieto && npm run anclas:palabras -- --proyecto=portero_penal_quieto && node scripts/auditoria_qa.mjs --proyecto=portero_penal_quieto --solo-guion-audio
```

- [ ] `pre:vuelo` sin errores de sintaxis, coherencia `proyecto.json ↔ guion.json ↔ index.html`, palabras/duración proyectada ni SFX inexistentes.
- [ ] `qa_guion_audio.json` aprobado (`resumen.estado_general === "aprobado"`, `reglas_fallo === 0` y `reglas_alerta === 0`).

---

## FASE 2 — Dirección Técnica *(aterrizada al motor)*

> **Solo iniciar tras Compuerta 1 en verde.** Ningún beat puede inventar piezas fuera del inventario ni usar SFX ajenos a `libreria/audio/sfx/catalogo_sfx.json`.

### 2.0 Contrato verificable de dirección visual (obligatorio antes de crear código)
1. **Base 2D Editorial (`papel2d`) sin Three.js:** ilustraciones vectoriales limpias e icónicas con un **máximo de `2–3` elementos activos por beat**. No requiere 3D porque toda la geometría (arco frontal, vista cenital de 11 m, silueta biomecánica, gráficos y tablero) se entiende mejor y más nítida en 2D/2.5D.
2. **Paleta calibrada contra `FORMULA_STUPY_DOO.md` (evitar gris intermedio y contraste excesivo):**
   - Fondo principal oscuro limpio (`#0E151B` pizarra estadio nocturno) o crema cálido editorial (`#F3EFE6`) en beats de pizarra/datos, con contraste controlado y acentos legibles: verde césped/acierto (`#2ECC71`), coral alerta/gol (`#E74C3C`), ámbar dato (`#F4C430`), crema texto (`#F7F4EC`).
3. **Progresión espacial obligatoria:**
   - **Frame 0 (`beat_01`):** portería reconocible y portero completo (`entra: null`, sin iris negro `X6_INICIAL` cubriendo el frame 0).
   - **Puente espacial (`beat_04–07`):** giro a plano táctico de 11 m y capa **rayos X** (procesamiento cerebral + 3 vectores biomecánicos del tirador).
   - **Escenas dedicadas + *Match Cuts* (`beat_09–18`):** pizarra Bar-Eli, balanza de culpa, tablero Berger y viñetas cotidianas (elevador/súper).
   - **Retorno a lo sólido (`beat_19–20`):** regreso a la portería física con el portero sosteniendo el balón.
4. **Economía de texto y cero micro-widgets HUD:** máximo **`2` capas de texto simultáneas** (Titular + Karaoke, más sello `bomba` breve solo en beats clave).
5. **Higiene técnica `@libreria/papel2d`:** velos protectores montados con `montarVelosProtectores` en `ui.velos` (`zIndex: 15`, nunca en `capas.medio`); curvas `anticiparSalida`, `llegadaConPeso`, `respirarSutil`; 4 capas activas (`fondo`, `medio`, `heroe`, `frente`) con partículas continuas en fondo; cero APIs no deterministas (`Math.random`, `Date.now`, `performance.now`).

### 2.0.1 Dirección de Arte, Paleta por Actos y Biblia de Personajes/Props
- **Estilo visual único:** ilustración vectorial editorial 2.5D de alto orden (contornos limpios `4–5 px`, esquinas redondeadas, sombras proyectadas suaves `drop-shadow`, cero ruido micro-detallado ni tarjetas genéricas con viñetas).
- **Paleta por actos (evitando la banda gris intermedia `0.25–0.45` que penalizó al referente):**

| Acto | Beats | Tema visual | Fondo | Texto / Tinta | Acento primario | Acento secundario / alerta | Velos (`ui.velos`) |
|---|---|---|---|---|---|---|---|
| **Acto 1** | `01–03` | Estadio nocturno (paradoja) | `#0E151B` | `#F7F4EC` | `#2ECC71` (verde acierto) | `#E74C3C` (coral riesgo) | `#0E151B` (`0.92 / 0.85`) |
| **Acto 2** | `04–08` | Táctica y rayos X biomecánicos | `#0B192C` | `#F7F4EC` | `#38BDF8` (cian rayos X) | `#F4C430` (ámbar reloj) / `#E74C3C` | `#0B192C` (`0.92 / 0.85`) |
| **Acto 3** | `09–13` | Libreta editorial Bar-Eli 2007 | `#F3EFE6` | `#181A20` | `#16A34A` (verde centro) | `#DC2626` (rojo culpa) | `#F3EFE6` (`0.92 / 0.85`) |
| **Acto 4** | `14–17` | Tablero de teoría de juegos | `#101B24` | `#F7F4EC` | `#F59E0B` (oro estrategia) | `#2ECC71` / `#EF4444` | `#101B24` (`0.92 / 0.85`) |
| **Acto 5** | `18–20` | Cotidiano (`18`) → Retorno arco (`19–20`) | `#F3EFE6` → `#0E151B` | `#181A20` → `#F7F4EC` | `#2ECC71` (cierre sereno) | `#F4C430` (sellos finales) | Empatado al fondo |

- **Reglas de diseño de personajes y props (`utileria/`):**
  - **Portero (`portero.js`):** silueta geométrica reconocible a 1 segundo con **guantes sobredimensionados** (1.35× proporción real para lectura instantánea en móvil), jersey de alto contraste y 5 estados limpios (`quieto`, `salto_izq`, `salto_der`, `guantes_subjetivos`, `rayos_x_cerebro`).
  - **Tirador (`tirador.js`):** silueta contrastada en perfil/tres cuartos con 3 articulaciones resaltables por anillos cian/ámbar (`pie_apoyo`, `cadera`, `hombro`) + giro de tobillo en finta (`beat_08`).
  - **Portería (`porteria.js`):** postes blancos `6 px` con malla geométrica que **se deforma al impacto del balón**, modo 3 franjas verticales (`1/3`, `1/3`, `1/3` en `beat_10–11`) y vista cenital de `11 m` (`beat_04`).
- **Compuerta de Styleframes (5 capturas obligatorias antes de animar):** aprobar con el usuario el frame inicial de `beat_01` (portada estadio), `beat_04` (rayos X táctico `11 m`), `beat_07` (nodos biomecánicos), `beat_09` (editorial crema Bar-Eli) y `beat_15` (tablero Berger).

### 2.0.2 Dirección Tipográfica, Titulares, Bombas y Subtítulos Karaoke
- **Fuentes locales (`await precargarFuentes()` en `proyecto.js`, cero CDN):** `Montserrat 800/900` (titulares, bombas, cifras gigantes) y `JetBrains Mono 800` (cronómetro `0.38 s`, contadores `286`, `18/286`, `11 m`).
- **Jerarquía estricta (`720×1280`):** Titular `48–58 px` (`y: 64–236`, máx `2` líneas, `<= 608 px`) · Bomba `42–50 px` (`y: 240–340`, solo en **7 beats clave**) · Etiquetas internas en SVG `>= 24 px` · Subtítulos karaoke `y: 872–960` (`ancho 620 px`, gap `>= 18 px`). Máximo `2` textos simultáneos en beats sin bomba.

| Beat | Titular (máx 2 líneas) | Palabra acento | Bomba (`y: 240–340`) | `crearFXPantalla` |
|---|---|---|---|---|
| `beat_01` | `QUIETO ATAJA EL DOBLE` | `DOBLE` | `2X MÁS` *(verde)* | Sí *(sin flash si `tBomba > 0.85 D`)* |
| `beat_02` | `94 DE CADA 100 SALTAN` | `94` | `false` | No |
| `beat_03` | `PONTE BAJO EL ARCO` | `ARCO` | `false` | No |
| `beat_04` | `11 METROS EN 0.38 S` | `0.38 S` | `< 0.4 SEG` *(ámbar)* | Sí |
| `beat_05` | `TU CEREBRO LLEGA TARDE` | `TARDE` | `false` | Sí *(sacudida red)* |
| `beat_06` | `NO REACCIONAN: ADIVINAN` | `ADIVINAN` | `false` | No |
| `beat_07` | `3 PISTAS EN MILISEGUNDOS` | `3 PISTAS` | `PIE · CADERA · HOMBRO` *(cian)* | No |
| `beat_08` | `UNA FINTA Y QUEDAS VENDIDO` | `VENDIDO` | `false` | Sí |
| `beat_09` | `ESTUDIO BAR-ELI 2007` | `2007` | `false` | No |
| `beat_10` | `UN TERCIO VA AL CENTRO` | `CENTRO` | `false` | No |
| `beat_11` | `EL CENTRO SIEMPRE VACÍO` | `VACÍO` | `18 / 286` *(rojo)* | Sí |
| `beat_12` | `1 DE 3 CONTRA 1 DE 7` | `1 DE 3` | `MÁS DEL DOBLE` *(verde)* | Sí |
| `beat_13` | `EL SESGO DE ACCIÓN` | `ACCIÓN` | `false` | No |
| `beat_14` | `MISMO GOL, DOBLE CULPA` | `CULPA` | `false` | No |
| `beat_15` | `EL GIRO DE LA BUNDESLIGA` | `GIRO` | `+1,000 PENALES` *(oro)* | Sí |
| `beat_16` | `UN JUEGO DE DOS` | `DOS` | `false` | Sí |
| `beat_17` | `DESARMAR AL TIRADOR` | `DESARMAR` | `false` | No |
| `beat_18` | `TÚ HACES LO MISMO` | `TÚ` | `false` | No |
| `beat_19` | `QUIETO TAMBIÉN ES JUGAR` | `QUIETO` | `false` | No |
| `beat_20` | `FÍSICA Y TEORÍA DE JUEGOS` | `JUEGOS` | `LO DOMINASTE` *(verde)* | No *(aterrizaje limpio)* |

*(8/20 beats = `40 %` con `crearFXPantalla`, superando el mínimo de `25 %` de `lint_beats`.)*

### 2.0.3 Dirección de Animación, 4 Capas Activas y Fases A/B/C
- **Arquitectura obligatoria de 4 capas con parallax en todos los beats:**
  1. `capas.fondo` (`0.2x`): degradado temático del acto + trama sutil (césped táctico, papel editorial o cuadrícula) + partículas continuas deterministas (`hash01`).
  2. `capas.medio` (`0.55x`): líneas de área, arcos de fondo, focos de estadio o guías de libreta.
  3. `capas.heroe` (`1.0x`): máximo `2–3` props/personajes centrados en `y 595–610` (`x 36..674, y 340..856`).
  4. `capas.frente` (`1.3x`): destellos suaves, polvo en suspensión, siluetas de guantes o indicadores de primer plano que dan profundidad 2.5D sin tapar texto.
- **Anatomía temporal exacta (en segundos reales de `ANCLAS.beat_NN`):**
  - **Fase A (`0 → tBomba`):** Frame `0` ya muestra el prop héroe principal (nunca pantalla vacía); titular asienta en `<= 0.35 s`; entrada con `anticiparSalida` → `llegadaConPeso` anclada al 1.er SFX (`[-0.10 s, +0.03 s]`).
  - **Fase B (`tBomba ± 0.4 s`):** acción física causa-efecto comprensible en `1 s` sin audio + sello `bomba` + `crearFXPantalla` (en los 8 beats designados; desactivar `fx.flash` si `tBomba > 0.85 * duracion` para no lavar el frame 92 %).
  - **Fase C (`tBomba + 0.9 s → duracion`):** movimiento con significado dentro de `areaHeroe` (`y 340–850`) para evitar congelamiento en `50/75/92 %` (vibración de red, estela de balón, pulsos de nodos biomecánicos, oscilación física de balanza, aguja giratoria, partículas). Prohibida la flotación vacía de ±4 px y las colas muertas `> 0.6 s`.

### 2.0.4 Dirección de Cámara (`K1`–`K9`) y Transiciones (`X1`–`X6`, prohibida `X5`)
- **Reglas de encuadre:** nunca repetir la misma cámara `K` ni la misma transición `X` en dos beats consecutivos; `zoom <= 1.12` con `orig` cerca de `[360, 595]` para proteger el área héroe y el testigo `(618, 276)`.
- **Frame 0 (`beat_01`):** `entra: null` (sin iris negro `X6_INICIAL` cubriendo la portada).
- **Cierre en loop (`beat_20` → `beat_01`):** el encuadre final del portero quieto con el balón al centro replica la composición frontal del `beat_01` para incentivar *rewatch*.

### 2.0.5 Dirección de Voz, Música y Diseño Sonoro
- **Locución (`guion.json`):** `velocidadVoz: 1.1`, `sintetizarPorFrase: true`, `pausaPreSeg + pausaPostSeg <= 0.55 s` (media `~0.38 s`), sin `duracionMinSeg`.
  - **Intención por acto:** Acto 1 provocador y seco; Acto 2 urgente y técnico (ritmo de cronómetro); Acto 3 revelador e irónico; Acto 4 analítico con quiebre de sorpresa en `beat_15`; Acto 5 cercano, cómplice y resolutivo.
- **Música oficial:** `stupy_doo_audio_1_original` (`libreria/audio/musica/stupy_doo_audio_1_original.wav`), `volumenDb: -8`, ducking automático en `mezcla:pro` (`SNR voz/música >= 6 dB`), fades dentro de `limites_duros.json`.
- **Sincronía y masterización (`mezcla:pro --publicar`):** cada golpe visual cae en `[-0.10 s, +0.03 s]` de su `ANCLAS.beat_NN.sfx[i].t`; curva crescendo en beats `12–18` y aterrizaje sobrio en `19–20`; master final en `−14 LUFS` (`[-16.5, -12.5]`) y True Peak `<= -1.0 dBTP`.

### 2.1 Inventario cerrado de piezas y utilería (desde Frame 0)
- **Módulos `@libreria/*` reutilizados:**
  - `@libreria/papel2d/index.js` (`componerBeatPapel2D`, `montarVelosProtectores`, `secuenciaTransiciones`, `anticiparSalida`, `llegadaConPeso`, `respirarSutil`)
  - `@libreria/papel2d/graficos2d.js` (`crearGrafico` — tipo `pendiente` / comparativa en `beat_12`)
  - `@libreria/ritmo.js` (`crearSincronizadorAnclas`, `escalonar`, `pulso`, `oscilacion`, `aplicarEntrada2D`)
  - `@libreria/zonaSegura.js` (`ZONA_SEGURA`, `validarCajaSegura`, `ajustarTextoZona`)
  - `@libreria/fxPantalla.js` (`crearFXPantalla` para `tBomba` en ≥ 25 % de los beats)
- **Piezas / escenas del proyecto (`proyectos/portero_penal_quieto/utileria/`):**

| ID pieza / escena | Tipo (`SVG 2D`) | Existe desde | Escenas donde actúa | Notas de estado / rayos X |
|---|---|---|---|---|
| `porteria.js` | SVG 2D | `beat_01` (Frame 0) | `exterior`, `rayos_x`, `resumen` | Arco frontal con red animable, 3 franjas de zona y vista cenital de 11 m |
| `portero.js` | SVG 2D | `beat_01` (Frame 0) | `exterior`, `rayos_x`, `resumen` | Silueta articulada (quieto, salto izq/der, guantes subjetivos, modo rayos X cerebral) |
| `tirador.js` | SVG 2D | `beat_03` | `exterior`, `rayos_x` | Silueta con 3 nodos destacables (pie de apoyo, cadera, hombro) + finta de tobillo |
| `balon_reloj.js` | SVG 2D | `beat_01` | `exterior`, `rayos_x`, `resumen` | Balón con estela de velocidad + cronómetro de décimas (`0.00 s → 0.38 s`) |
| `tablero_datos.js` | SVG 2D | `beat_09` | `metafora`, `macro` | Libreta/pizarra Bar-Eli `286`, balanza de culpa, tablero Berger `2009` y dial estratégico |
| `cotidiano.js` | SVG 2D | `beat_18` | `metafora` | Botón de elevador iluminado + carrito de súper cambiando de fila |

### 2.2 Tabla obligatoria de dirección por beat (`720×1280`)
- **Zonas seguras (`reglas/limites_duros.json`):** titular `y: 64..236`, bomba `y: 240..340` *(solo beats clave)*, héroe `x: 36..674, y: 340..856`, subtítulos `y: 872..960`, prohibido Shorts `x >= 674, y >= 980`.

| Beat | Escena | Foco único (`100 %`; resto `15–20 %` o fondo limpio) | Transición (`X` sin `X5`) | Acción física muda (causa-efecto en `1 s` sin audio: entra → cambia → sale) | Ritmo (anticipación + movimiento + *hold* lectura) | Cámara (`K`) / Capas seguras |
|---|---|---|---|---|---|---|
| `beat_01` | `exterior` | Portero firme al centro atrapando balón | `entra: null` / sale `X1` | Balón vuela al centro → choca en guantes → estalla sello `2X` | `llegadaConPeso` + impacto `tBomba` + `respirarSutil` | `K1` empuje frontal · Titular + Bomba `2X MÁS` + Karaoke |
| `beat_02` | `macro` | Rejilla `100` iconos de portero (`94` vs `6`) | `match_cut` (`X2`) | Portero se multiplica en 100 → 94 huyen a los bordes → 6 brillan al centro | `escalonar` rápido + *hold* en el `6` central | `K2` zoom suave `[360,595]` · Titular + Karaoke |
| `beat_03` | `exterior` | Guantes subjetivos frente al tirador | `giro_2d` (`X3`) | Guantes entran en primer plano → tirador toma impulso al fondo | `anticiparSalida` + respiración tensa | `K4` plano subjetivo + deriva · Titular + Karaoke |
| `beat_04` | `rayos_x` | Cancha cenital `11 m` + cronómetro `0.38 s` | `rayos_x` (`X4`) | Línea de `11 m` se tensa → balón cruza con estela → reloj clava `0.38 s` | Disparo `expoOut` + *hold* reloj | `K6` cenital + impacto · Titular + Bomba `< 0.4 SEG` + Karaoke |
| `beat_05` | `rayos_x` | Silueta cerebral `0.20 s` vs. red abombada | `corte` (`X1`) | Barra mental se llena lenta → piernas despegan tarde → red se abomba atrás | Desfase deliberado + sacudida de red | `K5` medio cerrado + sacudida · Titular + Karaoke |
| `beat_06` | `rayos_x` | Rebobinado táctico hacia el tirador | `match_cut` (`X6`) | Balón regresa al punto penal → tirador queda congelado con foco blanco | Rewind elástico + *hold* congelado | `K3` dolly-in 2D · Titular + Karaoke |
| `beat_07` | `rayos_x` | 3 nodos biomecánicos (pie, cadera, hombro) | `camara` (`X2`) | Anillos se encienden en secuencia `1 → 2 → 3` → proyectan vector a esquina | `escalonar` sincronizado con anclas de palabras | `K7` paneo por nodos (`<= 1.12x`) · Titular + Bomba + Karaoke |
| `beat_08` | `exterior` | Finta de tobillo y portero vendido | `corte` (`X4`) | Portero salta antes a la izq → tobillo gira → balón entra solo a la der | `anticiparSalida` + contraste cruzado | `K8` frontal abierto + golpe · Titular + Karaoke |
| `beat_09` | `macro` | Pizarra Bar-Eli `2007` · `286` penales | `match_cut` (`X3`) | Libreta entra → contador rueda a `286` → dos columnas se alinean | `llegadaConPeso` + odómetro rápido | `K1` cenital mesa crema · Titular + Karaoke |
| `beat_10` | `macro` | Portería en 3 franjas (`~1/3` cada una) | `giro_2d` (`X1`) | 3 columnas se llenan de impactos parejos en izq, centro y der | `escalonar` parejo + *hold* lectura | `K4` frontal táctico · Titular + Karaoke |
| `beat_11` | `macro` | Franja central vacía (`18 / 286`) | `corte` (`X6`) | Saltos saturan laterales → centro queda hueco con sello `18` | Golpe seco en `tBomba` + pulso en centro | `K2` acercamiento al centro · Titular + Bomba `18 / 286` + Karaoke |
| `beat_12` | `macro` | Gráfico `crearGrafico` (`1 de 3` vs `1 de 7`) | `match_cut` (`X2`) | Barra/pendiente verde sube a `33 %` → roja queda en `14 %` | Entrada escalonada + `crearFXPantalla` | `K6` encuadre limpio + impacto · Titular + Bomba `MÁS DEL DOBLE` + Karaoke |
| `beat_13` | `metafora` | Pantalla partida: volar (aplauso) vs. parado (culpa) | `corte` (`X4`) | Arriba ovación verde → abajo focos rojos apuntan al portero inmóvil | Contraste simultáneo + parpadeo de focos | `K9` split horizontal · Titular + Karaoke |
| `beat_14` | `metafora` | Balanza editorial (`0-1` igual, culpa doble) | `match_cut` (`X3`) | Dos marcadores `0-1` caen parejos → pesa «CULPA» hunde el plato derecho | Oscilación física con peso + signo `!` | `K3` frontal centrado · Titular + Karaoke |
| `beat_15` | `metafora` | Tablero Berger `2009` (`+1,000` penales) | `giro_2d` (`X1`) | Mapa Bundesliga → dos fichas (Tirador/Portero) se enfrentan con flechas | `llegadaConPeso` + tensión de duelo | `K7` cenital tablero petróleo · Titular + Bomba `+1,000 PENALES` + Karaoke |
| `beat_16` | `metafora` | Equilibrio roto si nunca se mueve | `corte` (`X6`) | Candado bloquea el centro → todas las flechas giran a las esquinas | Giro coordinado + impacto en postes | `K5` cenital + sacudida · Titular + Karaoke |
| `beat_17` | `metafora` | Dial de mezcla óptima (lectura + salto + centro) | `match_cut` (`X2`) | Aguja alterna los 3 sectores → ficha del tirador tiembla indecisa | Rotación rítmica + `respirarSutil` | `K2` frontal limpio · Titular + Karaoke |
| `beat_18` | `metafora` | Botón de elevador + fila del súper | `corte` (`X4`) | Dedo pulsa botón repetido → carrito salta a fila que se detiene | Repetición cómica en 2 tiempos | `K9` split cotidiano crema · Titular + Karaoke |
| `beat_19` | `resumen` | Puerta de elevador → marco de portería | `match_cut` (`X3`) | Puertas metálicas se abren y revelan el arco; portero atrapa calmo | Transición fluida + `llegadaConPeso` | `K4` frontal clásico estadio · Titular + Karaoke |
| `beat_20` | `resumen` | Balón girando en guantes + 2 sellos finales | `camara` (`X1` loop) | Balón gira estable → sellos «Física» y «Teoría de Juegos» se posan | Cierre sereno con `respirarSutil` | `K1` zoom-out suave (loop a `beat_01`) · Titular + Bomba + Karaoke |

### 2.3 Mapa de SFX verificado contra `libreria/audio/sfx/catalogo_sfx.json`
> **Objetivos del perfil `stupy_doo`:** `36.8–66.4` SFX/min (~`95–120` eventos en `150 s`, `3.5–6.5` SFX por beat), ≥ `50 %` de cortes con SFX, **curva crescendo en 60–90 %** (Beats 12–18 más densos) y **aterrizaje en 90–100 %** (Beats 19–20 más sobrios). Todos los nombres existen literalmente en `catalogo_sfx.json` y rotan sin abusar de uno solo.

| Beat | SFX exactos (`catalogo_sfx.json`) | # | Rol en la curva |
|---|---|---:|---|
| `beat_01` | `whoosh_entrada`, `impacto_suave`, `bomba_riser_hit`, `pop_titulo` | 4 | Gancho contundente |
| `beat_02` | `whoosh_corto`, `odometro_rodar`, `banco_cc0/whoosh_aire_01`, `alerta_ping` | 4 | Contraste 94 vs 6 |
| `beat_03` | `banco_cc0/whoosh_corto_01`, `latido_grave`, `tictac_reloj`, `banco_cc0/click_suave_01` | 4 | Tensión subjetiva |
| `beat_04` | `whoosh_rapido_01` (`banco_cc0/whoosh_rapido_01`), `tictac_reloj`, `banco_cc0/boom_profundo_01`, `sello_llenado` | 4 | Física `< 0.4 s` |
| `beat_05` | `glitch_error`, `latido_grave`, `disco_drop`, `impacto_suave` | 4 | Cuello de botella mental |
| `beat_06` | `succion_vacio`, `banco_cc0/obturador_01`, `banco_cc0/ui_abrir_01`, `pop_titulo` | 4 | Rebobinado táctico |
| `beat_07` | `banco_cc0/pop_entrada_01`, `banco_cc0/tick_cuenta_01`, `banco_cc0/ui_activar_01`, `banco_cc0/ui_confirmar_01`, `whoosh_corto` | 5 | 3 pistas biomecánicas |
| `beat_08` | `banco_cc0/whoosh_aire_02`, `encaje_pvc`, `glitch_error`, `puerta_golpe_cara` | 4 | Finta y engaño |
| `beat_09` | `pagina_voltea`, `odometro_rodar`, `tecla_maquina`, `sello_goma` | 4 | Estudio Bar-Eli 2007 |
| `beat_10` | `barrido_papel`, `banco_cc0/pop_01`, `banco_cc0/pop_entrada_01`, `banco_cc0/tick_01`, `click_ui` | 5 | Reparto por tercios |
| `beat_11` | `escoba_barrido`, `succion_boveda`, `tachon_marcador`, `sello_goma`, `alerta_ping` | 5 | Centro vacío `18/286` |
| `beat_12` | `whoosh_entrada`, `banco_cc0/tick_cuenta_01`, `bomba_riser_hit`, `banco_cc0/remate_exito_01`, `banco_cc0/brillo_cristal_01` | 5 | **Inicio crescendo (60 %)** |
| `beat_13` | `banco_cc0/ui_abrir_01`, `confeti_pop`, `glitch_error`, `latido_grave`, `banco_cc0/impacto_madera_01`, `sello_llenado` | 6 | Crescendo: sesgo de acción |
| `beat_14` | `clank_metal`, `banco_cc0/boom_profundo_01`, `latido_grave`, `banco_cc0/interruptor_01`, `alerta_ping` | 5 | Crescendo: balanza culpa |
| `beat_15` | `pagina_voltea`, `odometro_rodar`, `solari_flip`, `banco_cc0/whoosh_rapido_01`, `cimientos_subir`, `banco_cc0/remate_gong_01` | 6 | Crescendo: Berger 2009 |
| `beat_16` | `llave_abrir`, `puerta_boveda`, `banco_cc0/whoosh_aire_01`, `clank_metal`, `disco_drop`, `glitch_error` | 6 | **Pico crescendo (80 %)** |
| `beat_17` | `solari_flip`, `banco_cc0/tick_01`, `banco_cc0/ui_activar_01`, `banco_cc0/ui_confirmar_01`, `bomba_riser_hit` | 5 | Crescendo: estrategia |
| `beat_18` | `click_ui`, `banco_cc0/click_suave_01`, `banco_cc0/interruptor_01`, `escoba_barrido`, `alerta_ping` | 5 | Puente cotidiano |
| `beat_19` | `puerta_metal_abrir`, `whoosh_corto`, `impacto_suave`, `banco_cc0/remate_exito_01` | 4 | **Aterrizaje (90–95 %)** |
| `beat_20` | `banco_cc0/brillo_cristal_01`, `sello_llenado`, `cierre_feliz`, `banco_cc0/ui_cerrar_01` | 4 | **Aterrizaje cierre (95–100 %)** |

*(Total planeado: `93` SFX en `~150 s` → `~37.2` SFX/min en base, con margen para añadir 1–2 acentos por beat en los beats más largos hasta `~46–48` SFX/min durante Compuerta 1).*

### 2.4 Generación de esqueletos, validación de frames iniciales y producción por tandas

```bash
npm run esqueleto:beat -- --proyecto=portero_penal_quieto --modo=papel2d --todos
```

1. **Compuerta de Styleframes (obligatoria antes de animar):** por cada escena nueva o tanda, generar y mostrar primero al usuario los **frames iniciales** para aprobar estética, detalle de props y metáfora visual. Solo tras su visto bueno, animar Fases A/B/C.
2. Ejecutar por tandas de 5 beats (20 es divisible por 5 según `limites_duros.json`: `1-5`, `6-10`, `11-15`, `16-20`), abriendo visualmente cada `salida/portero_penal_quieto/ver_beats.png` antes de aprobar `--visto=A-B`:

```bash
npm run pre:vuelo -- --proyecto=portero_penal_quieto && npm run ver:beats -- --proyecto=portero_penal_quieto --beats=1..5 && node scripts/estado_plan.mjs --proyecto=portero_penal_quieto --visto=1-5
```

---

## 3. Cierre, Auditoría Completa, Mezcla Pro y Render Final

```bash
npm run pre:vuelo -- --proyecto=portero_penal_quieto && npm run qa -- --proyecto=portero_penal_quieto && npm run auditar:audio -- --proyecto=portero_penal_quieto && npm run mezcla:pro -- --proyecto=portero_penal_quieto --publicar && npm run render:rapido -- --proyecto=portero_penal_quieto && npm run tokens:runs && npm run aprendizajes
```

### Verificación final y escucha humana obligatoria previa a publicación
- [ ] Revisar visualmente en el MP4 final la hoja de contacto y cortes clave (cero solapes, cero frames vacíos, cero beats congelados).
- [ ] Reproducir completo `salida/portero_penal_quieto/mezcla_pro.wav` y `salida/portero_penal_quieto/portero_penal_quieto.mp4`.
- [ ] Al confirmar el MP4 final, ejecutar: `node scripts/estado_plan.mjs --proyecto=portero_penal_quieto --visto=mp4`.
