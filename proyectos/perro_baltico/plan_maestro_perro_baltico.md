# PLAN MAESTRO 2D EN 2 COMPUERTAS — `perro_baltico_v1`

> **Producción 2D Cinematográfica (`--modo=papel2d` · Estilo Ilustración Editorial Sin Bordes tipo Kurzgesagt / Documental Moderno)** basada en la historia real de **Baltic**, el perro que sobrevivió más de 120 km a la deriva sobre un témpano de hielo hasta el mar Báltico (enero de 2010, Polonia).
> **Fuente única de límites duros:** [`reglas/limites_duros.json`](../../reglas/limites_duros.json).

## Estado vivo automático *(0 tokens · pendiente de inicialización)*

> **No edites este bloque a mano.** Refresca con `node scripts/estado_plan.mjs --proyecto=perro_baltico_v1` · Marca tandas revisadas con visión con `--visto=1-6`, `--visto=7-12`, `--visto=13-18`, `--visto=19-24`, `--visto=mp4`.

**Progreso:** **0/10 pasos listos**

| Hecho | ID | Paso | Evidencia real en disco | 
| ----- | ----- | ----- | ----- | 
| \[ \] | C1.1 | Guion en frases cerradas y manifiesto (`proyecto.json` + `guion.json`) | pendiente (24 beats · ~120s) | 
| \[ \] | C1.2 | Voz TTS + alineación (`audio` + `anclas:palabras`) | pendiente | 
| \[ \] | C1.3 | Compuerta 1 QA (`--solo-guion-audio`) | pendiente | 
| \[ \] | C2.0 | Base visual 2D (`--modo=papel2d`) + utilería SVG editorial sin bordes | pendiente | 
| \[ \] | C2.0.5 | **Compuerta de Arte:** Tablero `ver_utileria.png` + revisión visual | pendiente | 
| \[ \] | C2.1 | Tanda visual beats 1..6 + visión | pendiente | 
| \[ \] | C2.2 | Tanda visual beats 7..12 + visión | pendiente | 
| \[ \] | C2.3 | Tanda visual beats 13..18 + visión | pendiente | 
| \[ \] | C2.4 | Tanda visual beats 19..24 + visión | pendiente | 
| \[ \] | C2.5 | QA completo + mezcla pro (`−14 LUFS`) + render MP4 | pendiente | 

## 0. Ficha Editorial, Biblia de Arte 2D y Reglas Cinematográficas

* **ID / Carpeta:** `perro_baltico_v1` · `proyectos/perro_baltico_v1/`
* **Modo de render:** `papel2d` (Canvas/SVG 2D con cámara virtual, profundidad parallax y `@libreria/capas2d.js` + `@libreria/fxPantalla.js`).
* **Duración objetivo:** `115 – 125 segundos` (24 beats · ~5s promedio por beat · **100 % frases cerradas para TTS**).
* **Gancho (Beat 1–2):** Choque visual y misterio inmediato con la silueta lejana en el mar helado que resulta ser un perro.
* **Disparadores de retención, comentarios y compartidos:**
  * **Beat 6:** Dato extremo de supervivencia (*«quince grados bajo cero: el mismo frío que hay dentro de un congelador»*).
  * **Beat 12 (~50 %):** Ruptura de cuarta pared con panel CTA estilo Facebook (`PAUSA RÁPIDA`, `ME GUSTA / COMENTAR / COMPARTIR` + copos de nieve que se vuelven corazones SVG).
  * **Beat 18:** Giro inesperado (*«aparecieron seis supuestos dueños, pero el perro no se fue con nadie»*).
  * **Beat 23–24:** Cierre emocional para compartir + pregunta directa para comentarios (*«¿Qué nombre le habrías puesto tú?»*).

### 0.1 Biblia de Arte: Ilustración Editorial Sin Bordes (CERO Clip-Art)

Para garantizar estética de estudio y evitar que el LLM genere gráficos escolares, **todas las piezas SVG deben cumplir estas 4 reglas duras**:

1. **Cero trazos de contorno (`stroke: none`):** Las formas se separan exclusivamente por contraste de color, degradados (`<linearGradient>` / `<radialGradient>`) y **rim-light (luz de borde)** en el lado iluminado.
2. **Regla Anti-Primitivas:** Prohibido usar `<rect>`, `<circle>` o `<polygon>` crudos para elementos orgánicos (perro, humanos, témpano, olas, árboles). Toda forma natural debe construirse con curvas Bézier suaves (`C` / `Q`) y **mínimo 3 niveles de volumen** (sombra fría, tono base, luz de borde).
3. **Paleta HEX Cerrada (Prohibido `#000000` y `#FFFFFF` planos):**
   * **Acto 1 y 2 (Frío / Supervivencia · Beats 1–13):** Cielo/niebla `#1E2D3B` → `#4A6274`, agua profunda `#0D1B26`, crestas `#2B4659`, hielo base `#D6EAF2` con cantos azul glaciar `#8ECAE6` y sombra `#5B8FA8`.
   * **Acto 3 (El Rescate · Beats 14–17):** Contraste térmico máximo con **Naranja Salvavidas `#FF6B35`** (traje de Adam, bote y detalles del barco) y haz de reflector cálido `#FFE599` (opacidad `0.28`).
   * **Acto 4 (Hogar y Final Feliz · Beats 18–24):** Atardecer ámbar `#F4A261` → `#E76F51`, crema cálido `#FDF3E7`, bosque profundo `#264653` y verde pino `#3A6B5C`.
4. **Atmósfera y Microdetalles:** Neblina atmosférica entre capas de parallax, reflejos quebrados de luces sobre el agua, nieve en 2 profundidades (desenfocada en primer plano, nítida en plano medio) y vaho saliendo del hocico de Baltic.

### 0.2 Dirección de Cámara 2D, Plano Secuencia y Permanencia de Objetos

El LLM debe implementar una **Cámara Virtual 2D (`camara2d`)** con `x`, `y`, `zoom`, `rotacion` y **4 planos de profundidad parallax** (`fondo: 0.2x`, `medio: 0.6x`, `accion: 1.0x`, `primerPlano: 1.4x`):

1. **Plano Secuencia por Paneo Continuo:** Del **Beat 5 al 9** (viaje por el río Vístula hacia el mar), la cámara realiza un **tracking lateral continuo hacia la derecha**, manteniendo a Baltic en el tercio izquierdo mientras las orillas nevadas pasan en parallax.
2. **Permanencia de Objetos (Zero Pop-in):** `baltic_perro.svg` y `tempano_hielo.svg` nacen en el Beat 1 y permanecen acoplados a una función senoidal de oleaje (`yOleaje(t)`) hasta el Beat 16.
3. **Recursos Cinematográficos 2D:** Zoom telescópico con binoculares (Beat 2), mapa animado con trazado de ruta `stroke-dashoffset` que funde al agua (Beat 3–4 y 10), y contraplano dinámico Adam vs. Baltic (Beat 14–15).

## 1. Catálogo y Fichas Técnicas de Utilería SVG (Compuerta C2.0 y C2.0.5)

Todos los assets van en `utileria2d/` con grupos `<g id="...">` animables y pivotes centrados:

1. `baltic_perro.svg` *(Protagonista — Máxima prioridad estética)*:
   * **Diseño:** Silueta estilizada de mestizo de pastor en perfil/tres cuartos, construida 100 % con curvas Bézier sin bordes. Pelaje bicapa en 3 tonos (lomo gris-marrón `#5C5346`, sombra `#3D362D`, pecho y patas arena `#D9C5B2` con pequeños mechones de escarcha `#E8F6FA`).
   * **Expresión:** Ojos oscuros con brillo especular claro (visibles incluso en pantalla de celular) y orejas semi-erguidas expresivas.
   * **Rig interno (`<g id="...">`):** `torso`, `cabeza`, `orejas`, `cola`, `patas_delanteras`, `patas_traseras`, `vaho_respiracion`, con 4 poses limpias (`alerta`, `temblando`, `trepando_hielo`, `feliz_corriendo`).
2. `tempano_hielo.svg`: Bloque facetado sin bordes con cara superior nevada (`#EBF6FA`), cantos translúcidos azul glaciar (`#8ECAE6`), grietas finas y línea de flotación con espuma suave.
3. `olas_multicapa.svg`: 3 franjas horizontales de olas en curvas Bézier suaves (sin picos de sierra) con degradado vertical y espuma sutil, diseñadas para bucle infinito sin costuras.
4. `mapa_polonia_vistula.svg`: Mapa editorial limpio del norte de Polonia (tierra en `#243442`, mar en `#10202E`, río Vístula en `#8ECAE6`) con `<path>` animable en rojo coral `#FF595E` para trazar los 124 km (Grudziądz → Mar Báltico).
5. `bomberos_orilla.svg`: Siluetas editoriales estilizadas en la orilla nevada con cascos con brillo y cuerda extendida hacia el río.
6. `termometro_frio.svg`: Infografía minimalista sin bordes marcando `-15 °C` con barra de mercurio azul hielo y partículas de escarcha.
7. `buque_baltica.svg`: Barco de investigación *R/V Baltica* con casco azul-gris oscuro, cabina blanca cálida, detalles naranja salvavidas `#FF6B35`, barandillas limpias, humo suave en la chimenea y **cono de luz volumétrico** en la proa.
8. `bote_rescate_adam.svg`: Bote inflable naranja `#FF6B35` con sombreado de volumen y el mecánico **Adam Buczyński** (traje impermeable naranja/amarillo) con brazo articulado (`<g id="brazo_rescate">`) para sujetar a Baltic.
9. `siluetas_duenos.svg`: 6 siluetas editoriales en fila con degradado suave y signos de interrogación (`?`) flotando.
10. `escena_bosque_hogar.svg`: Paisaje editorial cálido en 3 capas de profundidad (montañas suaves, pinos estilizados sin bordes, sendero iluminado por sol bajo).
11. **Overlays HUD (`capas2d.js`):** `binoculares_mask.svg`, `panel_cta_fb.svg` (Beat 12), `insignia_ciudadano.svg` (Ciudadano Honorario de Gdynia) y `cta_final_compartir.svg`.

### Compuerta Obligatoria C2.0.5 — Inspección Visual de Utilería Aislada
Antes de animar los beats 1..6, generar `salida/perro_baltico_v1/ver_utileria.png` mostrando los 10 SVGs principales renderizados en grande sobre el fondo real del video. **Criterio de rechazo duro:** si `baltic_perro.svg` parece geométrico/clip-art o no genera empatía inmediata en miniatura de celular, se rediseña antes de pasar a C2.1.

## 2. Escaleta Cinematográfica 2D (24 Beats · 100 % Frases Cerradas)

> **Nota para el LLM:** Cada beat es una oración completa y cerrada para evitar cortes de entonación en el TTS. Subtítulos estilo karaoke sincronizados con `anclasPalabras.js`. Música a `-8 dB`.

### TANDA 1 — El Hallazgo y el Origen (Beats 1 a 6)

* **Beat 1 (0:00–0:05) · El Gancho en el Mar:**
  * *Voz:* «El veinticinco de enero de dos mil diez, un barco navegaba por el mar Báltico cuando la tripulación vio una mancha oscura sobre un bloque de hielo.»
  * *Visual 2D + Cámara:* Plano general del mar gris (`olas_multicapa.svg` en parallax lento). A lo lejos, un punto oscuro sobre `tempano_hielo.svg`. Nieve en dos profundidades.
* **Beat 2 (0:05–0:10) · La Revelación (Binoculares):**
  * *Voz:* «Estaban a más de veinte kilómetros de la costa, así que creyeron que era una foca. Pero cuando miraron de cerca, descubrieron que era un perro.»
  * *Visual 2D + Cámara:* Entra `binoculares_mask.svg` con zoom-in rápido revelando a `baltic_perro.svg` (pose `alerta`) con brillo en los ojos mirando hacia el barco.
* **Beat 3 (0:10–0:15) · La Pregunta Imposible:**
  * *Voz:* «¿Cómo había llegado un perro solo hasta mar abierto, sin comida y sin abrigo? Su pesadilla había empezado dos días antes.»
  * *Visual 2D + Cámara:* Pull-out suave que funde el mar con `mapa_polonia_vistula.svg`. Un pin coral se enciende en *Grudziądz*, cien kilómetros tierra adentro.
* **Beat 4 (0:15–0:21) · Los Bomberos de Grudziądz:**
  * *Voz:* «El sábado veintitrés de enero, unos bomberos lo vieron flotando sobre el hielo del río Vístula, a cien kilómetros del mar.»
  * *Visual 2D + Cámara:* Zoom al río en el mapa → transición a la orilla con `bomberos_orilla.svg` intentando lanzar una cuerda hacia `tempano_hielo.svg`.
* **Beat 5 (0:21–0:26) · Rescate Fallido:**
  * *Voz:* «Intentaron alcanzarlo, pero las placas de hielo se rompían y se movían sin parar. Nadie pudo llegar hasta él.»
  * *Visual 2D + Cámara:* Plano secuencia lateral (`Truck Right`): los bomberos quedan atrás en la niebla mientras la corriente arrastra a Baltic.
* **Beat 6 (0:26–0:32) · Frío Extremo (-15 °C):**
  * *Voz:* «Durante al menos dos días enteros, siguió a la deriva bajo quince grados bajo cero: el mismo frío que hay dentro de un congelador.»
  * *Visual 2D + Cámara:* El mismo plano secuencia oscurece (noche helada). Aparece `termometro_frio.svg` bajando a `-15 °C`. Baltic pasa a pose `temblando` con vaho en su hocico.

### TANDA 2 — Supervivencia Extrema y Pausa Interactiva (Beats 7 a 12)

* **Beat 7 (0:32–0:38) · Caer y Volver a Trepar:**
  * *Voz:* «El hielo no era un suelo firme. El perro se resbalaba al agua helada una y otra vez, y cada vez volvía a trepar, empapado, para no morir.»
  * *Visual 2D + Cámara:* Acercamiento dramático al témpano inclinándose. Baltic en pose `trepando_hielo` luchando contra el oleaje con salpicaduras vectoriales.
* **Beat 8 (0:38–0:43) · Su Único Abrigo:**
  * *Voz:* «Lo único que lo mantuvo con vida fue su pelaje grueso y una voluntad de hierro que se negaba a rendirse.»
  * *Visual 2D + Cámara:* Primer plano de `baltic_perro.svg` sacudiéndose gotas de agua helada, con mirada firme hacia el horizonte.
* **Beat 9 (0:43–0:49) · Salida al Mar Abierto:**
  * *Voz:* «Así atravesó todo el norte de Polonia, hasta que el río se terminó y el hielo lo empujó directo al mar abierto.»
  * *Visual 2D + Cámara:* Las orillas nevadas desaparecen del parallax; las olas crecen y el cielo se abre inmenso y solitario.
* **Beat 10 (0:49–0:54) · Más de una Media Maratón:**
  * *Voz:* «Cuando el barco científico Baltica lo divisó aquel lunes, estaba a veinticuatro kilómetros de tierra firme. Más que una media maratón de agua helada.»
  * *Visual 2D + Cámara:* Overlay rápido de `mapa_polonia_vistula.svg` trazando los `24 km` mar adentro, con el icono de `buque_baltica.svg` interceptando el punto.
* **Beat 11 (0:54–0:59) · La Orden del Capitán:**
  * *Voz:* «El capitán Jerzy Wosachło no lo dudó ni un segundo: detuvo la misión científica y ordenó el rescate inmediato.»
  * *Visual 2D + Cámara:* `buque_baltica.svg` entra por el borde izquierdo encendiendo su reflector cálido sobre el témpano.
* **Beat 12 (0:59–1:04) · Ruptura de Cuarta Pared (CTA Intermedio):**
  * *Voz:* «Si crees que estos marineros merecen un aplauso, dale me gusta ahora mismo antes de ver el momento exacto en que lo sacan del agua.»
  * *Visual 2D + Cámara:* Desenfoque suave del barco. Entra `panel_cta_fb.svg` con animación elástica y corazones flotantes.

### TANDA 3 — El Rescate y el Giro de los 6 Dueños (Beats 13 a 18)

* **Beat 13 (1:04–1:10) · El Bote al Agua:**
  * *Voz:* «La tripulación bajó un bote inflable al mar helado. En él iba Adam Buczyński, el mecánico del barco.»
  * *Visual 2D + Cámara:* `bote_rescate_adam.svg` (naranja brillante) desciende al agua y avanza rompiendo las olas hacia la derecha.
* **Beat 14 (1:10–1:16) · El Momento Exacto (15:40):**
  * *Voz:* «Eran las tres y cuarenta de la tarde cuando Adam lo alcanzó. El perro estaba agotado y al borde de caer otra vez.»
  * *Visual 2D + Cámara:* Contraplano rápido entre el rostro decidido de Adam y Baltic en el borde del témpano.
* **Beat 15 (1:16–1:22) · A Salvo:**
  * *Voz:* «Adam se inclinó sobre el hielo, lo sujetó con fuerza por el cuello y lo sacó del agua helada. Por fin alguien había llegado por él.»
  * *Visual 2D + Cámara:* Animación clave: el brazo de Adam levanta a `baltic_perro.svg` hacia el interior del bote. Destello cálido en el encuadre.
* **Beat 16 (1:22–1:27) · Calor y un Nuevo Nombre:**
  * *Voz:* «A bordo lo secaron con mantas, le dieron comida caliente y el capitán lo bautizó como Baltic, igual que el barco que le salvó la vida.»
  * *Visual 2D + Cámara:* Transición cálida a cubierta: Baltic envuelto en una manta naranja junto a un plato humeante.
* **Beat 17 (1:27–1:33) · Fama Mundial:**
  * *Voz:* «Su historia dio la vuelta al mundo en cuestión de horas. Todos querían saber de dónde venía el pequeño perro náufrago.»
  * *Visual 2D + Cámara:* Tarjetas editoriales minimalistas entrando en pantalla con el titular `BALTIC EL NÁUFRAGO`.
* **Beat 18 (1:33–1:39) · Los 6 Supuestos Dueños:**
  * *Voz:* «De pronto aparecieron seis personas asegurando que era su perro. Pero Baltic no reconoció a ninguna y no se fue con nadie.»
  * *Visual 2D + Cámara:* `siluetas_duenos.svg` (6 figuras en fila). Baltic camina frente a ellas, niega con la cabeza y corre de vuelta hacia la silueta de Adam.

### TANDA 4 — Adopción, Legado y Cierre Emocional (Beats 19 a 24)

* **Beat 19 (1:39–1:45) · Él Eligió a su Héroe:**
  * *Voz:* «Baltic ya había elegido a su humano: Adam Buczyński, el mecánico que arriesgó el frío para sacarlo del mar.»
  * *Visual 2D + Cámara:* Plano medio cálido de Adam acariciando a `baltic_perro.svg` (pose `feliz_corriendo`, cola moviéndose rápido).
* **Beat 20 (1:45–1:51) · Marinero Oficial y Ciudadano Honorario:**
  * *Voz:* «Se convirtió en miembro oficial de la tripulación del Baltica, recibió el título de ciudadano honorario de Gdynia e inspiró libros y obras de teatro.»
  * *Visual 2D + Cámara:* Entra `insignia_ciudadano.svg` junto a Baltic con un pañuelo marinero en el cuello sobre la cubierta soleada.
* **Beat 21 (1:51–1:57) · El Retiro en el Bosque:**
  * *Voz:* «Años después, cuando Adam se jubiló, se llevó a Baltic a vivir a su pueblo, donde corrió libre por el bosque lejos de la fama.»
  * *Visual 2D + Cámara:* Paneo suave hacia `escena_bosque_hogar.svg` con luz dorada de atardecer. Baltic corre feliz por un sendero de hojas.
* **Beat 22 (1:57–2:03) · Un Suelo que Ya No Se Movía:**
  * *Voz:* «Después de flotar cien kilómetros sobre el hielo sin rendirse, Baltic pasó el resto de su vida sobre tierra firme, al lado del hombre que sí llegó.»
  * *Visual 2D + Cámara:* Plano general sereno de Adam y Baltic sentados juntos mirando el atardecer en el bosque.
* **Beat 23 (2:03–2:09) · CTA Emocional (Compartir):**
  * *Voz:* «Envíale esta historia a esa persona que ama a los perros tanto como tú, para recordarle que nunca hay que dejar de luchar.»
  * *Visual 2D + Cámara:* Acercamiento suave. Entra `cta_final_compartir.svg` en el tercio inferior.
* **Beat 24 (2:09–2:14) · CTA Comentarios + Cierre:**
  * *Voz:* «Y cuéntame en los comentarios: si tú hubieras rescatado a este valiente, ¿qué nombre le habrías puesto?»
  * *Visual 2D + Cámara:* Escena final respirando suavemente con partículas doradas y texto limpio en pantalla: `¿QUÉ NOMBRE LE HABRÍAS PUESTO? 🐾`. Fade out limpio de audio.

## 3. Compuerta 1 — Guion, Audio Frase por Frase, Anclas y QA

1. `npm.cmd run pre:vuelo -- --proyecto=perro_baltico_v1`
2. `npm.cmd run audio -- --proyecto=perro_baltico_v1`
3. `npm.cmd run anclas:palabras -- --proyecto=perro_baltico_v1`
4. `node scripts/auditoria_qa.mjs --proyecto=perro_baltico_v1 --solo-guion-audio`

## 4. Compuerta 2 — Utilería Editorial Sin Bordes (`C2.0` + `C2.0.5`) y Tandas (`1-6`, `7-12`, `13-18`, `19-24`)

* **C2.0:** Generar los 11 módulos SVG editoriales sin bordes en `utileria2d/`.
* **C2.0.5 (OBLIGATORIO):** Renderizar `salida/perro_baltico_v1/ver_utileria.png` e inspeccionar visualmente cada prop antes de animar los beats.
* **C2.1–C2.4:** Auditar cada tanda con `npm.cmd run ver:beats -- --proyecto=perro_baltico_v1 --beats=A..B`, inspeccionar `salida/perro_baltico_v1/ver_beats.png` y aprobar con `node scripts/estado_plan.mjs --proyecto=perro_baltico_v1 --visto=A-B`.

## 5. Cierre, Auditoría de Audio, Mezcla Pro y Render Final

* `npm.cmd run pre:vuelo -- --proyecto=perro_baltico_v1`
* `npm.cmd run qa -- --proyecto=perro_baltico_v1`
* `npm.cmd run auditar:audio -- --proyecto=perro_baltico_v1`
* `npm.cmd run mezcla:pro -- --proyecto=perro_baltico_v1 --publicar`
* `npm.cmd run render:rapido -- --proyecto=perro_baltico_v1`
* `npm.cmd run tokens:runs` y `npm.cmd run aprendizajes`