---
name: vc-chat
description: Modo de pocos mensajes de VIDEOCODE. El guion y las escenas se escriben en un chat normal de Claude (sirve la versión gratis) con 3 o 4 mensajes, y los programas revisan, ponen la voz y hacen el video sin agentes. Solo Laboratorio 2D por ahora. Fuera de los tres modos: úsala solo si el dueño pide hacerlo sin agentes, con pocos mensajes o con la versión gratis.
---

# Modo de pocos mensajes

El dueño hace el video; un agente solo le explica los pasos o arregla un programa que falle. **No escribas tú el guion ni las escenas, no pegues respuestas en su nombre y no lances agentes:** el ahorro consiste en eso, y el guardián lo bloquea.

## Los tres pasos del dueño

```bash
npm run chat:preparar -- --proyecto=<id> --tema="qué hacer si el cajero no te da los billetes"
```

Deja `proyectos/<id>/chat/1_pegar.txt`. Se pega entero en un chat nuevo de claude.ai, con la búsqueda web activada. Con datos ya comprobados, añade `--datos=<archivo>`. Receta del gancho (`npm run receta`): `--receta=<la que quiera> --confirmado-en-chat`; sin ella se sortea en su terminal, y un agente usa `--encaja`.

```bash
npm run chat:recibir -- --proyecto=<id> --archivo=<ruta>
```

La respuesta se guarda antes en un archivo de texto y se pasa con `--archivo`; no se abre ninguna ventana. Si el dueño la pega en el chat de un agente, este la guarda tal cual, sin cambiar una palabra. Los fallos mecánicos (nombres mal escritos, signos en la voz, un actor que se usa antes de aparecer, un hueco corto) los arregla `scripts/chat_arreglos.mjs` sin gastar mensajes, con un máximo de 3 acciones añadidas por video; quedan apuntados en la hoja del paso siguiente. Si queda algún fallo, deja `chat/2_corregir.txt`, que se pega **en la misma conversación**, y se repite la orden. Si todo está bien, deja `chat/3_leer_antes_de_aprobar.txt`: el texto completo y las fuentes.

```bash
npm run chat:producir -- --proyecto=<id>
```

Se detiene dos veces para que apruebe el dueño: primero el guion (`chat/3_leer_antes_de_aprobar.txt`) y, tras la voz, los efectos y la revisión en Colab, los fotogramas (`salida/<id>/ver_beats.png`). Cuando apruebe, se repite la orden con `--aprobar-guion` o `--aprobar-fotogramas`; un agente solo las añade si él ya lo aprobó en el chat. Después hace el video, los textos de publicación y las copias para cada red. Si se detiene por otra causa, se repite la misma orden: sigue donde iba.

## Con Gemini conectado (sin copiar y pegar)

`npm run mcp:encender` deja que el dueño haga el video entero desde Gemini web: ideas, texto, correcciones, aprobaciones, producción y dirección para ver los fotogramas y el video (Gemini no ve imágenes por esta vía: las abre el dueño). Si pide el video «automático», no se le pregunta nada y vale lo de `vc-auto`. Lo que aprueba queda en `chat/aprobaciones.txt` y la salida de la producción en `chat/produccion.log`. Un agente no hace falta en ningún paso: solo arregla el programa si falla. Se apaga con Ctrl+C o `npm run mcp:apagar`; una producción en marcha sigue.

## Qué cambia y qué no

| | Pocos mensajes | Flash | Pesado |
|---|---|---|---|
| Quién escribe | Un chat normal | Un agente | Un agente por estación |
| Estilos | Laboratorio 2D | 3D o Laboratorio 2D | Todos |
| Piezas | Las del catálogo | Las que ya existen; en 3D, también las que falten | Se crean nuevas |
| Controles automáticos | Los mismos | 2D, los mismos; 3D, los suyos | Los mismos |
| Quién mira la imagen | El dueño | El agente y un revisor | Agentes, juez y dueño |

- Las fuentes las aporta el chat. El programa solo comprueba que la página exista; **que diga lo mismo lo comprueba el dueño** al aprobar.
- Si el dueño quiere cambiar algo, se lo dice al chat con sus palabras, le pide el JSON con lo que cambia y vuelve a `chat:recibir`. Cambiar el texto anula su aprobación; cambiar solo la imagen, no.
- Si la historia necesita personas que actúen, lugares o 3D, este modo no sirve: ofrece Flash 3D o Pesado.

## Cuánto costó

`proyectos/<id>/chat/estado.json` guarda `respuestas` (las que pegó el dueño), `arreglosTotales` y `pendientes` (los fallos que volvieron al chat en cada ronda). Un fallo que se repite en varios videos es candidato a arreglo automático; datos, fuentes, comas y redacción no lo son.

## Si algo falla

- **La respuesta llega cortada:** escribir «continúa» en el chat y pegar las dos partes juntas.
- **El cierre se detiene por algo técnico** (red, Colab): repetir `chat:producir`. Si vuelve a pasar, lee el mensaje y arregla el programa, no el contenido.
- **Piezas nuevas en `libreria/laboratorio2d/catalogo.js`:** explícalas en `scripts/chat_contenido.mjs`; `npm run probar:cierre` falla hasta que lo hagas.
