# Ficha de escenas — llamada_voz_clonada
Los 22 beats están animados, integrados en `proyecto.js` y con la última pasada de continuidad hecha (2026-12-25).
Todo tiempo sale de `w('palabra')` o `w('palabra', 2)`. `e` es el mundo único: cada plano llama primero a `e.lado(...)`, que apaga y repone todo.
## Piezas (`utileria/`)
| Pieza | Archivo · función | Notas |
|---|---|---|
| Mundo | `mundo.js` · `e.lado('dia'/'noche'/'gris'/'prueba', { madre, hijo, celular })` | `planos()` guarda los siete cuadros de la prueba |
| Planos y acciones | `actores.js` · `planoCon`, `construirCon`, `puerta(e, k)`, `hijoConPan`, `COLORES`, `ELLA` | `hijoConPan`: `alza`, `saluda`, `oreja`, `paso` |
| Entrada del hijo | `beats/beat_01.js` · `entraHijo(e, s)`, `DURA_PASO` | El 05 la recorre al revés; sirve para la 21 |
| Rebobinado | `armarBeat({ rebobina: [desde, hasta] })` | Flechas y franjas; sirve para la 08 |
| Personas | `elenco.js` · `posarConTelefono`, `enLaOreja`, `aCuerpo`, `CARAS`, `PECHO` | Caras: susto, duda, terror, valor, alegre |
| Madre | ficha `madre` + `pelo.js` | Pelo mate con menos contraste entre canas |
| Desconocido | `desconocido.js` | Capucha de tela caída, felpa jaspeada (`felpa`), cuello amontonado, bolsillo cosido. Celular con `OREJA_CAPUCHA` (`elenco.js`) |
| Suéter que se teje | `sueter.js` · `.poner({ torso, mangas: [der, izq] })` | 0 nada, 1 completo |
| Sala del experimento | `sala_prueba.js` · `e.sala().ver([...])` | `gente.poner(fn)`, `oyente`, `perchero`, `hoja`, `lapiz`. Se construye al pedirla |
| Celular gigante que separa los dos lados | `ventana.js` · `ventana(e).pintar((cam2) => …, ambiente)`, `.poner(camara, sitio)`, `.sitio(p)`, `.enCristal(u, v, sale)` | Al llegar a `LLENA` se cruza sin salto. `sitio` lleva un punto de la pantalla a la escena (hilo, brazo) |
| La otra tarde (suéter mostaza, retrato de Carlitos, perchero) | `otra_tarde.js` · `otraTarde(e)` | Solo 06 y 07: él va sin suéter rojo |
| Pulgar sobre la pantalla | `pulgar.js` · `sostenerConPulgar`, `BOTON` | Más de 0,02 de alza y el pulgar se ve flotar |
| Disfraces con etiqueta de tienda | `disfraces.js` · `.saco(k)`, `.gorra(k)`, `.nudo()` | Sin insignias |
| Él al teléfono, auricular en mano | `llamada.js` · `posarEl`, `habla`, `auricularEnMano`, `PARTIDO` | |
## Luz, cámara y continuidad
- 1 unidad ≈ 59 cm. Lente 34 siempre. `ambiente`: día 0,34 · gris 0,20 · noche 0,05 a 0,07.
- Con título, la coronilla queda bajo y 250. En 01, 02 y 05 ella está en `ELLA` (−0,35, −1,3).
- El celular va en la mano derecha de ella. En la 02, de `Suena` a `ruega`, lo sostiene el hijo en su oreja.
- La mano alcanza 0,65 unidades desde el hombro: más lejos, el teléfono flota o queda detrás de la mano.
## Beats 11 a 15: piezas
- `otra_noche.js` · `otraNoche(e).encender()`: lámpara, reloj, ventana con luna y NÚMERO DESCONOCIDO con `.pantalla.poner(seg, boca, lejos)`. De noche ella va a la izquierda del fijo: así la puerta queda fuera.
- `.alumbrar(x, z, i)`: relleno cálido sobre la cara. Sin él, la piel y el pelo del 14 salían tan oscuros que parecía otra mujer. `cuadros_14.js` lo pone solo; el 15, a 1,5.
- `bata.js` · `madreDeNoche()`; `agenda.js` (lista de contactos, `deFrente(cel)`, `AGARRE_BOTON`, `AGARRE_LISTA`); `mitades.js` (pantalla partida); `cuadros_14.js` (`lee`, `enElFijo`, `tapaBoca`, `indiceIzq`).
## Beats 16 a 19: hechos
- Piezas: `etiqueta_cuello.js` (`cuelloVuelto(persona, { etiqueta })` con `.abrir(k)` y `.sitio(a, v)`; `etiquetaTela('pastel'|'huella'|'vacia')`; `aguja`), `dinero_hilo.js` (`dinero(e).poner(t, { u, pisa, tira, vuelan, traga, minuto })`: fajo, hilo, celular DINERO ENVIADO y reloj), `mesa_carpeta.js` (mesa, carpeta con MENSAJES y COMPROBANTE, `mochila(e)`), `acciones_16_19.js` (`posarEn` con altura de cadera para sentarse, `alTelefono`, `relleno`, `calleNoche`).
- Para 21 y 22: `cuelloVuelto` sirve tal cual; lo bordado son rizos sin letras y el índice los tapa. Una etiqueta en blanco significa «no la tiene» (17).
- De noche hace falta `relleno(e, punto, 2.6)` frente a la cara: sin él la piel sale casi negra.
- `crearHilo` (`sueter.js`): tres cabos retorcidos (03, 09, 11, 18, 19 y 20). `crearHilo()` sin grosor se posa en el suelo (y = 0) con sombra; con grosor no (`{ posa: true }` lo activa).
## Pendiente
- No quitar la última línea de `proyecto.js` (dibuja el fotograma 0): sin ella la primera captura sale negra.
- 05 y 19: ella no da sombra sobre la puerta (parecía otra persona); `e.lado` se la devuelve en el plano siguiente.
- Los planos se declaran `plano({ tipo, en }, montar, extra)`; `tipo` es el encuadre con el que abre.
- 06: no hay timbre de teléfono fijo en el banco; suena `campana_mostrador`.
- Compuertas sin correr: `ritmo`, `piezas` (juicio a ciegas), `partitura`, `auditar:estetica`.
## Tanda 5 (20 a 22): hecha
| Pieza | Archivo · función | Notas |
|---|---|---|
| Segundo golpe | `golpe_dos.js` · `golpeDos(e)` | `.saco()` antes de posarlo; `.maletin.abrir(k)`, `.fajo(pos)` (el de `dinero_hilo.js`), `.billete`, `.pant.poner({ ondas, toca, seg })` |
| Mesa familiar | `mesa_familia.js` · `mesaFamilia(e).encender()`, `enMesa(p, t, pose)` | Los cuatro en rombo: abuela e hijo sentados, pareja detrás, Carlitos delante. `alto: null` = de pie |
| Grupo FAMILIA | `chat.js` · `pantallaChat(foto).poner({ envio, toca, visto, texto })` | La palabra nunca se escribe: solo LA PALABRA ES, y se borra |
| Lejos | `lejos.js` · `lejos(e)` | `.maleta`, `.bus.corre(t)`, `.cuello.abrir(k)`. Pasada la acera, la 21 achica al hijo en perspectiva; `e.lado` le repone el tamaño |
## Piezas corregidas tras el juez (2026-12-25)
- Panadería (`bolsa_pan.js`, `comida.js`): bolsa de papel arrugado con fuelle y boca dentada; `cesta(rx, rz, alto)` de mimbre; `barra()`: pan de pie con cortes; `pan()` sigue siendo el bolillo de cestas y mesa.
- Tarjeta: `sujetarTarjeta(persona, s, tarjeta, { desde })` (`agarres.js`) sigue el plano de la tarjeta. Usarla en vez de `pellizcar`, cuyo índice atraviesa lo rígido.
- `cuelloVuelto`: la solapa se afina hasta morir dentro del suéter. Cambia en 16 y 21.
- `tela_plana.js`: `superficie` y `liston` (tela con canto). Usarlos en vez de `tubo` para cintas, solapas y cinturones.
- Disfraces: camisa con cuello, nudo de tela y saco abotonado, que al quitarlo pasa por delante de la cara; puesto, oculta `cuelloTela`. Con saco, `capuchaAbierta`, `orillasSudadera` y `forroNuca` (`desconocido.js`); con gorra, capucha aplastada; `p.capuchas` decide cuál se ve. Gorra con banda a cuadros y estrella lisa de juguete. `disfraces().piezas` da las partes.
- Capucha: guías `borde`, `silueta` y `pliegues`. El suéter rojo va a 0,036 del cuerpo (`FUERA`): con menos, los pliegues de la sudadera lo atraviesan.
- `p.rTorso(y)` no vale por encima de `F.cuello`: limitar `y` o salen tiras por todo el cuadro.
- `ventana.js` lleva interfaz de llamada arriba y abajo: no poner nada importante ahí. `V.enLlamada(0)` tras `V.pintar` quita píldora y botones si la llamada se cortó o aún no se contesta (11 y 12).
- Gafete: cinta azul propia; en 06 y 07 los cordones se guardan. Suéter suelto: elástico de una pieza. Bata: solapa plana con ribete, cinturón plano con nudo y puntas.
- Pelo de hijo, pareja y Carlitos: mate; con barniz salían líneas claras a contraluz. El de la madre no se tocó.
- Fajo: el hilo sale del nudo por encima de los billetes y entra por el borde alto del celular. En la 22 la pareja se alza al reír.
- `sala_prueba.js`: `VECINOS` y `MOLDES` definen a la gente detallada; sale sola tras la oyente cuando su mosaico (columna 6, fila 12) está vacío. `lapiz.poner` ladea la cola hacia el pulgar.
- 19: de `mensajes` a `para` la cámara es casi cenital y madre e hijo se echan atrás (`arriba`) para que la nariz no entre en cuadro.
