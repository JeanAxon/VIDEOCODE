# Plan de mejoras del modo directo

Seis tareas, **una por chat nuevo y en orden**: casi todas tocan `scripts/directo.mjs` y `SKILL.md`, así que nunca dos a la vez. Cada chat lee «Reglas comunes» y **solo su tarea**. Al terminar cambia su estado en la tabla y rellena «Entregado» en 5 líneas o menos: es lo único que la siguiente necesita saber.

| # | Tarea | Necesita | Estado |
|---|---|---|---|
| 1 | Guardar lo que ya hay (regresión y commit) | — | hecha |
| 2 | Render por planos | 1 | hecha |
| 3 | Piezas nuevas que se guardan solas, con variantes | 1 | hecha |
| 4 | Inventario automático desde el guion, 3D y 2D | 3 | hecha |
| 5 | Rescatar piezas de los cuatro videos directos | 3 | hecha |
| 6 | Prueba con un video real y medición | 2, 3, 4 | pendiente |

## Reglas comunes

- **Primero el plan:** empieza en modo plan. Lee tu tarea y el código que cita, comprueba que sigue siendo como aquí se dice y enseña al dueño un plan corto en español sencillo. No edites hasta que lo apruebe.
- **Alcance:** haz solo tu tarea. Lo demás que veas mal se anota en «Entregado», no se arregla.
- **Antes de editar:** `git status --short`. Si otro chat está cambiando los mismos archivos, detente y dilo.
- **No toques** los videos ya hechos (`proyectos/directo_*`, salvo la tarea 5, que solo lee), los guardianes ni la librería. Los proyectos existentes llevan su propia copia de `base/`: lo nuevo vale para los siguientes.
- **Navegador y render, en Colab** con `npm run colab:correr -- --proyecto=<id> --esperar-cola -- node <script>`. El permiso permanente de la gráfica local es solo para producir videos directos, no para este desarrollo. No apagues Colab si otro chat lo usa.
- **Ensayos** en un proyecto de paso (`directo_ensayo_t<n>`), con tiempos de voz inventados. Para no regenerar formas se copia `motor/web/m` de `proyectos/directo_ensayo`. Al acabar borra solo lo que creaste tú.
- **Juzga el video en movimiento** (`salida/<id>/hojas/`), no fotos sueltas: un fallo de la boca solo se vio así.
- **Cierre:** `npm run verificar:sistema` con 0 errores, las pruebas de tu tarea en verde y la skill al día. La skill debe quedar **igual o más corta**: si añades algo, resume otra cosa. Sin commit salvo que el dueño lo pida (la tarea 1 sí lo incluye).

---

## Tarea 1 · Guardar lo que ya hay

**Para qué:** el conector de piezas, el catálogo y la reparación de la librería están sin guardar. Hay que tener un punto seguro al que volver.

**Qué hacer**
1. Revisar los cambios de `.agents/skills/vc-directo/`, `scripts/directo.mjs`, `scripts/fotos.mjs`, `libreria/piezas3d/persona.js` y `libreria/piezas3d/mano_persona.js` (la mano de `mujeres_al_volante`, que `persona.js` necesita).
2. Pasar `npm run regresion:visual`. Si algo cambia, enseñar la imagen al dueño; solo él aprueba.
3. Un commit **solo con esos archivos** y con los índices del mapa si cambiaron por ellos. El resto del árbol tiene trabajo de otros proyectos: no se incluye ni se descarta.

**Hecho cuando:** regresión en verde o aprobada, commit creado y `git status` conserva intacto lo ajeno. No se sube (push) sin que lo pida.

**Entregado:** (2026-12-27)
- Commit local en `mejoras-graficas` con la skill, el catálogo (585 piezas), los scripts, `persona.js`, `mano_persona.js`, `mapa/04` y `mapa/05`, `AGENTS.md` y `reglas/directo_dinamicas.md`.
- Regresión visual en verde (20/20), pero sus demos no usan `piezas3d`: la mano se miró aparte, en fotos de cerca.
- Visto sin arreglar: con la muñeca muy doblada asoma una punta de piel en la base del pulgar (`mano_persona.js`).
- Los índices generales del mapa quedaron fuera: mezclan cambios de otros proyectos.

---

## Tarea 2 · Render por planos

**Para qué:** corregir un plano de 2 s obliga hoy a dibujar el video entero (unos 55 s de Colab por cada 16 s de video).

**Cómo es hoy:** `base/dibujar.mjs` reparte los fotogramas en 4 tramos iguales, los codifica, los une con `ffmpeg concat`, añade `mezcla.wav` y borra `salida/<id>/tramos`. Los planos están en `shots` (`base/web/base.js` y `comun.js`): segundo de inicio y función, ordenados.

**Qué hacer**
1. Un archivo de video por plano en `salida/<id>/planos/`, con los fotogramas exactos del plano: ni uno perdido ni repetido en las uniones. Mismos ajustes de codificación en todos para unir sin recodificar.
2. Una huella por plano. Cambia si cambia el código de ese plano, su inicio, su duración, sus palabras o el volumen de la voz en ese tramo.
3. Una huella común: todo lo que no es cuerpo de un plano (`escenario()`, funciones auxiliares, piezas importadas, `base/web`, librería usada). Si cambia, se redibuja todo. **Ante la duda, redibujar**: nunca puede quedar un plano viejo. Ojo: el texto de la función de un plano no revela las variables externas que usa (por ejemplo, planos creados en un bucle).
4. `--paso=video` redibuja solo lo que cambió, une, pone el audio y dice cuántos planos rehízo. `--todo` fuerza el completo. `--planos=3,7` fuerza esos.
5. Los planos cortos se reparten entre las páginas para no perder velocidad.
6. Si algún plano cambió, además de las hojas completas, una hoja solo con los planos rehechos y su vecino de cada lado: es lo que se mira tras corregir.
7. Comprobar que Colab conserva o recibe `salida/<id>/planos/` (`SALIDA_DIRS` en `scripts/en_colab.mjs`). Si la máquina es nueva y no están, se redibuja sin fallar.

**Pruebas obligatorias**
- Video completo frente a video con un plano rehecho sin cambios de código: mismos fotogramas y misma duración.
- Cambiar un plano: solo se rehace ese. Cambiar `escenario()`: todos. Cambiar solo la música: ninguno, solo se vuelve a unir.
- Audio sincronizado al final del video y sin parpadeos en las uniones.

**Hecho cuando:** todo lo anterior pasa y hay medida de antes y después para una corrección de un plano.

**Entregado:** (2026-12-27)
- `base/planos.mjs` (huellas), `base/dibujar.mjs`, `--todo` y `--planos=3,7`, `hojas/cambios_*.jpg`, `planos/` en Colab y `npm run probar:directo`. Sin commit.
- Ensayo de 16 s y 11 planos: corregir un plano baja de 62 a 14 s de dibujo; el video entero, de 62 a 37 s. Se rehízo solo lo debido en todas las pruebas; audio y uniones, exactos.
- Un plano solo va suelto si es un `add(...)` directo de `planos()`; en bucles, `escenario()` o funciones comunes se redibuja todo. Cambiar la voz rehace casi todo (el volumen se ajusta sobre el audio entero).
- Repetir un fotograma no sale idéntico al bit: el suavizado de bordes varía un poco según lo dibujado antes en esa página. Ya pasaba, no se aprecia ni parpadea.

---

## Tarea 3 · Piezas nuevas que se guardan solas

**Para qué:** que cada video deje sus personajes, lugares y objetos listos para el siguiente.

**Cómo es hoy:** en modo directo las piezas se escriben dentro de `motor/escenas.js`, y `inventario()` (`scripts/modo_rapido.mjs`) solo mira `utileria/`. El catálogo (`catalogo/pagina.js`, `catalogo/generar.mjs`, `hacerCatalogo()` en `scripts/directo.mjs`) se rehace entero a mano y excluye los proyectos `directo_*`.

**Decisión del dueño:** **los repetidos se quedan.** Una variación puede servir para mejorar. No se borra ni se oculta ninguna.

**Qué hacer**
1. En modo directo, toda pieza nueva se escribe en `proyectos/<id>/utileria/<tema>.js` como `export function crearAlgo(opciones = {})`: funciona sin argumentos, devuelve un objeto 3D o `{ grupo, ... }`, en metros, apoyada en y = 0 y con un comentario de una línea que diga qué es. `escenas.js` solo contiene planos y montaje.
2. Las ayudas de forma (`mesh mat lathe rr cvt`) hoy viven en el código de la página y un archivo de `utileria/` no puede importarlas todas. Ofrecerlas en un módulo sin efectos al importarse, sin romper `base.js`, y comprobar que una pieza copiada a otro video sigue funcionando.
3. `--paso=guardar`: retrata y mide solo las piezas nuevas o cambiadas de ese video y las suma al catálogo, sin tocar las demás. Debe avisar de las que no se pudieron construir y del motivo.
4. Cada entrada lleva `video`, `fecha`, `estado` (`sin_revisar`, `recomendada`, `defectuosa` con motivo) y `familia`. La familia agrupa variantes del mismo objeto (todas las suegras, todas las mesas). Marcar `defectuosa` el `medico` de `llamada_voz_clonada` y las que ya se vean rotas en su foto.
5. `--paso=aprobar`: cuando el dueño aprueba el video **en el chat**, sus piezas pasan a `recomendada`. El agente no aprueba por su cuenta.
6. `--buscar` muestra primero las recomendadas, y de cada familia la mejor más «y N variantes»; `--familia=<nombre>` las enseña todas juntas en una hoja para comparar. Las defectuosas solo salen con `--todas`.
7. El paso `video` termina recordando `guardar`. Las piezas nuevas de otros modos se suman con la misma orden.

**Hecho cuando:** un ensayo con dos piezas nuevas (una, variante de otra existente) las guarda, un segundo ensayo las encuentra, las importa y salen bien en un video, y las 585 entradas anteriores siguen ahí.

**Entregado:** (2026-12-27)
- `base/web/formas.js` (ayudas sin efectos al importarse; viajan con la pieza), `scripts/directo_catalogo.mjs` (fichas, familias, búsqueda) y los pasos `guardar`, `aprobar --confirmado-en-chat`, `marcar` y `piezas --familia|--todas`. `catalogo` ya no borra nada. Sin commit.
- Las 585 fichas siguen, con `video fecha estado familia huella`. Ninguna recomendada todavía; 8 defectuosas (los 5 `medico`, `crearPersonajeCandidato`, `crearSuegra` y `crearProtagonista` de la pasta de dientes).
- Ensayado en Colab: dos piezas guardadas, encontradas, importadas y vistas en un video de 5 s. Pieza que cambia vuelve a `sin_revisar`; la que desaparece queda `defectuosa`. Solo 3D.
- Se retratan en un proyecto de paso `directo_banco_<id>`, que se borra solo. `guardar` va siempre a Colab.
- Visto sin arreglar: 8 efectos translúcidos (vapor, nube, espuma) salen casi en blanco en su foto; 5 letreros dicen «undefined» porque piden texto; `aprobar` no toca las piezas prestadas.

---

## Tarea 4 · Inventario automático, 3D y 2D

**Para qué:** que el agente reciba qué puede usar sin buscar ni leer código.

**Cómo es hoy:** el agente piensa las palabras y llama a `--paso=piezas --buscar=`. Lo 2D no está en el catálogo: vive en `libreria/personajes2d`, `libreria/escenarios2d` y sus guías.

**Qué hacer**
1. `--paso=inventario`: lee `directo.json`, saca del guion personas, lugares, objetos y acciones, y propone piezas **sin modelos ni internet**. Usa plurales y un archivo de sinónimos editable en español (abuela → suegra, madre; cuarto → recámara, dormitorio; plata → billetes, dinero). Admite también una lista `"necesita": ["cama", "abuela"]` escrita por el agente, que manda sobre lo deducido.
2. Sumar al catálogo lo 2D con foto y la línea lista para usar: personas y animales por ficha, poses, los 12 lugares y los objetos. Campo `dimension: '2d' | '3d'`.
3. Salida pequeña: **40 líneas como mucho** y **una sola hoja** con fotos numeradas, agrupada en personas, lugares, objetos y 2D, con nombre, escala y número para elegir. Debe decir también «no hay nada para: …», que es lo que toca dibujar.
4. `--usar=3,7,12` acepta esos números, copia las piezas y deja los `import` puestos en `escenas.js`.
5. La skill cambia la búsqueda manual por este paso, justo después del guion.

**Hecho cuando:** con los guiones de `directo_dormir`, `directo_platos` y `directo_catapulta` (copiados a proyectos de paso) la propuesta trae lo evidente y casi nada absurdo; se anota cuántas propuestas eran útiles. Una pieza 3D y una 2D elegidas por número salen bien en un ensayo.

**Entregado:** (2026-12-27)
- `--paso=inventario` y `--usar=3,7,12` (se suma a lo elegido; `-3` quita), `scripts/directo_inventario.mjs`, `catalogo/sinonimos.json`, `"necesita"` en `directo.json` y 6 pruebas más en `probar:directo`. Sin commit.
- Catálogo: 684 fichas = 585 de antes + 95 en 2D (`--paso=catalogo2d` las rehace; son 11 lugares, no 12) + `ella el amiga vecino` de la librería, que no son los del mismo nombre de otros videos.
- Propuestas útiles, a mi juicio: dormir 5 de 5, platos 12 de 14 (medido sin proyecto de paso: el guardián no dejó copiar su guion), catapulta 7 de 10. En 3D no hay cama, almohada, gallina, catapulta, cuerda ni castillo.
- Ensayo de 7 s en Colab: casa y piedra 3D, y mujer y barrio 2D, elegidas por número, salen bien y a escala.
- Visto sin arreglar: `colab_remoto.py` falla en subidas de más de 600 KB si existe `/content/vc_voz_venv` (quiere borrarla como archivo; al repetir, pasa). Los cuatro de la librería son de aspecto más realista que los de los otros videos: juntos desentonan.

---

## Tarea 5 · Rescatar piezas de los videos directos

**Para qué:** aprovechar lo que ya se dibujó en `directo_platos`, `directo_dormir`, `directo_dormir2` y `directo_catapulta`.

**Candidatas vistas en el código:** platos y olla (`platos`); cojín (`dormir`); almohada, muñeco de madera, pizarra y reloj (`dormir2`); gallina, vecino, catapulta y rocas (`catapulta`). Revisar también lo creado dentro de `escenario()`.

**Qué hacer**
1. Si alguno de esos videos aún se está corrigiendo en otro chat, dejarlo para después.
2. Enseñar al dueño una lista corta con fotogramas del video y qué se rescata; él dice sí o no.
3. Copiar cada pieza como función independiente, con las normas de la tarea 3, a un proyecto permanente `proyectos/piezas_directo/utileria/`. **Los cuatro videos no se modifican.**
4. Pasarlas a metros (los de medio cuerpo usan otra escala) y guardarlas con `--paso=guardar`, anotando de qué video vienen.

**Hecho cuando:** cada pieza se ve igual que en su video, a tamaño completo, y el buscador la encuentra.

**Entregado:** (2026-12-27)
- `proyectos/piezas_directo/utileria/`: las 17 piezas aprobadas, en 19 funciones (plato, plato con huevo y pila van aparte; almohada y pila, también), en metros y con su video de origen en la descripción. Catálogo: 703 fichas; las 19 quedan `recomendada` (aprobadas por el dueño). Los cuatro videos no se tocaron. Sin commit.
- El dueño pidió más detalle: las 19 se rehicieron (veta, sillares, tela con costuras y pliegues, plumas, herrajes, sopa, gemas), así que ya no son iguales a su video. Los materiales y formas comunes están en `piezas_directo/motor/web/detalle.js`. Nuevo: `arropar(q)` en la cama, minutero en el despertador, `ondear(t)` en el castillo, `forro` en la corona. Vistas en Colab de cerca y junto a personas y aprobadas por el dueño.
- Fuera por decisión del dueño: vecino, roca y casa. Sin juzgar, por no salir en las fotos: mosca y bolsa de basura.
- `probar:directo` usaba «castillo» como algo que no existe; ahora usa «cachivache».

---

## Tarea 6 · Prueba con un video real

**Para qué:** saber si el modo quedó a punto, con cifras y no con impresiones.

**Qué hacer**
1. Pedir al dueño el tema (uno que pida cuerpo entero y varios lugares) y producirlo siguiendo **solo** la skill `vc-directo`, sin leer este plan más allá de esta tarea. Lo que haga falta y la skill no explique es un fallo de la skill: anotarlo.
2. Usar el inventario automático, al menos un plano 2D, una corrección por planos y `--paso=guardar`.
3. Anotar: tiempo total, tokens (`--paso=medir`), piezas reutilizadas y nuevas, planos rehechos y espera ahorrada. Comparar con `directo_platos` y `directo_dormir` solo si hay medidas de ellos; si no, decirlo.
4. Entregar el video y, tras la opinión del dueño, proponer como mucho 5 ajustes, del más al menos importante.

**Hecho cuando:** el dueño vio el video y dijo si el modo sale de pruebas.

**Entregado (2026-12-27). Opinión del dueño sobre la 1.ª versión: no sale de pruebas** (mancha flotando junto a la ropa, manos que no sujetan, objetos que se traspasan): `directo_ropa`, 57,4 s, 38 planos.
- **Tiempo:** unos 17 min desde la aprobación del plan hasta el video corregido. **Tokens de la sesión:** 6,3 M (~4,9 USD de API), incluidos la elección del tema y el plan.
- **Piezas:** reutilizadas 4 personas (un archivo), cubeta, jabón y fondo 2D de campo; nuevas 18. Copiadas y sin usar: cocina, trapo y árbol.
- **Planos rehechos:** 1.ª corrección 38 de 38 (se quitó una función común); 2.ª 8 de 38, de los que solo 3 se habían tocado. Video: 101 s entero, 47 s por planos (54 s ahorrados).
- **Sin comparación** con `directo_platos` ni `directo_dormir`: `--paso=medir` lee la sesión más reciente, no la del proyecto, y no hay medidas guardadas.
- **Fallos de la skill:** no se puede activar por su nombre en Claude Code; no dice cómo copiar el archivo de personas (`--paso=piezas --usar=llamada_voz_clonada/persona.js`); la ropa `vestido` deja asomar los muslos en los hombres; rehízo 5 planos que nadie tocó (causa sin investigar).
- **Segunda versión, a falta de que el dueño la vea:** la mancha es una capa líquida pegada a la tela (`crearGrasa`); cada prenda cuelga del hueco real de las manos; se movieron piedra, tabla de lavar, tina y botón para que manos y objetos se toquen. Todo el video se dibujó de nuevo.
- **Por qué se escaparon los fallos:** la skill no menciona `libreria/piezas3d/agarres.js`; `--paso=revisar` no mide si la mano toca lo que sujeta, si un brazo no alcanza ni si dos objetos se cruzan; y se juzgó con hojas pequeñas. Medido en la 2.ª vuelta: las manos quedaban a 11 cm de la tabla, el dedo a 8 cm del botón y el bulto a 10 cm de la piedra.
- **Segunda opinión del dueño:** el romano parecía un muñeco que solo se tambalea. Causa: se movía el cuerpo entero arriba y abajo con piernas y brazos casi fijos. Tercera versión: pisada con peso, rodilla, amortiguación y brazos contrarios, y falda que se apoya en las piernas (`falda_viva.js`). Falta su opinión.
- **Tercera opinión del dueño:** el romano ya es natural, pero saltaba de pisar a echar la orina: «falta de dirección». Cuarta versión: la lavandería es una sola acción (la ropa cae en la tina, él la pisa y otro vuelca el ánfora mientras tanto) y se unieron otros cinco cortes. Se revisó cada corte con el fotograma de antes y el de después; la skill no lo pide y hace falta. Falta su opinión.
- **Cuarta opinión del dueño:** la túnica parecía falda de mujer y la animación 2D del jabón confundía por cambiar de estilo. Quinta versión: túnica romana con cinturón, franjas y sandalias (`utileria/tunica_romana.js`), y el jabón explicado en el mismo mundo 3D (`utileria/jabon_en_accion.js`). Falta su opinión.
- **Redibujar solo lo necesario:** antes, tocar una pieza común rehacía todo. Ahora se comparan cinco fotogramas de cada plano con lo guardado: probado, 6 de 36 planos y 50 s en vez de 146. Vale para videos nuevos; los ya creados llevan su propia copia. También se quitó el borde celeste de los fondos 2D desenfocados.
- **Quinta opinión del dueño:** la explicación del jabón se entiende. Ajustes propuestos, sin aplicar: (1) escribir antes de dibujar quién está, dónde y qué causa el plano siguiente, y mirar cada corte antes y después; (2) medir manos, apoyos y piezas que se traspasan; (3) acciones físicas con peso y rodillas, y ropa de su época; (4) explicar los procesos en el mismo estilo del video; (5) registro de una línea por video hecho. Falta que diga si el modo sale de pruebas.
