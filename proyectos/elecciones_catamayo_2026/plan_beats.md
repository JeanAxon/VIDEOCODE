# Plan Maestro de Beats — Proyección Matemática: Alcaldía de Catamayo 2026

- **Proyecto:** `proyectos/elecciones_catamayo_2026/`
- **Formato:** `720 × 1280 px` (9:16), `30 fps` determinista (`t = frame / 30`).
- **Duración total:** `150.0 s` exactos (`4.500` frames) distribuidos en **28 beats** (`4.0 s – 7.0 s` c/u).
- **Cintillo obligatorio:** `"MODELO MATEMÁTICO · NO ES ENCUESTA"` visible de forma discreta en todos los beats con porcentajes o puntajes (`beat_02` a `beat_28`).
- **Postura editorial:** 100 % neutral, cero sesgo partidista, basado en proyección matemática ponderada sobre el ~79 % en disputa entre los 3 punteros y ~21,1 % repartido entre los otros 4 candidatos.

---

## 1. Estrategia de Escenarios y Fondos

| Fondo | Módulo | Beats | Rango temporal | Propósito narrativo |
|---|---|---|---|---|
| **Fondo 1 — Parque Central de Catamayo** | `utileria/parqueCatamayo.js` (híbrido: telón cel-shaded basado en fotos reales + suelo 3D toon con `cesped.js`, camineras, borde de pileta y bancas) | `beat_01`–`beat_03`, `beat_27`–`beat_28` | `0:00–0:12` y `2:16–2:30` | Reconocimiento hiperlocal instantáneo en el primer segundo y cierre emblemático frente a la Iglesia Matriz María Auxiliadora y letras `"CATAMAYO"`. |
| **Fondo 2 — Estudio limpio de datos** | `PRESETS_ENTORNO` (`estudio_claro` / `estudio_oscuro` en `escenaBase.js`) + suelo 3D limpio | `beat_04`–`beat_24` | `0:12–2:04` | Máximo contraste y legibilidad en pantallas móviles para la Regla del 7, los rounds en vivo y la revelación del triple empate. |
| **Fondo 3 — Diorama territorial de 4 parroquias** | `utileria/mapaParroquias.js` | `beat_25`–`beat_26` | `2:04–2:16` | Visualización 3D de **El Tambo, San Pedro de la Bendita, Guayquichuma y Zambi** enviando flujos (`crearFlujoCurva`) hacia la urna del centro cantonal. |

---

## 2. Ficha de Personajes y Rasgos Reales (`utileria/personajeCandidato.js`)

Cada personaje combina un **cuerpo 3D toon articulado** (`{ grupo, actualizar(tLocal, estado) }`, inspirado en `@libreria/personajeBailando.js`) con su **caricatura cel-shaded 3 bandas** generada a partir de su fotografía real verificada (`referencias/candidatos_catamayo/`), montada en un cabezal/medallón 3D con arista negra `#141414` y traje con el color distintivo de su lista:

| Candidato | Lista / Organización | Archivo arte | Rasgos verificados en foto real | Traje / Color acento |
|---|---|---|---|---|
| **Rommel Durán** | Catamayo Unido (Lista 107) | `assets/personajes/rommel_duran.png` | Cabello corto oscuro peinado hacia atrás, rostro redondeado, sonrisa amplia, tez trigueña media. | Terno azul marino + corbata gris + banda amarillo/azul `#F2B705` |
| **Armando Figueroa Agurto** | ADN (Lista 7) | `assets/personajes/armando_figueroa.png` | Cabello corto canoso / sal y pimienta distintivo, cejas pobladas, sonrisa serena, tez media. | Terno azul marino + corbata vino + banda morado/lima `#6D28D9` |
| **Juan Altamirano Villavicencio** | Alianza ARE / CD 1 / PID | `assets/personajes/juan_altamirano.png` | Cabello corto oscuro con entradas leves, rostro ovalado, sonrisa cálida, tez clara-media. | Terno azul marino + corbata plata + banda verde/dorado `#16A34A` |
| **Nora Arias Córdova** | Alianza APLA / ID / PK / PSE | `assets/personajes/nora_arias.png` | Cabello liso castaño claro a los hombros, sonrisa cálida, tez clara-media. | Saco azul marino + blusa blanca + acento naranja `#EA580C` |
| **Julio Peña Flores** | Unidad Popular (Lista 2) | `assets/personajes/julio_pena.png` | Cabello negro ondulado abundante, sonrisa abierta, tez trigueña media. | Terno oscuro + corbata roja + acento rojo `#DC2626` |
| **Guadalupe Soraya Herrera** | PSC (Lista 6) | `assets/personajes/guadalupe_herrera.png` | Cabello largo liso castaño oscuro, cejas arqueadas, labial rojo. | Saco azul rey + blusa blanca + acento azul/amarillo `#1D4ED8` |
| **Alondra Calva Jiménez** | Convocatoria por la Unidad (Lista 62) | `assets/personajes/alondra_calva.png` | Cabello largo negro ondulado con raya al medio, expresión serena, tez clara. | Saco azul marino + blusa cuello alto + acento celeste `#0284C7` |

---

## 3. Reglas de Dirección, Cámara y Ritmo Aplicadas

- **Zona segura superior (`0% – 22%`):** Todo sujeto y cima de columna permanece por debajo del 72% superior visual para que ningún elemento cruce detrás del titular HUD.
- **Anti-monotonía:** Máximo 2 beats seguidos con el mismo tipo de plano; alternancia continua entre `General`, `Medio`, `Detalle`, `Cenital` y `3/4 Opuesto` (siempre del lado abierto `+Z`, nunca cruzando detrás del telón).
- **Golpe visual cada ~2 s:** Cada beat incluye 2–3 micro-eventos deterministas con `progresoTramo` y `easing`.
- **Ciclo de vida de guías:** Toda `crearFlecha3D` o `crearMaterialFantasma` (usada exclusivamente para la barrera del 50% en Acto 2) nace y muere dentro de su beat.
- **Sin hooks por sufijo de `beat.id`:** Cada beat declara explícitamente en `actualizar()` su fondo activo, entorno y visibilidad de actores.

---

## 4. Resumen por Actos y Lotes

| Acto | Beats | Rango Temporal | Duración | Fondo Activo | Arco Narrativo |
|---|---|---|---:|---|---|
| **Acto 1** | `beat_01` – `beat_03` | `0:00 – 0:12` | `12.0 s` | Parque Central de Catamayo | Urna cae en el parque, entran los 3 punteros en triple empate oculto (`??%`). |
| **Acto 2** | `beat_04` – `beat_07` | `0:12 – 0:30` | `18.0 s` | Estudio limpio | Dato 2023 (43,09% con 7 candidatos), 2026 con 7, los otros 4 absorben ~21,1%, queda ~79%. |
| **Acto 3** | `beat_08` – `beat_13` | `0:30 – 1:04` | `34.0 s` | Estudio limpio | Round 1 en vivo: Fuerza de Estructura (60%): Maquinaria (Durán #1) → Voto duro (Figueroa #1) → Arrastre (se escapan) → Re-hook al 1:00. |
| **Acto 4** | `beat_14` – `beat_19` | `1:04 – 1:36` | `32.0 s` | Estudio limpio | Round 2 en vivo: Cambio y Antivoto (40%): Bajo antivoto (Altamirano los alcanza) → Voto de cambio (¡sorpaso final!) → Notas sobre 10. |
| **Acto 5** | `beat_20` – `beat_24` | `1:36 – 2:04` | `28.0 s` | Estudio limpio | Se destapa el `??%`: Figueroa `~25,7%`, Durán `~25,8%`, Altamirano `~27,4%` → brecha `1,6–1,7` pts → TRIPLE EMPATE TÉCNICO. |
| **Acto 6** | `beat_25` – `beat_28` | `2:04 – 2:30` | `26.0 s` | Mapa Parroquias → Parque Central | 4 parroquias rurales deciden 1.000–1.500 votos → Regreso al Parque Central: bifurcación de escenarios y cierre viral. |

---

## 5. Desglose Detallado Beat a Beat (28 Beats · 150.0 s Exactos)

### ACTO 1 — Gancho en el Parque Central (`0:00 – 0:12` · `12.0 s` · Fondo: Parque de Catamayo)

#### `beat_01` — Urna en el Parque Central (`4.0 s`, `0.0–4.0 s`, `f0–119`)
- **Plano:** General.
- **Cámara:** `pos (0.0, 4.4, 11.8) -> (0.8, 3.9, 10.6)`, `target (0.0, 1.35, 0.0) -> (0.0, 1.25, 0.0)`, `zoom 0.96 -> 1.08`, `tracking` suave `easeInOutCubic` + `derivaSutil`.
- **Fondo despejado:** Parque Central de Catamayo activo (telón Iglesia María Auxiliadora + letras `"CATAMAYO"` + suelo 3D cel-shaded); 22% superior en cielo limpio `#91AAC0`.
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.05–0.38` caída física de la urna electoral 3D (`easeOutBounce`) + `crearPolvoImpacto` en `t=0.38`; `t=0.42–0.92` lluvia de papeletas (`crearLluviaObjetos`).
- **Titular HUD:** `A HORAS DE VOTAR EN CATAMAYO` (`rojo` pop).
- **Etiqueta 3D:** `(0.0, 1.15, 0.45)` → `PARQUE CENTRAL · CATAMAYO` (`t=0.45–0.95`).
- **Voz en off:** *"A horas de votar por la Alcaldía de Catamayo, los números muestran algo inesperado."*

#### `beat_02` — Entran los 3 Punteros (`4.0 s`, `4.0–8.0 s`, `f120–239`)
- **Plano:** Medio.
- **Cámara:** `pos (0.8, 3.8, 10.4) -> (-0.6, 3.6, 9.6)`, `target (0.0, 1.35, 0.0) -> (0.0, 1.45, 0.0)`, `zoom 1.08 -> 1.18`, `tracking` lateral suave `easeInOutCubic` + `derivaSutil`.
- **Fondo despejado:** Parque Central de Catamayo activo; los 3 pilares suben en zona centro-bajo sin tapar el cielo superior.
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.08–0.48` emergen 3 columnas casi empatadas desde el piso (`easeOutBack`) con Figueroa (izq), Durán (centro) y Altamirano (der) saludando; `t=0.52–0.88` brotan placas `??%` ocultando los porcentajes.
- **Titular HUD:** `TRIPLE EMPATE A MENOS DE 2 PUNTOS` (`negro` pop).
- **Etiqueta 3D:** `(0.0, 2.65, 0.2)` → `??% · #1 OCULTO` (`t=0.55–0.95`).
- **Voz en off:** *"Armando Figueroa, Rommel Durán y Juan Altamirano llegan en un triple empate."*

#### `beat_03` — Bucle Abierto de Tensión (`4.0 s`, `8.0–12.0 s`, `f240–359`)
- **Plano:** Detalle 3/4.
- **Cámara:** `pos (-0.6, 3.4, 9.4) -> (2.2, 3.2, 8.2)`, `target (0.0, 1.55, 0.0) -> (0.0, 1.60, 0.0)`, `zoom 1.18 -> 1.38`, `tracking` en arco frontal `+Z` + `derivaSutil`.
- **Fondo despejado:** Parque Central activo; Iglesia María Auxiliadora visible entre las cabezas de los 3 punteros.
- **Estado de guías:** Flecha roja breve entre cimas `t=0.35–0.92`, escala `0` al final (`t=0.95`).
- **Micro-eventos:** `t=0.10–0.45` micro-oscilación de las 3 columnas casi niveladas; `t=0.50–0.85` pulso rojo en las placas `??%`.
- **Titular HUD:** `MENOS DE 2 PUNTOS SEPARAN AL 1.º DEL 3.º` (`rojo` pop).
- **Etiqueta 3D:** `(0.0, 2.45, 0.3)` → `MODELO MATEMÁTICO` (`t=0.25–0.92`).
- **Voz en off:** *"Menos de dos puntos separan al primero del tercero. Así lo calcula el modelo matemático."*

---

### ACTO 2 — La Regla del 7 y el 21% Repartido (`0:12 – 0:30` · `18.0 s` · Fondo: Estudio limpio)

#### `beat_04` — Precedente 2023 (`4.5 s`, `12.0–16.5 s`, `f360–494`)
- **Plano:** General (corte seco a Estudio Claro).
- **Cámara:** `pos (6.5, 4.6, 8.8) -> (5.2, 4.2, 8.0)`, `target (0.0, 1.4, 0.0) -> (0.0, 1.5, 0.0)`, `zoom 1.05 -> 1.18`, `corte seco` + `tracking`.
- **Fondo despejado:** Estudio limpio (`estudio_claro`), Parque Central oculto.
- **Estado de guías:** Barrera horizontal fantasma del `50%` (`crearMaterialFantasma`) activa `t=0.10–0.95` y se desvanece en `t=0.98`.
- **Micro-eventos:** `t=0.10–0.42` aparece línea/plano fantasma `50%`; `t=0.45–0.82` sube barra sólida de 2023 hasta `43,09%` con `crearPolvoImpacto` al frenar debajo del 50%.
- **Titular HUD:** `EN 2023 SE GANÓ CON 43,09%` (`negro` pop).
- **Etiqueta 3D:** `(0.0, 2.35, 0.3)` → `JANET GUERRERO · 9.339 VOTOS` (`t=0.50–0.94`).
- **Voz en off:** *"En 2023, con siete candidatos, no hizo falta el cincuenta por ciento: Janet Guerrero ganó con cuarenta y tres coma cero nueve por ciento, nueve mil trescientos treinta y nueve votos."*

#### `beat_05` — La Regla del 7 en 2026 (`4.5 s`, `16.5–21.0 s`, `f495–629`)
- **Plano:** Medio-General.
- **Cámara:** `pos (4.8, 4.4, 8.6) -> (-4.2, 4.4, 8.6)`, `target (0.0, 1.35, 0.0)`, `zoom 1.02 -> 1.08`, `tracking` orbital frontal `+Z`.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Plano fantasma del `50%` se eleva y desaparece en `t=0.55`.
- **Micro-eventos:** `t=0.05–0.55` entran los 7 candidatos en semicírculo escalonado (`easeOutBack`); `t=0.58–0.90` se agrupan visualmente 4 a la izquierda y 3 punteros a la derecha.
- **Titular HUD:** `2026: OTRA VEZ 7 CANDIDATOS` (`rojo` pop).
- **Etiqueta 3D:** `(0.0, 2.30, 0.2)` → `VOTO FRAGMENTADO` (`t=0.40–0.92`).
- **Voz en off:** *"En 2026 vuelven a competir siete candidatos, y eso vuelve a partir el tablero."*

#### `beat_06` — Los Otros 4 Candidatos Absorben ~21,1% (`4.5 s`, `21.0–25.5 s`, `f630–764`)
- **Plano:** Detalle 3/4.
- **Cámara:** `pos (-3.8, 3.8, 7.6) -> (-2.4, 3.6, 7.2)`, `target (-0.8, 1.25, 0.0) -> (-0.4, 1.30, 0.0)`, `zoom 1.22 -> 1.30`, `tracking` suave.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Sin guías.
- **Micro-eventos:** Suben escalonadamente los 4 bloques con sus personajes arriba: `t=0.08` **Nora Arias (~9,0%)**, `t=0.28` **Julio Peña (~6,0%)**, `t=0.48` **Guadalupe Herrera (~3,1%)**, `t=0.68` **Alondra Calva (~3,0%)**.
- **Titular HUD:** `4 CANDIDATOS ABSORBEN ~21,1%` (`negro` pop).
- **Etiqueta 3D:** `(-1.6, 1.95, 0.2)` → `NORA ~9% · JULIO ~6% · GUADALUPE ~3,1% · ALONDRA ~3%` (`t=0.45–0.95`).
- **Voz en off:** *"Nora Arias con cerca del nueve por ciento, Julio Peña con seis, Guadalupe Herrera con tres coma uno y Alondra Calva con tres suman alrededor del veintiuno coma uno por ciento."*

#### `beat_07` — Queda el ~79% para el Duelo de Tres (`4.5 s`, `25.5–30.0 s`, `f765–899`)
- **Plano:** Cenital-Inclinado.
- **Cámara:** `pos (0.0, 8.2, 6.4) -> (2.8, 5.2, 8.2)`, `target (0.0, 1.10, 0.0) -> (0.0, 1.25, 0.0)`, `zoom 1.12 -> 1.16`, `tracking` descendente.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Flecha roja breve `t=0.45–0.90` apuntando al bloque del `~79%`, escala `0` en `t=0.92`.
- **Micro-eventos:** `t=0.10–0.45` los 4 bloques se compactan en un bloque lateral `21,1%`; `t=0.48–0.88` se ilumina la arena central `~79%` y entran Figueroa, Durán y Altamirano en sus 3 carriles.
- **Titular HUD:** `QUEDA EL ~79% PARA EL DUELO DE TRES` (`rojo` pop).
- **Etiqueta 3D:** `(0.0, 2.10, 0.2)` → `~79% EN DISPUTA` (`t=0.50–0.94`).
- **Voz en off:** *"Eso deja aproximadamente el setenta y nueve por ciento en juego para el duelo directo entre tres."*

---

### ACTO 3 — Round 1 en Vivo: Fuerza de Estructura = 60% (`0:30 – 1:04` · `34.0 s` · Fondo: Estudio limpio)

#### `beat_08` — Bloque 1: Maquinaria Territorial (25%) (`5.5 s`, `30.0–35.5 s`, `f900–1064`)
- **Plano:** General frontal.
- **Cámara:** `pos (0.0, 4.2, 9.8) -> (2.2, 4.0, 9.2)`, `target (0.0, 1.35, 0.0) -> (0.0, 1.50, 0.0)`, `zoom 1.08 -> 1.18`, `tracking` suave.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.05–0.32` cae el bloque base `ESTRUCTURA 60%`; `t=0.35–0.75` suben las barras de **Maquinaria (25%)**: **Durán `8,5`** toma el #1 con `crearPolvoImpacto`, **Figueroa `8,0`** queda pegado, **Altamirano `6,5`** queda atrás.
- **Titular HUD:** `ROUND 1: FUERZA DE ESTRUCTURA (60%)` (`negro` pop).
- **Etiqueta 3D:** `(0.0, 2.45, 0.25)` → `MAQUINARIA 25% · DURÁN 8,5` (`t=0.50–0.95`).
- **Voz en off:** *"Primer round en vivo: fuerza de estructura, que pesa el sesenta por ciento. En maquinaria territorial, Rommel Durán arranca primero con ocho coma cinco, seguido muy de cerca por Armando Figueroa con ocho."*

#### `beat_09` — Durán Lidera en Maquinaria (`5.5 s`, `35.5–41.0 s`, `f1065–1229`)
- **Plano:** Detalle 3/4 derecho-frontal.
- **Cámara:** `pos (3.6, 3.8, 7.4) -> (2.8, 3.6, 6.8)`, `target (0.0, 1.65, 0.0) -> (-0.1, 1.70, 0.0)`, `zoom 1.28 -> 1.38`, `tracking` corto.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Flecha breve sobre Durán `t=0.20–0.75`, escala `0` en `t=0.78`.
- **Micro-eventos:** `t=0.15–0.55` Durán adopta postura de líder (`celebrando`), Figueroa (`8,0`) se mantiene firme al lado; `t=0.60–0.90` Altamirano (`6,5`) queda visiblemente abajo.
- **Titular HUD:** `MAQUINARIA (25%): DURÁN TOMA LA PUNTA` (`negro` pop).
- **Etiqueta 3D:** `(-1.6, 2.25, 0.2)` → `FIGUEROA 8,0 · ALTAMIRANO 6,5` (`t=0.35–0.92`).
- **Voz en off:** *"Mientras Juan Altamirano queda atrás con seis coma cinco por menor despliegue territorial."*

#### `beat_10` — Voto Duro (20%): ¡Sorpaso de Figueroa! (`6.0 s`, `41.0–47.0 s`, `f1230–1409`)
- **Plano:** Medio.
- **Cámara:** `pos (2.4, 3.8, 8.6) -> (-2.4, 3.9, 8.2)`, `target (0.0, 1.65, 0.0) -> (-0.5, 1.85, 0.0)`, `zoom 1.16 -> 1.26`, `tracking` hacia Figueroa.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Flecha roja ascendente junto a Figueroa `t=0.30–0.72`, escala `0` en `t=0.75`.
- **Micro-eventos:** `t=0.10–0.55` cae el bloque `VOTO DURO (20%)`: **Figueroa (`9,0`)** se eleva y **rebasa a Durán (`7,5`)** con `crearPolvoImpacto` en `t=0.52`; Altamirano (`7,0`) sube moderado.
- **Titular HUD:** `¡SORPASO! FIGUEROA PASA AL #1` (`rojo` pop).
- **Etiqueta 3D:** `(-1.6, 2.65, 0.25)` → `VOTO DURO 20% · FIGUEROA 9,0` (`t=0.50–0.95`).
- **Voz en off:** *"Pero al sumar voto duro, que vale veinte por ciento, ocurre el primer sorpaso: Armando Figueroa marca nueve coma cero y pasa al primer lugar."*

#### `beat_11` — Duelo Apretado en Voto Duro (`5.5 s`, `47.0–52.5 s`, `f1410–1574`)
- **Plano:** 3/4 Opuesto izquierdo-frontal (`+Z`).
- **Cámara:** `pos (-4.2, 3.9, 7.6) -> (-3.2, 3.7, 7.2)`, `target (-0.6, 1.80, 0.0) -> (-0.3, 1.85, 0.0)`, `zoom 1.24 -> 1.34`, `tracking` suave.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.15–0.60` Figueroa en postura triunfal arriba, Durán (`7,5`) en #2 mirando hacia arriba, Altamirano (`7,0`) firme en #3; `t=0.65–0.92` pulso de marcador acumulado parcial.
- **Titular HUD:** `VOTO DURO (20%): ADN IMPULSA A FIGUEROA` (`negro` pop).
- **Etiqueta 3D:** `(0.0, 2.35, 0.25)` → `DURÁN 7,5 · ALTAMIRANO 7,0` (`t=0.30–0.92`).
- **Voz en off:** *"Durán baja momentáneamente al segundo lugar con siete coma cinco y Altamirano suma siete."*

#### `beat_12` — Arrastre de Alianza (15%): Se Escapan Dos (`6.0 s`, `52.5–58.5 s`, `f1575–1754`)
- **Plano:** General.
- **Cámara:** `pos (-2.4, 4.2, 9.2) -> (1.6, 4.4, 9.6)`, `target (0.0, 1.75, 0.0) -> (0.0, 1.95, 0.0)`, `zoom 1.14 -> 1.06`, `tracking` abierto.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.12–0.58` entra bloque `ARRASTRE (15%)`: **Durán (`8,5`)** y **Figueroa (`8,5`)** suben en tándem con `crearPolvoImpacto` en `t=0.58`, escapándose arriba; **Altamirano (`6,0`)** queda claramente rezagado.
- **Titular HUD:** `ARRASTRE (15%): DURÁN Y FIGUEROA SE ESCAPAN` (`negro` pop).
- **Etiqueta 3D:** `(1.6, 2.15, 0.25)` → `ALTAMIRANO 6,0 QUEDA ATRÁS` (`t=0.58–0.95`).
- **Voz en off:** *"Con el arrastre de alianza, quince por ciento, Durán y Figueroa empatan en ocho coma cinco y se escapan arriba, mientras Altamirano se queda atrás con seis."*

#### `beat_13` — Re-Hook al Minuto 1:00 (`5.5 s`, `58.5–64.0 s`, `f1755–1919`)
- **Plano:** Cenital dramático → Corte a Estudio Oscuro.
- **Cámara:** `pos (1.6, 8.6, 6.2) -> (0.0, 5.2, 8.8)`, `target (0.0, 1.80, 0.0)`, `zoom 1.12 -> 1.24`, `tracking` dramático.
- **Fondo despejado:** Transición a `estudio_oscuro` en `t=0.48` para máximo golpe de retención al 1:00.
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.05–0.46` plano tenso sobre la ventaja de estructura de Durán y Figueroa; `t=0.48` golpe visual a `estudio_oscuro` con destello rojo en titular; `t=0.55–0.92` bloque `40%` descendiendo al fondo.
- **Titular HUD:** `POR ESTRUCTURA YA ESTARÍA DEFINIDO...` (`blanco`, `t<0.48`) → `PERO FALTA EL 40% QUE CAMBIA TODO` (`rojo` pop, `t>=0.48`).
- **Etiqueta 3D:** `(0.0, 2.55, 0.2)` → `BLOQUE 2: CAMBIO + ANTIVOTO (40%)` (`t=0.55–0.95`).
- **Voz en off:** *"Si solo contara la estructura, la elección ya estaría definida... pero falta el cuarenta por ciento que cambia todo."*

---

### ACTO 4 — Round 2 en Vivo: Remontada por Cambio y Antivoto = 40% (`1:04 – 1:36` · `32.0 s` · Fondo: Estudio limpio)

#### `beat_14` — Bajo Antivoto / Techo (20%): El Freno (`5.5 s`, `64.0–69.5 s`, `f1920–2084`)
- **Plano:** Medio (regreso a `estudio_claro`).
- **Cámara:** `pos (-3.2, 4.0, 8.6) -> (-1.6, 3.8, 8.0)`, `target (-0.6, 1.85, 0.0)`, `zoom 1.18 -> 1.28`, `tracking` hacia Figueroa y Durán.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.10–0.52` bloques oscuros de techo/desgaste caen suavemente sobre Figueroa (`4,0`) y Durán (`5,5`), frenando su ascenso con micro-compresión; `t=0.58–0.90` gesto de tensión en ambos.
- **Titular HUD:** `BAJO ANTIVOTO (20%): EL TECHO FRENA` (`negro` pop).
- **Etiqueta 3D:** `(-1.6, 2.65, 0.25)` → `FIGUEROA 4,0 · DURÁN 5,5` (`t=0.45–0.94`).
- **Voz en off:** *"Segundo round: bajo antivoto y techo electoral, veinte por ciento. Aquí el desgaste frena a Figueroa con cuatro y a Durán con cinco coma cinco."*

#### `beat_15` — Remontada de Altamirano (`5.5 s`, `69.5–75.0 s`, `f2085–2249`)
- **Plano:** Detalle 3/4 derecho-frontal.
- **Cámara:** `pos (3.8, 3.6, 7.6) -> (2.4, 4.0, 8.0)`, `target (1.2, 1.75, 0.0) -> (0.6, 2.05, 0.0)`, `zoom 1.32 -> 1.22`, `tracking` ascendente siguiendo a Altamirano.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Flecha roja ascendente junto a Altamirano `t=0.15–0.68`, escala `0` en `t=0.72`.
- **Micro-eventos:** `t=0.12–0.62` la columna de **Altamirano (`8,5`)** se dispara hacia arriba (`easeOutBack`) con `crearPolvoImpacto` en `t=0.62`, igualando a los punteros.
- **Titular HUD:** `ALTAMIRANO (8,5) LOS ALCANZA DE GOLPE` (`rojo` pop).
- **Etiqueta 3D:** `(1.6, 2.75, 0.25)` → `BAJO ANTIVOTO · ALTAMIRANO 8,5` (`t=0.48–0.95`).
- **Voz en off:** *"En cambio, Juan Altamirano marca ocho coma cinco en menor antivoto y los alcanza de un solo golpe."*

#### `beat_16` — Voto de Cambio (20%): Empuje Final (`5.5 s`, `75.0–80.5 s`, `f2250–2414`)
- **Plano:** General.
- **Cámara:** `pos (2.0, 4.2, 9.4) -> (0.0, 4.3, 9.2)`, `target (0.0, 1.90, 0.0) -> (0.0, 2.10, 0.0)`, `zoom 1.12 -> 1.16`, `tracking` frontal.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.10–0.48` Durán (`4,5`) y Figueroa (`5,0`) suman un bloque pequeño; `t=0.50–0.92` entra el bloque grande de `VOTO DE CAMBIO (20%)` impulsando a Altamirano (`8,5`).
- **Titular HUD:** `VOTO DE CAMBIO (20%): EL EMPUJE FINAL` (`negro` pop).
- **Etiqueta 3D:** `(0.0, 2.65, 0.25)` → `DURÁN 4,5 · FIGUEROA 5,0 · ALTAMIRANO 8,5` (`t=0.42–0.94`).
- **Voz en off:** *"La última variable es voto de cambio, otro veinte por ciento: Durán marca cuatro coma cinco, Figueroa cinco, y Altamirano vuelve a liderar con ocho coma cinco."*

#### `beat_17` — ¡Sorpaso Final en Vivo! (`5.5 s`, `80.5–86.0 s`, `f2415–2579`)
- **Plano:** Detalle alto en la cima.
- **Cámara:** `pos (2.8, 4.2, 7.2) -> (1.4, 4.4, 7.0)`, `target (0.8, 2.25, 0.0) -> (0.6, 2.35, 0.0)`, `zoom 1.32 -> 1.40`, `tracking` cercano al sorpaso.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Flecha roja breve marcando el rebase `t=0.25–0.75`, escala `0` en `t=0.78`.
- **Micro-eventos:** `t=0.15–0.50` Altamirano rebasa la línea de Durán y Figueroa con `crearPolvoImpacto` y postura celebrando; `t=0.55–0.92` los 3 quedan arriba a escasos centímetros.
- **Titular HUD:** `¡SORPASO FINAL! ALTAMIRANO PASA AL #1` (`rojo` pop).
- **Etiqueta 3D:** `(1.6, 2.90, 0.25)` → `LIDERATO CAMBIA DE MANOS` (`t=0.45–0.95`).
- **Voz en off:** *"Y con ese último impulso, se produce el sorpaso final: Juan Altamirano pasa al primer lugar del índice."*

#### `beat_18` — Marcador Ponderado sobre 10 (`5.0 s`, `86.0–91.0 s`, `f2580–2729`)
- **Plano:** Medio frontal.
- **Cámara:** `pos (0.0, 4.2, 9.4) -> (-1.2, 4.2, 9.2)`, `target (0.0, 1.95, 0.0)`, `zoom 1.10 -> 1.14`, `tracking` estable.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.12` placa `6,88/10` sobre Figueroa; `t=0.38` placa `6,90/10` sobre Durán; `t=0.64` placa `7,33/10` sobre Altamirano con micro-rebote.
- **Titular HUD:** `MARCADOR PONDERADO SOBRE 10` (`negro` pop).
- **Etiqueta 3D:** `(0.0, 2.85, 0.25)` → `FIGUEROA 6,88 · DURÁN 6,90 · ALTAMIRANO 7,33` (`t=0.35–0.95`).
- **Voz en off:** *"El marcador ponderado sobre diez queda así: Armando Figueroa seis coma ochenta y ocho, Rommel Durán seis coma noventa y Juan Altamirano siete coma treinta y tres."*

#### `beat_19` — Puente a Porcentajes Reales (`5.0 s`, `91.0–96.0 s`, `f2730–2879`)
- **Plano:** 3/4 Opuesto.
- **Cámara:** `pos (-3.6, 4.5, 8.6) -> (0.0, 4.6, 9.2)`, `target (0.0, 2.00, 0.0)`, `zoom 1.14 -> 1.08`, `tracking` de suspenso.
- **Fondo despejado:** Estudio limpio (`estudio_oscuro` suave para la gran revelación del Acto 5).
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.15–0.55` las placas sobre 10 giran y vuelven a mostrar `??%`; `t=0.60–0.92` los 3 bloques vibran suavemente antes de destaparse.
- **Titular HUD:** `¿CÓMO SE TRADUCE AL ~79% EN JUEGO?` (`blanco` pop).
- **Etiqueta 3D:** `(0.0, 2.85, 0.25)` → `DESTAPANDO EL ??%` (`t=0.45–0.95`).
- **Voz en off:** *"Ahora repartamos el setenta y nueve por ciento en juego según ese puntaje exacto."*

---

### ACTO 5 — Revelación del Triple Empate Técnico (`1:36 – 2:04` · `28.0 s` · Fondo: Estudio limpio)

#### `beat_20` — Revelación #1: Armando Figueroa (`5.5 s`, `96.0–101.5 s`, `f2880–3044`)
- **Plano:** Detalle cerrado al rostro (Figueroa).
- **Cámara:** `pos (-2.4, 3.8, 6.4) -> (-1.8, 3.7, 5.8)`, `target (-1.6, 2.25, 0.0)`, `zoom 1.55 -> 1.72`, `tracking` push-in tenso.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.15–0.45` se cae la tapa `??%` de Figueroa con `crearPolvoImpacto`; `t=0.48–0.92` queda visible `~25,7%` junto a su rostro en la cima de la barra ADN.
- **Titular HUD:** `ARMANDO FIGUEROA (ADN): ~25,7%` (`negro` pop).
- **Etiqueta 3D:** `(-1.6, 2.85, 0.25)` → `~25,7% PROYECTADO` (`t=0.45–0.95`).
- **Voz en off:** *"Armando Figueroa, por ADN, proyecta alrededor del veinticinco coma siete por ciento."*

#### `beat_21` — Revelación #2: Rommel Durán (`5.5 s`, `101.5–107.0 s`, `f3045–3209`)
- **Plano:** Detalle cerrado al rostro (Durán).
- **Cámara:** `pos (-0.8, 3.8, 6.2) -> (0.2, 3.7, 5.8)`, `target (0.0, 2.27, 0.0)`, `zoom 1.58 -> 1.72`, `tracking` lateral de Figueroa a Durán (mostrando que están prácticamente al mismo nivel).
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.15–0.45` se destapa `??%` de Durán con `crearPolvoImpacto`; `t=0.48–0.92` brilla `~25,8%` a solo 0,1 puntos de Figueroa.
- **Titular HUD:** `ROMMEL DURÁN (LISTA 107): ~25,8%` (`negro` pop).
- **Etiqueta 3D:** `(0.0, 2.88, 0.25)` → `~25,8% (+0,1 PTS)` (`t=0.45–0.95`).
- **Voz en off:** *"Rommel Durán, por Catamayo Unido, prácticamente igualado con veinticinco coma ocho por ciento."*

#### `beat_22` — Revelación #3: Juan Altamirano (`5.5 s`, `107.0–112.5 s`, `f3210–3374`)
- **Plano:** Detalle cerrado al rostro (Altamirano).
- **Cámara:** `pos (1.0, 3.9, 6.2) -> (2.0, 3.8, 5.8)`, `target (1.6, 2.40, 0.0)`, `zoom 1.58 -> 1.72`, `tracking` lateral hacia Altamirano.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.15–0.45` se destapa `??%` de Altamirano con `crearPolvoImpacto`; `t=0.48–0.92` brilla `~27,4%` en la cima más alta.
- **Titular HUD:** `JUAN ALTAMIRANO: ~27,4%` (`rojo` pop).
- **Etiqueta 3D:** `(1.6, 3.00, 0.25)` → `~27,4% PROYECTADO` (`t=0.45–0.95`).
- **Voz en off:** *"Y Juan Altamirano lidera ligeramente la proyección con veintisiete coma cuatro por ciento."*

#### `beat_23` — La Micro-Brecha de 1,6 a 1,7 Puntos (`6.0 s`, `112.5–118.5 s`, `f3375–3554`)
- **Plano:** Medio alto (encuadre horizontal de las 3 cimas).
- **Cámara:** `pos (0.0, 3.8, 8.4) -> (0.0, 3.5, 7.6)`, `target (0.0, 2.30, 0.0)`, `zoom 1.24 -> 1.40`, `tracking` push-in a la brecha.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** `crearFlecha3D` roja horizontal/vertical midiendo la brecha entre la cima de Altamirano (`27,4%`) y Durán/Figueroa (`25,8%`/`25,7%`), visible `t=0.18–0.92`, escala `0` en `t=0.96`.
- **Micro-eventos:** `t=0.18–0.55` `crearFlecha3D` se despliega señalando la mínima diferencia; `t=0.60–0.92` pulso de alerta en el margen.
- **Titular HUD:** `BRECHA DE SOLO 1,6 A 1,7 PUNTOS` (`rojo` pop).
- **Etiqueta 3D:** `(0.8, 2.75, 0.3)` → `1,6 A 1,7 PUNTOS DE DIFERENCIA` (`t=0.35–0.94`).
- **Voz en off:** *"Entre el primero y el tercero hay apenas uno coma seis a uno coma siete puntos de diferencia."*

#### `beat_24` — Veredicto: Triple Empate Técnico (`5.5 s`, `118.5–124.0 s`, `f3555–3719`)
- **Plano:** General heroico.
- **Cámara:** `pos (0.0, 4.2, 9.6) -> (2.8, 4.6, 9.4)`, `target (0.0, 1.85, 0.0)`, `zoom 1.06 -> 1.00`, `tracking` abierto.
- **Fondo despejado:** Estudio limpio (`estudio_claro`).
- **Estado de guías:** Sin guías (la flecha del beat 23 murió en `t=0.96`).
- **Micro-eventos:** `t=0.12–0.50` las 3 columnas pulsan en sincronía mostrando `25,7% · 25,8% · 27,4%`; `t=0.55–0.92` los 3 candidatos miran al frente en postura competitiva.
- **Titular HUD:** `TRIPLE EMPATE TÉCNICO EN CATAMAYO` (`rojo` pop).
- **Etiqueta 3D:** `(0.0, 2.95, 0.25)` → `NADIE TIENE VENTAJA IRREVERSIBLE` (`t=0.30–0.92`).
- **Voz en off:** *"En estadística electoral, eso es un triple empate técnico. Ninguno tiene una ventaja irreversible."*

---

### ACTO 6 — Los 4 Jueces Rurales y Cierre en el Parque Central (`2:04 – 2:30` · `26.0 s` · Fondos: Mapa Parroquias → Parque Central)

#### `beat_25` — Diorama de las 4 Parroquias Rurales (`6.0 s`, `124.0–130.0 s`, `f3720–3899`)
- **Plano:** Cenital 3/4 (corte seco a `mapaParroquias.js`).
- **Cámara:** `pos (0.0, 7.6, 8.4) -> (2.4, 6.8, 8.2)`, `target (0.0, 0.65, 0.0)`, `zoom 1.02 -> 1.12`, `corte seco` + `tracking` orbital.
- **Fondo despejado:** Diorama territorial de las 4 parroquias (`mapaParroquias.js`) activo sobre `exterior_sol`; barras y personajes ocultos.
- **Estado de guías:** Sin guías.
- **Micro-eventos:** Emergen escalonadamente las 4 islas/bloques parroquiales con hitos 3D: `t=0.10` **El Tambo**, `t=0.30` **San Pedro de la Bendita**, `t=0.50` **Guayquichuma**, `t=0.70` **Zambi**, rodeando la urna del centro cantonal.
- **Titular HUD:** `LOS 4 JUECES RURALES DE CATAMAYO` (`negro` pop).
- **Etiqueta 3D:** `(-2.1, 0.9, -1.2)` → `EL TAMBO · SAN PEDRO · GUAYQUICHUMA · ZAMBI` (`t=0.45–0.95`).
- **Voz en off:** *"Entonces, ¿dónde se decide la elección? En las cuatro parroquias rurales: El Tambo, San Pedro de la Bendita, Guayquichuma y Zambi."*

#### `beat_26` — Flujos de Votos hacia la Urna (`6.0 s`, `130.0–136.0 s`, `f3900–4079`)
- **Plano:** Medio-Alto sobre la urna central.
- **Cámara:** `pos (2.4, 6.4, 8.0) -> (-2.2, 5.8, 7.6)`, `target (0.0, 0.85, 0.0)`, `zoom 1.12 -> 1.24`, `tracking` convergente.
- **Fondo despejado:** Diorama territorial `mapaParroquias.js` activo.
- **Estado de guías:** 4 arcos `crearFlujoCurva` activos durante `t=0.10–0.92` convergiendo desde cada parroquia hacia la urna central; se apagan al salir del beat.
- **Micro-eventos:** `t=0.12–0.88` cápsulas luminosas fluyen por los 4 arcos desde El Tambo, San Pedro, Guayquichuma y Zambi hacia la urna; `t=0.55` la urna brilla y da un rebote con `crearPolvoImpacto`.
- **Titular HUD:** `1.000 A 1.500 VOTOS DEFINEN TODO` (`rojo` pop).
- **Etiqueta 3D:** `(0.0, 1.85, 0.2)` → `1.000 – 1.500 VOTOS DECISIVOS` (`t=0.40–0.94`).
- **Voz en off:** *"Con una diferencia tan estrecha, entre mil y mil quinientos votos rurales pueden inclinar la balanza completa."*

#### `beat_27` — Bifurcación de Escenarios en el Parque Central (`7.0 s`, `136.0–143.0 s`, `f4080–4289`)
- **Plano:** General (corte seco de regreso al **Parque Central de Catamayo**).
- **Cámara:** `pos (-1.6, 3.9, 10.6) -> (1.6, 3.9, 10.6)`, `target (0.0, 1.45, 0.0)`, `zoom 1.04 -> 1.10`, `corte seco` + `tracking` balanceado izq↔der.
- **Fondo despejado:** **Parque Central de Catamayo** activo (Iglesia María Auxiliadora + letras `"CATAMAYO"` + cielo limpio superior).
- **Estado de guías:** Dos flechas breves de bifurcación (`t=0.18–0.85`), escala `0` en `t=0.90`.
- **Micro-eventos:** `t=0.15–0.50` lado izquierdo destaca a **Durán y Figueroa** (`ESTRUCTURA > 50%`); `t=0.52–0.90` lado derecho destaca a **Altamirano** (`CAMBIO + ANTIVOTO > 40%`).
- **Titular HUD:** `¿MAQUINARIA O MENOS ANTIVOTO?` (`rojo` pop).
- **Etiqueta 3D:** `(-1.6, 2.55, 0.25)` → `ESTRUCTURA > 50%: DURÁN / FIGUEROA` (`t=0.18–0.52`) y `(1.6, 2.55, 0.25)` → `CAMBIO > 40%: ALTAMIRANO` (`t=0.54–0.92`).
- **Voz en off:** *"Si el día de votación pesa más la estructura por encima del cincuenta por ciento, la ventaja se inclina hacia Durán o Figueroa. Si pesa más el voto de cambio y el bajo antivoto, la ventaja favorece a Altamirano."*

#### `beat_28` — Cierre Viral en el Parque Central (`7.0 s`, `143.0–150.0 s`, `f4290–4499`)
- **Plano:** Plano Heroico Final (General → push-in suave).
- **Cámara:** `pos (1.4, 3.8, 10.4) -> (0.0, 3.6, 9.6)`, `target (0.0, 1.40, 0.0)`, `zoom 1.08 -> 1.16`, `tracking` final suave + `derivaSutil`.
- **Fondo despejado:** **Parque Central de Catamayo** activo; los 3 punteros flanquean la urna electoral al centro frente a la Iglesia María Auxiliadora.
- **Estado de guías:** Sin guías.
- **Micro-eventos:** `t=0.08–0.45` los 3 candidatos saludan a cámara con animación viva junto a la urna; `t=0.45–0.95` lluvia sutil de papeletas (`crearLluviaObjetos`) y remate de titular viral.
- **Titular HUD:** `DEJA TU PRONÓSTICO Y GUARDA ESTE VIDEO PARA MAÑANA` (`rojo` pop).
- **Etiqueta 3D:** `(0.0, 2.55, 0.3)` → `29 DE NOVIEMBRE · CATAMAYO` (`t=0.35–0.95`).
- **Voz en off:** *"¿Quién crees que gana mañana en Catamayo: la maquinaria o el candidato con menos antivoto? Deja tu pronóstico en los comentarios y guarda este video para comprobarlo mañana."*
