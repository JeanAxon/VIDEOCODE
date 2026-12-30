# ESTILO NUEVO — «Colcha de Parches» (Papel 2D Cinético · variante acumulativa)

> **Qué es:** un estilo para videos que explican **cómo evoluciona un sistema** (leyes, instituciones, tecnología, economía…) como una cadena **problema → parche → nuevo problema → nuevo parche**.
> **Idea visual única:** el video entero es **una colcha de papel que se va remendando**. Cada PROBLEMA es una **grieta roja** que se rasga en el papel; cada SOLUCIÓN es un **parche de color cosido con hilo** encima de la grieta. Al final la pantalla es una colcha completa donde se ve, de un vistazo, **todo lo que se arregló y lo que aún falta** (celdas vacías con «?»).
> **Motor:** reutiliza `@libreria/papel2d/index.js` (modo `papel2d`). **No modifica ni reemplaza ningún estilo existente** ni `libreria/`; todo lo nuevo vive en la `utileria/` del proyecto piloto (`proyectos/democracia_parche_a_parche/`). Hasta validar el piloto, no se promueve a `libreria/`.
> **Proyecto piloto:** `proyectos/democracia_parche_a_parche/` (plan: `PLAN_MAESTRO_democracia_parche_a_parche.md`).

## 1. Diferencia con los 4 estilos existentes

| Estilo | Qué comunica | Qué hace distinto «Colcha de Parches» |
|---|---|---|
| Papel 2D Cinético (shorts de datos/trampas) | Un tema por video, héroe nuevo en cada beat sin memoria visual | Aquí **el fondo recuerda**: lo ya resuelto queda cosido en pantalla y el espectador **ve el progreso acumulado** |
| 2D editorial (cívico, personajes planos) | Explicación con personajes + metáfora | Aquí la metáfora es **una sola** (colcha) para todo el video y **estructurada en ciclos repetibles** |
| 3D toon | Mecanismos físicos | No usa 3D |
| Híbrido 2D+3D | HUD sobre escena 3D | No usa 3D |

**Cuándo usarlo:** historia de un sistema, «cómo llegamos hasta aquí», evolución de una regla/institución/tecnología, cualquier guion con la forma *«X tenía un problema → se arregló con Y → pero Y creó Z…»*.
**Cuándo NO usarlo:** tutoriales paso a paso, comparativas A vs B, datos numéricos densos, mecánica 3D.

## 2. Mecánica narrativo-visual (el «Ciclo PERO → ENTONCES»)

Cada **ciclo = 2 beats**:

| Beat | Voz empieza con | Sello (capa `frente`) | Visual obligatorio | Celda de la colcha |
|---|---|---|---|---|
| **Problema** (P) | **«Pero…»** | Sello rojo `PERO` | Escena del problema + **grieta roja** que se rasga en la celda activa | Celda con rasgadura roja, papel kraft |
| **Solución** (S) | **«Entonces…»** | Sello verde `ENTONCES` | La solución funciona + **parche pastel cosido** con hilo verde sobre la grieta | Celda cubierta por el parche con icono de 1 palabra |

- El sello cae en la **palabra exacta** «pero»/«entonces» (`tiempoPalabra(ANCLAS.beat_NN, N, 'pero')` / `S.palabra('entonces')`), con `sello_goma` sincronizado en `[−0.10 s, +0.03 s]`.
- Excepciones permitidas: **beat 01** (gancho, sin sello) y **beat final** (cierre, sin sello; revela la colcha completa).
- El primer problema del video (sin «Pero…») abre con la grieta en la palabra bomba.

## 3. Colcha de fondo (capa `fondo`, persistente entre beats)

- **Rejilla 3 columnas × 4 filas = 12 celdas de 240×320 px** que cubren los 720×1280. Orden de lectura: izquierda→derecha, arriba→abajo.
- Celdas `1…N` = N ciclos del video (cada ciclo toma la celda siguiente). Celdas sobrantes = **«?»** (borde punteado, papel crema, `?` cosido): representan lo que todavía falta y alimentan el comentario final.
- **Estado por beat (determinista, función pura del número de beat):** celdas de ciclos anteriores = **parche pastel cosido (opacidad 0.85)**; celda activa = ilumina (+brillo) y muestra grieta (beat P) o parche cosiéndose (beat S); celdas futuras = papel crema liso.
- Brillo medio del frame siempre `> 0.55` (puerta QA `pastel_claro`): **solo pasteles** en la colcha; el contraste lo ponen contornos de tinta y el héroe.
- La colcha está bajo el titular y los subtítulos: mantenla a **baja saturación** y sin texto pequeño (los iconos de celda son decorativos, el texto de lectura va en héroe/bomba/titular).

## 4. Paleta oficial (`C` en `utileria/colcha.js`)

| Rol | Variable | HEX | Uso |
|---|---|---|---|
| Papel base | `papelCrema` | `#F8EFDD` | Fondo general / celdas futuras |
| Papel kraft | `kraft` | `#E6D2A8` | Celda con grieta, sobres, cartón |
| Tinta | `tinta` | `#1C1B25` | Contornos 5–6 px, sombra dura 6 px, texto |
| Hilo rojo (problema) | `hiloRojo` | `#D63B2F` | Grietas, sello PERO, bomba de problemas |
| Hilo verde (solución) | `hiloVerde` | `#1F9D63` | Puntadas, sello ENTONCES, bomba de soluciones |
| Dorado (poder) | `dorado` | `#F2B632` | Corona, trono, destacados |
| Azul pueblo | `azulPueblo` | `#2F5BD6` | Ciudadanos, voto, el «tú» del final |
| Parches 1→9 | `p1…p9` | `#FFD9B8` `#BFDDFF` `#CDEFC4` `#DCCBFF` `#FFF1A6` `#FFCBD8` `#BCEBE4` `#D9E8A8` `#FFC8BA` | Un pastel distinto por ciclo |

- Colores **semánticos, no partidistas**: prohibidas banderas, escudos, logos, símbolos de partidos y combinaciones que imiten partidos reales.
- Tipografía: Montserrat 800/900 (títulos, bomba, subtítulos) y JetBrains Mono 800 (insignia `PARCHE n/N`), vía `await precargarFuentes()`.

## 5. Lenguaje de materiales y formas

- **Papel recortado con tijera dentada:** todo parche/cartel tiene borde **zigzag** (dientes 8–10 px, generados con `hash01`), trazo tinta 5–6 px y **sombra dura offset 6 px** (`rgba(28,27,37,0.22)`).
- **Costura:** línea punteada (`stroke-dasharray` 10 6, 4 px) a 12 px del borde del parche; las puntadas se **dibujan en el tiempo** (`stroke-dashoffset` como función de `t`) con una **aguja** que avanza por la línea (la aguja es el cursor visual de cada solución).
- **Grieta:** polilínea zigzag roja con **borde interior blanco irregular** (papel rasgado) que se abre en 0.25 s con sacudida de cámara.
- **Hilos conductores:** cuando la solución conecta elementos (representantes, frenos y contrapesos…), usa **hilos** (curvas bézier con dash animado) en vez de flechas.
- **Ciudadano de papel:** cabeza circular + cuerpo trapezoidal, color uniforme, sin rasgos faciales realistas, **diversidad por color/accesorio/altura, nunca por rasgos étnicos**. «El que manda» = misma figura, **más grande + corona**. «Tú» = `azulPueblo` con brillo dorado en el borde.
- Escala del héroe: **520–600 px de ancho × 400–440 px de alto**, centrado en `(360, 600)`. Máximo **2–4 palabras** dentro de cada prop.

## 6. Reglas duras (heredadas de Papel 2D + específicas)

1. **4 capas activas por beat** (`fondo` = colcha, `medio` = multitud/escenografía, `heroe` = prop principal, `frente` = sellos, hilos sueltos, partículas `hash01`, `crearFXPantalla`).
2. **3 fases reales en segundos** (`t` en segundos, NO 0..1): **A** planteamiento vivo → **B** golpe en `tBomba` (grieta o puntada + `flash`/`lineasImpacto` + sacudida/punch) → **C** vida continua hasta `duracion` (hilos que ondulan con `Math.sin`, partículas de papel, aguja oscilando). Prohibido congelar > 1.5 s.
3. **Determinismo total:** `hash01`, `tramo`, `ease`; cero `Math.random`, `Date.now`, `performance.now`, `requestAnimationFrame`, CSS `transition`, emojis Unicode y transición `X5`.
4. **Zonas seguras 720×1280:** titular `y 64–236` · bomba `y 240–340` · héroe `x 36–674, y 340–856` · subtítulos `y 872–960` · prohibido `y > 980` y `x > 674`. Valores oficiales: `reglas/limites_duros.json`.
5. **Insignia de progreso:** `fx.insigniaLateral('PARCHE n/N', p)` en cada beat de solución (acotada a zona segura).
6. **Frame 0 = portada con la colcha del final** (sin cubrir; `X6_INICIAL` con `entra: null`); el último beat **vuelve a esa composición exacta** (loop).
7. **Una sola idea por beat; el héroe es una escena con sub-piezas animables, nunca una caja de texto.** Frames 50 %, 75 % y 92 % deben diferir visiblemente (detector de congelamiento).
8. **Rigor editorial:** cero fechas, cero nombres propios (personas, partidos, países), cero cifras sin verificar (`[VERIFICAR]`), contenido educativo y no partidista.

## 7. Cámara y transiciones

- `camaraCapas` con parallax real; rota K1–K9 sin repetir dos seguidos. **Beat P:** `sacudidas: [[tBomba, 0.14, 9]]` al rasgarse la grieta. **Beat S:** `punch: [{ t: tBomba, amp: 0.07 }]` al coser. **Beat final:** `pullBack: true` para revelar la colcha completa.
- Transiciones X1–X6 (nunca X5) vía `secuenciaTransiciones(indice0, { paleta, semilla })`; frontera **S→P en rojo** y **P→S en verde** (si `paleta` no admite colores propios, fija el color en una tabla `TRANSICIONES` dentro de `utileria/colcha.js`, como hizo `rentar_vs_comprar_casa`).

## 8. Utilería mínima del proyecto (lo único que se crea; reutiliza todo lo demás de `@libreria/papel2d`)

| Archivo | Contenido |
|---|---|
| `utileria/colcha.js` | Paleta `C`, `CELDAS` (rejilla 3×4), `TRANSICIONES`, `crearColchaFondo(capa)`, `estadoColcha(numBeat)`, `crearGrieta`, `crearParche`, `crearCostura`, `crearAguja`, `crearSelloPERO`, `crearSelloENTONCES`, `crearInterrogante` |
| `utileria/ciudadanos.js` | `crearCiudadano`, `crearMultitud` (posiciones por `hash01`), `crearJefe`, `crearRepresentante`, `crearTu` |
| `utileria/ilustraciones.js` | Un prop héroe por beat (`objeto(padre, html, w, h)`, SVG, sub-piezas con `id` animables) |

## 9. Tabla de decisión rápida

| Si tu guion… | Usa |
|---|---|
| Cuenta una evolución en pasos causales (problema → solución → problema) | **Colcha de Parches** |
| Explica un truco/trampa en 5–8 ideas independientes | Papel 2D Cinético |
| Necesita personajes dialogando en escenas largas | 2D editorial |
| Muestra una máquina por dentro | 3D toon |

## 10. Checklist de validación del piloto

- [ ] Compuerta 1 verde (`qa_guion_audio.json` aprobado).
- [ ] Colcha de fondo coherente en los 20 beats (celda activa correcta, previas cosidas, futuras lisas).
- [ ] Sello PERO/ENTONCES sincronizado con la palabra (±0.1 s) en cada beat de ciclo.
- [ ] `ver:beats` sin congelamiento y sin héroes tipo letrero.
- [ ] Brillo medio `> 0.55` y subtítulos legibles sobre la colcha.
- [ ] Escucha humana de `mezcla_pro.wav`.
- [ ] Si el piloto aprueba: extraer `crearGrieta/crearParche/crearCostura/crearAguja` a `libreria/papel2d/` y registrar el estilo con `npm run mapa`.
