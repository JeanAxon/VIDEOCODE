# Ficha de escenas — mujeres_al_volante (piezas listas para animar)
## Estado (2026-12-24)
- Beats 01 a 04: ANIMADOS sobre los fotogramas aprobados (`styleframes/aprobados_01_04/`). Falta el visto bueno del dueño, el juicio de `piezas` y el `ritmo` completo. Secuencias en `salida/mujeres_al_volante/secuencias/`.
- Beats 05 a 08: 16 FOTOGRAMAS QUIETOS por aprobar (`styleframes/beats_05_08.png`). No animar sin el visto bueno del dueño.
- Beats 09 a 16: pendientes. `proyecto.js` los rellena con `beatBanco` y las piezas de `PENDIENTES`. Al construir uno, pásalo a `REALES`, bórralo de `PENDIENTES` y actualiza su `beat` y `seg` en `piezas.json`.
## Cómo está hecho un beat
- `armarBeat` (`montaje.js`) con planos `{ tipo, en, cuadros, montar }`. `utileria/escena.js` da `decorado`, `persona` (elenco compartido: no llames a `crearPersona`, tarda segundos), `entrar`, `quieto`, `posarEl`, `posarElla` y `gesto(nombre, cambios)`. El contenido se construye al verse por primera vez. Banco de vistas: `banco/index.html`, no va en el video.
- `quieto` (una sola pose) es solo para fotogramas. Para animar, `utileria/accion.js`: `poses(t, claves)` (cada clave `{t, d, q, ...}` hereda la anterior; `q` 0 es suave y hacia 0.6 rebota), `viva` (parpadeo y respiración), `mecerLlaves` (después de `sujetar` o `posarEl`), `mecerPelo` (después de `posar`), `golpe` y `camina` para la cámara.
- Al animar: empieza cada plano ya en acción, llega a la pose aprobada antes de su palabra y deja reposo. Rótulo que cambia en un corte: `seco: true`. Trazo progresivo en el rocío: `trazado.conLiso(liso)` y `.trazar([k1, k2])`.
- Lo que falló al animar: mano que entra desde la cámara se ve gigante (que entre desde un lado); botella que cruza la cara al chocar; llaves que caen sobre el subtítulo; cabeza baja que mete la melena en la blusa (`mecerPelo` ya lo corrige); cabeza de ella que tapa la vista cenital (`dedoEn` admite `estira`).
- Dedo sobre un punto: `dedoEn` en `beat_04.js`. Alturas del cofre: `cofreY` en `carro.js`. Rocío y trazos: `rocio` en `objetos.js`.
- Zonas: rótulos en y 64 a 236; subtítulo en 872 a 960; llaves, manos que cuentan y caras por encima de 850.
## Beats 05 a 08 (al animar)
- `laboratorio.js`: `pantalla().fase(f)` (franjas que SUBEN), `luzFranjas(grupo, desde, hacia, { n })` (reflejo suave SOLO en la ropa: `limpio` deja la cara sin franjas; no lo muevas con `offset`, subirían a la cara), `yemaEn` (índice a un punto) y `miraHacia` (ojos a un punto; solo la usa ella en 06). Señalan hacia arriba porque arriba es igual visto de frente y de espaldas; izquierda y derecha se invierten al cambiar la cámara.
- 05: `en: 'ellas'` para el piso y `en: 'no'` para su cara. En el piso, encuadra bajo la rodilla y no dobles hacia atrás la canilla (se pliega el tobillo). Mesón a 1,42 para que las pilas queden sobre el subtítulo. 7 carpetas contra 6: no subas la diferencia. `zapato.js`: zapatos de los dos, con origen en el tobillo; `posar` los orienta.
- 06: con el asiento lejos, `sentado(..., { dz: LEJOS })` y `mover({ corre: LEJOS })` a la vez; los pedales están en z 1,09. El cinturón va oculto (carro apagado): recogido parecía un poste. `ceñida: true` cierra la falda sobre los muslos (solo sentada y vista de lado).
- 08: `botellaClara()` deja ver a través y su etiqueta va girada. En el fotograma la botella ya está plantada: falta animar la mano de ella que la quita y la planta. El muro va detrás, girado, y ellos en tres cuartos hacia él.
## Piezas (carpeta `utileria/`)
| Pieza | Llamada | Notas |
|---|---|---|
| Él, ella, amiga | `crearPersona('el' / 'ella' / 'amiga')` y `.posar({...})` | Metros del mundo. La amiga, solo de espaldas |
| Llaves | `llaves(0.88)`, `.encarar(-0.55)` | 0,88 en la mano. El aro pasa entre las yemas (no des `mira`); `encarar` gira las llaves hacia la cámara |
| Botella, vaso | `botella({ nivel })`, `vaso(nivel)` | `.pie` = altura de la base |
| Celular | `celular().estado({ modo })` | `escribir`, `mama`, `enviar`, `nada` |
| Tapas | `tapaCerveza()` con `sombraApoyo(0.036)` debajo; `.volcar()` para dejarla boca arriba | Sin esa sombra flotan |
| Tablero | `tablero()` y `.ponTapa('ellos', i)` | 10 y 10 llaves en `.llaves.ellos` / `.ellas`. Va en `SITIO_TABLERO` (`lugar.js`), con `lucesNoche(g, { en: [x, 0, z + 0.5] })`; en otro sitio flota. La tapa cuelga del aro con una cadenita |
| Carpetas, conos | `pila(n, color)`, `cono()` | `pila().alto` para la altura |
| Carro por fuera | `carro(color, { faros })`, `.faros(k)`, `.ruedas` | Mira a +X; mide 6,9 de largo |
| Cabina | `cabina()` en `cabina.js` | Mira a +Z; ella en +X (a la derecha vista desde el cofre) |
| Cinturón | `cinturon(p, puesto)` en `cinturon.js` | Añádelo al grupo y llama `.poner()` después de cada `posar`. Sirve delante y atrás |
| Limón, rocío | `rodajaLimon()`, `rocio(altura, { x0, x1, z0, z1, lineas })` | La rodaja se cuelga del borde del vaso |
| Lugares | `lugar()`, `calle({ cielo })`, `muroFranjas()` | `calle().avanzar(m)`, `muroFranjas().fase(f)` |
## Cabina
- `c.ver({ techo, puertaI, puertaD, asientos, retrovisor, parabrisas, cofre: false })` quita partes según la cámara. Los vidrios solo se ven desde fuera: con la cámara delante del tablero mirando atrás, `parabrisas: false`; desde el copiloto, `puertaD: false`.
- `c.mover({ corre, guantera })`, `c.girarVolante(a)`, `c.encender(k)`, `c.ponerLlave(sí, giro)`. Puntos: `c.contacto`, `c.enConsola`, `c.enGuantera`.
- Sentarse: `p.posar({ ...sentado(p, 'conductora' | 'copiloto' | 'atrasI' | 'atrasD'), ...regazo(p) })`.
- Manos al volante: `manoI: manoVolante(ella, 'I')`, `manoD: manoVolante(ella, 'D')`; con el mismo `giro` del volante.
- La calle va a `y = -0.42`. El carro no viaja: se mueve la calle.
- Beat 06: sin correr el asiento, los pies de ella quedan antes de los pedales. Corre a la vez `mover({ corre })` y `sentado(..., { dz })`.
- Carro en marcha: los dos llevan cinturón siempre (`enCabina` ya lo pone en `cintos`). Con el carro apagado (beat 14 y la guantera del 15) puede ir recogido en el pilar: `.poner({ abrochado: false })`. Atrás, con la amiga al volante (beat 15), los dos abrochados. `.poner()` busca la ropa con rayos y tarda más que un `posar`: si el torso no se mueve, basta llamarlo una vez por plano.
- Él solo se sienta de copiloto o atrás. Nunca `conductora`.
## Expresiones (`gestos.js`)
`descaro`, `hartazgo`, `verguenza`, `triunfo`, `susto`, `complicidad`, `neutra`. Saca `cabeza` antes de usar: `const { cabeza, ...cara } = CARA.susto`.
- `mira: [x, y]`: x positivo mira hacia su izquierda. La única mirada a cámara es la de ella en el beat 06.
## Manos (`agarres.js`)
- `manoCon(p, lado, tipo, punto, dedos, palma, codo)` y luego `sujetar(p, lado, objeto, tipo)`, siempre después de `posar`.
- Tipos: `llaves` (pinza), `botella`, `vaso`, `celular`, `escribir`, `volante`, `palma`. Brazos cruzados: `CRUZADOS` en `banco.js` (la mano de abajo descansa por fuera del codo).
## Luz y cámara
- Noche: `lucesNoche(g)` y `environmentIntensity` 0,16. Naranja del lado de él, azul del lado de ella.
- Cabina: `lucesCabina(g, 'noche' | 'quieto' | 'tarde', { celular, interior })`. `interior: 1.5` a `2.2` solo para detalles vistos desde los asientos. No subas la luz principal: el techo cruza los ojos.
- Dos personas de pie: cámara a 5 m, fov 32. Primer plano: 1,80 m, fov 24. Cabina: tres cuartos por fuera del parabrisas, `[1.50, 1.74, 3.25]` hacia `[0.07, 1.47, 0.2]`, fov 42; de frente, los pilares quedan fuera y parece carrito de golf. Lejano de la cámara 60 m: en `calle()` no pongas la cámara más allá de z = 14.
## Qué cuidar
- Llaves en la palma abierta: rígidas, sobresalen de los dedos. Plano corto y cerrar pronto el puño.
- Ella sentada, vista desde delante y abajo: se ve el hueco oscuro de la falda. Encuadra por encima de las rodillas o cruza las manos. Ella sentada, de lado: queda una línea muy fina en el doblez de la cadera.
- Guantera: `mover({ guantera: 1 })` abate la tapa hacia abajo (portavasos por dentro, sin rebordes a los lados: con ellos parecía cajón). Celular: `position.copy(c.enGuantera)` y `rotation.set(...c.giroCelular)`; cámara de la vista `cabina_guantera`. Botella vista de frente: los cuatro dedos cruzan casi paralelos y del pulgar solo asoma la punta, detrás del vidrio.
- Beat 12: plano medio de la vista `mano_celular`, desde el sitio del copiloto (`puertaD: false`, `asientoD` oculto), con las luces naranja y azul bajadas. `enCabina` admite `cabezaElla`, `miraElla` y `caraElla` como objeto. No vuelvas al primerísimo plano de la mano: falló tres veces.
- Llaves de cerca: desde el lado de él (vista `mano_llaves`, sin ella en cuadro); de frente, el brazo en escorzo parece un globo. Un `posar` cuesta unos 60 a 80 ms por persona: no llames dos veces por fotograma.
## Fallas resueltas (para no repetirlas)
- Manchas oscuras en la blusa de ella: no eran sombra ni textura. El busto eran dos lomas cortas y su parte de abajo miraba al piso. Ahora es un solo volumen que baja largo hasta la cintura y se apaga antes del bajo (`pliegues` en `persona.js`). Sombra dura sobre la ropa: en ese decorado baja `luces.clave.shadow.intensity` (0,42 a 0,55) y su `mapSize`; no quites la sombra. Alguien sentado dentro de `carro()`: pósalo y ciñe el cinturón con el grupo sin girar; después mete el grupo en el carro (`sitioElla` en `beat_03.js`). Parabrisas claro solo en ese carro. b04_p3: el carro se corre `DZ` en z para que el cofre llene el cuadro; los demás planos lo devuelven a 0. Manga que parecía espuma: era corta, gruesa y con el borde redondo. Ahora llega a la muñeca, con dobleces finos (`arrugar`) y puño hueco con pespunte y botón (`crearPuño`). Labios de ella salidos de perfil: menos bulto y mentón más adelante (`cabeza.js`). Botella de cabeza: la palma estaba al revés; con los dedos hacia +X o −X, la palma mira a +Z.
- Cuello de camisa: se corta sobre el torso ya posado y la tela junto al cuello no se mueve con los brazos (`crearUnion`). Grietas en la boca: era el casquete de pelo, que pasaba por debajo de la cara. Ahora solo existe donde hay pelo. Boca rota: labios en un solo anillo y abertura recortada en la piel con la misma curva (`cabeza.js`). No vuelvas a hundir la malla. Hombros y base del pulgar: `fundir` en `malla.js` lleva las dos mallas a una piel común. Dedos: solo comparten sombreado (`empalmarNormal`). Oreja (`oreja.js`): se veía por detrás porque su giro estaba al revés. Es una sola cáscara y su borde delantero se pega a la piel con la `sdf` de la cabeza. Muñeca: `mano.unir(carne)` funde mano y antebrazo en cada `posar`; no lo quites de `persona.js`.
