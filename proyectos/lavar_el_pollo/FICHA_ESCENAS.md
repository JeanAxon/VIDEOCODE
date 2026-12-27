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
- `crearNubeIdea({modo: 'llena'|'marco', ancho, alto})`: `poner({sale, revienta, t})`. `marco` deja el hueco para la escena imaginada.
- `crearParedSospechosas()` · 4.2 × 3.7, rayas cada 5 cm a escala real; sus números quedan 0.12 más arriba por la tarima.
No funcionó (no repetir):
- Muro: pintar los 4 gestos de golpe a 176 px por celda tumba la gráfica (fotos en blanco); ahora 128 px y cada gesto solo cuando hace falta. Los muebles de una celda no deben bajar de su borde: tapan la cara de abajo.
- A oscuras: una luz violeta de largo alcance tiñe los platos limpios y parecen contaminados; no pasar de 2.1 × R. Separar los platos 0.58 o más.
- Vinagre: etiqueta a menos de 0.005 del vidrio parpadea. Limón: con barniz fuerte el brillo borra los gajos.
- Esperar turno en Colab: `npm run colab:correr -- --proyecto=lavar_el_pollo --esperar-cola -- node scripts/fotos.mjs …` (`npm run fotos` rechaza `--esperar-cola`).
