---
name: vc-directo
description: Modo Flash en 3D de VIDEOCODE (antes «modo directo»). Un solo agente, en un chat nuevo, escribe el guion y el código de un video 3D a medida, sin preguntas en medio. Úsala cuando el dueño pida un video «Flash» en 3D, «directo» o «como el del chat», o cuando el modo Automático elija Flash 3D.
---

# Flash 3D (modo directo)

## Reglas
- Un video, un chat.
- No preguntes modo, estilo, pasos ni aprobaciones.
- Lee solo esta página, `ORDENES.md`, `reglas/directo_dinamicas.md`, la guía 2D de abajo si la usas. No abras `motor/`, `scripts/` ni el código de otros videos: leerlos es lo que más gasta, y `montar` ya dice qué nombres hay.
- **`--donde-haya` en `bocetos`, `revisar`, `fotos` y `video`:** cada orden toma sola la primera gráfica libre, Colab o la dedicada, y si ninguna lo está espera turno, sin preguntar. Si alguna salió en la PC, dilo en la entrega. La voz, sin él: `--paso=voz`.
- Si Colab **falla** sin estar ocupado, ese permiso no vale: es lo único que se pregunta (`AGENTS.md`, regla 7).
- La voz local usa el modelo pequeño: dilo al entregar. Si solo una parte salió en Colab, repítela entera con `--paso=voz --en-pc --forzar`.
- No cambies guardianes ni librería.
- **De prueba** (`--paso=nuevo --prueba --idea="..."`): sin receta y sin mirar `directo_dinamicas.md`; haz lo que pidió el dueño. `revisar` se corre una vez y los graves no frenan: díselos al entregar. Con `historia.json`; sin `plan.json`, storyboard, bocetos ni los pasos 7 y 8 salvo que los pida. A oficial, solo si él lo dice (`AGENTS.md`, «De prueba»).

## Recorrido

**1. Decidir la dinámica.** Elige lugar, forma de contar, recurso visual y remate que **no** estén en `reglas/directo_dinamicas.md` y añade ahí tu línea.

**2. Datos, plan y guion.** Busca las cifras en un solo mensaje y abre la página antes de citar. Una sola historia, gancho en los primeros 3 s; arranque según la receta que fija `--paso=nuevo` (te pide cuáles encajan con el tema; dile al dueño cuál salió); **dura lo que el tema necesite, sin mínimo ni máximo de palabras** (cada punto explicado entero, sin relleno), sin nombrar países en la voz, sin «casi nadie». Fuente en pantalla. **Frases de 7 palabras o más, y partes de unas 14 o más:** la voz del canal dice planas las cortas y sueltas; complétalas o únelas (`--paso=voz` avisa).

```bash
npm run directo -- --proyecto=<id> --paso=nuevo
```

Escribe `proyectos/<id>/directo.json`:

```json
{ "titulo": "PLATOS",
  "partes": [ { "texto": "Entonces suelta el aceite.", "pausa": 0.15, "sfx": [["banco_ampliado/golpe_seco_01", 0.05]],
    "musica": [{ "energia": "maximo", "palabra": "aceite", "golpe": true, "calla": "Entonces" }] } ] }
```

Añade `"fuentes": [{ "dato": "...", "url": "https://...", "partes": [4] }]` y rellena `plan.json` (lo deja `nuevo`, con sus reglas): la predicción (`--paso=plan` la registra; si avisa de grupo lleno, díselo al dueño), lo que debe entenderse, tres ganchos, mapa de retención y dirección creativa. Corrige con `--paso=plan` hasta que no pida nada, sin preguntar; `--paso=voz` lo repite y no graba si falla. El storyboard dibuja la idea elegida en cada frase clave.

Pausas: dentro de `"texto"`, tras una palabra: `[pausa larga]` antes de la sorpresa o tras la revelación (2 o 3), `[pausa]` para un dato, `[seguido]` tras un punto si hay prisa. No se leen. `"pausa"` es la normal del final de la parte.

Sonidos: los de lo que se ve en cada plano, con la skill `vc-sonidos`: `"sfx": [[nombre, segundo desde el inicio de su parte, volumen en dB (−14 si falta)]]`; al cambiarlos, repite `--paso=voz` (no vuelve a grabar). Voz y fondo son los de Stupy Doo y salen solos. Solo si el dueño pide otra cosa: `"voz": "<perfil>"` o `"musica": "<pista>"` arriba del todo; con `"misterio"`, escribe `musica.json` con `vc-musica` (beats `beat_01`, `beat_02`… por parte).

**2b. Storyboard: aquí se decide TODO el video**, antes de la voz y sin dibujar nada. En `proyectos/<id>/storyboard.json` (lo deja `nuevo`, con sus reglas) dices, plano por plano, qué pasa, con qué intención se filma y qué lo provoca; el programa pone la técnica de cámara. En cada plano alguien o algo **cambia**: no pasan tres segundos sin nada nuevo, ni tres planos filmados igual, ni una acción prometida que luego nadie mueve.

```bash
npm run directo -- --proyecto=<id> --paso=storyboard
```

Cuando no pida nada, lanza **un** agente (`general-purpose`, `sonnet`): «Sigue `proyectos/<id>/motor/revisor_storyboard_flash.md`». Corrige una sola vez y anótalo con `--paso=storyboard --revisado="<qué cambiaste>"`; sin eso no hay bocetos ni video. Enséñale `storyboard_flash.md` al dueño sin esperar respuesta. Es donde más conviene pensar: lo que sigue es cumplirlo.

**2c. Qué ya está dibujado.** Mira la hoja y elige por número:

```bash
npm run directo -- --proyecto=<id> --paso=inventario
npm run directo -- --proyecto=<id> --paso=inventario --usar=3,7,12
```

La segunda copia y deja sus `import` arriba de `escenas.js`; `montar` los conserva y se usan en `cosas` con `js`; o pídela por su nombre en `planos.json`, sin `--usar`. Lugares, casa, muebles, aparatos y celular ya están en `ORDENES.md`: para eso no hace falta inventario. Lo no nombrado va en `directo.json`: `"necesita": ["cama", "-casa"]` (`-` quita). Algo suelto: `--paso=piezas --buscar=cama`. Construye **solo** lo que falte. Antes, `--paso=lecciones --sobre=tela,mano`; parte de la pieza más parecida por su foto. Hazla **rápido**, sin pulirla: el motor la remata y la disimula. Va en `proyectos/<id>/utileria/<tema>.js` (no `banco*`, `escena`, `planos` ni `montaje`):

```js
import * as T from 'three';
import { mesh, mat, lathe, rr, cvt, glow } from '../motor/web/formas.js'; // también @libreria/piezas3d/index.js · plantas, animales, lugares y efectos: están en el inventario
/** Mesa plegable de feria, con mantel a rayas. */
export function crearMesaFeria({ mantel = '#d8443a' } = {}) { const g = new T.Group(); /* ... */ return g; } // o { grupo, ... }
```

Pruébala: `--paso=banco --esperar-cola` avisa de lo que flota, se hunde o no se ve; corrige lo peor (una vuelta). Sale bien sin argumentos, en metros y apoyada en y = 0; el comentario de encima la describe (`familia: mesa`). `escenas.js` solo lleva montaje y planos, y la importa de `'../../utileria/<tema>.js'`.

**3. Voz.** `npm run directo -- --proyecto=<id> --paso=voz` en segundo plano. Mientras, escribe las escenas.

**4. Escenas por órdenes.** Lee `.agents/skills/vc-directo/ORDENES.md` y escribe `proyectos/<id>/planos.json`: un plano por cada uno del storyboard, en el mismo orden, con **solo** lo que él no dice: sitio, cara, objetos y la orden que cumple cada acción. No repitas `en`, `cuenta`, `causa`, `con` ni `camara`: salen de él. `--paso=montar` dice de una vez todo lo que falla y escribe `motor/escenas.js` e `historia.json`. Escríbelo entero en un solo mensaje. Lo que las órdenes no cubran va en el `js` de **ese** plano, con lo que sigue en esta página. Solo un video 2D entero, o de los dos de medio cuerpo, se programa a mano (`escenas.js` e `historia.json`; ejemplo: `proyectos/directo_ensayo_jarra/`).

**Para no gastar de más:** cada mensaje relee todo el chat. Junta en uno lo que no dependa entre sí, corrige todos los avisos de una vez, pide todas las fotos juntas y abre la hoja y solo las dudosas. Una medida sana: menos de 90 llamadas.

Solo si un plano necesita `js`, abre `.agents/skills/vc-directo/CODIGO.md` por su sección (`grep -n '^\*\*\|^- \*\*' .agents/skills/vc-directo/CODIGO.md`): física, líquidos, telas, manos que agarran, plano secuencia, materiales, dibujo 2D y los dos de medio cuerpo.

Un chiste sin sonido por video. Nada tapa la cara ni los subtítulos.

**4b. Bocetos.** Con `planos.json` montado sin avisos, corre `--paso=bocetos` (hasta 8 fotos). Abre la hoja, enséñasela al dueño **sin esperar respuesta**, corrige lo que no se reconozca o quede vacío en una sola vuelta.

**5. Control y fotos.** Tras corregir, `--paso=revisar --planos=3,7` mira solo esos planos; la revisión entera la hace el paso 6. `--paso=revisar` lista lo que no se ve, cortes de cabeza, texto en la cara, contactos, cruces, física y congelados. Cabeza cortada adrede: `"cara": false`. Separa `[graves]` y `[leves]`: **con un grave pendiente, o si cambiaste algo sin volver a revisar, `--paso=video` no arranca.** Corrige los leves fáciles. Si tras dos vueltas queda uno, enséñaselo al dueño; no entregues otro viejo. Solo si él lo acepta: `--con-graves --confirmado-en-chat`. Después, `--paso=fotos`.

**6. Video.** `--paso=video --revisar --donde-haya` revisa y, sin graves, dibuja en la misma orden: cada espera de más de 5 minutos obliga a releer todo tu chat. Dibuja lo que cambió (`--todo`; `--planos=3,7`) y deja las hojas en `salida/<id>/hojas/`.

**7. Ojos nuevos.** Lanza **un** agente (`general-purpose`, `sonnet`) con las rutas completas: «Sigue `proyectos/<id>/motor/revisor.md` con las hojas de `salida/<id>/hojas/`». Corrige en **una sola ronda** lo real (lo que se vea roto o no se entienda, siempre: también es grave), repite `revisar` y `video`, y mira solo `cambios_*.jpg`.

**8. Guardar y entregar.** `--paso=guardar --esperar-cola` en segundo plano suma tus piezas; arregla las que no entren. Envía `salida/<id>/<id>.mp4` y lo de `--paso=medir`, en tres líneas: duración, peor defecto y qué no comprobaste (el audio, si no lo oíste). Si el dueño lo aprueba en el chat: `--paso=aprobar --confirmado-en-chat`. Si te dice que una pieza está mal: `--paso=marcar --pieza=<video>/<archivo>#<nombre> --motivo="..."`. Corrección suya que sirva a otro video: `--paso=leccion --dice="<sus palabras>" --regla="<una frase>" --temas=tela,mano --foto=salida/<id>/<id>.mp4@<segundo>`; ya corregida, `--numero=<n> --bien=<igual>`. No se publica en redes; antes de publicar, el dueño sigue `vc-aprender`.

## Qué no hace este modo
Ni `cerrar` ni compuertas. El guion lo corrigen el programa y tú: en legal, salud o dinero, di que nadie más lo leyó.
