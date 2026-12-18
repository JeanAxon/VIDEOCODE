# BIBLIA GRÁFICA — «Bancos que llaman cuando te pagan» (base común original + v2)

> **Alcance:** solo lo visual. Las locuciones de `plan.md` (original y v2) **no se tocan**.
> **Fuentes leídas:** `rentar_vs_comprar_casa` → `proyecto.json`, `proyecto.js`, `utileria/casa.js`, `utileria/fondoCapas.js`, `beats/beat_01, 05, 12, 19` y `PLAN_MAESTRO_VIRAL_v3.md`.
> **Estado de las carpetas bancos:** solo existe `plan.md` (sin `guion.json`, `proyecto.json`, `beats/` ni `utileria/`). Esto es dirección lista para implementar.

---

## 1. Qué se hereda tal cual de `rentar_vs_comprar_casa`

- Vertical **720×1280, 30 fps**, motor `papel2d` (`@libreria/papel2d`), determinista (sin `Math.random`/`Date.now`; usar `hash01`).
- **4 capas** por beat: `fondo`, `medio`, `heroe`, `frente` + UI (`titular`, `bomba`, `subtitulos`).
- **Plano secuencia sin cortinillas** (`TRANSICIONES = {}`), cámara por nodos de acto, `closeup` + `punch` + `sacudidas` en la palabra-bomba.
- **Mundo persistente por acto:** pintura fluida azul-verde, anillos de fondo, motas, suelo, **testigo** arriba a la derecha (618, 276) con puntos de progreso.
- **Avatar estilizado del autor en primer plano** (y=976, lado izq/der x=92/628, modos `explica | duda | alerta | feliz | saludo`, máx. 5 cambios de costado).
- **Estilo papel:** trazo tinta `#1A1A1A` grueso (4–6 px), sombra, sello, globo, anillo de impacto, lluvia de monedas, `fxImpacto` (flash + líneas) en la bomba.
- **Paleta cerrada `C`** (papel, tinta, oro, azul, rojo, verde, violeta, ámbar, gris, hielo, crema, durazno…). Ningún hex fuera de la tabla.
- Tipografía **Poppins** (títulos) + **JetBrains Mono** (cifras).
- Una **bomba por beat** (≤ 12 caracteres, anclada a una palabra exacta de `ANCLAS`) y un **titular** con palabra acento.

## 2. Qué se mejora (con evidencia del propio proyecto de referencia)

| # | Problema observado en la referencia | Mejora obligatoria aquí |
|---|---|---|
| 1 | El v3 diagnostica un **primer cuadro casi vacío**: en `beat_01.js` la casa arranca a `s = 0.60` y el personaje queda diminuto. | **Fotograma 0 legible a 120 px:** héroe ≥ 55 % del ancho, con **una cifra o palabra gigante**. |
| 2 | Props laterales a `s ≈ 0.54–0.56` (llave, maleta): se pierden en pantalla de móvil. | Jerarquía de 3 niveles: **héroe `s ≥ 1.0`**, apoyo `0.6–0.85`, ambiente `≤ 0.5` y decorativo. |
| 3 | Casi todos los beats repiten la receta *héroe + sello + globo + anillo + monedas*. | **6 plantillas de composición (§6)**; no repetir la misma en dos beats seguidos. |
| 4 | El testigo (mini-casa) solo muestra progreso. | **Testigo informativo:** cambia de estado con la historia (§ en cada plan). |
| 5 | Muchos elementos entran juntos en el mismo instante. | **Revelación palabra por palabra:** cada sustantivo aparece en *su* palabra (tabla «entra por palabra»). |
| 6 | Cierres con tarjeta que se mueve. | **Tarjeta final quieta ≥ 3 s** (captura de pantalla = guardado/compartido). |
| 7 | Cámara con nodos genéricos por acto. | Cada beat declara **1 gesto de cámara con propósito** (revelar, enfatizar, vigilar). |
| 8 | El v3 pide dato concreto en el arranque. | Cada beat con cifra → **cifra en mono gigante** y sello `EJEMPLO` cuando sea ilustrativa. |

## 3. Reglas de dirección (aplican a los 28 beats)

1. **1 beat = 1 idea = 1 héroe = 1 bomba.** Si hay dos ideas, la segunda es apoyo y entra después.
2. **Evento visual nuevo cada ≤ 1,2 s**, siempre atado a una palabra de la voz.
3. **Titular ≤ 4 palabras**, bomba ≤ 12 caracteres, un solo número protagonista por beat.
4. **Sin letra pequeña real:** todo texto en pantalla ≥ 22 px en 720 de ancho (salvo el beat de *letra pequeña*, donde ser ilegible es el chiste).
5. **Color con significado fijo** (§5). Nunca decorar con color.
6. **Cámara:** como máximo 1 `sacudidaFuerte` cada 3 beats; resto `punch` suave. Un `closeup` por beat, solo si revela algo.
7. **Movimiento determinista y con propósito:** nada oscila «porque sí»; el idle (flotar ±4 px) es el mínimo.
8. **Dato sensible = ficticio:** nombres genéricos (`BANCO A`, `BURÓ`), sin logos reales, cifras con `EJEMPLO`.
9. **Avatar siempre mira al héroe** (`focoX/focoY` = centro del héroe).
10. **Prueba de miniatura:** cada beat se revisa en pausa a 120 px de ancho y sin sonido: ¿se entiende la idea?

## 4. Zonas de pantalla (720×1280)

| Zona | y aprox. | Uso |
|---|---|---|
| Titular | 0 – 280 | `crearTitular` (velo blanco superior ya existente) |
| Bomba | ~290 | `crearBomba` (x=360, y=290) |
| **Héroe** | **380 – 800** (puede invadir 340–830 en beats de impacto) | objeto principal |
| Testigo | (618, 276) | siempre visible |
| Avatar | ~976 | primer plano |
| Subtítulos | franja inferior | no colocar nada crítico bajo y ≈ 840 salvo el avatar *(confirmar posición exacta en `@libreria/papel2d`)* |

## 5. Paleta semántica (solo colores de `C`)

| Color | Significa |
|---|---|
| `C.rojo` | vigilancia, costo, alerta, «mito» tachado |
| `C.verde` | aprobado, dinero entrando, acción correcta |
| `C.oro` / `C.oroRealce` | dato, moneda, **tu información** |
| `C.azul` | institución (banco, buró) |
| `C.violeta` | terceros, incógnita, «¿de dónde?» |
| `C.ambar` | llamada, advertencia suave, urgencia |
| `C.gris` / `C.azulPapel` | inactivo, «cliente común», estado previo |
| `C.papel` / `C.crema` | tarjetas, documentos, expedientes |

## 6. Plantillas de composición (variar siempre)

- **A · Héroe solo gigante** — un objeto a `s ≥ 1.1`, resto mínimo.
- **B · Duelo dividido** — dos mitades comparadas (antes/después, tiene/no tiene).
- **C · Cascada de 3** — tres tarjetas que entran en tres palabras.
- **D · Red de nodos** — centro + nodos conectados con pulsos.
- **E · Zoom a detalle** — objeto grande + `closeup` fuerte (zoom 1.25–1.4).
- **F · Panel UI** — pantalla de teléfono/ajustes/comentarios con elementos que se activan.

## 7. Componentes nuevos (`utileria/componentesBanco.js`, misma API `poner({x,y,s,r,op})`)

Reutilizar de la casa: `objeto`, `crearSello`, `crearGlobo`, `crearAnillo`, `crearLluviaMonedas`, `SVG_CHECK`, `SVG_X`, `SVG_MONEDA`, `crearBocadilloNota`.

| Componente | Qué es | Métodos animables | Se usa en |
|---|---|---|---|
| `crearBannerNotificacion` | tarjeta de notificación ancha (600 px) | `fijarMonto`, `vibrar` | orig 1 · v2 1 |
| `crearMultitud` | rejilla de siluetas de papel | `girarHacia(q)` | orig 1 |
| `crearCaricaturaMeme` | vigía de papel iluminado por hoguera de billetes + pie de viñeta | `senalar(q)`, `arder(t)` | orig 1 |
| `crearNodo` | edificio/ícono institucional con rótulo | `encender`, `pulsar` | orig 2, 9 |
| `crearReloj48` | anillo con cuenta y manecillas | `fijarHoras(h)`, `voltear(q)` | orig 3 |
| `crearTarjetaCredito` | tarjeta con sello `PREAPROBADA` | `abanico(q)` | orig 3 · v2 2 |
| `crearMicrofonoTachado` | micrófono + X + `MITO` | `estampar(q)`, `apagar(q)` | orig 4 · v2 3 |
| `crearRadar` | radar con barrido y *blips* | `barrer(t)`, `blip(i)` | orig 5 + testigo |
| `crearBancoOjo` | edificio con ojo en la fachada + barra de saldo | `dilatar(q)`, `saltarSaldo(q)` | orig 6 · v2 2 |
| `crearPerfil` | tarjeta de perfil con insignia de estado | `estado(q)`, `barraLimite(q)` | orig 7–8 |
| `crearEngranaje` | engranaje «algoritmo» | `girar(t)` | orig 7 |
| `crearCarpeta` | carpeta manila/expediente con etiqueta | `etiqueta(texto,color)`, `meter(hoja)` | v2 4–5 + testigo |
| `crearContrato` | documento largo con línea microscópica | `zoomLinea(q)`, `resaltar(q)` | orig 11 · v2 8 |
| `crearBotonAceptar` | botón gigante + dedo | `tocar(q)` | orig 12 |
| `crearInterruptor` | toggle de ajustes | `apagar(q)` | v2 10 |
| `crearListaContactos` | lista con etiquetas `PAGA A TIEMPO` | `empaquetar(q)`, `marcar(i)` | v2 7 · orig 13 |
| `crearFlechasFuente` | flechas de colores hacia un número + `?` | `mezclar(q)`, `parpadear(t)` | v2 9 |
| `crearDiana` | diana + moneda | `clavar(q)` | orig 14 |
| `crearTablero` | dashboard de ganancias | `subir(q)`, `contar(n)` | orig 15 |
| `crearCajaComentario` | caja + cursor + encuesta | `escribir(txt,q)`, `votar(a,b)` | orig 16 · v2 12 |

## 8. Ajustes técnicos al copiar la utilería de la casa

`casa.js` está atado a **24 beats / 6 actos**. Al clonar a bancos hay que cambiar:

- `crearPlanoSecuencia2D({ totalBeats: 24, … })` → `16` (original) o `12` (v2).
- `FONDO_BEAT = Array.from({ length: 24 })`, `COREOGRAFIA_AVATAR` (1–24), `BOMBAS`, `TITULO`, `ACTOS` y `NODOS_CAMARA_ACTO` (la casa define nodos para 6 actos; aquí se usan 5).
- Chequeos `n === 1` y `n === 24` en `transicionEntre`.
- `asegurarMundoPersistente`: sustituir el SVG de la **mini-casa testigo** por el testigo de cada proyecto (ver planes).
- `proyecto.js`: `import` de los N beats y `colorFondo` del acto 1.
- Recalcular `duracionSeg` con la duración real tras generar audio.
- Comandos de audio/anclas/bombas: **confirmar en `reglas/API_LIBRERIA.md`** (en el v3 de la casa se usaron `npm run audio`, `npm run anclas:palabras` y `definir_bombas.mjs`, pero no los he verificado para estos proyectos).

## 9. Derechos y seguridad

- **Memes: se conservan, pero redibujados.** Regla: si un meme tiene riesgo de derechos, se identifica la fuente original y se hace una **caricatura propia** (personaje nuevo en estilo papel, composición reconocible, sin trazar sobre el fotograma, sin audio ni música de la obra). Nunca se elimina el meme por riesgo. El caso actual es el gancho del original (ver `plan_grafico.md` B1, `crearCaricaturaMeme`). Esto no es asesoría legal; validar antes de monetizar.
- Evitar que la caricatura exagere rasgos étnicos; se exagera el gesto o la situación, no a un grupo.
- Sin logos ni marcas bancarias reales; instituciones con nombres genéricos y adaptables por país.
- Cifras siempre con sello `EJEMPLO`. Texto legal informativo en el copy, no en pantalla.
- Cuidar que ninguna escena afirme como hecho universal lo que depende del país (burós, registros de no llamar).

## 9b. Originalidad ante Facebook (regla de producción)

Lo que dice Meta (marzo 2026): son *no originales* los re-subidos y las ediciones menores de contenido ajeno (bordes, subtítulos, cambio de velocidad), reaccionar o narrar lo que ya se ve, o unir clips. Lo que sí cuenta como original es lo **producido por ti** o lo que **transforma con aporte real** (análisis, información nueva). Su detección de coincidencias usa la tecnología de Rights Manager, que encuentra coincidencias **totales o parciales** del material.

**Consecuencia:** la única estrategia estable es que el meme sea **material nuestro de origen**, no el original disfrazado. Por eso:

1. **Cero píxeles ni audio de la fuente:** ni fotograma, ni recorte, ni calco, ni capturas de pantalla. La caricatura se dibuja desde cero (código/SVG).
2. **No usar «trucos» sobre el clip original** (espejo, filtros, velocidad, recortes, zoom): Meta los trata como edición menor y además siguen siendo el material ajeno.
3. **Todo lo demás es propio:** guion, voz clonada, animación, composición y la idea (el meme es un chiste de pocos segundos dentro de un video explicativo con aporte propio).
4. **El meme es un recurso, no el video:** máximo ~3–4 s del beat 1; el resto es análisis original.
5. **Evidencia de originalidad:** conservar `.snapshots`, `guion.json`, código de los beats y el historial del proyecto. Sirven si hay que apelar una decisión de originalidad (Meta permite apelar).
6. **Proteger lo propio:** subir también a Facebook pronto y, si tu cuenta tiene acceso, activar *content protection* para detectar copias de tus reels.
7. **Riesgo residual:** un titular de derechos puede reclamar una parodia aunque no haya coincidencia técnica; no se puede garantizar que ningún sistema ni persona lo marque.

## 10. QA gráfico por beat (antes de renderizar)

1. ¿Se lee a 120 px sin sonido?
2. ¿El héroe ocupa ≥ 55 % del ancho (o una cifra gigante)?
3. ¿Cada objeto aparece en su palabra?
4. ¿La plantilla es distinta a la del beat anterior?
5. ¿El avatar mira al héroe?
6. ¿El color respeta el significado de §5?
7. ¿Hay un evento visual nuevo cada ≤ 1,2 s?
8. ¿El último beat deja una tarjeta quieta ≥ 3 s?
