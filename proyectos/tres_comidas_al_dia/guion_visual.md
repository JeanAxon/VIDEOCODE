# Guion Visual — tres_comidas_al_dia

**Estilo:** Papel 2D Cinético (`componerEscenaCine`, 720×1280, 30 fps, `perfil: stupy_doo`).
**Sin pleonasmo *See-Say*:** `titular: false`, `bomba: false`, `velos: false` en beats narrativos. Solo texto diegético dentro del mundo (reloj, carteles de época/fábrica, monitor de laboratorio, etiqueta de horario).
**Duración total:** 112.60 s (3378 frames, 15 beats).
**Prueba del mudo global:** Si apagas el audio y ocultas los subtítulos, ves: (1) un reloj industrial que obliga a comer en tres platos, (2) romanos con un solo banquete y medievales con dos cuencos, (3) fábricas imponiendo el turno triple, (4) laboratorio comparando 2 vs 3 vs 6 platos con igual calorímetro y más hambre, (5) el mismo plato de almuerzo disparando la glucosa a las 10 PM frente al sol del mediodía, (6) excepciones claras (insulina, embarazo, niñez, atleta) y (7) cierre sereno respetando la luz solar.

## Paleta emocional por acto
- **Acto 1 — Mito industrial (Beats 01–04):** `calle_atardecer` → `pasado_memoria` (Roma / Edad Media) → `tension_urbana` (Revolución Industrial).
- **Acto 2 — Ciencia y paradoja (Beats 05–08):** `tecnico_preciso` (ensayos / cámara metabólica) → `cotidiano_calido` (mesa familiar) → `revelacion_editorial` (regla del total).
- **Acto 3 — Reloj biológico nocturno (Beats 09–11):** `nocturno_cine` (contraste día/noche) → `alerta_critica` (10 PM + pico de glucosa) → `alivio_solucion` (luz solar + descanso).
- **Acto 4 — Límites y pago (Beats 12–15):** `tension_urbana` (diabetes/insulina) → `cotidiano_calido` (embarazo/niñez/atleta) → `alivio_solucion` (luz del día y cierre compartible).

## Tanda 1 (Styleframes iniciales: Beats 01–05)

### beat_01 (0.00 – 6.90 s) · Modo: narrativo · *(Piloto Fase B1)*
**Voz:** "Crees que tu estómago necesita tres comidas al día. La industria inventó esa regla y te hace comer aunque no tengas hambre."
**Prueba del mudo:** Un protagonista en su cocina mira en shock 3 platos reales (`08:00`, `13:00`, `20:00`) bajo un reloj industrial de bronce (`3×`); en el corte sobre `"industria"`, el reloj cae desde la fábrica con onda de choque; en `"comer"`, empuja físicamente un plato nocturno lleno sin apetito.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 2.98 s (`industria` − 0.12 s) | **PM** | `crearCocinaComidaCine` (`hora: 'tarde'`, `conMesa: true`, `estiloMesa: 'cocina'`, sin silueta frente) | 3 platos ilustrados sobre `socketSuperficie`; reloj `3×` gigante girando arriba; protagonista en `detrasMesa` con `reaccionar(t, { expresion: 'shock' -> 'sorpresa', tInicio: 0.10 })`. | `pushIn`, `zoom: [1.15, 1.24]`, `orig: [360, 560]`, `sacudidas` en `0.08 s` (`entra: null`) | `"08:00"`, `"13:00"`, `"20:00"`, `"3×"` |
| 2.98 – 5.04 s (`comer` − 0.14 s) | **PD** | `crearExteriorFabricaCine` (`conMesa: false`, chimeneas con humo y arco `"TURNO"`) | Reloj de bronce `3×` cae en arco orgánico sobre un plato; impacto sincronizado a `"regla"` (`4.08 s` − `0.12 s`) con `crearOndaChoque2D`, destello y `fx.flash`. | `holandes`, `rot: [-2.4, 2.6]`, `zoom: [1.55, 1.72]`, `orig: [360, 470]` | `"TURNO"` en arco, `"3×"` en reloj |
| 5.04 – 6.90 s (`duracion`) | **PR** | `crearCocinaComidaCine` (`hora: 'noche'`, `conMesa: true`, mesa lateral `x: 468`) | Protagonista sobre `sueloY` ejecuta `empujar(t, { intensidad: 0.85, expresion: 'incomodo' })` con pie trasero anclado, deslizando y tachando el plato lleno. | `tracking`, `desde: [330, 560]`, `hasta: [392, 552]`, `zoom: [1.32, 1.44]` | Ninguno |

### beat_02 (6.90 – 14.40 s) · Modo: narrativo · *(Migrado Fase B2a)*
**Voz:** "Antes nadie comía tres veces al día. Los romanos hacían una sola comida fuerte al día porque comer seguido parecía gula."
**Prueba del mudo:** En un atrio romano de piedra, un ciudadano niega 3 cuencos pequeños que se tachan; corta a una mesa de piedra donde disfruta un gran banquete romano de terracota, pan, uvas y ánfora; en detalle destaca el `1× DÍA` y al final dos cuencos extra de terracota se tachan con golpe ante su mueca de incomodidad.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 2.52 s (`romanos` − 0.14 s) | **PG** | `crearEscenarioRomaCine` (`conMesa: false`) | Ciudadano romano de pie en `sueloY` con `hablar(t, { expresion: 'pensativo' })` frente a 3 cuencos de terracota que se tachan y atenúan. | `revealVertical`, `y: [-24, 12]`, `zoom: [0.96, 1.04]` | `"ROMA"` en friso |
| 2.52 – 4.04 s (`fuerte` − 0.12 s) | **PM** | `crearEscenarioRomaCine` (`conMesa: true`, mesa de piedra) | Ciudadano sentado en `socketAsiento` ejecuta `comer(t, { expresion: 'feliz' })` junto a `crearBanqueteRomanoCine` (fuente de bronce, hogaza, uvas, ánfora). | `dolly`, `zoom: [1.15, 1.24]`, `orig: [360, 580]` | `"CENA"` en fuente |
| 4.04 – 5.52 s (`seguido` − 0.12 s) | **PD** | `crearEscenarioRomaCine` (`conMesa: false`) | Primer plano detalle del banquete romano único humeando bajo el sol mediterráneo. | `pushIn`, `zoom: [1.55, 1.66]`, `orig: [360, 520]` | `"1× DÍA"` en fuente |
| 5.52 – 7.50 s (`duracion`) | **PR** | `crearEscenarioRomaCine` (`conMesa: false`) | Ciudadano ejecuta `reaccionar(t, { expresion: 'incomodo', tInicio: 0.12 })` mientras 2 cuencos extra de terracota se tachan en `"gula"` con onda y `fx.flash`. | `holandes`, `rot: [1.6, -2.2]`, `zoom: [1.32, 1.42]` | Ninguno |

### beat_03 (14.40 – 22.27 s) · Modo: narrativo · *(Migrado Fase B2a · pulido B2b)*
**Voz:** "En la Edad Media casi todos comían dos veces al día. El desayuno era solo para enfermos y ancianos o viajeros muy cansados."
**Prueba del mudo:** En un salón medieval con antorcha y arco gótico, dos cuencos tallados de madera con guiso humean apoyados sobre la mesa medieval; al hablar del desayuno, una tabla rústica con pan y jarra de barro llega en arco a un anciano sentado y luego descansa sobre una mesa auxiliar junto al viajero fatigado.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 1.96 s (`dos` − 0.12 s) | **PG** | `crearEscenarioMedievalCine` (`conMesa: true`, madera robusta, semilla única por plano) | Dos `crearCuencoMedievalCine` (madera, aro de hierro, guiso, cuchara de palo y pan oscuro) apoyados sobre `socketSuperficie` (`ySurf + 24`). | `dolly`, `zoom: [0.96, 1.04]`, `orig: [360, 560]` | Ninguno |
| 1.96 – 3.66 s (`desayuno` − 0.14 s) | **PD** | `crearEscenarioMedievalCine` (`conMesa: true`, madera robusta) | Acercamiento detalle a los 2 cuencos medievales humeantes apoyados físicamente sobre el tablero de madera (0 píldora See-Say). | `pushIn`, `zoom: [1.55, 1.66]`, `orig: [360, 720]` | Ninguno |
| 3.66 – 6.14 s (`viajeros` − 0.14 s) | **PM** | `crearEscenarioMedievalCine` (`conMesa: true`, sin silueta frente) | Anciano (`rol: 'abuelo'`) sentado con `descansar(t, { expresion: 'alivio' })` recibe `crearBandejaViajeroCine` (pan + jarra de barro) en arco orgánico sobre la mesa. | `tracking`, `desde: [330, 580]`, `hasta: [396, 575]`, `zoom: [1.15, 1.24]` | Ninguno |
| 6.14 – 7.87 s (`duracion`) | **PR** | `crearEscenarioMedievalCine` (`conMesa: true`, mesa auxiliar derecha `x: 472, ancho: 264`) | Viajero en `sueloY` ejecuta `descansar(t, { expresion: 'cansado' })` junto a su ración matutina apoyada sobre la mesa auxiliar en `socketSuperficie` (0 props flotando). | `dolly`, `zoom: [1.32, 1.42]`, `orig: [360, 620]` | Ninguno |

### beat_04 (22.27 – 29.40 s) · Modo: narrativo · *(Migrado Fase B2a)*
**Voz:** "Pero las fábricas cambiaron el horario de toda la gente. El turno largo fijó desayuno temprano y almuerzo corto y cena nocturna."
**Prueba del mudo:** Obreros caminan hacia el arco `"TURNO"` de una fábrica humeante bajo un reloj mecánico que acelera con chispas; luego caen fiambreras metálicas remachadas (`06:00`, `12:00`) y en la cocina nocturna cae la tercera (`21:00`) frente al obrero agotado.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 1.57 s (`horario` − 0.12 s) | **PG** | `crearExteriorFabricaCine` (`conMesa: false`) | 2 obreros (`tecnico` y `casual`) caminan en `sueloY` (`caminar(t, { velocidad, amplitud })`) hacia la fábrica bajo el reloj `3×`. | `holandes`, `rot: [-1.8, 1.8]`, `zoom: [0.96, 1.04]` | `"TURNO"`, `"3×"` |
| 1.57 – 3.35 s (`turno` − 0.14 s) | **PD** | `crearExteriorFabricaCine` (`conMesa: false`) | Reloj mecánico acelera con `crearLineasVelocidad2D`, onda de choque y `fx.flash` sincronizados a `"gente"`. | `pushIn`, `zoom: [1.55, 1.66]`, `orig: [360, 470]` | `"3×"` en reloj |
| 3.35 – 5.17 s (`almuerzo` − 0.12 s) | **PM** | `crearExteriorFabricaCine` (`conMesa: false`) | `crearFiambreraIndustrialCine` metálicas (`06:00` y `12:00`) caen secuencialmente con `evaluarAccionConPeso`. | `tracking`, `desde: [330, 560]`, `hasta: [390, 555]`, `zoom: [1.15, 1.24]` | `"06:00"`, `"12:00"` en fiambreras |
| 5.17 – 7.13 s (`duracion`) | **PR** | `crearCocinaComidaCine` (`hora: 'noche'`, `conMesa: true`) | Obrero sentado en `socketAsiento` con `sentado(t, { expresion: 'cansado' })` frente a la 3ª fiambrera `21:00` aterrizando sobre la mesa. | `dolly`, `zoom: [1.32, 1.42]`, `orig: [360, 595]` | `"21:00"` en fiambrera |

### beat_05 (29.40 – 38.30 s) · Modo: narrativo · *(Migrado Fase B2a)*
**Voz:** "Incluso la ciencia probó si ese horario sirve para quemar grasa. Quince ensayos compararon comer dos. O tres. O seis veces. Sin hallar ventaja."
**Prueba del mudo:** En el laboratorio `"15 ENSAYOS"`, una médica señala el monitor y analiza el protocolo; luego entran las bandejas ilustradas `2×`, `3×` y `6×` sincronizadas a cada número, y las tres barras de grasa perdida empatan exactamente en `= IGUAL`.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 2.42 s (`quemar` − 0.12 s) | **PG** | `crearLaboratorioComidaCine` (`conMesa: false`, `"15 ENSAYOS"`) | Médica (`rol: 'medico'`) en `sueloY` ejecuta `senalar(t, { expresion: 'pensativo' })` junto a bandeja `3× DÍA`. | `dolly`, `zoom: [0.96, 1.04]`, `orig: [360, 480]` | `"15 ENSAYOS"`, `"3× DÍA"` |
| 2.42 – 5.00 s (`dos` − 0.14 s) | **PM** | `crearLaboratorioComidaCine` (`conMesa: true`, mesa laboratorio) | Médica en `socketAsiento` con `hablar(t, { expresion: 'pensativo' })` revisando el avance del panel comparativo. | `pushIn`, `zoom: [1.15, 1.24]`, `orig: [360, 560]` | `"ESTUDIO CLÍNICO"` |
| 5.00 – 7.48 s (`sin` − 0.12 s) | **PR** | `crearLaboratorioComidaCine` (`conMesa: false`) | Entran `crearBandejaMultiCine` (`2×`, `3×`, `6×` ilustradas a `s: 0.52` en `x: 196 / 360 / 524` con aire limpio entre asas) sincronizadas a `"dos"`, `"tres"` y `"seis"`. | `tracking`, `desde: [322, 565]`, `hasta: [398, 565]`, `zoom: [1.32, 1.40]` | `"2× DÍA"`, `"3× DÍA"`, `"6× DÍA"` |
| 7.48 – 8.90 s (`duracion`) | **PD** | `crearLaboratorioComidaCine` (`conMesa: false`) | `crearComparativaGrasaCine` nivela las 3 barras en `= IGUAL` con onda, destello y `fx.flash` en `"ventaja"` (0 medallón See-Say). | `pushIn`, `zoom: [1.55, 1.66]`, `orig: [360, 515]` | `"GRASA PERDIDA"`, `"= IGUAL"` |

## Tanda 2 (Beats 06–10)

### beat_06 (38.30 – 46.07 s) · Modo: narrativo · *(Migrado Fase B2a)*
**Voz:** "Muchos creen que comer seis veces acelera el metabolismo todo el día. Pero en las pruebas científicas. El cuerpo quemó lo mismo que con tres comidas."
**Prueba del mudo:** Entra una bandeja de 6 porciones pequeñas con líneas de velocidad; el protagonista imagina un calorímetro acelerándose; la balanza científica oscila y se nivela a `0°` entre `6× CHICAS` y `3× COMPLETAS`, y el calorímetro dual confirma llamas idénticas.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 2.00 s (`metabolismo` − 0.12 s) | **PG** | `crearLaboratorioComidaCine` (`conMesa: false`) | `crearBandejaMultiCine(cantidad: 6)` entra con `crearLineasVelocidad2D` (0 medallón See-Say). | `pushIn`, `zoom: [0.96, 1.05]`, `orig: [360, 540]` | `"MITO: 6 COMIDAS"`, `"6× CHICAS"` |
| 2.00 – 3.84 s (`pruebas` − 0.12 s) | **PM** | `crearLaboratorioComidaCine` (`conMesa: false`) | Protagonista en `sueloY` con `pensar(t, { expresion: 'pensativo' })` mirando `crearCalorimetroCine(modo: 'mito')` con llama creciendo. | `dolly`, `zoom: [1.15, 1.24]`, `orig: [360, 550]` | `"METABOLISMO"` |
| 3.84 – 5.52 s (`quemo` − 0.12 s) | **PD** | `crearLaboratorioComidaCine` (`conMesa: false`) | `crearBalanzaCaloriasCine` (`6× CHICAS` vs `3× COMPLETAS`) oscila y se estabiliza en `0°`. | `holandes`, `rot: [-1.8, 0.0]`, `zoom: [1.55, 1.64]` | `"PRUEBA CIENTÍFICA"` |
| 5.52 – 7.77 s (`duracion`) | **PR** | `crearLaboratorioComidaCine` (`conMesa: false`) | `crearCalorimetroCine(modo: 'dual')` muestra ambas llamas igualadas al nivel de referencia con onda, destello y `fx.flash` en `"mismo"`. | `pushIn`, `zoom: [1.32, 1.42]`, `orig: [360, 520]` | `"CALORÍAS QUEMADAS"`, `"6× DÍA"`, `"3× DÍA"` |

### beat_07 (46.07 – 53.60 s) · Modo: narrativo · *(Migrado Fase B2a)*
**Voz:** "Ese mismo estudio detectó que comer seis veces te deja con más hambre. En tu casa unos despiertan con apetito y otros desayunan por costumbre."
**Prueba del mudo:** En el laboratorio, el medidor de hambre de `6× DÍA` sube al rojo (`+ HAMBRE`) frente a `3× DÍA` verde; corta a la cocina matutina donde un familiar disfruta su desayuno comiendo feliz, y luego al protagonista cansado frente a un plato intacto tachado.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 1.48 s (`seis` − 0.12 s) | **PG** | `crearLaboratorioComidaCine` (`conMesa: false`) | Bandeja `6× DÍA` entra sobre fondo clínico `"MISMO ESTUDIO"`. | `dolly`, `zoom: [0.96, 1.04]`, `orig: [360, 520]` | `"MISMO ESTUDIO"`, `"6× DÍA"` |
| 1.48 – 3.86 s (`casa` − 0.14 s) | **PD** | `crearLaboratorioComidaCine` (`conMesa: false`, `monitorY: 262` con margen superior limpio) | `crearMedidorHambreCine` dispara la barra roja de `6× DÍA` hasta `+ HAMBRE` mientras `3× DÍA` queda estable. | `pushIn`, `zoom: [1.50, 1.58]`, `orig: [360, 465]` | `"NIVEL DE HAMBRE"`, `"+ HAMBRE"` |
| 3.86 – 5.88 s (`otros` − 0.12 s) | **PM** | `crearCocinaComidaCine` (`hora: 'manana'`, `conMesa: true`, reloj pared) | Familiar A en `socketAsiento` ejecuta `comer(t, { expresion: 'feliz' })` con plato `07:30` humeando (0 medallón See-Say). | `tracking`, `desde: [330, 565]`, `hasta: [390, 560]`, `zoom: [1.15, 1.24]` | `"07:30"` en plato |
| 5.88 – 7.53 s (`duracion`) | **PR** | `crearCocinaComidaCine` (`hora: 'tarde'`, `conMesa: true`, sin silueta frente) | Protagonista en `socketAsiento` ejecuta `sentado(t, { expresion: 'cansado' })` frente a plato sin apetito que se tacha (0 medallón See-Say). | `dolly`, `zoom: [1.32, 1.42]`, `orig: [360, 590]` | Ninguno |

### beat_08 (53.60 – 59.20 s) · Modo: narrativo · *(Migrado Fase B2b)*
**Voz:** "La verdad es que no existe un horario fijo para todos. Solo importa el total que comes y que no sea de noche."
**Prueba del mudo:** El reloj industrial `3×` se tacha con onda de choque al negar el horario fijo; corta a una cocina soleada donde el protagonista conversa sonriendo frente a un plato abundante (`TOTAL`), y luego a la cocina nocturna donde reacciona incómodo mientras el plato nocturno se tacha bajo la luna.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 2.73 s (`solo` − 0.14 s) | **PD** | `crearCocinaComidaCine` (`hora: 'manana'`, `conMesa: false`, `conVentana: true`) | `crearRelojFabricaCine(3×)` se tacha con `crearTrazoAnimado` + onda de choque y `fx.flash` sincronizados en `"fijo"` (0 píldoras See-Say). | `holandes`, `rot: [-2.2, 0.8]`, `zoom: [1.52, 1.64]`, `orig: [360, 480]` | `"3×"` en reloj |
| 2.73 – 4.45 s (`sea` − 0.14 s) | **PM** | `crearCocinaComidaCine` (`hora: 'manana'`, `conMesa: true`, `estiloMesa: 'cocina'`) | Protagonista en `socketAsiento` ejecuta `hablar(t, { expresion: 'feliz' })` junto a plato banquete `TOTAL` apoyado en `socketSuperficie`. | `pushIn`, `zoom: [1.15, 1.24]`, `orig: [360, 580]` | `"TOTAL"` en plato |
| 4.45 – 5.60 s (`duracion`) | **PR** | `crearCocinaComidaCine` (`hora: 'noche'`, `conMesa: true`, `estiloMesa: 'madera'`) | Protagonista en `socketAsiento` ejecuta `reaccionar(t, { expresion: 'incomodo', tInicio: 0.08 })` mientras el plato nocturno sobre la mesa se tacha. | `dolly`, `zoom: [1.32, 1.42]`, `orig: [360, 600]` | `"NOCHE"` en plato |

### beat_09 (59.20 – 66.77 s) · Modo: narrativo · *(Migrado Fase B2b)*
**Voz:** "Porque tu cuerpo procesa mejor el azúcar de día. Pero peor de noche. Casi nadie nota ese detalle cuando se sienta a cenar."
**Prueba del mudo:** En cocina soleada la curva verde de azúcar de día fluye estable con destello; corta en seco a noche alerta con la curva roja disparándose en `"noche"`; luego en cocina nocturna el protagonista piensa frente a su plato `CENA` y se dispone a comer bajo la luna sin notar el pico.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 2.92 s (`pero` − 0.25 s) | **PG** | `crearCocinaComidaCine` (`hora: 'manana'`, `conMesa: false`, `conVentana: true`) | `crearCurvaGlucosaCine` (`modo: 'bajada'`, `AZÚCAR DE DÍA`) traza curva verde estable con destello en `"día"`. | `revealVertical`, `y: [-18, 10]`, `zoom: [0.96, 1.04]`, `orig: [360, 520]` | `"AZÚCAR DE DÍA"` |
| 2.92 – 4.71 s (`nota` − 0.18 s) | **PD** | `crearCocinaComidaCine` (`hora: 'noche'`, `conMesa: false`, `emocion: 'alerta_critica'`) | `crearCurvaGlucosaCine` (`AZÚCAR DE NOCHE`) dispara pico rojo con onda de choque y `fx.flash` en `"noche"`. | `holandes`, `rot: [0.8, -2.4]`, `zoom: [1.48, 1.58]`, `orig: [360, 510]` | `"AZÚCAR DE NOCHE"` |
| 4.71 – 5.91 s (`sienta` − 0.12 s) | **PM** | `crearCocinaComidaCine` (`hora: 'noche'`, `conMesa: true`, reloj pared, 0 silueta frente) | Protagonista en `socketAsiento` ejecuta `pensar(t, { expresion: 'pensativo' })` frente al plato `CENA` apoyado en `socketSuperficie`. | `tracking`, `desde: [332, 575]`, `hasta: [388, 565]`, `zoom: [1.15, 1.24]` | `"CENA"` en plato |
| 5.91 – 7.57 s (`duracion`) | **PR** | `crearCocinaComidaCine` (`hora: 'noche'`, `conMesa: true`, `estiloMesa: 'madera'`) | Protagonista en `socketAsiento` ejecuta `comer(t, { expresion: 'neutral' })` cenando bajo la ventana nocturna (0 píldoras See-Say). | `pushIn`, `zoom: [1.34, 1.44]`, `orig: [360, 610]` | `"CENA"` en plato |

### beat_10 (70.07 – 78.00 s) · Modo: narrativo · *(Piloto Fase B1)*
**Voz:** "El mismo plato del almuerzo. A las diez de la noche golpea más fuerte. Tu páncreas libera menos insulina porque tu cuerpo ya entró en reposo."
**Prueba del mudo:** En una cocina nocturna contrastada, el plato ilustrado del almuerzo cruza la mesa hacia un reloj marcando las `10 PM` ante el protagonista cansado; en `"golpea"`, la curva roja nocturna dispara el pico sobre la curva diurna sin colisión de etiquetas; en `"páncreas"`, un páncreas estilizado duerme bajo la luna con 1 sola gota de insulina activa junto al protagonista reposando.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 2.60 s (`golpea` − 0.14 s) | **PM** | `crearCocinaComidaCine` (`hora: 'noche'`, `conMesa: true`, `estiloMesa: 'madera'`) | Protagonista sentado en `socketAsiento` con `sentado(t, { expresion: 'cansado' })`; plato ilustrado real (`crearPlatoComidaCine`, sin ojo de cíclope) vuela en arco hacia reloj en `10 PM`. | `tracking`, `desde: [322, 555]`, `hasta: [398, 545]`, `zoom: [1.15, 1.24]` | `"10 PM"` en carátula reloj |
| 2.60 – 4.20 s (`pancreas` − 0.12 s) | **PD** | `crearCocinaComidaCine` (`hora: 'noche'`, `conMesa: false`, `emocion: 'alerta_critica'`) | `crearCurvaGlucosaCine` corregida (`lblDia` en franja inferior sin colisión) dispara curva roja al pico en `"fuerte"` (`3.34 s` − `0.12 s`) con onda, destello y `fx.flash`. | `holandes`, `rot: [-2.0, 2.2]`, `zoom: [1.55, 1.66]`, `orig: [360, 505]` | `"10:00 PM · GLUCOSA"`, `"10:00 PM · PICO"` |
| 4.20 – 6.16 s (`cuerpo` − 0.12 s) | **PR** | `crearCocinaComidaCine` (`hora: 'noche'`, `conMesa: false`, `emocion: 'nocturno_cine'`) | `crearPancreasReposoCine` (`x: 400`, `s: 0.78`, páncreas durmiendo + luna + Zzz + barra bajando a 1/4) junto a protagonista con `descansar(t, { expresion: 'cansado' })`. | `dolly`, `zoom: [1.32, 1.40]`, `orig: [360, 585]` | Ninguno |
| 6.16 – 7.93 s (`duracion`) | **PP** | `crearCocinaComidaCine` (`hora: 'noche'`, `conMesa: false`, `conVentana: false`) | Primer plano nocturno centrado en el páncreas en reposo profundo con 1 sola gota activa y destello celeste (cierre rítmico `< 3 s`). | `pushIn`, `zoom: [1.46, 1.56]`, `orig: [360, 495]` | Ninguno |

## Tanda 3 (Beats 11–15)

### beat_11 (78.00 – 86.03 s) · Modo: narrativo · *(Piloto Fase B1)*
**Voz:** "Por eso come mientras hay luz del día. Cortar comidas nocturnas mejora tu insulina y te ayuda a bajar peso. Descansa tu estómago."
**Prueba del mudo:** Un ventanal panorámico lleno de sol muestra el arco solar diurno (`07:00`–`19:00`); al cortar a `"cortar"`, la curva verde de glucosa se mantiene baja y estable sin cena nocturna; al llegar a `"descansa"`, el protagonista respira en calma con ojos cerrados de alivio bajo la luz natural.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 2.20 s (`cortar` − 0.14 s) | **PG** | `crearComedorSolCine` (`conMesa: false` — cero patas bajo el arco) | `crearArcoSolarCine` recorre el horizonte solar de `07:00` a `19:00` en luz cálida. Cero medallones See-Say. | `revealVertical`, `y: [-18, 12]`, `zoom: [0.96, 1.04]`, `orig: [360, 500]` | `"07:00"`, `"LUZ SOLAR"`, `"19:00"` |
| 2.20 – 6.44 s (`descansa` − 0.14 s) | **PD** | `crearComedorSolCine` (`conMesa: false`) | `crearCurvaGlucosaCine` (`modo: 'bajada'`, `avanceNoche: 0`) traza línea verde estable; destello sincronizado a `"insulina"` (`4.38 s` − `0.12 s`). | `pushIn`, `zoom: [1.55, 1.66]`, `orig: [360, 505]` | `"SIN CENA NOCTURNA"`, `"DE DÍA · INSULINA ESTABLE"` |
| 6.44 – 8.03 s (`duracion`) | **PR** | `crearComedorSolCine` (`conMesa: false`) | Protagonista de pie sobre `sueloY` ejecuta `descansar(t, { expresion: 'alivio', modo: 'respirar' })` (respiración tranquila, ojos cerrados en paz, cero saltos de `celebrar`). | `dolly`, `zoom: [1.32, 1.42]`, `orig: [360, 650]` | Ninguno |

### beat_12 (86.03 – 93.70 s) · Modo: narrativo · *(Migrado Fase B2b)*
**Voz:** "Pero comer menos veces no es una regla segura para cualquier persona. Quien usa insulina en diabetes puede sufrir una baja peligrosa de azúcar."
**Prueba del mudo:** En el laboratorio, la médica reacciona con cautela mientras se tacha la bandeja `2× DÍA`; corta a consulta en mesa clínica explicando al paciente; luego en detalle aparece una pluma de insulina junto a un glucómetro digital que cae en rojo de `95` a `54 mg/dL` con onda de alerta.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 1.81 s (`segura` − 0.14 s) | **PG** | `crearLaboratorioComidaCine` (`conMesa: false`, `"PRECAUCIÓN CLÍNICA"`) | Médica en `sueloY` ejecuta `reaccionar(t, { expresion: 'incomodo', tInicio: 0.12 })` frente a bandeja `2× DÍA` que se tacha (0 sellos See-Say). | `dolly`, `zoom: [0.96, 1.04]`, `orig: [360, 520]` | `"PRECAUCIÓN CLÍNICA"`, `"2× DÍA"` |
| 1.81 – 3.55 s (`quien` − 0.12 s) | **PM** | `crearLaboratorioComidaCine` (`conMesa: true`, `"EVALUACIÓN MÉDICA"`) | Médica (`hablar`) y paciente (`sentado`, `PROTA_COMIDA`) conversan detrás de la mesa clínica en `socketAsiento`. | `tracking`, `desde: [330, 575]`, `hasta: [390, 565]`, `zoom: [1.15, 1.24]` | `"EVALUACIÓN MÉDICA"` |
| 3.55 – 5.43 s (`sufrir` − 0.14 s) | **PD** | `crearLaboratorioComidaCine` (`conMesa: false`, `"INSULINA · DIABETES"`, `monitorY: 258`) | Entra `crearGlucometroInsulinaCine` (pluma de insulina + glucómetro digital cel-shaded comenzando descenso). | `pushIn`, `zoom: [1.46, 1.56]`, `orig: [360, 485]` | `"INSULINA · DIABETES"`, `"mg/dL"` |
| 5.43 – 7.67 s (`duracion`) | **PR** | `crearLaboratorioComidaCine` (`conMesa: false`, `"HIPOGLUCEMIA"`, `monitorY: 258`) | `crearGlucometroInsulinaCine` cae a `54 mg/dL` en rojo alerta con onda de choque y `fx.flash` en `"baja"`. | `holandes`, `rot: [-1.4, 2.2]`, `zoom: [1.32, 1.42]`, `orig: [360, 495]` | `"HIPOGLUCEMIA"`, `"54 mg/dL"` |

### beat_13 (93.70 – 101.87 s) · Modo: narrativo · *(Piloto Fase B1)*
**Voz:** "Tampoco conviene saltarse platos en el embarazo ni en plena niñez. Los atletas de alto desgaste también necesitan repartir energía para rendir y recuperarse."
**Prueba del mudo:** Un plato tachado cede paso justo al mencionar `"embarazo"` a una ilustración cálida materna con barra energética; en `"niñez"` corta a un niño creciendo frente a una regla de estatura; en `"atletas"` corta a un corredor en sprint cuya barra de energía se reparte en 4 bloques completos en `"repartir"`.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 2.52 s (`ninez` − 0.14 s) | **PG** | `crearFondoEditorialCine` (vino oscuro `#2D1E2E` → `#543548`, acento `#E8956B`, `conMesa: false`) | Plato tachado (`0.00–1.66 s`) transiciona exactamente en `embarazo` (`1.80 s` − `0.14 s` = `1.66 s`) a `crearVinetaGrupoCine(tipo: 'embarazo')` con aura materna y barra de energía llenándose. | `dolly`, `zoom: [0.96, 1.05]`, `orig: [360, 505]` | Ninguno |
| 2.52 – 3.38 s (`atletas` − 0.14 s) | **PM** | `crearFondoEditorialCine` (esmeralda profundo `#153430` → `#25594E`, acento `#5ED6AA`, `conMesa: false`) | `crearVinetaGrupoCine(tipo: 'ninez')`: niño cel-shaded con brazos arriba junto a escala de estatura y flecha ascendente. | `tracking`, `desde: [332, 505]`, `hasta: [388, 500]`, `zoom: [1.15, 1.24]` | Ninguno |
| 3.38 – 5.54 s (`repartir` − 0.12 s) | **PR** | `crearFondoEditorialCine` (marino deportivo `#152540` → `#26446E`, acento `#69CCF0`, `conMesa: false`) | `crearVinetaGrupoCine(tipo: 'atleta')`: atleta en zancada dinámica con líneas de velocidad y carga progresiva de energía. | `pushIn`, `zoom: [1.32, 1.42]`, `orig: [360, 505]` | Ninguno |
| 5.54 – 8.17 s (`duracion`) | **PD** | `crearFondoEditorialCine` (teal luminoso `#1E5258` → `#3B7F78`, acento `#FFE29A`, `conMesa: false`) | Composición diferenciada con `crearEnergiaRepartidaCine`: 4 mini-platos repartidos alimentan la batería central al 100 % con rayo dorado y destello. | `pushIn`, `zoom: [1.55, 1.66]`, `orig: [360, 510]` | Ninguno |
### beat_14 (101.87 – 108.17 s) · Modo: narrativo · *(Migrado Fase B2b)*
**Voz:** "Entonces si estás sano. No necesitas comer tres veces al día. Eso da igual. Siempre que respetes la luz."
**Prueba del mudo:** Callback al Beat 01: el reloj industrial `3×` se tacha y retira bajo la luz del comedor; en la mesa soleada conviven tranquilamente `2× DÍA` y `3× DÍA` junto al protagonista aliviado y sonriente; cierra el arco solar luminoso `07:00`–`19:00` con destello en `"luz"`.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 1.36 s (`no` − 0.14 s) | **PD** | `crearComedorSolCine` (`conMesa: false`) | `crearRelojFabricaCine(3×)` se tacha con `crearTrazoAnimado` verde y se encoge atenuándose (0 píldoras See-Say). | `holandes`, `rot: [-1.8, 0.4]`, `zoom: [1.50, 1.60]`, `orig: [360, 470]` | `"3×"` en reloj |
| 1.36 – 3.54 s (`eso` − 0.14 s) | **PM** | `crearComedorSolCine` (`conMesa: true`, `estiloMesa: 'madera'`) | Protagonista en `socketAsiento` ejecuta `descansar(t, { expresion: 'alivio' })` entre bandejas `2× DÍA` y `3× DÍA` apoyadas en `socketSuperficie`. | `dolly`, `zoom: [1.15, 1.24]`, `orig: [360, 590]` | `"2× DÍA"`, `"3× DÍA"` |
| 3.54 – 4.60 s (`siempre` − 0.14 s) | **PR** | `crearComedorSolCine` (`conMesa: true`, `estiloMesa: 'madera'`) | Protagonista en `socketAsiento` ejecuta `hablar(t, { expresion: 'feliz' })` relajado bajo el ventanal soleado. | `tracking`, `desde: [332, 585]`, `hasta: [388, 575]`, `zoom: [1.32, 1.40]` | Ninguno |
| 4.60 – 6.30 s (`duracion`) | **PG** | `crearComedorSolCine` (`conMesa: false`) | `crearArcoSolarCine` despliega el arco de luz solar con `crearDestelloEstrella` sincronizado en `"luz"`. | `pushIn`, `zoom: [0.96, 1.06]`, `orig: [360, 505]` | `"07:00"`, `"LUZ SOLAR"`, `"19:00"` |

### beat_15 (108.17 – 115.90 s) · Modo: narrativo · *(Migrado Fase B2b · ritmo < 2.4 s)*
**Voz:** "Haz la prueba esta semana comiendo solo de día y con hambre real. Mándaselo a ese familiar que cena casi dormido. Seguro notarás la diferencia."
**Prueba del mudo:** El sol recorre el ventanal diurno; corta al protagonista disfrutando un almuerzo real (`13:00`) sobre su mesa soleada; corta a una cocina nocturna donde un familiar cansado cena a las `23:00` mientras un celular envía un mensaje con avioncito; cierra en primer plano luminoso con el protagonista sonriente y sereno bajo el sol.

| Tramo (`tiempoPalabra`) | Plano | Locación / Escenografía | Acción física muda (blocking / rig) | Cámara (`ESCALAS_PLANO_CINE`) | Texto diegético |
|---|---|---|---|---|---|
| 0.00 – 1.82 s (`dia` − 0.12 s) | **PG** | `crearComedorSolCine` (`conMesa: false`) | `crearArcoSolarCine` eleva el sol sobre el ventanal luminoso (0 medallones See-Say). | `revealVertical`, `y: [-20, 12]`, `zoom: [0.96, 1.04]`, `orig: [360, 505]` | `"07:00"`, `"LUZ SOLAR"`, `"19:00"` |
| 1.82 – 3.54 s (`mandaselo` − 0.14 s) | **PM** | `crearComedorSolCine` (`conMesa: true`, `estiloMesa: 'madera'`) | Protagonista en `socketAsiento` ejecuta `comer(t, { expresion: 'feliz' })` con plato banquete `13:00` sobre `socketSuperficie`. | `dolly`, `zoom: [1.15, 1.24]`, `orig: [360, 585]` | `"13:00"` en plato |
| 3.54 – 5.92 s (`seguro` − 0.14 s) | **PR** | `crearCocinaComidaCine` (`hora: 'noche'`, `conMesa: true`, reloj pared `23:00`) | Familiar (`abuelo`) en `socketAsiento` ejecuta `descansar(t, { expresion: 'cansado' })` junto a plato `23:00`; entra `crearCelularCompartirCine` en arco lanzando avioncito y onda en `"cena"`. | `tracking`, `desde: [330, 575]`, `hasta: [392, 568]`, `zoom: [1.32, 1.40]` | `"23:00"` en plato |
| 5.92 – 7.73 s (`duracion`) | **PP** | `crearComedorSolCine` (`conMesa: false`) | Protagonista en `sueloY` en primer plano sereno ejecuta `descansar(t, { expresion: 'feliz', modo: 'respirar' })` + `crearDestelloEstrella` dorado en `"diferencia"`. | `pushIn`, `zoom: [1.44, 1.54]`, `orig: [360, 625]` | Ninguno |

## Revisión visual 2026-12-22 (corrige las tablas anteriores)

| Plano | Puesta en escena vigente |
|---|---|
| `beat_02` P1 / P3 / P4 | Tres cuencos sobre mesa de piedra; banquete sobre la mesa; cuencos tachados sobre dos columnas. Romano con túnica y sandalias. |
| `beat_04` P3 | Fiambreras 06:00 y 12:00 sobre mesa de madera con el obrero cansado sentado entre ellas; sin cartel `TURNO`. |
| `beat_05` P1 / P2 / P3 | Bandeja sobre mueble de laboratorio; médica a la izquierda y gráfica a la derecha sin tocarse; bandejas 2×, 3× y 6× sobre el mostrador con la médica detrás (`PM`). |
| `beat_06` P1–P4 | Ambiente `metabolismo` (sala cálida); bandeja y balanza apoyadas en el mostrador. |
| `beat_07` P1 | Bandeja de 6 sobre el mostrador con la médica explicando. |
| `beat_12` P1–P4 | Ambiente `consulta`; bandeja sobre mueble; glucómetro y pluma sobre el mostrador. |
| `beat_13` P1 | Plato tachado sobre pedestal de madera antes de la viñeta. |

Solo los planos `PG` llevan título en el monitor; en el resto es ambiente sin texto.
