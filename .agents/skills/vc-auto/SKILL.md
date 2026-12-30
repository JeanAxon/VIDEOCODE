---
name: vc-auto
description: Modo Flash en 2D de VIDEOCODE. El dueño escribe el tema y recibe el video terminado, sin preguntas ni aprobaciones en medio, con un solo agente y un revisor al final. Admite varios temas a la vez. Solo Laboratorio 2D por ahora. Úsala cuando el dueño pida un video «Flash» en 2D, cuando el modo Automático elija Flash 2D, o cuando el pizarrón diga «Modo: Flash 2D».
---

# Flash 2D (`npm run auto`)

Un solo agente escribe un archivo y una orden hace lo demás: revisa, pone la voz, dibuja, renderiza, mezcla y escribe la publicación. **No lances más agente que el revisor del final, no preguntes quién hace cada paso, ni el modo, ni el estilo, y no pidas aprobaciones:** al pedir este modo, el dueño ya contestó.

## 1. Pedir

```bash
npm run auto -- --tema="<lo que escribió el dueño, entero y con sus palabras>"
```

- Varios videos: un `--tema="..."` por cada uno, en la misma orden. Las reglas salen una sola vez.
- Con datos ya comprobados: `--datos=<archivo>`. Con nombre propio (un solo video): `--proyecto=<id>`.
- Receta del gancho: la orden te pide cuáles encajan (`--encaja="..."`, uno por tema) y escoge. Si el dueño nombró una, `--receta=<esa> --confirmado-en-chat`. Dile cuál salió al entregar.
- De prueba: `--prueba` y sin `--encaja`. No gasta sitio del plan, no pide `"plan"`, bocetos ni revisor, y no prepara la publicación; a oficial, solo si el dueño lo dice (`AGENTS.md`, «De prueba»), y entonces repite `npm run auto -- --proyecto=<id>` para los textos y las copias.
- Enciende Colab mientras escribes y te dice qué archivo leer. Léelo entero: es lo único que necesitas. **No abras otras guías ni scripts, ni más skills que `vc-musica`, y esa solo si el dueño pidió música a medida.** Los efectos los pone el programa.
- Para consultar piezas 2D ya listas antes de escribir: `npm run piezas:inventario -- --estilo=2d`.

## 2. Escribir

1. Busca en internet los datos que vayas a afirmar, con todas las búsquedas en un solo mensaje, y **abre la página** antes de citarla. Nadie va a comprobarlas antes de hacer el video: si una fuente no dice exactamente eso, el dato no entra.
2. Escribe el JSON entero en `proyectos/<id>/chat/respuesta.json`, de una vez, empezando por `"plan"` (lo que debe entenderse, tres ganchos, mapa de retención y dirección creativa): el guion y las escenas salen de ahí. El programa lo revisa y deja `direccion_flash.md`, `storyboard.md` e `investigacion.md`. El esfuerzo va al gancho y a que haya **una sola historia**: cada parte nace de la anterior. Dura lo que el tema necesite: ni partes mínimas ni máximas.
3. La música es el fondo de Stupy Doo y sale sola. Solo si el dueño pide música a medida (pista `misterio`), escribe `proyectos/<id>/musica.json` con la skill `vc-musica` (los beats son `beat_01`, `beat_02`… en el orden de las partes): la música cuenta la historia y la mezcla la toma sola.
4. Mira el tema y la idea visual de los últimos videos solo si el dueño lo pide; las instrucciones ya traen lo que el canal necesita mejorar.

## 3. Producir

```bash
npm run auto -- --proyecto=<id>
```

Con varios: `--proyecto=<id>,<id>`. Lánzala **en segundo plano** y no consultes su avance. Solo hay una máquina de Colab: los videos salen de uno en uno, y si otro chat la usa, la orden pasa sola a la gráfica dedicada (o espera turno si tampoco está libre). En ese caso añade `--mantener-colab`.

Colores que no se leen, botones pulsados, encuadres perdidos y tramos quietos los corrige el programa solo. Lo que te pide es lo que necesita criterio.

- **«cosa(s) que corregir»:** escribe en el mismo archivo solo lo que cambia y repite la orden. Lo ya hecho se conserva. A las 8 respuestas se detiene sola: explica al dueño qué no se resuelve.
- **«BOCETOS»** (una vez, con la voz hecha y antes de animar): abre la hoja, enséñasela al dueño **sin esperar respuesta**, corrige lo que no se reconozca y repite la orden.
- **«REVISOR»** (una vez, con el video hecho): lanza el agente que dice la orden, corrige en **una sola ronda** lo roto o lo que no se entienda y repite la orden, que entonces prepara los textos y las copias.
- **«se detuvo»:** es técnico. Lee el motivo y arregla el programa, no el contenido. No la repitas a ciegas.
- **«Caben N video(s)»:** faltan mediciones de los publicados. Lo decide el dueño; no cambies `reglas/lazo.json`.

## 4. Entregar

Abre `salida/<id>/hoja_contacto.png` a tamaño completo, una vez. Enseña el video en el chat con dos líneas: cuánto dura y el peor defecto que veas. Si un fotograma está roto, corrígelo antes de entregar. **No se publica en ninguna red:** eso lo hace el dueño.

Si el dueño pide un cambio, escribe solo esas partes en `respuesta.json` y repite el paso 3.

## Qué no cambia

- Los controles automáticos son los mismos de los demás modos. Un video que no los pasa no se da por terminado.
- El guion queda anotado como «delegado»: nadie lo leyó antes. Dilo si el tema es legal, de salud o de dinero.
- Puedes combinar objetos editoriales con **personajes 2D articulados** (`tipo: "personaje"`, con lipsync real en `gesto: "habla"` y cambios de `gesto`/`hace` por palabra en `accionar`), **lugares 2D** (`tipo: "lugar"`, con `marco: "lleno"` para cuadro amplio) y **cosas** (`tipo: "cosa"`). Si la historia necesita cámara 3D libre o física rígida, ofrece Flash 3D (`vc-directo`).
- Si se abandona a medias, `npm run colab:apagar`.
