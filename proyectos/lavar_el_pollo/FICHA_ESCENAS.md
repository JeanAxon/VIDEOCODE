# Ficha de escenas — lavar_el_pollo

## Personas y pollo
Banco para mirarlas: `--pagina=banco/personas --fotos="v:<vista>"` (vistas al final de `banco/personas/proyecto.js`). Todo a escala de `cocina_casa`.
- **Personas** (`persona.js`): `crearAdulta('suegra' | 'nuera' | 'cientifica' | 'mama')` ya sale con estatura y ropa. De pie: `pos: [x, p.alto * p.grupo.scale.y, z]`.
- **Científica**: melena castaña, lentes, bata, cubrebocas y guantes. `p.cubrebocas.visible = false` se lo quita. Con él puesto solo actúan ojos y cejas.
- **Caras** (`caras.js`): `cara('furia' | 'orgullo' | 'asco' | 'burla' | 'maldad' | 'risa' | 'risa_aguantada' | 'riendose' | 'sonrisa_caida' | 'golpe' | 'verguenza' | 'alivio' | 'risa_nerviosa' | 'susto' | 'duda' | 'neutra', { mira })`, `cabezaDe(nombre)` y `entre(a, b, k)`.
- **Parte 09**: `caeSonrisa(k)` da `{ cara, cabeza }`: cae la boca (hasta 0,35), luego las cejas (0,65) y al final mira su plato (1). Luz violeta: `PointLight` abajo y delante, de 1 a 4.
- **Agua** (`agua.js`): `crearAgua({ pollo, boca, fondo, dentro })` y `.mover(t, caudal)`; `caudal` de 1 a 0 cierra la llave (16, 17).
- **Muslos** (`muslos.js`): `crearMuslos()` da la charola con 5 y `piezas` para apoyar bacterias; `crearMuslo()` da uno suelto.
- **Pollo por dentro** (`pollo_por_dentro.js`): `crearPolloPorDentro().calor(k)`; `apagaEn(x, y)` dice cuándo muere cada bacteria y `centro` es la última. El corte mira a +Z.
- **Retrato** (`retrato_mama.js`): `crearRetratoMama({ renderizador, reflejos })` y `.poner({ cierra, asiente, ceño, mira })` en cada fotograma.
- **Manos** (`manos.js`): `palmasEnAlto` (11), `trozar`, `frenar`, `frotar` y `crearEspuma` (15), `mirarPalmas(p, k)` (18; k = 1 las esconde), `manoSobre` para agarrar algo curvo.
- **Lechuga** (`ensalada.js`): `crearHoja(semilla, largo, ancho)` da una hoja suelta.

No funcionó: agua que emite luz (tapa blanca, cera) · hilos continuos hasta la tarja (parecen vela) · labios igual de curvos al reír (boca en V) · fibras largas y contrastadas en el corte (parece madera) · hueco del pollo abierto hacia afuera (parece boca de pez) · palmas hacia arriba vistas de frente (parece que tocan piano).

## Objetos y lugares
Fotos: `--pagina=banco/objetos --fotos="s:T:nombre"`, con T = (N + 0.5) × 0.211 y N = vista (orden en `banco/objetos/proyecto.js`). 1 cm = 0.01688; cubierta de la cocina en y = 1.40.
- `crearMuroPantallas({renderizador, reflejos})` · 9 × 16, llena el cuadro 9:16. `poner({t, encendida, mano, llave, gris})`: número o función (i, col, fila). `mitad(i)`, `ola(k)`, `lugar(i)`; la suegra es `MURO.centro`. Se crea una sola vez para todo el video.
- `crearRefri()` · 1.30 × 3.10 × 1.05, bisagra a la izquierda. `abrir(k)`, `papeles` (0 = llave tachada), `repisaPollo`, `fondo.visible = false` para mirar desde dentro. En la cocina: (1.35, 0, -1.08).
- `crearPlatoEnsalada({duena: 'suegra'|'nuera'|'mitad', R: 0.27, semilla})` · verde = suegra, azul = nuera (no lleva delantal: es su camisa). `brillar(k, {casi, t})` enciende hoja por hoja. `crearApagon({luces, escena}).poner(k)` deja la cocina a oscuras.
- `crearDiamantina({H: 0.30})` + `crearLluviaDiamantina({alto, radio}).poner(t, k)`: se coloca en `boca` pasada al mundo.
- `crearTrapo({largo, ancho, cuadros})`: `tapar(cupulas, {jalar, hacia})`, `tensar(a, b, {tiembla, t})`, `plano()`. Cúpula de un plato: r = R, h = 0.24.
- `crearCelular({pantalla: 'articulo'|'mensaje'|'apagada'})` · 0.15 × 0.315. `mostrar(q)`, `alumbrar(k)`.
- `crearMedioLimon({R: 0.085})`: `exprimir(k)`, `gotear(t, k)` (añadir `lluvia` a la escena). `crearRodajaLimon()`.
- `crearVinagre({H: 0.62, tapa})` + `crearChorroVinagre().entre(a, b, k)`.
- `crearJabon()` y `crearEspuma({rx, rz, alto}).crecer(k, t)` (sirve en manos y fregadero) · `crearFibra()`, verde arriba · `crearTenedor({L: 0.52})`, dientes a +Z.
- `crearNubeIdea({modo: 'llena'|'marco', ancho, alto})` (`nube_idea.js`): vapor de verdad, sin bolas. `poner({sale, revienta, t, estela, cola, pincha, abre})`: `estela` = hebra que sube desde `cola` (mundo), `pincha` = punto del mundo donde se rasga al reventar, `abre` = hueco del marco (0 todo blanco, 1 abierto). El marco son tres bancos de lomos (sin recorrer rayos); `poner({..., cae})`: `cae` 0..1 = banco que baja desde arriba y tapa el cuadro (con 1 manda `abre`). `.aLente(camara)` lo pega a la lente con el tamaño del cuadro: llamar después de `C.cam`. En la 03 baja sobre la nuera (0,85 a 1,1 s), tapa todo con relieve y se abre a la cocina (desde 1,3 s).
- `crearParedSospechosas()` · 4.2 × 3.7, rayas cada 5 cm a escala real; sus números quedan 0.12 más arriba por la tarima.
No funcionó (no repetir):
- Muro: pintar los 4 gestos de golpe a 176 px por celda tumba la gráfica (fotos en blanco); ahora 128 px y cada gesto solo cuando hace falta. Los muebles de una celda no deben bajar de su borde: tapan la cara de abajo.
- A oscuras: una luz violeta de largo alcance tiñe los platos limpios y parecen contaminados; no pasar de 2.1 × R. Separar los platos 0.58 o más.
- Vinagre: etiqueta a menos de 0.005 del vidrio parpadea. Limón: con barniz fuerte el brillo borra los gajos.
- Esperar turno en Colab: `npm run colab:correr -- --proyecto=lavar_el_pollo --esperar-cola -- node scripts/fotos.mjs …` (`npm run fotos` rechaza `--esperar-cola`).

## Tanda 1 (partes 01 a 04): animada, falta que el dueño la vea en video
Fotos: `salida/lavar_el_pollo/fotos/tanda1_animada/hoja.jpg` y, tras el remate, `tanda1_remate/`. `auditar:visual` de 1 a 4 en verde; `ritmo` sin correr. El asco (02, «lo baboso») se lee a la primera: corte a su cara de frente.
- **Montaje** (`proyecto.js`): los beats sin archivo son huecos. El 09 es solo la prueba de la cara (`utileria/cara_09.js`); cambiarlo por `beats/beat_09.js` cuando exista.
- **Casa** (`casa.js`): `const C = casa(ctx)`; en cada plano `C.limpio({ pollo, agua, ensalada, suegra, nuera, bichos, sola, llave, dentro, sinFondo, prueba, sol, enTarja })`, posar, `C.cam(pos, mira, fov, foco)`. `enTarja`: el pollo descansa en el fregadero. `C.tener(nombre, fn)` crea una pieza una vez. `prueba: 1` = luz fría. `C.agarra(dx, dz)`: su mano talla el muslo.
- **Lados fijos:** suegra a la izquierda del cuadro, nuera a la derecha. Mirando desde dentro (`dentro`), la izquierda es +X.
- **Subtítulos** (`subtitulos.js`): `subtitulo('beat_05', t, { y })` después de `limpio`; `y` normal 916, otra solo si ahí tapa lo importante.
- **Marcas de los controles** (`marcas.js`): en cada plano, tras `C.limpio`, `C.plano({ tipo: 'PM', nombre: 'fregadero' })` con el plano que de verdad hay (PG, PM, PP, PD, PR, POV, OTS; de 2 a 4 por parte, escritos en el beat: `ritmo` los cuenta en el código). `C.cam` va al final, ya posado todo: mide sola rostro, boca y apoyos. Otra cara: `C.personas.push(['cientifica', p])`, una sola vez. Otro objeto apoyado: `C.apoyados.push(['frasco', objeto, [lo que tiene debajo]])` antes de `C.cam`. Cara dentro de una pantalla: opción `dentroDe`. Un objeto 3D que tape una cara no lo detecta: mirarlo en las fotos.
- **Vida** (`vida.js`): `parpadea`, `pulso`, `golpes`, `mezclaMano(a, b, k, arco)` pasa de un agarre a otro sin salto, `aMundo` convierte una mano `loc`.
- **Celular** (`manos.js`): colocar el grupo con escala `CELULAR_EN_MANO.escalaCel` y `manoD: sujetarCelular(n, cel.grupo)`. Sirve en la 08 y la 18.
- **Tiempos** (`tiempos.js`): `anclas('beat_05')('palabra', vez)` y `sube(t, a, d)`. Rótulo: `rotulo(texto, k, { alto, tam })`; `vigilancia(true, t)`.
- **Ropa por domingo (03)**: normal, ocre y coral, ladrillo y mostaza, normal. Ni verde en la nuera ni azul en la suegra.
- **Paso 4→5:** la 04 acaba con la bata tapando todo. La 05 empieza con `pasarBata(C, 1 + sube(t, 0, 0.3))` (`prop_b04.js`), después de `C.cam`: sale por la derecha y descubre a la científica de melena castaña.
- **Científicas** (`crearEquipo`): melena castaña (la de la 05), chongo negro y bajita, rizos rubios. Otra variante: `crearAdulta('cientifica', 'laboratorio', { cambios de ficha })`.

No funcionó: dedos hacia abajo con el antebrazo subiendo (muñeca rota: van en línea con el antebrazo) · asco de costado o con ceño fruncido (parece desgana o enojo: va de frente, con `nariz` y `lengua` en 1) · bacterias donde la hoja se dobla (se enciman) · cámara detrás de la cabeza de la suegra · nuera cerca del retrato · mujeres a menos de 1 m detrás de la ensalada (el rótulo les tapa los ojos).

## Cruces: ninguna tanda se entrega sin pasarlos
- `utileria/cruces.js` posa el beat entero (cada 0,1 s) y mide en cm cuánto se hunden manos, dedos, antebrazos, mangas, cabezas, pelo y torsos en lo demás (propio, ajeno y objetos), si el codo asoma de la manga y si la muñeca pasa de 75°. Desde 1 cm sale `MAL`: se corrige la pose, no el límite.
- Uso: `npm run fotos -- --proyecto=lavar_el_pollo --fotos="01:0:c1_0_3,01:0.3:c1_1_3,01:0.6:c1_2_3" --codigo=<x.js> --esperar-cola`, con `<x.js>` = `proyectos/lavar_el_pollo/utileria/medir_cruces.codigo.js`. El nombre `c<beat>_<trozo>_<de cuántos>` reparte el beat. Beat nuevo: añadirlo a `BEATS` en `cruces.js`.
- Mano en la cintura: `enCintura(p, s)` (`manos.js`); con bata, `{ aire: 0.045 }`.
- **Mano que se apoya** (`contacto.js`): `amoldar(p, s, mano, superficie([objeto]) | deCabeza(p))` la inclina y la corre hasta tocar; `asentar(…, { soloFuera: true })` solo la saca durante un cambio. La persona ya debe estar posada.
- La tarja se mide como hueco (la hoja de acero abierta daba un falso 12,6). No es una excepción: lo que queda bajo el metal cuenta.
- **Queda (01 a 04), en cm:** pollo en reposo contra la tarja 2,0 (01, 3,2 a 6,2 s; 02, 2,9 a 4,6 s; 03, 4,1 a 7,5 s): subirlo 0,039 casi no lo cambió, así que roza por un costado y no por el fondo · cabeza de la nuera en el mueble 1,9 (02, 4,7 a 4,8 s) · 02 mano en la llave 1,3 (2,1 a 2,8 s): subida 0,035 después de medir, sin volver a medir.
