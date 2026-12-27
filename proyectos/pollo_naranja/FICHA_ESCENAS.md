# Ficha de escenas — pollo_naranja (3D procedural)
## Hecho: beats 01 a 21 (todas las escenas), montados en `proyecto.js`
- Fotos: `npm run fotos -- --proyecto=pollo_naranja --fotos="11:1.2,12:3"`. Piezas: `--pagina=banco --fotos="v:<vista>"` (corte_2/3/4/6, corte_blando, estados, dorado, glaseado, salsa, muslos, cocina, olla, rejilla, tapa, humedad, naranja, rallador, jarra, grumoso, sarten, ajo, ajo_dorado, chile, salsa_liquida, salsa_espesa, estallido, verter, palillos, arroz, telefono, aguada).
- Hojas: `salida/pollo_naranja/fotos/tanda1_beats.jpg` (aprobada) , `tanda2_beats.jpg`, `tanda3_beats.jpg` (11 a 15), `tanda4_beats.jpg` (16 a 18) y `tanda5_beats.jpg` (18 corregido a 21); de la 2 a la 5, por ver el dueño. Un fotograma por beat: `video_completo.jpg`.
## Molde de un beat (`utileria/beat.js`)
- `definirBeat(id, [palabras con énfasis], ({ g, capa }, cuando) => { crear piezas; return (t) => dibujar })`.
- `cuando('pollo', n)` = segundo en que se dice. `crearPlanos(g, n)` → `p[i]` y `ver(t, [cortes])`. Los subtítulos salen solos (y≈915).
- Tiempos: `paso(a, b, t)`, `mezclar(a, b, k)`, `llegar`, `caer`, `azar(i)` de `ruido3d.js`.
## Plató (`utileria/estudio.js`)
- `enfocar(pos, objetivo, { frio, luzEn, foco, nitida, radio, fuerza, angulo, luzPos })`. El objetivo cae a y≈555 px. `frio: 1` = luz fría.
- Cámara a 9-13 de distancia; un trozo mide ~2 unidades (= 1 pulgada). Vista desde arriba: `fuerza` 0.6-0.75 o se quema.
- `crearRotulo(capa, { grande, chico, x: 360, y: 92, tam, ancho })`: `\n` en `chico` parte la línea. Junto al termómetro: esfera a la izquierda, rótulo en `x: 535-552, ancho: 330`, nunca encima.
- `crearReloj(capa, { y: 556, r })`, `crearVapor(n, op, { ancho, alto, desde })`.
## Pollo (`utileria/pollo.js`)
- `crearTrozo({ semilla, estado, control, salpica, rug: RUG_HEROE })`; semillas 3 a 6; el protagonista es la 3. `control: crearEstado('palido')` comparte aspecto entre varios.
- Estados: `crudo, crudo_seco, marinado, harina, palido, dorado, blando`. `estado.poner(a, b, k)` pasa de uno a otro sin corte.
- `estado.glasear(-0.3 → 1.6)` baja la salsa; `estado.escurrir(-0.4 → 1.6)` la quita; `estado.empolvar(0..1)` cubre de harina a manchas.
- `crearCorte({ semilla, blando, salpica })` → `mitades[0]` y `[1]`; girar ±1.0 en Y enseña la carne. Es el `corte_ventana` de 11, 12, 18 y 19; sin dorar lleva `pan: PAN_PALIDO`, y devuelve `borde` para las gotas.
- Estado nuevo `humedo`: pálido con la capa blanda y brillante. `estado.manchar([x,y,z], radio, 0..1)`: salsa local que ablanda (punto con `cima(trozo.g, x, z)`). Estado `aguado` + `glasear(1.6)` + `u.uMate` (0..1, apagado por defecto): glaseado hundido y mate del 20.
- `crearMigas(n, semilla, escala, alza)` con `poner(q, suelo)`, `crearMuslo`, `crearMusloCortado`. `alza` < 1: saltan más bajo.
## Capa y polvo (`utileria/capa.js`)
- `crearSeco()` → `poner({ nivel, a, b, junta, moja, grumos, hueco })`, `altura(x, z)`; `crearGrumos(n)` → `poner(k, seco, evita)`.
- `crearLluvia(n, tono, { ancho, fondo, tam })` → `poner(t, desde, hasta, [x,y,z], suelo)`: polvo continuo; sirve para el azúcar de 15.
- `crearNube(tam, op)` → `poner(t desde el golpe)`; sobre fondo oscuro usar `op` 0.1 o tapa todo. `geoMiga(d)`: grano irregular (no usar bolitas lisas).
- `crearTazaMedidora(tono, lado)` → `g.rotation.x` la vuelca, `llenar(k)`; `crearPinzas(abre)`: aprietan en x = ±abre.
## Fritura (`utileria/fritura.js`)
- `crearTermometro(largo, R)`: punta en el origen, esfera arriba; `poner(°F)`; marcas en 165, 325 y 375; si se inclina `g`, girar `esfera` al revés.
- `crearEspumadera(R)`: disco en el origen, mango a +X. `crearHornilla()` → `poner(t, k)`: llama azul (sirve de `llama` en 17).
- `crearMotas(n, alto, nivel)`, `SITIOS` = cinco puestos `[x, z, semilla]` en la olla; escala del trozo 0.68.
## Salsa y cocina
- `salsa.js`: `crearMaterialLiquido({ claro, hondo, aFino, aHondo })`, `crearCharco`, `crearCinta` (hilo que cae), `crearGota`.
- `utensilios.js`: cuenco de vidrio, líquido (`TONOS`), cuchara (líquido o polvo), tenedor, tacita, cuenco de la capa, olla (`nivel`, `mover(t)`), burbujas (`poner(t, [[x,z,r]], k)`), salpicadura, polvo, papel, regla.
- `cocina.js`: mesa, tabla, plato, cuchillo. `beat_01.js` exporta `crearPlatoLleno(control)`; `beat_02.js` exporta `matHumedad` (azul).
## Descanso (`utileria/descanso.js`)
- `crearDescanso({ reloj: [x, z] })` = rejilla, cinco trozos y temporizador; `poner(segundos)`, `estado`, `trozos`, `y`. Como fondo: `g.position` (-0.6, 0, -9); el reloj sale arriba a la izquierda y el rótulo va en `x: 530-540, ancho: 340`.
- Sueltos: `crearRejilla(w, d, alto)`, `crearTapa(R)`, `crearTemporizador(R, alto)` → `poner(seg)`, `crearCucharon(R)` → `llenar`, `labio()` (vuelca con `rotation.z` positivo).
- `crearGotasHumedad(corte.borde, matHumedad, n)` → añadir `.m` a `mitades[0]`; `poner(t, { nace, llega, sale, tiembla })`: quedan en racimos irregulares (`llega: 1`); en 19 basta `llega: 1`, sin `sale`.
- `crearEstallido(gotas)` → `.g` a `mitades[0]`, `poner(t, sale, sigue)`: chorros de vapor al ritmo de las gotas.
- `crearVaporCorte(corte.borde)`: vapor que sale de las hebras y choca con la capa. Corte de frente: `g.rotation.y = -1.4`, `mitades[1]` fuera.
## Naranja y jugo (`utileria/naranja.js`)
- `crearNaranja()` → `raspar(k)`, `hacia` (lado raspado); `crearMediaNaranja()`; `crearRallador()` → `frente(y)`.
- `crearRalladura(n)`: platito; sin llamar a `poner` queda lleno (así vuelve en 17); `poner(t, a, b, desde)` la hace caer.
- `crearJarra(lado)` → `nivel(y)` (`NIVEL.una`), `tenir(a, b, k)` con `JUGOS`, `veta(color, k)`, `mover(t)`, `helar(k)`. `crearGrumosJugo(n)` va dentro de `jarra.g`.
- `jarra.verter(ang, y)`: jugo horizontal con la jarra inclinada (`rotation.z = ang`). `crearRalladura(n, { plato: false, radio, plano: true })`: hilos sobre la salsa; `vaciar(k)` vacía el platito.
## Sartén (`utileria/sarten.js`)
- `crearSarten()`: apoyada en y = 0, fondo `PISO`, borde 0.95, R 2.45, mango a +X (`rotation.y = -0.75`). `crearPelicula()` = aceite. Hornilla: `crearHornilla(1.6)`, mesa oscura en y = -0.95; su luz se baja a (0, -0.45, 0.6), intensidad 5, o quema el acero. Apagada: ocultar su `InstancedMesh`.
- `crearAjoJengibre()` → `poner(t, { cae, jengibre, dora, baila })`; dorado = `dora: 0.8`. `crearChile()` → `poner(t, { entra, suelta, reparte })`.
- `crearSalsaSarten()` → `poner(t, { nivel, cubre, espesa, hervor, giro, surco, monton })`; tonos en `SALSAS`; con `crearCinta` y `monton` cae como miel.
## Mesa (`utileria/mesa.js`)
- `crearPalillos(largo)`: puntas en el origen, varas a +X; `abrir(a)`. `crearLugar(R)`: plato con filo y sus palillos. `crearArroz({ R, alto, n })`; `crearOllaArroz()` → `tapa` suelta.
- `crearTelefono()` → `encender(k)`, `llamar(t, k)`; pantalla en `ALTO_TEL`. `crearAguada(R, semilla, tono)` → `poner(k, t)`: charco por lenguas y gotas; R 1.6 o se sale del plato.
- Parámetros nuevos: `crearCorte({ propia: true })` → `carne.uDora`, `uLuzC`, `uLuzP` (dora el canto; enciende o apaga carne y capa). `crearTermometro(largo, R, punta0)`: 0.44 acorta la aguja (09, 10 y 18).
## Continuidad 18 a 21
- 19 abre con el plano frío del 01 y cierra con el mismo corte, sin salsa. 20: sartén del 17, plato oscuro del 01 y plato claro para el que espera; los palillos salvan el otro trozo en «dejas», aún crujiente. 21: la cámara termina donde empieza el 01, con el teléfono apagado debajo del trozo.
## Defectos que quedan
- 07: la harina en sombra bajo la tacita conserva un moteado grisáceo; el fondo entre grumos se ve liso. 08: a mitad del giro, disco liso (menos de 0.5 s). 09: un trozo tapa un instante la esfera.
- 12: la tapa cubre el temporizador unos 0.5 s; 13 y 14: el reloj sale de cuadro en el cierre de la ralladura y en el acercamiento a los grumos; en 15, casi todo el plano de la soya.
- 14: los grumos, de cerca, recuerdan un poco a palomitas. 15: las vetas del vinagre se ven cremosas antes de aclararse; los rótulos salen de uno en uno, no los tres juntos, para no tapar cuchara ni reloj. 17: el jugo de la jarra se ve más rojizo que el chorro.
- 19: la hoja del cuchillo pasa por detrás del rótulo «2.ª: LA CAPA» unas décimas al bajar y al subir (se lee). 21: al final el trozo tapa «Pollo a domicilio», ya leído 1.5 s antes. Retoques de 19 a 21 en `fotos/retoques.jpg`.
- Falta correr: `ritmo`, `auditar:visual` y la crítica visual de `direccion.md`. Los beats se han visto en fotos sueltas, no en movimiento.
