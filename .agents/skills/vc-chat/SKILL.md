---
name: vc-chat
description: Modo de pocos mensajes de VIDEOCODE. El guion y las escenas se escriben en un chat normal de Claude (sirve la versión gratis) con 3 o 4 mensajes, y los programas revisan, ponen la voz y hacen el video sin agentes. Solo Laboratorio 2D por ahora. Úsala cuando el dueño quiera el video más barato posible, hacerlo sin agentes o con la versión gratis.
---

# Modo de pocos mensajes

El dueño hace el video; un agente solo le explica los pasos o arregla un programa que falle. **No escribas tú el guion ni las escenas, no pegues respuestas en su nombre y no lances agentes:** el ahorro consiste en eso, y el guardián lo bloquea.

## Los tres pasos del dueño

```bash
npm run chat:preparar -- --proyecto=<id> --tema="qué hacer si el cajero no te da los billetes"
```

Deja `proyectos/<id>/chat/1_pegar.txt`. Se pega entero en un chat nuevo de claude.ai, con la búsqueda web activada. Con datos ya comprobados, añade `--datos=<archivo>`. Receta del gancho (`npm run receta`): `--receta=<la que quiera> --confirmado-en-chat`; sin ella se sortea en su terminal, y un agente usa `--encaja`.

```bash
npm run chat:recibir -- --proyecto=<id>
```

Abre una ventana donde pega la respuesta. Los fallos mecánicos (nombres mal escritos, signos en la voz, un actor que se usa antes de aparecer, un hueco corto) los arregla `scripts/chat_arreglos.mjs` sin gastar mensajes, con un máximo de 3 acciones añadidas por video; quedan apuntados en la hoja del paso siguiente. Si queda algún fallo, deja `chat/2_corregir.txt`, que se pega **en la misma conversación**, y se repite la orden. Si todo está bien, deja `chat/3_leer_antes_de_aprobar.txt`: el texto completo y las fuentes.

```bash
npm run chat:producir -- --proyecto=<id>
```

Pide su aprobación del guion, genera la voz, coloca los efectos, revisa en Colab, le enseña los fotogramas para que los apruebe, hace el video, los textos de publicación y las copias para cada red. Si se detiene, se repite la misma orden: sigue donde iba.

## Qué cambia y qué no

| | Pocos mensajes | Rápido | Pesado |
|---|---|---|---|
| Quién escribe | Un chat normal | 2 agentes | Un agente por estación |
| Estilos | Laboratorio 2D | Todos | Todos |
| Piezas | Las del catálogo | Las que ya existen | Se crean nuevas |
| Controles automáticos | Los mismos | Los mismos | Los mismos |
| Quién mira la imagen | El dueño | Agente y dueño | Agentes, juez y dueño |

- Las fuentes las aporta el chat. El programa solo comprueba que la página exista; **que diga lo mismo lo comprueba el dueño** al aprobar.
- Si el dueño quiere cambiar algo, se lo dice al chat con sus palabras, le pide el JSON con lo que cambia y vuelve a `chat:recibir`. Cambiar el texto anula su aprobación; cambiar solo la imagen, no.
- Si la historia necesita personas que actúen, lugares o 3D, este modo no sirve: ofrece el rápido.

## Cuánto costó

`proyectos/<id>/chat/estado.json` guarda `respuestas` (las que pegó el dueño), `arreglosTotales` y `pendientes` (los fallos que volvieron al chat en cada ronda). Un fallo que se repite en varios videos es candidato a arreglo automático; datos, fuentes, comas y redacción no lo son.

## Si algo falla

- **La respuesta llega cortada:** escribir «continúa» en el chat y pegar las dos partes juntas.
- **El cierre se detiene por algo técnico** (red, Colab): repetir `chat:producir`. Si vuelve a pasar, lee el mensaje y arregla el programa, no el contenido.
- **Piezas nuevas en `libreria/laboratorio2d/catalogo.js`:** explícalas en `scripts/chat_contenido.mjs`; `npm run probar:cierre` falla hasta que lo hagas.
