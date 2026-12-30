---
name: vc-direccion
description: Dirección creativa de VIDEOCODE antes de animar. Convierte cada frase del guion en una imagen que la sostiene y la expande (metáfora maestra, diccionario de representaciones, storyboard por palabra) y fija el ritmo (ni tan rápido que no se entienda ni tan lento que aburra). Úsala siempre antes de vc-laboratorio2d (y del 3D), cuando un video "se ve bien pero no cuenta" o cuando el usuario pida más imaginación, metáforas o mejor ritmo.
---

# Dirección creativa (antes de tocar escenas.json)

**Antes:** el dueño ya eligió el estilo (`vc-estilo`); dirige para ese, sin cambiarlo. Si la historia pide otro, dilo y que se le pregunte de nuevo.

El motor ya resuelve cámara, colocación y continuidad. Lo que **nadie más hace** es decidir **qué imagen cuenta cada frase**. Esa es tu tarea. Una buena dirección consigue que el video se entienda **sin audio**, y que con audio cada palabra importante tenga su imagen.

Entregables: `proyectos/<id>/direccion.md` (enfoque, alternativas y crítica), `proyectos/<id>/storyboard.md` (lo que aprueba el dueño) y después `escenas.json` con `vc-laboratorio2d`.

## Regla 0: lo concreto antes que el estilo

La imagen sale de **lo que la frase dice, en la escena real que el espectador ya conoce**: su app del banco, su estado de cuenta, sus billetes, su cara envejeciendo. Una referencia (Stupy Doo u otra) sirve para el **acabado** (paleta, continuidad, ritmo), **nunca como vocabulario**. Si una idea termina en puntos abstractos, una lupa decorativa o tres símbolos a la vez, la elección está mal.

**Excepción: el dueño pide replicar un video.** Entonces la referencia sí manda en planos, materiales y luz. Abre de 6 a 10 de sus fotogramas a tamaño completo, y en `direccion.md` escribe `## Qué hace bien la referencia`: por cada plano, el segundo, el ángulo, el fondo, cómo son los materiales y cómo se tocan los objetos. En el storyboard, cada fila dice qué segundo de la referencia sigue o por qué se aparta. Si el video dura mucho más que la referencia, propón planos nuevos con su mismo nivel; no repitas los mismos tres.

**Compuerta:** antes de escribir `escenas.json`, el dueño aprueba `proyectos/<id>/storyboard.md`, una tabla `| Beat | Frase | Qué se ve | Por qué explica | Piezas |`. La frase va entre comillas y con las palabras tal como se dicen (números en letra). **Piezas** lista entre comillas invertidas los nombres de `escenas.json` que deben actuar y leerse en esa frase (`app.minimo`, `billetes`, `banco`). Sin aprobación no se construye.

**Jueces de dirección** (miden lo que ve el espectador, no el estilo):
- `npm run juez:direccion -- --proyecto=<id>` (compuerta, 0 tokens): lo que la voz nombra está en cuadro y se lee (≥ 28 px, sin apagar; lo que viaja se mide pieza por pieza: cada pieza en vuelo ≥ 60 px); el dinero y los porcentajes dichos aparecen en pantalla; la cámara no pasa 1.300 px/s ni 1,3 de zoom por segundo; y cada fila del storyboard ocurre en su frase con sus piezas legibles. Apagar o achicar un texto para "pasar" otra compuerta hace fallar este juez.
- `npm run juez:sin-audio -- --proyecto=<id>` (informe, gasta tokens): un modelo de visión distinto mira los fotogramas sin audio ni subtítulos, dice qué entiende y se compara con el guion frase por frase. Muestra al dueño las frases con 0 o 1.

## Aquí se gasta el esfuerzo

Lo mecánico ya lo hace `npm run cerrar`. Lo que ahorra se invierte en tres trabajos que quedan escritos en `direccion.md`. `npm run cerrar` se detiene si faltan: comprueba que se hicieron, pero solo el dueño juzga si son buenos.

**1. `## Enfoque propio`** (antes del storyboard). Lee el `storyboard.md` o la hoja de fotogramas de los 2 o 3 últimos videos y escribe:
- El id de al menos uno y **en qué se diferencia este**: punto de vista, tipo de plano, qué lleva la historia (una cara, una mano, un objeto, un lugar). Cambiar colores o textos no cuenta.
- **Qué se siente** en el gancho, el giro y el cierre, y **qué plano lo cuenta**: primer plano de la cara, detalle de las manos, toma lejana con el cuerpo entero, algo que acecha al fondo.
- **Fotografía** (`foto`, igual en todos los modos): una de `hogar intriga clinica epoca dinero campo taller revelacion` para el video y otra solo en el giro o el cierre. En Pesado y 2D ya viene elegida en `proyecto.json`: compruébala y cámbiala solo si no encaja.
- **Piezas nuevas:** al menos una propia de este video. Decide primero la imagen y después mira si la librería la tiene; nunca al revés. Si no existe, descríbela para que el dueño la apruebe junto al storyboard. La construye un modelo fuerte en `libreria/`; `npm run regresion:visual`, solo si el hook de commit la pide.

- **Personajes:** personas de cualquier edad, perros, gatos y pájaros ya existen como fichas (`vc-personajes`). Elige quién protagoniza este video y qué siente; no propongas dibujarlos desde cero.
- **Escenarios:** calles, barrios, parques, playa, interiores, cielos y clima ya existen como fichas (`vc-escenarios`). Elige lugar, hora y clima según la emoción de cada plano y no repitas los del video anterior.

**2. `## Alternativas`** para las 3 a 5 frases clave (siempre gancho, giro y cierre). Son ideas **distintas de verdad**, no la misma con otro objeto. Descarta la primera que se te ocurra salvo que gane con un motivo concreto.

```markdown
| Frase | Idea A | Idea B | Idea C | Elegida y por qué |
|---|---|---|---|---|
| "te descontó el dinero" | el saldo baja en la pantalla | su cara pasa de calma a pánico | los billetes vistos desde dentro | B: se siente antes de entenderse |
```

**3. `## Crítica visual`** con las escenas hechas y **antes** de enseñar los styleframes. Abre al menos un fotograma por beat **a tamaño completo** (`salida/<id>/_ver_beats_tmp/`), no solo la hoja `ver_beats.png`: en ella cada cuadro mide unos 216 px y los defectos no se ven. Mira como espectador, no como auditor: lo primero es si cada cosa **se reconoce sin leer el rótulo**; márgenes y solapes van después. Busca zonas vacías, planos iguales seguidos, emoción que no se ve e imágenes que solo repiten el texto. Corrige y anota mínimo 3. Un puntaje alto no cuenta como argumento: hubo escenas con más de 90 y un tercio del cuadro vacío.

```markdown
| Fotograma | Qué está flojo | Qué cambié |
|---|---|---|
| beat 3, 50 % | la persona es diminuta y no se le ve el enojo | la cámara entra a la cara en «enojados» |
```

## Método (en orden)

1. **Metáfora maestra (1 línea).** Busca un solo mundo que contenga todo el video. Ejemplo: "la deuda son monedas que el banco se come mes a mes". Todos los beats viven ahí, y lo que nace en el beat 1 se transforma después; no se reemplaza.
2. **Desarma cada frase.** Por cada beat escribe cuatro cosas:
   - **Se ve:** los sustantivos (objetos, personas, lugares).
   - **Pasa:** los verbos (qué cambia).
   - **Se mide:** las cifras (cómo se cuentan: puntos, barra, contador, calendario).
   - **Se siente:** la emoción (alivio, trampa, sorpresa, alarma, solución).
3. **Elige la representación** de cada cosa con el diccionario de abajo. Una idea abstracta **siempre** se vuelve concreta: "tiempo" no es un texto que diga "tiempo", es un calendario que pierde hojas.
4. **Storyboard por palabra.** Por beat, una tabla `palabra → qué pasa`, con 3 a 6 filas. La primera fila nace del final del beat anterior.
5. **Pasa la partitura:** `npm run partitura -- --proyecto=<id>`. No debe haber huecos ni atascos.

## Diccionario de representaciones

| Idea que se dice | Representación (actores · verbos) |
|---|---|
| cualquier cosa que pasa en una app (pagar, saldo, fecha, transferir) | `pantalla` con `filas` · `tocar` el botón · `cambiar` el dato · `mostrar` una fila nueva |
| un papel con cifras (estado de cuenta, recibo, contrato, receta) | `documento` con `filas` tipo `linea` · `subrayar` la línea que se nombra |
| mandar, compartir, avisar a alguien | `pantalla` de chat con filas `mensaje` / `video` ocultas · `mostrar` |
| dinero concreto que se paga o se reparte | `puntos` con `figura: billete` · `viajar` a quien se lo queda |
| cuánto pagaste en total, comparar montos | `barra` con `figura: billetes` (montones) |
| pasan los años para una persona | `persona` con `valor` (edad) y `hasta` · `accionar` (envejece) |
| dinero, deuda, saldo | `puntos` (cada punto = $N) · `sumar` / `restar` · o `cifra` que `contar` |
| interés, comisión, "se lo come el banco" | puntos que `viajar` al `banco` · el banco `crecer` |
| "casi todo", proporción | `puntos` y `marcar` la parte · la cámara entra al detalle |
| tiempo largo, años, meses | `linea_tiempo` que se `dibujar` · `calendario` que `accionar` (arranca hojas) · `reloj_arena` |
| esperar, plazo, "tarda" | `reloj_arena` `accionar` · `cronometro` |
| comparar, decidir, "o" | `balanza` que `accionar` (se inclina) · dos `barra` · `en_lugar_de` |
| flujo, "va a", "se va para" | `conectar` A → B con `texto` · `viajar` |
| trampa, atado, "no puedes salir" | `cadena` que `accionar` (se tensa) · `candado` |
| oculto, letra pequeña, "nadie sabe" | `lupa` que `accionar` sobre el objeto · `etiqueta` que aparece debajo |
| ahorrar, guardar | `alcancia` que `accionar` (entra una moneda) |
| una persona, tu familia, "tú" | `persona` (con `texto`) · `accionar` = se preocupa |
| alarma, error, golpe | `sacudir` · `tachar` · acento naranja |
| algo engorda o crece | `crecer` · `sumar` puntos |
| algo pierde valor o se reduce | `encoger` · `restar` · barra que `contar` hacia abajo |
| solución, acción a tomar | `deslizador` con `valor` · acento verde · `tachar` el problema |
| cierre o resumen | `alejar` la cámara: se ve el mundo entero que se construyó |

El diccionario es un **punto de partida, no un menú**: si todas tus imágenes salen de aquí, el video será igual a los demás. Si una idea **no cabe**, descríbela en "Piezas nuevas" de `direccion.md`. No la fuerces con texto.

## Ritmo (lo que más se nota)

- **Una acción cada 1 a 2,5 s.** Más lento aburre. La compuerta rechaza huecos de más de 2,6 s.
- **Nunca 3 movimientos de cámara en menos de 1 s** (aparecer, transformar, viajar, conectar). La partitura los marca como atasco.
- **Después de una cifra clave, un respiro:** `contar`, luego `resaltar` 1 s después, y la siguiente idea entra en otra palabra.
- **Alterna escalas:** detalle (puntos, una parte del objeto) ↔ contexto (relación entre dos actores). Dos detalles seguidos cansan; dos contextos seguidos se ven vacíos.
- **Varía los verbos:** no repitas el mismo verbo tres veces seguidas.
- El motor limita la velocidad de la cámara y deja tiempo de lectura. Tú pon las acciones en palabras distintas.

## Prueba de calidad (antes de mostrar styleframes)

1. Sin audio, ¿se entiende la idea de cada beat mirando solo la imagen?
2. ¿Cada cifra que se dice tiene su imagen en el segundo en que se dice?
3. ¿La metáfora maestra se mantiene de principio a fin?
4. ¿Hay al menos una "sorpresa visual" (una transformación inesperada) cada 2 beats?
5. ¿La partitura queda sin huecos ni atascos?
6. ¿`juez:direccion` en verde y, si hay clave, `juez:sin-audio` sin frases en 0?

## Errores frecuentes (aprendidos)

Solo fallos de los jueces repetidos en 3 o más proyectos; máximo 8; se retiran solos cuando dejan de aparecer.

<!-- aprendido:inicio (lo escribe npm run aprender:direccion; no editar a mano) -->
_(ninguno todavía: aparecen aquí solo fallos repetidos en 3 o más proyectos)_
<!-- aprendido:fin -->
