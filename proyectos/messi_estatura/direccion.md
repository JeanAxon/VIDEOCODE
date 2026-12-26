# Dirección — messi_estatura

Estilo elegido por el dueño: **Estudio 3D con rótulos 2D** (propuesta `estudio`). El texto del guion está aprobado, con los tres cambios posteriores del dueño en 02, 08 y 17. Aquí no se cambia.

**Metáfora maestra:** una cinta métrica amarilla. De pie, colgada de una puerta, mide un cuerpo y pone un tope. Acostada en el césped, dibuja lo que Messi ve y los pases que da. **La estatura se mide hacia arriba; el fútbol se ve en el piso.**

**Recorrido:** la puerta está cerrada con la marca de 1,60 (01) → la rebasa (10) → la cinta cae al césped (13) → cada premio levanta el suelo bajo los pies y el más bajito queda arriba (19 y 20) → la cinta llena la cancha de pases (21) → la puerta se abre a la cancha (22) → el papá guarda la cinta y mira (23).

**Tiempos: estimados**, unos 189 s según el compilador. Todo se ata a palabras. Mandan los tiempos de `salida/messi_estatura/audio_tiempos.json` cuando su control esté aprobado; la tabla está al inicio de «Storyboard por palabra».

## Enfoque propio

- **Diferencia con `policoria_dos_pupilas`:** aquel se acerca cada vez más a un ojo. Este mantiene los cuerpos enteros y cambia la **altura** de la cámara: a la de los ojos del niño, a ras de césped o desde arriba. Aquí actúan los pies.
- **Diferencia con `mujeres_al_volante`:** aquel es una discusión de una noche, y manda quien tiene las llaves. Este sigue un cuerpo durante casi treinta años y compara a dos jugadores que nunca discuten: cada uno gana algo.
- **Diferencia con la muestra 3D de `cristiano_otras_decisiones`:** aquella usa cifras gigantes y a una persona de espaldas. Aquí cada cifra sale de medir, contar o pisar algo.
- **Qué se siente y qué plano lo cuenta:**
  - Gancho (01): sentirse pequeño. Cámara a 1,15 m del suelo; los demás no caben enteros.
  - Golpe íntimo (05): la mamá recompone la cara cuando ve que su hijo la mira. Primer plano.
  - Giro (13): descubrir. Entramos en sus ojos y el césped se llena de caminos.
  - Contrapunto (17): peso, sin burla. Cristiano corre contra su propia sombra joven; termina entero y con la cabeza alta.
  - Vértigo (19 a 21): el suelo se levanta bajo los dos y luego caemos con la pelota.
  - Cierre (23): alivio. El papá baja hasta la altura del niño; ya no lo miramos desde arriba.
- **Piezas propias de este video:** `cinta`, su forma acostada `cinta_piso`, y las `torres` de césped.

### Cinco códigos que no se mezclan
| En pantalla | Significa | Dónde |
|---|---|---|
| Cinta amarilla **con rayitas y números** | Una medida de estatura | 01, 02, 04, 06, 09, 10, 15, 19, 22, 23 |
| Cinta amarilla **lisa, en el piso** | Lo que Messi ve o el pase que da | 13, 14, 21, 22 |
| **Huellas y sombra joven**, sin números | Una impresión: «se le ve», «parece» | 17, 18 |
| **Torre de césped** | Balones de Oro: un escalón por cada uno, todos iguales | 19, 20 |
| **Redes llenas de pelotas** | Goles totales | 16 |

### El tramo 15 a 21 (donde el lector dudó o se iba a ir)

Una sola secuencia de acción en el mismo estadio, sin vitrinas ni listas. Cada beat empieza con el movimiento que dejó el anterior:

1. **15 → 16:** el salto queda suspendido y el golpe de cabeza abre el beat siguiente. Nombres escritos para no dudar de quién es quién. Rótulo A FAVOR.
2. **16 → 17:** acaba de ganarlo todo y aterriza: ese mismo peso es el que ahora tiene que frenar. Rótulo LA FACTURA. Ventaja y costo quedan unidos por un solo cuerpo.
3. **17 → 18:** misma prueba, misma cámara, cambia el corredor.
4. **18 → 19:** Messi sale del regate y se encuentra a Cristiano de frente. Los dos patean a la vez y el césped se levanta.
5. **19 → 20 (la sorpresa):** con cinco escalones cada uno están al mismo nivel y Cristiano sigue siendo más alto. Con tres más, **el más bajito del equipo queda por encima**. La estatura se da la vuelta sin que nadie crezca.
6. **20 → 21:** desde arriba ve toda la cancha. Lanza la pelota y caemos con ella: el premio no era la altura, era ver.

**El suelo que se levanta (19 a 21) está aprobado por el dueño** con el storyboard (2026-12-24): las `torres` se construyen. **Respaldo técnico, solo si la pieza no se puede construir bien:** el mismo duelo de disparos, con las pelotas doradas en fila sobre el césped; en el 21 la cámara sube sola antes de caer con la pelota.

### Personajes y escala (compuerta de construcción)

**1 metro = 1,8 unidades**, como en la muestra. Se mide del suelo a la coronilla, sin botas ni peinado; el pelo sobresale 3 cm como máximo.

| Pieza | Quién | Estatura | Unidades | Cabezas de alto | Silueta y ropa |
|---|---|---|---|---|---|
| `messi_11` | Messi a los 11 | 1,30 m | 2,34 | 5 | Delgado, melena castaña corta; camiseta celeste lisa que le queda grande |
| `messi_13` | Messi a los 13 | 1,40 m | 2,52 | 5,3 | El mismo niño, melena más larga |
| `messi` | Messi adulto | 1,69 m | 3,04 | 6 | Compacto, piernas cortas y fuertes, barba corta castaña; celeste liso, pantalón azul oscuro |
| `cristiano` | Cristiano | 1,84 m | 3,31 | 6,5 | Hombros anchos, piernas largas, espalda recta, pelo negro corto sin barba; granate liso, pantalón blanco |
| `silueta` | El adulto que iba a ser | 1,60 m | 2,88 | 5,8 | Un solo tono, sin cara |
| `hijo` | El hijo del espectador | 1,25 m | 2,25 | 5 | Naranja, pelo cobrizo. No es Messi: otro pelo, otra cara |
| `companeros` | Su equipo | 1,42 a 1,48 m | 2,56 a 2,66 | 5,3 | Mismo naranja |
| `nino_8` | Niño de ocho o nueve años | 1,30 m | 2,34 | 4,8 | Más infantil; verde liso |
| `rivales_13` | La prueba | 1,55 a 1,68 m | 2,79 a 3,02 | 5,7 | Petos blancos |
| `papa` | El espectador | 1,75 m | 3,15 | 6 | Camisa mostaza |
| `defensas` | Rivales adultos | 1,82 a 1,90 m | 3,28 a 3,42 | 6,5 | Blanco y gris lisos |

- La cabeza de Cristiano **mide lo mismo** que la de Messi: los 15 cm están en piernas y torso. Agrandarlo entero lo volvería un gigante de caricatura.
- La primera vez que salen juntos (15) llevan sus nombres escritos. No dependemos del parecido.
- La cámara baja exagera la sensación, nunca el tamaño del modelo. Cuando la cinta está en cuadro, la cámara va recta y todos pisan la misma línea.
- Cada escalón de las torres mide 0,30 m. Con 5 y 5, la cinta entre las dos cabezas sigue marcando la diferencia de siempre. Con 8 y 5, Messi queda 0,75 m por encima (0,90 menos los 15 cm).
- Médico, directivo y entrenador son hombres genéricos distintos entre sí: bata; abrigo y pelo blanco; chaqueta deportiva y canas cortas.

### Lugares
1. **Cuarto de la puerta** (nuevo; el centro del video): 01, 02, 03, 10, 22. Pared verde azulada para que la cinta amarilla resalte. En el 22 la puerta se abre al estadio.
2. **Cancha de barrio** (corregir la de la muestra): 01 y 23. Con otra luz y otra reja, es la cancha de la prueba: 06, 07, 09.
3. **Casa de Rosario:** cama y ventana (03), cocina y ventana a la calle (05). Rincones de un solo encuadre.
4. **Consulta** (04), **túnel** (06) y **mesa del club** (08). Rincones pequeños.
5. **Casa de hoy** (pasillo, sofá, televisor): 11, 12, 14.
6. **Estadio de noche:** 10, 13 a 22.

**Luz:** Rosario, tungsteno cálido con noches azules. España, blanca y fría. Estadio, focos blancos con contraluz para separar las piernas del césped; en 19 y 20 se apagan las gradas y solo quedan las torres. Barrio de hoy, mañana al inicio y tarde dorada en el cierre. Messi y Cristiano reciben siempre la **misma** luz.

## Defectos de la muestra y cómo se evitan

### Acabado de muñeco
| Se vio en `comparacion.png` | Regla para construir |
|---|---|
| Cabeza enorme: menos de 3 cabezas de alto | Partir del cuerpo de `mujeres_al_volante` (`persona.js`, unas 5,5 cabezas, juzgado a ciegas), no del niño de `policoria_dos_pupilas`. Cumplir la columna «Cabezas» |
| Ojos turquesa gigantes | Cada ojo abierto ocupa como máximo 1/5 del ancho de la cara. Iris café, párpado con grosor, blanco apagado |
| Piel de plástico | Rugosidad cerca de 0,6 a 0,7, sin barniz; variación de color en mejillas, nariz, orejas, rodillas y nudillos; poro muy fino |
| Pelo de tiras brillantes | Masa continua con mechones finos en el borde, mate |
| Camiseta como globo | Tela con costuras, caída y pliegues en axila y cintura; pantalón suelto que se mueve al correr |
| Piernas de tubo | Rodilla, gemelo y tobillo reconocibles; medias con pliegue; botín con suela y tacos. **Es la pieza que más se mira en este video** |

Prueba: sin rótulos, alguien que no conoce el video dice «un niño de unos once años» y «dos futbolistas adultos, uno más alto», y no «muñecos».

### Subtítulos y piernas
- El subtítulo sigue entre y = 872 y 960. Pasa de 42 px a **56 a 60 px**, una sola línea de 2 a 4 palabras, con contorno oscuro de 8 px.
- **Suelas y pelota quedan por encima de y = 840** en todo plano con piernas. Se desplaza el encuadre entero hacia arriba, sin inclinar la cámara: el tercio de abajo es césped vacío y ahí va el subtítulo.
- Los pies en primer plano (11, 17) van entre y = 400 y 830. En el 17 la bota ocupa al menos 260 px de ancho.
- Rótulos entre y = 64 y 236; nada importante en x > 674 con y > 980. Un rótulo grande a la vez.
- Nunca un pie cortado a media pantorrilla: o cuerpo entero, o corte por la cadera, o detalle del pie.

## Alternativas

| Frase | Idea A | Idea B | Idea C | Elegida y por qué |
|---|---|---|---|---|
| "Messi iba a medir como mucho uno sesenta" (gancho) | Una barra que sube hasta 1,60 | Messi adulto encogiéndose hasta 1,60 | La cinta sube por una puerta cerrada, y la silueta del adulto que iba a ser se para en la marca | C: el tope se vuelve un objeto que luego se rompe (10) y una puerta que se abre (22). La A es una gráfica; la B sugiere que perdió altura |
| "contó que así estudia al rival" (giro) | Flechas dibujadas sobre una pizarra | Un mapa de calor de la cancha | Vemos por sus ojos: la cinta cae al césped y une los huecos entre defensas | C: el objeto que lo limitaba se vuelve su mirada |
| "los años le pasaron factura" | Un recibo de papel que sale de su bolsillo | Cristiano viejo y encorvado | Corre la prueba del pasillo contra su propia sombra joven, que gira cerrado y se le escapa | C: se entiende el costo, porque el espectador ya hizo esa prueba. La A es un chiste y la B es burla |
| "iban empatados cinco a cinco" y "Messi ganó tres más" | Diez trofeos en dos repisas | Un subibaja con los dos | Cada pelota dorada levanta el césped bajo sus pies; el más bajito termina arriba | C: es acción y le da la vuelta a la estatura. La A es la lista de trofeos que cansó al lector; en la B gana el que baja |
| "ciento cincuenta pases de gol más que él" | Un contador que sube | Filas de compañeros aplaudiendo | Caemos con la pelota desde la torre y cada pase enciende una línea hasta cubrir la cancha | C: la cifra se convierte en un lugar por el que volamos |
| "primero lo mire jugar y después lo mida" (cierre) | Texto de llamado a la acción | El niño aparece crecido | La cinta se enrolla sola en la mano del papá, que se arrodilla a la altura de su hijo | C: el niño sigue igual de bajito y lo que cambia es la mirada. La B diría que solo vale si crece |

La inyección (03) tuvo una sola idea posible: el estuche cerrado pasa de la mano de la mamá a la del niño y la cámara se queda en su cara. Acercarse a la pierna o a la aguja quedó descartado.

## Rigor (no negociable al construir)

- **01 y 02:** 1,60 es la parte alta de una estimación. Rótulo «ESTIMACIÓN DE SU MÉDICO» en el 02.
- **03, 05, 08, 09:** el aplicador siempre está **cerrado y con tapa**. Ni aguja, ni piel descubierta, ni gesto de pinchar, ni sangre, ni marca. No se ve ni se explica cómo se usa. El niño está serio y luego tranquilo; nunca llora.
- **04:** Maradona solo es una silueta de rizos, sin cara ni número, y la cinta sobre ella no lleva cifra.
- **05:** «MÁS DE 900 DÓLARES AL MES» y «SEGÚN LA PRENSA» salen juntos. No se nombra a quién pidió ayuda la mamá.
- **07:** la carpeta dice **13 AÑOS**. Ningún directivo señala su estatura.
- **08:** garabatos ilegibles, no una copia de la servilleta real. La servilleta es un compromiso, no un contrato ni un recibo.
- **09:** los otros niños están contentos y juegan bien. El hueco de la cinta representa lo que faltaba, sin cifra.
- **10:** «más ágil» es testimonio suyo. No se añade ningún dato.
- **11:** pasillo despejado y papá con zapatos. Se pasa de la raya y apoya las manos en el sofá; no se golpea.
- **15:** «UNOS 15 CM MÁS», nunca 1,84 en pantalla. El salto no lleva altura medida.
- **16:** 5 copas y 4 (H17). Las redes guardan la proporción real, 991 y 937: la suya solo un 6 % más llena. Sin cifras en pantalla porque caducan: comprobar antes de publicar.
- **17 y 18:** es la impresión del dueño, no un dato. Lo dicen la voz («se le ve», «parece») y la imagen, que no lleva números, barras ni porcentajes. Se descartó el rótulo «ASÍ SE LE VE» porque junto a Cristiano sonaba a mofa. Mismo cono, misma cámara, misma luz y misma velocidad de reproducción. En Cristiano se ve **esfuerzo, no torpeza**: completa el giro; no se cae, no cojea, no agita los brazos ni jadea exagerado. Sin risas, público que reaccione ni efectos de sonido cómicos. La sombra joven de Messi tampoco coincide del todo: «casi».
- **18:** «Más regates que nadie» es del Mundial 2026 (H21).
- **19:** pelotas doradas genéricas, no el trofeo real. Patean a la vez, cinco veces: salen diez sin afirmar quién ganó cada año, que no está en `investigacion.md`.
- **20:** copa genérica, sin copiar el trofeo de la FIFA. La torre de Cristiano **no baja** y sigue encendida. Él mira el pedestal con calma.
- **19 y 20:** las torres cuentan solo Balones de Oro. No son un marcador de quién es mejor: por eso no aparecen en 16.
- **21:** «UNOS 150»: se dibujan 150 líneas, ni más ni menos.
- Sin escudos, marcas, patrocinadores, números ni colores de club combinados.

### Rótulos que se apartan de `titularSugerido`
| Beat | Sugerido | En pantalla | Motivo |
|---|---|---|---|
| 08 | LA SERVILLETA | DICIEMBRE DE 2000 | La servilleta ya se ve |
| 09 | LO QUE LA HORMONA NO HIZO | Sin rótulo | Lo cuentan la cinta y la pelota quieta |
| 12 | TU PRIMO EL BAJITO | Sin rótulo | La imagen ya es el chiste |
| 16 | LO QUE LE DIO SU ALTURA | A FAVOR → MÁS GOLES → MÁS CHAMPIONS | Se lee de un vistazo y hace pareja con LA FACTURA |
| 17 | LA FACTURA | LA FACTURA → MÁS PESO QUE FRENAR | Explica la causa con respeto y enlaza con la prueba del 11 |
| 18 | MESSI SIGUE GIRANDO | CASI IGUAL → 39 AÑOS | Usa la misma palabra que la voz: «casi» |

`guion.json` no se toca. Si algún paso imprime esos titulares solo, hay que resolverlo con el dueño.

## Piezas a terminar ANTES de animar

«Existe» quiere decir que hay código en otro proyecto que se copia a la utilería de este. Nada toca `libreria/` ni `motor/`.

| Orden | Pieza | Origen | Qué tiene que lograr |
|---|---|---|---|
| 1 | `messi`, `cristiano` | Base en `mujeres_al_volante/utileria` (`persona.js`, `cabeza.js`, `mano.js`). **Nuevos:** piernas al aire, uniforme, pelo y barba | Se distinguen como sombra negra. Escala exacta |
| 2 | `messi_11`, `messi_13`, `hijo` | Mismo esqueleto con proporciones de niño. **Nuevos** | Niños, no adultos pequeños ni muñecos |
| 3 | Botín y piernas | **Nuevo** (`zapato.js` ayuda) | Aguanta el detalle a tamaño completo del 17 |
| 4 | Movimientos de fútbol | **Nuevos, lo más caro.** `caminar` y `actuar` existen en `animar.js` | Trotar, zancada, freno, giro, conducción, regate, pase, disparo, salto con cabezazo, choque de hombros. Pies sin patinar |
| 5 | `cinta`, `cinta_piso`, `marcas_lapiz` | **Nueva** | Sube, se detiene, tiene un hueco, cae, se extiende y se enrolla. Números de 28 px o más |
| 6 | `puerta` y su cuarto | **Nueva** | Se reconoce cerrada y se abre al estadio |
| 7 | `torres` | **Nueva** | Bloques de césped con tierra a los lados que suben un escalón a la vez; los pies suben con ellas sin flotar |
| 8 | `estadio`, `pelota`, `copas`, `copa_mundo` | Existen en la muestra `volumen` de `cristiano_otras_decisiones` (`estadio.js`) | Quitar la cifra 1000; el césped muestra huellas; redes que se llenan |
| 9 | `huellas`, `sombra_joven`, `cono` | `cono` existe (`mujeres_al_volante/utileria/objetos.js`); lo demás es **nuevo** y sale de la pieza 1 | Dos recorridos se comparan de un vistazo |
| 10 | `papa`, `mama`, `medico`, `rexach`, `valverde`, `primo` | Variantes de `el` y `ella` de `mujeres_al_volante` | Seis personas distintas por pelo, edad y ropa |
| 11 | Grupos: `companeros`, `nino_8`, `rivales_13`, `otros_ninos`, `defensas`, `jugadores`, `companeros_pro`, `directivos` | Copias de 1, 2 y 10 con otro pelo y tono | De lejos, versión liviana |
| 12 | `estuche`, `sobre`, `servilleta`, `cronometro`, `balones_oro`, `televisor`, `maleta`, `carpeta`, `billetes`, `calendario`, `bolso`, `taza`, `pedestal` | **Nuevos y sencillos** | Se reconocen sin rótulo. Estuche opaco y sin marca |
| 13 | Nombres menores del storyboard: `redes`, `raya`, `sofa`, `ventana`, `tunel`, `silueta_rizos`, `rotulo`; y partes de otras piezas: `cinta.hueco`, `papa.pies`, `hijo.mano` | `rotulo` existe (`rotulos.js`); lo demás, **nuevo y sencillo** | Se leen por separado |
| 14 | Lugares pequeños | Sala: `crearEscenarioSalaHogar3D` o `lugares.js` de `policoria_dos_pupilas`. El resto, **nuevos** | Un solo encuadre cada uno |

**Prueba de escala antes de animar:** una foto de frente con `messi_11`, `messi_13`, `silueta`, `messi` y `cristiano` junto a la cinta.
**Prueba de movimiento:** el giro del 17 y el del 18, solos y sin rótulos. Si no se nota la diferencia, o si el de Cristiano da risa, se corrige antes de seguir.

## Storyboard por palabra

Cada fila se ancla a una palabra del guion (`#2` = segunda vez que aparece). Plano: PG general, PM medio, PP primer plano, PD detalle, POV desde los ojos de alguien, CEN desde arriba. «=» sigue en el mismo plano.

### Tiempos ESTIMADOS (sin voz real)

Segundos dentro de cada beat. Total: unos 189 s (3 min 9 s), 2,95 palabras por segundo más las pausas del guion. Tramo más largo sin acción nueva: 2,4 s. **No usar para animar:** se recalculan con la voz.

| Beat | Empieza | Dura | Acciones y segundo estimado |
|---|---|---|---|
| 01 | 0:00.0 | 7.3 | `Tu` 0.0 · `bajito` 1.7 · `crees` 3.0 · `Messi` 4.4 · `como` 5.8 · `uno` 6.4 |
| 02 | 0:07.3 | 8.8 | `Eso` 0.1 · `tratamiento` 2.1 · `once` 4.5 · `treinta` 5.9 · `niño` 6.9 · `nueve` 8.2 |
| 03 | 0:16.1 | 7.4 | `Su` 0.1 · `suficiente` 1.5 · `Entonces` 2.8 · `noche` 4.8 · `aprendió` 5.5 · `él` 6.5 |
| 04 | 0:23.6 | 7.8 | `Su` 0.1 · `broma` 1.8 · `sé` 3.5 · `Maradona` 5.2 · `vas` 5.9 · `alto` 7.2 |
| 05 | 0:31.3 | 8.8 | `Según` 0.1 · `más` 2.1 · `mes` 3.8 · `mamá` 4.5 · `ayuda` 6.2 · `sin` 7.9 |
| 06 | 0:40.1 | 8.5 | `Con` 0.1 · `España` 1.8 · `Barcelona` 3.5 · `cerca` 4.2 · `cuarenta` 5.2 · `bajito` 6.9 |
| 07 | 0:48.6 | 8.5 | `En` 0.1 · `arriesgarse` 2.1 · `trece` 3.8 · `Rexach` 5.9 · `bastó` 6.5 · `diez` 7.6 |
| 08 | 0:57.0 | 8.5 | `En` 0.1 · `Rexach` 1.8 · `servilleta` 3.1 · `Después` 4.8 · `cargo` 6.5 · `tratamiento` 7.9 |
| 09 | 1:05.5 | 8.8 | `Esa` 0.1 · `talento` 2.1 · `repuso` 3.1 · `faltaba` 4.5 · `reciben` 5.5 · `ninguno` 7.2 |
| 10 | 1:14.3 | 8.1 | `Messi` 0.1 · `midiendo` 0.8 · `nueve` 2.1 · `Él` 3.8 · `chico` 6.2 · `ágil` 7.6 |
| 11 | 1:22.4 | 8.1 | `Corre` 0.1 · `gira` 1.8 · `lado` 3.5 · `hazlo` 4.2 · `verás` 5.9 · `frenar` 7.6 |
| 12 | 1:30.5 | 8.8 | `Pero` 0.1 · `primo` 2.5 · `ocho` 3.2 · `Su` 4.6 · `pelota` 6.6 · `nadie` 7.6 |
| 13 | 1:39.3 | 8.1 | `Mientras` 0.1 · `él` 1.5 · `Valverde` 3.1 · `Barcelona` 5.2 · `contó` 5.9 · `rival` 7.6 |
| 14 | 1:47.4 | 8.5 | `Entonces` 0.1 · `cuando` 1.8 · `hacer` 3.5 · `Pon` 4.2 · `míralo` 5.9 · `primeros` 7.6 |
| 15 | 1:55.9 | 8.1 | `Cristiano` 0.1 · `quince` 1.1 · `cuerpo` 3.1 · `Al` 4.5 · `parece` 5.2 · `aire` 7.6 |
| 16 | 2:04.0 | 8.5 | `Esa` 0.1 · `arriba` 2.5 · `aguantar` 3.5 · `suma` 5.2 · `Champions` 7.2 · `Messi` 7.9 |
| 17 | 2:12.5 | 8.2 | `Pero` 0.1 · `grande` 1.5 · `años` 2.9 · `pasaron` 3.5 · `menos` 5.6 · `tosco` 6.9 · `moverse` 7.6 |
| 18 | 2:20.6 | 8.8 | `En` 0.1 · `conservar` 1.5 · `misma` 2.5 · `treinta` 4.2 · `regates` 6.2 · `nadie` 6.9 |
| 19 | 2:29.4 | 7.8 | `Durante` 0.1 · `años` 0.8 · `ellos` 1.8 · `Balón` 3.1 · `dos#2` 4.8 · `cinco` 6.5 |
| 20 | 2:37.2 | 7.5 | `Pero` 0.1 · `tres` 1.2 · `Cristiano` 2.2 · `levantó` 4.2 · `Cristiano#2` 5.9 · `falta` 6.9 |
| 21 | 2:44.7 | 8.5 | `Además` 0.1 · `ciento` 1.8 · `pases` 2.5 · `No` 4.5 · `termina` 5.2 · `inventa` 7.2 · `otros` 7.9 |
| 22 | 2:53.1 | 8.1 | `El` 0.1 · `Barcelona` 2.5 · `oportunidad` 3.8 · `ver` 4.5 · `antes` 5.5 · `puso` 7.2 |
| 23 | 3:01.2 | 7.8 | `Mándaselo` 0.1 · `sacar` 2.1 · `Dile` 4.2 · `mire` 5.5 · `después` 6.5 · `mida` 7.2 |

### beat_01 · sentirse pequeño
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Tu` | PM | Fotograma 0: el hijo entre dos hombros más altos que él; mira a uno y a otro | A 1,15 m, avanza |
| `bajito` | = | Los compañeros se alinean por altura y él queda al final, con un escalón evidente | Sigue |
| `crees` | PP | El papá, con la cinta en la mano, aprieta los labios | Corte a la altura del papá |
| `Messi` | PG | La puerta cerrada; Messi de once años de espaldas. La cinta sube de golpe | Corte, cámara recta |
| `como` | = | La silueta adulta crece a su lado | Quieta |
| `uno` | = | La silueta choca con la marca y se detiene. **1,60 M** | Golpe mínimo |

### beat_02 · el pronóstico
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Eso` | PD | La marca de 1,60 y la mano del médico con la escuadra. ESTIMACIÓN DE SU MÉDICO | Nace de la marca anterior |
| `tratamiento` | PM | El médico la confirma con la cabeza; el niño lo mira desde abajo | Retrocede |
| `once` | = | La escuadra baja por la cinta hasta su cabeza | Baja con ella |
| `treinta` | PP | Toca su pelo. **1,30 M** | Se detiene |
| `niño` | PG | Entra un niño más pequeño de edad y se pone a su lado | Retrocede |
| `nueve` | = | Son iguales de altos. Se miran, extrañados | Quieta |

### beat_03 · noches
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Su` | PD | De noche: la primera raya de lápiz en la puerta | Muy cerca, sube apenas |
| `suficiente` | = | Salen dos rayas más, casi pegadas; su dedo las recorre | Quieta |
| `Entonces` | PM | Cama y lámpara. Mamá deja el estuche en la mesita | Corte |
| `noche` | = | En la ventana la luna cruza varias veces; cambian los pijamas | Quieta |
| `aprendió` | PD | La mano de mamá ofrece el aplicador cerrado; la del niño lo recibe | Acerca |
| `él` | PP | Su cara: respira hondo y afirma. La luz se apaga suave | Quieta |

### beat_04 · alivio
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Su` | PM | Consulta de día. El médico, sentado a su altura, estira la cinta | A la altura del niño |
| `broma` | = | Contiene la risa y levanta un dedo | Avanza |
| `sé` | PG | Hace rodar la pelota y se encoge de hombros | Corte |
| `Maradona` | = | Aparece en la pared la silueta de rizos | Gira un poco |
| `vas` | PM | La cinta sube por encima de la silueta | Sube con ella |
| `alto` | PP | El niño, de puntillas, ríe | Corte |

### beat_05 · el dinero
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Según` | PD | El estuche en la mesa de cocina. SEGÚN LA PRENSA | Baja |
| `más` | = | Los billetes se apilan. **MÁS DE 900 DÓLARES AL MES** | Quieta |
| `mes` | = | Cae la hoja del calendario; la pila desaparece y vuelve a empezar | Quieta |
| `mamá` | POV | Por la ventana, desde los ojos del niño: ella sale con el sobre | Corte |
| `ayuda` | PG | La luz pasa a tarde y ella vuelve, más despacio | Quieta |
| `sin` | PP | Abre el sobre vacío, lo ve a él y sonríe | Acerca a su cara |

### beat_06 · el viaje
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Con` | PD | Botines pequeños y ruedas de maleta en el túnel | A ras de piso, lo sigue |
| `España` | PG | Su silueta contra la luz de salida. ESPAÑA · 13 AÑOS | Se queda atrás |
| `Barcelona` | = | Deja la maleta y entra corriendo en la luz | Avanza |
| `cerca` | POV | Desde sus ojos: pechos y brazos | Corte, 1,30 m de alto |
| `cuarenta` | PG | La cámara sube y lo descubre en medio. **CERCA DE 1,40 M** | Sube y se pone recta |
| `bajito` | = | Los demás bajan la vista hacia él; él mira la pelota | Avanza |

### beat_07 · diez minutos
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `En` | PM | Tres adultos en la banda discuten sobre la carpeta | Lateral |
| `arriesgarse` | PD | La cierran: **13 AÑOS** | Acerca |
| `trece` | PG | Detrás, el niño sentado sobre la pelota espera | El foco pasa al fondo |
| `Rexach` | PM | El directivo mayor echa a andar y arranca el cronómetro | Camina con él |
| `bastó` | PG | Tras él, el niño deja atrás a uno y a otro | El foco pasa al niño |
| `diez` | PD | El pulgar para el reloj. **10 MIN** | Corte |

### beat_08 · la servilleta
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `En` | CEN | Una mano aparta la taza. DICIEMBRE DE 2000 | Desde arriba |
| `Rexach` | PM | Es el hombre del cronómetro: destapa el bolígrafo | Sube a su cara |
| `servilleta` | PD | Firma con un trazo ilegible y el papel se arruga | Baja |
| `Después` | PM | La servilleta doblada llega al sobre vacío | La sigue |
| `cargo` | = | El sobre se llena junto al estuche | Quieta |
| `tratamiento` | PP | La mamá suelta el aire y cierra los ojos | Acerca |

### beat_09 · lo que no hizo
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Esa` | PG | Messi de trece, la cinta y una pelota quieta | Recta |
| `talento` | PD | La pelota sola en el césped, inmóvil | Baja a ella |
| `repuso` | PG | El tramo hueco se rellena; él sube con la cinta | Sube |
| `faltaba` | = | La cinta se detiene justo ahí | Quieta |
| `reciben` | PM | Tres niños abren estuches iguales y toman sus pelotas | Lateral |
| `ninguno` | PG | Juegan contentos; él cruza entre ellos con la pelota pegada al pie | A la altura de las rodillas |

### beat_10 · pasa la marca
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Messi` | PM | El niño camina por detrás de la cinta, junto a la puerta | Lateral |
| `midiendo` | = | Sale adulto; su cabeza rebasa la marca de 1,60 | Sigue |
| `nueve` | PP | La cinta llega a su coronilla. **1,69 M** | Quieta |
| `Él` | PG | Estadio: dos defensas grandes cierran el paso | Corte |
| `chico` | PM | Se agacha y pasa entre los dos | Baja con él |
| `ágil` | = | Los defensas se estorban al girar; él ya está lejos | Gira |

### beat_11 · pruébalo
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Corre` | PD | Zapatos del papá, pasitos por el pasillo | A ras de piso, lo sigue |
| `gira` | = | Pisa la raya y gira en el sitio | Se detiene |
| `lado` | PM | El hijo, de juez, levanta el pulgar | Sube |
| `hazlo` | PG | El papá vuelve al inicio y arranca con zancadas | Recta |
| `verás` | PD | Un pie se pasa de la raya, y el otro también | A ras de piso |
| `frenar` | PG | Frena con las manos en el sofá; el hijo mide con pasos cuánto se pasó | Quieta |

### beat_12 · el primo
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Pero` | PM | El primo bajito, en el sofá, con los pies en la mesa | Avanza |
| `primo` | = | Se enciende la repisa: ocho pelotas doradas. Se peina, orgulloso | Retrocede |
| `ocho` | PG | Estira la mano y desaparecen una por una | Quieta |
| `Su` | PP | Se encoge de hombros y mira el televisor | Gira |
| `pelota` | PG | En la pantalla, todos detrás de la pelota | Entra en la pantalla |
| `nadie` | = | Pasa de largo y encuentra a Messi, solo | Sigue |

### beat_13 · la cinta se acuesta
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Mientras` | PG | Jugadores cruzan corriendo por delante | Lateral, a 0,8 m |
| `él` | PM | Messi camina y gira la cabeza a un lado y a otro | A su paso |
| `Valverde` | PM | El entrenador canoso lo sigue desde la banda. VALVERDE · SU ENTRENADOR | Corte |
| `Barcelona` | PP | Los ojos de Messi saltan de un defensa a otro | Entra |
| `contó` | POV | Vemos por sus ojos: la cinta cae al césped y pierde los números | Flota |
| `rival` | = | Une los huecos entre los defensas y uno queda encendido | Quieta |

### beat_14 · ya lo sabe
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Entonces` | PD | La pelota corre por el césped junto a la línea amarilla | Con la pelota |
| `cuando` | PM | Messi ya está perfilado, sin mirarla | Llega con ella |
| `hacer` | PG | Un toque: la pelota sigue la línea y la defensa queda atrás | Sube |
| `Pon` | PM | El papá y su hijo en el sofá, de espaldas; la jugada, en el televisor | Sale de la pantalla |
| `míralo` | PD | El dedo del niño tapa la pelota; el otro señala al que camina | Acerca |
| `primeros` | PP | El papá se inclina: ya lo ve | Corte |

### beat_15 · el salto
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Cristiano` | PG | Los dos llegan caminando y quedan espalda con espalda. Nombres: MESSI, CRISTIANO | Recta |
| `quince` | = | La cinta sube de una cabeza a la otra. **UNOS 15 CM MÁS** | Quieta |
| `cuerpo` | PM | Cristiano se separa, arranca y flexiona las piernas | Corre a su lado |
| `Al` | PG | Despega contra los focos; dos defensas saltan con él | A ras de césped |
| `parece` | = | Ellos bajan y él sigue arriba: tiempo lento | Gira a su alrededor |
| `aire` | PP | Su frente a un palmo de la pelota. Suspendido | Se detiene |

### beat_16 · a favor
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Esa` | PP | Golpe seco: la pelota sale disparada. **A FAVOR** | Vuelve el tiempo normal |
| `arriba` | PG | Volamos detrás de la pelota por encima de los defensas | Con la pelota |
| `aguantar` | PM | Cae, le cargan el hombro y el que rebota es el defensa | Golpe mínimo |
| `suma` | PG | Desde dentro del arco: las pelotas llenan dos redes; la suya, un poco más. **MÁS GOLES** | Detrás de la red |
| `Champions` | PG | Brotan copas del césped: cinco a su lado, cuatro al de Messi. **MÁS CHAMPIONS** | Atraviesa la red y sube |
| `Messi` | PM | Cristiano sonríe, da un gran salto de festejo y empieza a caer | Desde abajo |

### beat_17 · la factura
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Pero` | PD | Aterriza: las botas se hunden y salta césped. **LA FACTURA** | A ras de piso |
| `grande` | PG | Corre hacia el cono; de él se desprende su sombra joven, clara y ligera | Recta, a 0,9 m |
| `años` | PM | La sombra gira más cerrado y se adelanta | Sigue a los dos |
| `pasaron` | PD | Él clava la bota: el muslo se tensa y el tronco sigue un poco más | A ras de piso |
| `menos` | CEN | Las dos huellas: la joven, cerrada; la de hoy, más ancha y con un paso de más. **MÁS PESO QUE FRENAR** | Desde arriba |
| `tosco` | PG | Aprieta los dientes, empuja con las dos piernas y completa el giro, firme | Baja |
| `moverse` | PP | Suelta el aire y levanta la cabeza | Se detiene a su altura |

### beat_18 · casi igual
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `En` | PG | Mismo cono y mismo encuadre: llega Messi con su sombra joven | Recta, a 0,9 m |
| `conservar` | PD | Pasitos cortos, freno y giro: los pies de los dos casi coinciden | A ras de piso |
| `misma` | CEN | Sus dos huellas casi se pisan. **CASI IGUAL** | Desde arriba |
| `treinta` | PM | Cara con más barba y unas canas. **39 AÑOS** | Corte |
| `regates` | PG | Deja atrás al primero y al segundo | Lo persigue pegada al piso |
| `nadie` | = | Pasa al tercero; la cámara cruza por el mismo hueco | Atraviesa |

### beat_19 · el suelo se levanta
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Durante` | PG | Al salir del regate se encuentra a Cristiano de frente. Se apagan las gradas | Frena de golpe |
| `años` | PM | Patean a la vez: dos pelotas suben y se vuelven doradas | Entre los dos |
| `ellos` | PD | El césped se levanta un escalón bajo cada uno; tierra que cae | A ras de piso |
| `Balón` | PG | Segundo y tercer disparo: las torres trepan | Sube con ellas |
| `dos#2` | = | Cuarto y quinto; se tambalean y recuperan el equilibrio | Gira alrededor |
| `cinco` | PM | Mismo nivel. **5 – 5 · 2017**. La cinta cruza de cabeza a cabeza: Cristiano sigue siendo más alto | Recta, quieta |

### beat_20 · el más bajito, arriba
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Pero` | PD | Messi patea otra vez: su torre sube un escalón | A la altura de los pies |
| `tres` | PG | Dos más. Su cabeza alcanza la de Cristiano y la pasa | Quieta, recta |
| `Cristiano` | = | Cristiano levanta la vista hacia él. **8 – 5**. Su torre sigue encendida | Se inclina hacia arriba |
| `levantó` | PM | Allá arriba, Messi alza la copa entre papelitos | Sube y gira |
| `Cristiano#2` | PG | Los papelitos caen hasta Cristiano, junto a un pedestal iluminado y vacío | Baja con ellos |
| `falta` | PP | Atrapa uno en la mano, sereno | Se detiene |

### beat_21 · caer con la pelota
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Además` | POV | Desde lo alto de la torre: la cancha entera. Messi suelta la pelota | Se asoma |
| `ciento` | CEN | Caemos con ella; al tocar el césped enciende una línea, y otra, y otra | Cae en picada |
| `pases` | = | La cancha se cubre de líneas. **UNOS 150 PASES DE GOL MÁS** | Frena sobre el césped |
| `No` | PG | Messi, ya abajo entre defensas más altos, corre hacia la pelota y arma la pierna | A ras de piso |
| `termina` | PM | Amaga el tiro y dos se tiran | Quieta |
| `inventa` | PG | La pelota pasa por un hueco que no se veía, hacia un compañero solo | La sigue |
| `otros` | PP | El compañero marca, se gira y lo señala | Corte |

### beat_22 · la puerta se abre
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `El` | PD | La puerta y su cinta; se enciende el tramo de 1,60 a 1,69 | Sube |
| `Barcelona` | = | La servilleta queda prendida al lado | Gira un poco |
| `oportunidad` | PM | Messi niño y Messi adulto, juntos, las miran | Retrocede |
| `ver` | PG | La puerta se abre: detrás está la cancha encendida | Avanza |
| `antes` | = | La cinta se suelta, cae y corre por el césped | Cruza la puerta |
| `puso` | PP | El adulto mira hacia un hueco que nadie más mira | Corte |

### beat_23 · mirar primero
| Ancla | Plano | Qué pasa | Cámara |
|---|---|---|---|
| `Mándaselo` | PM | El papá del inicio, con el bolso al hombro y la cinta estirada | A su altura |
| `sacar` | PG | Llama a su hijo con la mano; el niño no lo ve | Sobre su hombro |
| `Dile` | PD | La pelota llega a los pies del niño | A ras de césped |
| `mire` | PG | Gira entre los dos más altos y se va | Lo sigue |
| `después` | PP | La cinta se enrolla sola en la mano del papá | Corte |
| `mida` | PM | Se arrodilla a su altura y le pone la mano en la cabeza; los dos ríen | A 1,15 m, como al inicio |

## Ritmo
- Alternar altura de cámara además de tamaño de plano. Nunca dos beats seguidos empiezan igual.
- Después de cada cifra (1,60; 1,30; 1,69; 15 cm; 5 – 5; 8 – 5), medio segundo sin movimiento nuevo de cámara.
- Las filas marcadas son el mínimo. Con el audio real, ningún tramo pasa de 2,6 s sin acción.
- Tres descansos de humor: 04, 11 y 12. Tres silencios de imagen: 05 (`sin`), 17 (`moverse`) y 20 (`falta`).
- La caída del 21 no pasa de 1.300 px/s en pantalla: el vértigo lo dan las líneas que se encienden, no la velocidad.

## Crítica visual

Pendiente: se escribe con las escenas hechas, abriendo los fotogramas a tamaño completo. Los defectos ya vistos en la muestra están arriba, en su propia sección, y no cuentan como esta crítica.
