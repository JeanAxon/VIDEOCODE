# Plan de calidad del modo directo (segunda etapa)

Sigue a `PLAN_MEJORAS.md` (tareas 1 a 6, herramientas). Sale de mirar `directo_ropa` a un fotograma por segundo, en su versión de las 03:49 del 2026-12-27. Ese video se siguió corrigiendo después: antes de arreglar un segundo citado aquí, comprueba que el fallo sigue.

**Una tarea por chat nuevo y en orden.** Cada chat lee «Reglas comunes», **solo su tarea** y lo «Entregado» de las anteriores de este archivo. Al terminar cambia su estado y rellena «Entregado» en 5 líneas o menos.

| # | Tarea | Necesita | Estado |
|---|---|---|---|
| 7 | Guardar las tareas 2 a 6 (commit) | `directo_ropa` terminado | hecha (`66ea213`) |
| 8 | Contacto y cruces: que la revisión los mida | 7 | hecha |
| 9 | Líquidos, espuma, polvo y vapor | 7 | hecha |
| 10 | Mirada, gestos y ropa de los personajes | 7 | hecha |
| 11 | Control de historia, antes y después de dibujar | 8, 10 | hecha |
| 12 | Rehacer `directo_ropa` y comparar (va la última) | 8, 9, 10, 11, 13, 15, 16 | pendiente |
| 13 | Tela que se vea y se mueva como tela (va antes de la 12) | 9, 10 | hecha |
| 14 | Banco de prueba y lecciones para piezas nuevas | 9 | hecha |
| 15 | Materiales: metal, tierra, cemento, roca (va antes de la 16) | 13, 14 | hecha |
| 16 | Física: caer, rebotar, rodar, empujar, flotar (va antes de la 12) | 8, 9, 15 | hecha |

## Reglas comunes

- **Primero el plan:** lee tu tarea y el código que cita, comprueba que sigue como aquí se dice y enseña al dueño un plan corto en español sencillo. No edites hasta que lo apruebe.
- **Alcance:** solo tu tarea. Lo demás que veas mal se anota en «Entregado».
- **Antes de editar:** `git status --short`. Si otro chat está cambiando los mismos archivos, detente y dilo.
- **No toques** la librería, los guardianes ni los videos ya hechos. Única excepción: la tarea 12 corrige `directo_ropa`. Los proyectos llevan su propia copia de `base/`: lo nuevo vale para los siguientes.
- **Navegador y render, en Colab** con `npm run colab:correr -- --proyecto=<id> --esperar-cola -- node <script>`. El permiso permanente de la gráfica local es solo para producir videos directos. No apagues Colab si otro chat lo usa.
- **Ensayos** en un proyecto de paso (`directo_ensayo_t<n>`), con tiempos de voz inventados y `motor/web/m` copiado de `proyectos/directo_ensayo`. Al acabar borra solo lo que creaste tú.
- **Juzga en movimiento y a tamaño completo**, no en miniaturas.
- **Si un guardián bloquea algo,** lee el motivo y sigue la vía que indica; no lo rodees.
- **Cierre:** `npm run probar:directo` en verde, `npm run verificar:sistema` con 0 errores y la skill al día, **igual o más corta** que antes. Sin commit salvo que el dueño lo pida (la tarea 7 sí lo incluye).

---

## Tarea 7 · Guardar las tareas 2 a 6

**Para qué:** el render por planos, el guardado de piezas, el inventario y las piezas rescatadas siguen sin commit.

**Qué hacer**
1. Comprobar que ningún chat sigue editando `directo_ropa` ni la skill (hora de los archivos y `git status`). Si alguno sigue, parar y decirlo.
2. Reunir solo lo del modo directo: `.agents/skills/vc-directo/` entera (incluye `base/planos.mjs`, `base/web/formas.js` y las fotos nuevas), `scripts/directo*.mjs`, `scripts/probar_directo.mjs`, `proyectos/piezas_directo/` y `proyectos/directo_ropa/`.
3. En archivos compartidos (`package.json`, `scripts/en_colab.mjs`, `scripts/modo_rapido.mjs`, `reglas/directo_dinamicas.md`, `mapa/`) leer el diff y separar lo propio de lo ajeno. Lo dudoso se pregunta, no se incluye. El resto del árbol es de otros trabajos: ni se incluye ni se descarta.
4. Buscar claves, temporales o archivos pesados en lo que se incluye. Pasar `npm run probar:directo` y `npm run verificar:sistema`.

**Hecho cuando:** hay un commit local, las pruebas pasan y lo ajeno sigue como estaba. Sin push.

**Entregado (2026-12-27):** commit local con lo del modo directo, más `scripts/nucleo_proyectos.mjs` (`directo.mjs` lo necesita). Fuera, por ser de otros trabajos: `mapa/`, la voz propia y la música «Misterio» (`directo_musica.mjs` y sus líneas en `directo.mjs` y `SKILL.md`, que siguen sin commit).

---

## Tarea 8 · Contacto y cruces

**Para qué:** el dueño rechazó la primera versión por manos que no sujetan y cosas que se traspasan, y la revisión no lo avisó.

**Cómo es hoy:** `revisar` (`base/web/camara.js`) solo mira si el centro de una cabeza o de una mano cae dentro de la **caja** de algo marcado con `solido()`. No mide si la mano toca lo que sujeta, si el brazo alcanza, ni objeto contra objeto. `libreria/piezas3d/agarres.js` ya tiene agarres hechos (`sujetar`, `pellizcar`, `agarrarCanto`, `indiceEn`, `sujetarTarjeta`…) y la skill no lo menciona.

**Qué hacer**
1. Ofrecer esos agarres desde `base/web/piezas.js` con llamadas cortas: sujetar un mango, colgar una tela de las dos manos, llevar un bulto y apretar un botón. Partir de lo ya resuelto en `directo_ropa` (`colgar`, `extiende` y `canto` en `motor/escenas.js`).
2. Declarar el contacto: `toca(persona, lado, objeto)`. La revisión mide la distancia de los dedos a la **superficie real** y avisa a partir de 2 cm, de hueco o de hundido.
3. Avisar si el brazo no llega al punto pedido, y por cuántos centímetros.
4. Avisar de sólidos visibles que se cruzan y de piernas o brazos que atraviesan su propia ropa (la pierna y la falda, segundo 12). Mirar antes `utileria/falda_viva.js` de `directo_ropa`: puede que ya lo resuelva. Lo que se toca a propósito, como una olla sobre la mesa, no avisa.
5. Cada aviso dice segundo, quién, con qué y cuántos centímetros. Uno por fallo y plano, no uno por fotograma.
6. Revisar un video de 1 minuto debe tardar alrededor de 1 minuto.

**Pruebas:** un ensayo con cinco fallos puestos a propósito (hueco, hundido, brazo corto, dos objetos cruzados, pierna en la falda) y cinco planos correctos: avisa de los cinco y calla en los otros. Después, sobre una **copia** de `directo_ropa`, abrir a tamaño completo cada aviso y contar cuántos son reales.

**Hecho cuando:** pasa todo lo anterior y la skill enseña los agarres en 5 líneas o menos.

**Entregado (2026-12-27, sin commit):**
- `base/web/contacto.js` mide sobre las mallas; en `piezas.js`: `asir`+`empuña`, `cuelga`, `lleva`, `aprieta`, `toca` y `juntos`. Solo personas en metros; los dos de medio cuerpo siguen con su control de antes.
- Ensayo: 5 fallos avisados y 5 planos correctos en silencio. Copia de `directo_ropa` con `toca` y `solido` añadidos a mano: 57 s en 29 s (antes 40) y 2 avisos nuevos, los 2 reales (mano izquierda dentro del ánfora, 13,7 s, casi tapada; brazos de la suegra en su falda, 22,5 s). El segundo 12 ya no falla: lo resolvió `falda_viva.js`.
- Si la mano toca lo declarado, no avisa de brazo corto. En ropa blanda, `toca` con margen 6. En una tela solo se mide el hueco.
- Visto y no tocado: la falda de `ella` (librería) deja salir el muslo 7 cm al caminar; toca a la tarea 10.

---

## Tarea 9 · Líquidos, espuma, polvo y vapor

**Para qué:** en `directo_ropa` el agua, la orina, la ceniza y el vapor son bolitas de un color (función `nube` de sus escenas), y la espuma son bolas grandes. Sale en casi todo el video y le resta mucha calidad.

**Ya existe; míralo antes de crear nada:** `crearVapor`, `crearLiquido`, `crearAguada` y `crearBurbujas` (`pollo_naranja`), `crearEspuma` (`lavar_el_pollo`), `crearHumo` (`cuenta_congelada_definitivo`), `crearChorro` (`casa_por_dentro`) y `crearGrasa` (`directo_ropa`).

**Qué hacer**
1. Una hoja comparativa a tamaño completo de lo que existe, y elegir lo aprovechable.
2. Un módulo de efectos en `proyectos/piezas_directo/utileria/`, con las normas de piezas de la skill: chorro que cae, salpicadura, superficie con ondas, espuma como masa con burbujas pequeñas, vapor u olor, polvo o ceniza que cae y tela mojada. Animado por tiempo: el mismo segundo da siempre la misma imagen.
3. Color y cantidad como opciones. Que se lean sobre fondo claro y oscuro. Las fotos de efectos translúcidos salen casi en blanco en el catálogo: arreglarlo para estos.
4. Medir el tiempo de dibujo por fotograma con y sin cada efecto: como mucho un 25 % más.
5. Enseñar al dueño un video de unos 10 s con todos antes de darlos por buenos.

**Hecho cuando:** el dueño los aprueba en movimiento, están en el catálogo y la skill dice que líquidos y humo no se hacen con bolitas sueltas.

**Entregado (2026-12-27, sin commit):**
- `piezas_directo/utileria/efectos.js`: 9 efectos y `mojar(malla, { liquido })`, con seis líquidos con nombre (`agua orina sangre aceite leche lodo`: color, espesor y mancha). En el catálogo, con foto mitad clara y mitad oscura.
- Valen también en los modos rápido y pesado en 3D: probados en el motor normal, y el inventario general ya enseña `piezas_directo`. En 2D no.
- Tiempo de dibujo añadido en escena casi vacía: 2 a 16 % (la ceniza, lo más caro).
- Sin probar: desenfoque óptico del motor normal detrás de vapor o polvo. Los videos ya hechos siguen con sus bolitas.

---

## Tarea 10 · Mirada, gestos y ropa

**Para qué:** al bajar la mirada los ojos se ven grises y apagados (segundos 5, 17, 24 y 53); las dos manos abiertas se repiten (2, 31, 47 y 51); y el hombre lleva la misma ropa en Roma y siglos después.

**Qué hacer**
1. Encontrar la **causa** de los ojos grises (sombra del párpado, color del globo, brillo o ángulo) con fotos de cerca, y arreglarla para todas las caras y miradas de `CARA` (`base/web/piezas.js`).
2. Los personajes vienen de `utileria/persona.js` de `llamada_voz_clonada` y `lavar_el_pollo` y se **copian** a cada video. No modificar esos proyectos: poner la versión corregida en `proyectos/piezas_directo/` y que el inventario la proponga primero.
3. Gestos con nombre, con entrada, pausa y salida: señalar, encoger hombros, taparse la nariz, manos a la cabeza, brazos cruzados, contar con los dedos, ofrecer, rechazar, celebrar, pensar, limpiarse la frente y asomarse.
4. `revisar` avisa si el mismo gesto sale más de dos veces.
5. Ropa de época: túnica romana, ropa medieval de trabajo y mandil, sin que asomen los muslos al moverse (hoy pasa con `vestido` en los hombres).
6. Los cuatro personajes de la librería (`ella el amiga vecino`) son más realistas: que el inventario no los mezcle con los demás.

7. Acciones con peso, no solo gestos: pisar, cargar, empujar y levantar. El peso pasa de una pierna a otra, las rodillas amortiguan y los brazos compensan; el cuerpo entero subiendo y bajando no vale (el dueño lo vio como «un muñeco que solo se tambalea»).

**Ya resuelto en `directo_ropa` (quinta versión), para partir de ahí:** túnica romana con cinturón, franjas y sandalias, y medias de lana con zapato para la época medieval (`utileria/tunica_romana.js`; la tela se apoya en las piernas con `utileria/falda_viva.js`). Falta el mandil. La pisada con peso está en `pisada` y `enTina` de `motor/escenas.js`. Lo de la misma ropa en dos épocas quedó a medias: es la misma túnica con otras piernas.

**Hecho cuando:** el dueño aprueba, en movimiento, un video corto de caras, otro de gestos y acciones y otro de ropa.

**Entregado (2026-12-27, sin commit; cortos aprobados por el dueño):**
- **Personas** (`piezas_directo/persona.js`, `persona_cocina.js`): blanco del ojo claro, párpado que acompaña a la mirada, chispa en el iris y reflejo que no se dobla; pierna desnuda de una pieza. El inventario las propone primero y no las mezcla con las cuatro de la librería.
- **Gestos** (`base/web/gestos.js`): los 12 con `gesto:`, más `pisa`, `levanta`, `carga` y `empuja`. `revisar` avisa a la tercera repetición, también de las dos manos abiertas.
- **Ropa** (`ropa_epoca.js`): `crearRomano`, `crearCampesino` y `crearConMandil`, solo adultos; `falda_viva.js` apoya la tela en las piernas.
- Visto y no tocado: con las rodillas muy dobladas, el pantalón muerde el borde de la camisa; las puntadas del cuello de `hija` y `nuera` salen rotas. Toca a la 13.

---

## Tarea 11 · Control de historia

**Para qué:** en `directo_ropa` la mancha empieza en la túnica verde puesta y pasa a otra blanca (2 a 3); se dice «calzones» con las manos vacías (52); no se ve qué une el motor con la tina (47); y hay cabezas cortadas donde debían actuar (4, 8, 18 y 47).

**Qué hacer**
1. Antes de dibujar, el agente escribe `proyectos/<id>/historia.json`, una fila corta por plano: palabra en que empieza, qué se ve, quién sale, qué ropa lleva, qué objetos hay, dónde está el protagonista, gesto y encuadre. Además, **qué acción del plano anterior provoca este**; si cambia de lugar o de época, qué lo une (la voz, un objeto, un movimiento). Dos acciones a la vez piden dos personajes.
2. Un control sin tokens lo compara con la voz: cada objeto nombrado se ve como mucho 0,3 s después de su palabra; ropa y objetos no cambian sin motivo anotado; ningún encuadre ni gesto se repite más de dos veces.
3. `revisar` comprueba que lo prometido está visible en ese plano, y avisa de cabeza cortada si el plano no es de detalle y de texto encima de una cara.
4. Hojas de revisión con 6 u 8 fotogramas grandes: en las actuales no se ven los fallos. El agente revisor recibe además el guion con sus segundos y dice si se entiende **sin sonido**.
5. Averiguar por qué se redibujaron 5 planos que nadie tocó, y hacer que `--paso=medir` lea la sesión de ese proyecto y guarde el resultado en él.

6. Hoja de cortes: el último fotograma de cada plano junto al primero del siguiente. El revisor busca personas u objetos que cambian de sitio, de ropa o de acción sin causa (el romano pisaba en la tina y al corte siguiente estaba fuera echando la orina: «es falta de dirección»).
7. Un solo estilo: la tabla de mundos de la skill recomienda el 2D para «explicar» y «cambiar de tono», y al dueño lo confundió. Cambiarla: un proceso se explica con los personajes y objetos del propio video, una causa por paso y al ritmo de la voz. Ejemplo aprobado: `limpiar` en `motor/escenas.js` y `utileria/jabon_en_accion.js` de `directo_ropa`.

**Ya resuelto (2026-12-27):** la quinta versión de `directo_ropa` corrige la mancha que cambiaba de túnica, los calzones (suben de la canasta) y la unión del motor con la tina; para la prueba hace falta una versión anterior. Del punto 5, una causa hallada: el borde transparente de los fondos 2D desenfocados dejaba ver el fotograma anterior. Corregido en `base/web/piezas.js`; sin comprobar que explique los 5 planos.

**Hecho cuando:** sobre una copia de `directo_ropa` en su versión con fallos, entre el control, `revisar` y el revisor salen los cuatro de «Para qué»; se anota cuál encontró cada uno.

**Entregado (2026-12-27, sin commit):**
- `historia.json` y `--paso=historia` (`base/web/historia.js`, `scripts/directo_historia.mjs`); `revisar` mira si lo prometido se ve, cabezas cortadas y texto en la cara; hojas grandes `h_*` y `cortes_*`, y encargo en `base/revisor.md`. En planos 2D no mira lo prometido.
- No quedaba la versión con fallos: se pusieron a mano en una copia. **Mancha que cambia de túnica:** control y revisor. **Calzones:** `revisar` y revisor. **Cabezas cortadas** (3 de 3): `revisar` y revisor. **Motor suelto:** solo el revisor. Revisor: 17 imágenes, 116.000 tokens.
- Planos redibujados: la tarjeta no dibuja siempre igual el mismo instante y se tomaba por un cambio. `dibujar.mjs` compara ahora hasta 8 veces y también por zonas. Probado: 0 de 36 rehechos con un cambio inofensivo; con un azulejo algo más oscuro, justo los 6 suyos (el control de antes no lo veía).
- `medir` busca el chat que lanzó las órdenes del video y guarda `medicion.json`; el de `directo_ropa` no está guardado.
- Para la 12, en la versión corregida: «AMONÍACO» tapa la boca (18 a 21 s), cabeza cortada (19 y 45 s), encuadres repetidos (50, 52 y 55 s), cambio de ropa sin causa (43 s) y salto de Roma al patio (23 s).

---

## Tarea 12 · Rehacer `directo_ropa` y comparar

**Para qué:** ver si las mejoras se notan, con el mismo guion y la misma voz.

**Qué hacer**
0. Luz y lugares nuevos (2026-12-27, fuera de tarea): `base/web/luz.js` (se apaga con `acabado: false` en `VIDEO`) y `piezas_directo/escenarios.js`, con río, Roma, patio y lavado de las mismas medidas que los de `lavaderos.js`: basta cambiar el import. Probado en `directo_ensayo_luz`; sin probar junto con la tela de la 13.
0. Partir de la quinta versión, que el dueño ya vio. Comprobar qué fallos citados en este plan siguen ahí antes de tocar nada.
1. Respaldo con `node scripts/snapshots.mjs crear --proyecto=directo_ropa --etiqueta=antes_calidad` y copia del MP4 actual como `salida/directo_ropa/antes.mp4`.
2. Poner al día en el proyecto las partes de `base/` que cambiaron, sin perder sus escenas ni la voz.
3. Escribir su `historia.json`; usar los agarres, efectos, gestos y ropa nuevos, y corregir los fallos citados en este plan que sigan ahí.
4. `revisar` hasta que cada aviso esté resuelto o explicado, video, y revisor nuevo con las hojas grandes. Dos rondas como mucho.
5. Un video comparativo, antes a la izquierda y después a la derecha, y una tabla con avisos, tiempo y tokens.
6. El dueño decide si el modo sale de pruebas. Si dice que no, anotar sus motivos con sus palabras.

**Hecho cuando:** el dueño vio la comparación y decidió.

**Entregado (2026-12-27, sin commit; falta que el dueño decida):**
- `directo_ropa` con motor y piezas nuevas; 36 planos, `revisar` sin graves (13 leves). `salida/directo_ropa/`: `antes.mp4`, `directo_ropa.mp4`, `comparacion.mp4`. Respaldo: `.snapshots/…antes_calidad/` (con `motor_antes`).
- Revisor nuevo, una ronda: corregidos mancha que volvía sin causa, sandalias al pisar, calzones ilegibles, motor y entradas de golpe. Queda: correa del motor mal unida, y en 16,9 s la túnica sale de la tina de golpe.
- Nombres de escenas que chocan con el motor nuevo (`asir`) hay que renombrarlos al poner al día un video viejo. `permiso:local --colab-ocupado` sirve también cuando `revisar` se detiene por cola.

---

## Tarea 13 · Tela que se vea y se mueva como tela

**Para qué:** el dueño quiere que la tela parezca tela y se comporte como tela en todas partes: la ropa de los personajes, cortinas, sábanas, mantas y trapos (pedido el 2026-12-27).

**Qué hacer**
1. Hoja comparativa a tamaño completo de la tela que ya hay: ropa de los personajes, `falda_viva.js` y `tunica_romana.js` (`directo_ropa`), `cuelga` y `crearTrapoMojado` (`efectos.js`, con tejido visible y manchas).
2. Material con tejido, grosor y dobladillo, y tipos con nombre (algodón, lana, lino, seda). De cerca se ve el hilo; de lejos no vibra.
3. Movimiento con peso: pliegues que nacen de donde se sujeta, caída, retraso al mover el cuerpo y apoyo sobre él sin atravesarlo. El mismo segundo da siempre la misma imagen.
4. Aplicarlo a la ropa corregida de la tarea 10 y a la tela suelta, sin tocar la librería ni los videos terminados. Como mucho un 25 % más de tiempo de dibujo.

**Hecho cuando:** el dueño aprueba, en movimiento, un video corto con un personaje vestido que camina y se sienta, y con tela suelta.

**Entregado (2026-12-27, sin commit; corto aprobado por el dueño):**
- `piezas_directo/utileria/`: `tejidos.js` (algodón, lana, lino, seda; hilo, grosor y dobladillo), `caida.js` (peso) y `telas.js` (túnica, calzones, trapo, cortina, sábana, manta, bulto, montón). Aplicado a `persona`, `persona_cocina`, `ropa`, `ropa_epoca`, `falda_viva` y `efectos`; en `base/web`, `pellizca`, `pende` y `conPasado` (repasa el plano desde su inicio). Resuelto lo que dejó la 10: camisa en cuclillas y cuellos de `hija` y `nuera`.
- Medido: dibujo +13 % (71,4 → 80,8 ms); mismo segundo en otro orden, igual (en Colab, a lo sumo 1/255 en un instante); 0 puntos del cuerpo fuera de la falda al andar y sentarse; 44 combinaciones de persona y ropa sin fallos.
- Muestras: `salida/directo_ensayo_t13c/directo_ensayo_t13c.mp4` y, en `salida/directo_ensayo_t13/`, `comparacion_1.jpg`, `comparacion_2.jpg` y `telas.jpg`.
- Catálogo al día (8 piezas nuevas; `crearFaldaViva` no entra: solo existe puesta en un personaje). Ensayos borrados; sus pruebas, en la carpeta de notas, `pruebas_t13/`. Sin probar junto con `luz.js` ni `escenarios.js`.

---

## Tarea 14 · Banco de prueba y lecciones para piezas nuevas

**Para qué:** siempre faltará alguna pieza, y las que salen mal se descubren con el video ya hecho (pedido por el dueño el 2026-12-27).

**Entregado (2026-12-27, sin commit):**
- `--paso=banco` (`catalogo/banco.js`): hoja por pieza con vistas, fondo claro y oscuro, tamaño junto a una persona o tarjeta y cuatro momentos; avisa de partes sueltas, hundidas, invisibles, con azar o que no repiten el mismo segundo. Vale para piezas 3D de cualquier modo.
- `--paso=lecciones` imprime solo las reglas (las diez de `vc-piezas3d` y lo que corrige el dueño); `--paso=leccion` anota sus palabras, la regla y la foto. Máximo 20.
- Un aviso puede ser a propósito: las fichas de `crearTablero100` no tocan el tablero y el vapor blanco no se ve sobre blanco.
- Falta ver en un video real si ahorra correcciones.

---

## Tarea 15 · Materiales que se reconozcan

**Para qué:** el dueño quiere que el metal, la tierra, el cemento y las rocas parezcan lo que son (pedido el 2026-12-27).

**Ya existe; míralo antes de crear nada:** `rugoso`, `baldosas` y `hierba` (`piezas_directo/escenarios.js`); `metal`, `madera` y `mate` (`malla.js`, el metal es un solo color liso); `acero`, `oro` y `barniz` (`mostrador.js`); `tejidos.js` como modelo de material con nombre; `crearTinaPiedra` (`directo_ropa`) y las piezas de concreto y óxido del catálogo (`--paso=piezas --buscar=concreto`).

**Qué hacer**
1. Hoja comparativa a tamaño completo de lo que existe, y elegir lo aprovechable.
2. Un módulo en `proyectos/piezas_directo/utileria/` con materiales por nombre: metal pulido, metal oxidado, tierra seca, barro, cemento, roca, ladrillo y arena. Color, desgaste y tamaño del grano como opciones.
3. La roca, el barro y la tierra también cambian la **forma** (bordes, grietas, terrones), no solo el color. El metal necesita algo que reflejar: probarlo con las luces del modo.
4. El grano va en metros: el mismo cemento se ve igual en un bloque y en una pared. De cerca se ve el detalle; de lejos no vibra.
5. Cada material lleva sus datos físicos para la tarea 16: densidad, rebote, fricción y qué hace al chocar (rebota, se queda, se aplasta o se rompe). Incluir también madera, vidrio, goma, corcho y tela, aunque su aspecto ya exista. Densidades tomadas de una fuente abierta y citada en el código.
6. El mismo segundo da siempre la misma imagen. Como mucho un 25 % más de tiempo de dibujo.

**Hecho cuando:** un agente nuevo reconoce cada material sin leer su nombre, el dueño los aprueba a tamaño completo, están en el catálogo y la skill los nombra en 2 líneas o menos.

**Entregado (2026-12-27, sin commit; fotos aprobadas por el dueño):**
- `piezas_directo/utileria/materiales.js`: 15 materiales por nombre, `quebrar`, `FISICA` con sus fuentes y 13 formas, ya en el catálogo.
- Juez nuevo a ciegas: reconoció todos (6 a 9 de 10); después se corrigieron terrones, piedras atravesadas, pliegues de la arena y la jarra (pico, asa y brillo suave).
- Mismo segundo en otro orden, igual. Tiempo de dibujo: dos medidas dispares (+4 % y −30 %), ninguna por encima del 25 %. Probado con `luz.js`, no en un video real.
- Flojo todavía: la cubeta de lámina de cerca parece mosaico y el óxido no tiene relieve.

---

## Tarea 16 · Física de los objetos

**Para qué:** el dueño quiere que las cosas obedezcan a la física: gravedad, resortes, agua y gases, densidad, leyes de Newton, inercia, fricción y que ningún objeto atraviese a otro (pedido el 2026-12-27).

**Ya existe; míralo antes de crear nada:** `caida.js` (telas, simuladas a pasos fijos) y `efectos.js` (chorro, salpicadura, vapor), los dos con 9,8; `contacto.js` y `solido()` (avisan de cruces, no los evitan); `pisa`, `levanta`, `carga` y `empuja` (`gestos.js`); `libreria/estudio3d/fisicaEstudio3d.js` (choque con fricción y objeto rompible), solo como referencia: la librería no se toca.

**Reglas de la física**
- Gravedad: 9,8 m/s **cada segundo**, en metros reales. Lo ligero y ancho (pluma, hoja, papel) cae más lento por el aire.
- Ningún sólido atraviesa a otro, pero no todo rebota: lo decide el material (pelota rebota, roca se queda, barro se aplasta, vidrio se rompe). En un líquido sí se entra: flota o se hunde según su densidad.
- Lo pesado tarda más en arrancar y en frenar. Quien empuja también recibe el empuje.
- La cámara lenta y la exageración cómica se permiten si se piden a propósito.

**Qué hacer**
1. Un módulo en `proyectos/piezas_directo/utileria/` con llamadas cortas: caer y rebotar, lanzar, rodar, deslizarse hasta parar, empujar o chocar dos objetos, resorte, péndulo, flotar o hundirse, y gas que sube o llena un espacio. Usa los datos de la tarea 15.
2. El mismo segundo da siempre la misma imagen, **aunque los planos se dibujen sueltos o en otro orden**: fórmula directa por tiempo, o simulación a pasos fijos calculada antes de dibujar, como en `caida.js`. Nada que dependa del fotograma anterior.
3. Poder pedir el momento del golpe («que caiga en la palabra X») y devolver el segundo y la fuerza de cada choque, para poner el sonido.
4. Que `revisar` avise de lo que cae a otra velocidad, de lo que queda en el aire sin apoyo y de los cruces entre objetos movidos por la física, sin tener que declararlos.
5. Medir el tiempo de dibujo: como mucho un 25 % más.

**Pruebas:** la caída desde 1 m tarda 0,45 s; el mismo segundo sale idéntico al dibujar los planos al revés; y un ensayo con cinco fallos puestos a propósito y cinco planos correctos: avisa de los cinco y calla en los otros.

**Hecho cuando:** pasa todo lo anterior, el dueño aprueba en movimiento un video corto con todos los casos y la skill lo enseña en 4 líneas o menos, resumiendo otra cosa. Sin skill nueva: con `skill-creator` se comprueba al final que un agente nuevo aplica bien esas líneas.

**Entregado:** (2026-12-27, video aprobado) `piezas_directo/utileria/fisica.js`, `base/web/movimiento.js` (avisos en `revisar`) y `empujon` en `gestos.js`; se traen con `--usar=piezas_directo/fisica.js`. La persona que empuja toca y se queda firme (por el dueño); sale hacia atrás solo con `resbala: true`.
Cruces: solo se miran en lo que mueve la física (mirar todo marcaba montajes a propósito y tardaba minutos). No apila cosas; los golpes (♪) quedan para los sonidos.
Pendiente aparte: punto oscuro en la cadera del personaje al agacharse (`persona.js`); en `directo_ropa` un jabón cae más lento que la gravedad (Tarea 12).
