---
name: vc-manual
description: Pasos manuales de VIDEOCODE. En cada paso de un video nuevo (guion, imágenes, voz y publicación) se pregunta al dueño quién lo hace y quién lo revisa, él o los agentes; lo que revisa él no pasa controles de calidad, solo su visto bueno. Úsala al empezar un video nuevo, cuando el pizarrón pida «Paso · ...» o «Revisión · ...», o cuando el dueño quiera poner su texto, su voz, sus fotos o aprobar él mismo.
---

# Pasos manuales: lo hace, lo ve y lo aprueba el dueño

Un video que gasta más de lo que cobra es una pérdida. Por eso cada paso se pregunta **al llegar a él**, no se da por hecho.

## Las dos preguntas

Hacer y revisar son cosas distintas: un agente puede escribir el guion y revisarlo el dueño. Se preguntan las dos cosas, salvo lo que el dueño ya haya dicho en el chat: eso se anota con `npm run paso:elegir` sin preguntar.

Con `AskUserQuestion`, opciones exactas `Manual` y `Automático`. La hace el coordinador; la respuesta la anota el guardián.

> Paso · mi_video · guion: ¿quién escribe el texto?
> Revisión · mi_video · guion: ¿quién revisa el texto?

- Pasos: `guion`, `imagenes`, `voz`, `publicacion`. Lo que hace él ya lo revisa él: ahí sobra la segunda pregunta. Pueden ir varios en la misma pregunta, sin mezclarlos con otras preguntas.
- Al empezar, pregunta juntos `guion` e `imagenes`, quién hace y quién revisa. Los demás, cuando el pizarrón los pida.
- Si `imagenes` es `Automático`, el estilo se elige con muestras (skill `vc-estilo`). Si es `Manual`, no hace falta.
- En OpenCode, Antigravity u otro programa: pregúntalo en el chat y anota su respuesta con `npm run paso:elegir -- --proyecto=<id> --paso=<paso|todos> --quien=<auto|manual> --revisa=<auto|manual>`.
- Puede cambiar de idea: se le vuelve a preguntar.
- Los videos ya empezados no preguntan por lo que ya está hecho.

## Qué pasa si lo revisa él

El agente hace el paso una vez, sin rondas de calidad ni críticos. En cuanto esté hecho, y antes de seguir, corre tú la orden:

```bash
npm run revisar -- --proyecto=<id> --paso=<guion|voz|publicacion>
```

**Todo se ve y se aprueba en el chat, en cualquier programa.** No se le abre ninguna ventana ni programa. La orden te dice qué enseñarle; después pregunta con `AskUserQuestion`, opciones exactas `Aprobar` y `Cambiar algo`:

> Aprobar · mi_video · guion: ¿apruebas el texto?

- `guion`: escribe el texto entero en el chat, con los datos que quedaron sin confirmar.
- `voz`: pásale el audio con `SendUserFile`. Si algo suena mal, repite solo esa parte.
- `publicacion`: escribe los textos en el chat.
- `imagenes`: no lleva esta orden. `npm run cerrar` se detiene dos veces: enséñale `ver_beats.png` y pregunta por `fotogramas`; repite la orden; enséñale el MP4 y pregunta por `video`.
- Enseña primero y pregunta después, en el mismo turno. Si pide un cambio, lo corrige el agente de esa estación y se vuelve a enseñar.
- En OpenCode, Antigravity u otro programa: enséñalo igual (el audio y las imágenes, con la ruta completa del archivo), pregunta en el chat y espera su respuesta. Solo si aprueba, anótalo con `npm run revisar -- --proyecto=<id> --paso=<guion|voz|publicacion|fotogramas|video> --aprobar`. Si pide un cambio en `fotogramas` o `video`, usa `--cambio="<sus palabras>"` en vez de `--aprobar`.

El guardián no deja generar la voz sin el guion aprobado, ni hacer escenas sin la voz aprobada. Si algo cambia después de su visto bueno, se le vuelve a enseñar. Nunca apruebes por él.

## Qué pasa si lo hace él

No lances agentes, no escribas tú ese paso y no lo mejores por tu cuenta. Corre la orden y explícale en una frase qué tiene que hacer.

```bash
npm run manual -- --proyecto=<id> --paso=<guion|imagenes|voz|publicacion>
```

| Paso | Qué hace él | Qué hace el programa | Qué se salta |
|---|---|---|---|
| `guion` | Escribe o pega el texto en el chat; una línea en blanco separa las partes | Lo guarda tal cual | Investigación, reglas de redacción y duración, predicción |
| `voz` | Pone su grabación en `manual/voz/`: una sola, o una por parte | La corta por las pausas (él confirma) y calcula los tiempos | Voz generada y su revisión |
| `imagenes` | Pone fotos y clips en `manual/imagenes/`, con el número de la parte delante | Los monta en Colab con la voz, la música y los subtítulos, y le enseña el video | Estilo, dirección, escenas, juez y todos los controles visuales |
| `publicacion` | Escribe los textos | Los guarda | El agente de publicación |

- Con `imagenes` en manual, la revisión también es suya.
- La carpeta se crea con un `LEE_ESTO.txt` que dice qué poner; dale el enlace en el chat. Cuando esté lista, se repite la misma orden.
- Si te da el texto en el chat, guárdalo en un archivo sin cambiar una palabra y pásalo con `--archivo=<ruta>`. Es la única vía en todos los programas: no se abre ninguna ventana.
- Los efectos y las pausas se pueden añadir a su guion; el texto no. Si cambia, `npm run cerrar` se detiene hasta que lo apruebe otra vez.

## Lo que sí debes decirle

- Un dato de dinero, leyes o salud escrito a mano no lo comprueba nadie. Dilo una vez, sin frenar el paso.
- Lo que revisa él no lo mira nadie más. En la imagen, `npm run cerrar` solo comprueba que nada esté roto. Si pide un cambio, llega con sus palabras en el pizarrón: corrige solo eso.
