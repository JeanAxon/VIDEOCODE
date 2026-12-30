# FICHA_ESCENAS: sarten_en_llamas
**Los 14 beats están animados y revisados (pasada final, 2026-12-29).** Cada beat toca solo su `beats/beat_XX.js` y su `utileria/prop_bXX.js`; `escena.js`, `cocina.js`, `agarres.js` y `fuego_aceite.js` los comparten todos: si cambian, se vuelven a mirar todos. `cocina_muestra.js` y `muestras/`: no usar.
```js
import { beat, toma, pasos, actua, conJarra, suave, golpe, mez, dice } from '../utileria/escena.js';
export default beat('beat_02', (C) => ({ caras: () => [C.carmen, C.nieto], rotulo: [[0, 1.2, 'MINUTOS<br>ANTES']], planos: [
  [0, { tipo: 'PM' }, (t, u) => {                                  // t: segundo del beat · u: segundo del plano
    C.situar('estufa');                            // antes de usar W, piso o lugar; mismo centro que preparar
    const q = pasos(C.carmen, u, [[0, [-4.10, -4.22], -1.57], [0.5, [-3.9, -4.2], -1.0]]);   // un paso por tramo, pies apoyados
    C.preparar({ t, estufa: 1, sarten: { hervor: 1 } });
    actua(C.carmen, u, { ...q, cara: C.A.cara('tierno'), ve: C.W(-2, 1.1, -1.4) }, [{ t: 0.4, d: 0.3, cara: C.A.cara('feliz') }]);
    const c = toma(u, [[0, [x, y, z], [x, y, z], 46], [1.4, …]]); C.camaraEn(c.de, c.a, c.fov, C.carmen);          // al final
  }], [1.4, { tipo: 'PD' }, (t, u) => { … }] ] }));   // `tipo`: lo que se ve; 2 a 4 planos por beat
```
Subtítulos por palabra, rótulo, marcas de cara y nitidez salen solos. Piezas propias: créalas dentro de `beat(…)`, `C.A.pieza(p.grupo)` y nómbralas en `preparar({ ver: [p] })`; muéstralas después de `preparar`. **Beat 11:** `import { casaTuya } from '../utileria/escena.js'` y llama `casaTuya()` dentro de la fábrica del beat: la casa solo se fabrica ahí.
## `utileria/escena.js`
`dice(id, 'palabra')` segundo de la voz · `golpe(t, t0, sube, queda, baja)` · `amortigua` vaivén · `foco(metros)` desenfoque (se apaga solo) · `enJarra(q, j)` punto de la jarra al que mirar · `acerca(p, lado, meta, k)` lleva la mano hasta un objeto · `desvio(p, lado, mano)`.
- **Caras propias:** `CARAS(A)` = `prisa`, `alarma`, `concentrada`, `sopla`. Con fuego en cuadro nadie sonríe. **Jarra al pecho:** `ABRAZO` (07, 08 y 09); `gira` aparta el asa del cuerpo para que el antebrazo no entre en él.
- **Jarra:** `conJarra(u, q, { d, y, inclina, ola, cae }, cuerpo, cambios)` después de `preparar`. `correConJarra` para correr. Con `susto` el cuerpo baja 5 cm: la jarra y el salero deben seguir a la mano (ya lo hacen `conJarra` y `desvio`).
- **Tapa:** `preparar({ tapa: { …, puesta: true } })`, posar sin mano, `manoTapa(…)`, posar con mano y `C.enguantar()`; copia `conTapa` de `beat_10.js`.
- **Cámara detrás de la estufa** (x < -5): `C.corte()` justo antes de `camaraEn`; quita azulejos y campana. Sin él se ve una pared. **Naranja en la cara:** `preparar({ naranja: { en: C.W(…), fuerza, tono } })`; 0,8 a 1,5; `tono` claro = luz normal, sin fuego (12). `A.camina` no conoce la pose `'vaso'` por nombre: usa las manos de `agarres.js`.
## Controles
| Pieza | Cómo |
|---|---|
| Fuego | `fuego: { intensidad 0..1, salto 0..1, azul 0..1, rendija, asoman, humo, brillo }`. 0.28 = recién nace; 1 = unos 33 cm; salto 1 = 56 cm (no toca la campana) |
| Rendija | `rendija` = resplandor; `asoman` 0..1 = lenguas del mismo fuego que rodean el canto y suben; al bajar a 0 se encogen hasta apagarse. Ninguna sale por el lado del brazo (`brazo`). Sin decirlo, sigue a `rendija` |
| Humo | número 0..1 o `{ cantidad, ancho, desde, tono: 0 negro..1 gris, en: [x, z] }`. Hilo: ancho .012, tono .75; espeso: ancho .055, cantidad .9; `hebra` 0 hilos..1 columna. El gris (tono ≥ .3) pasa por encima de la tapa |
| Tapa | `tapa: null` (encimera) · `{ desliza: 0..1, rendija: 0..1, puesta: true }` · `{ en, giro, ladea }`. El fuego se ahoga solo por el lado cubierto |
| Sartén | `{ hervor, quema, papas }`; quema 0 dorado, .5 tostado, 1 carbón |
| Perilla | `estufa: 0..1` gira la perilla y sube la corona azul a la vez |
| Jarra | `null` fregadero vacía · `'mesa'` · `{ en, giro, inclina, ola, nivel, cae }` (cae: segundos desde que se suelta la gota; negativo = se forma) |
| Mesa | `pan: { parte: 0..1 }`, `vasos: { agua: [k, k] }`, `salero`, `telefono` (`C.telefono.mostrar`), `plato`, `mochila`; `false` los quita |
| Puerta | `puerta: 0..1`, con pasillo iluminado detrás |
| Manopla | colgada sola; puesta: `tapa.puesta: true` y `C.enguantar()` después de posar |
| Mochila | `mochila: true` y `C.cargarMochila()` después de posar al nieto |
**Manos** (`agarres.js`, piden el objeto ya colocado): `manosJarra` (asa y base), `manoPerilla(p, C.perilla, k)`, `manoTapa` (posa antes a Carmen sin mano), `manoVertical` (salero, vaso), `manoPan` (sin probar).
## Planta final (coordenadas de la casa: x este, z sur; manda sobre `direccion.md`)
Sartén (-4.67, -4.33) · perilla (-4.51, -3.99), alto .79 · tapa (-4.72, -3.42) · manopla (-4.46, -3.08) · grifo (-3.2, -5.60) · mesa (-2.35, -2.1) de 1.45 × .86 · nieto `silla2` · Carmen `silla4` · puerta al este (0, -1.0). Carmen: `carmenEstufa`, `carmenPerilla`, `carmenTapa`, `carmenMesa`, `carmenFregadero`.
- Perilla a **37 cm** del centro del sartén: el brazo entra por el sur y por debajo. De la estufa a la mesa hay **dos pasos** (1,4 m).
- La puerta da al pasillo por la pared este; al sur hay además un arco abierto a la sala. Salida: `P.salida`; por agua: `P.porAgua`.
- El fregadero de la casa es una bandeja de 3 cm: la jarra se llena apoyada en ella (`P.jarraLlave`), no hundida.
## Luz y cámara
- `hora`: `tarde` (1 a 11), `azul` (12), `noche` (13 y 14). Mismo `centro` en todo el plano.
- Con Carmen junto al fuego, `brillo` 1 deja la piel natural; no pasar de 1.4.
- Pared del comedor: x = 0 (zócalo verde, aparador, repisa, fotos). `C.despejar` esconde lo que tapa; la cámara no pasa de z = 0.9 (jamba del arco).
- Detalle del sartén: a 60 o 75 cm, 30 cm por encima, fov 42.
- Beat 11, desde fuera: la reja (z ≈ 10) tapa; cámara por dentro, en z ≤ 9.3, y la familia más cerca de x = 0.
## Continuidad (casa: x, z, giro)
- **01 termina** cortado con la jarra inclinada; el 02 vuelve atrás. Encuadre común de 01C y 07A: `FRENTE` y `vertiendo(k)`, exportados por `beat_01.js`.
- **04 debe terminar** con Carmen junto a la estufa, sonriendo, humo gris (cantidad 0,9, ancho 0,055, tono 0,5) y `quema` 0,55. **05 empieza** con ella saliendo de (-4,06, -4,12).
- **05 termina** en el nieto asustado, sentado en `silla2`; Carmen en (-3,22, -2,28) de cara al fuego, salero en la mano derecha. **06 empieza ahí**: que lo suelte en la mesa.
- **06 termina** con Carmen llegando a (-3,86, -4,34), jarra llena. **07 termina** en (-3,66, -4,18), giro -0,32, jarra al pecho (`ABRAZO`), estufa encendida. **08 empieza ahí.**
- **09 termina** con estufa 0, jarra en la mesa y Carmen en (-4,17, -3,34) con la manopla puesta. **10 termina** con `tapa: { desliza: 1, rendija: 0.9 }`, `rendija` y `asoman` cerca de 0,8 y 1; Carmen en (-4,17, -4,07), giro -2,10. **11 y 12 siguen desde ahí.**
## Sonidos (segundo del beat, ya cuadrados con `guion.json`)
Encendido 05 · 2,37 · gota 07 · 2,05 · latigazo 07 · 2,87 · roce 10 · 2,30 (guion 2,33) · «clanc» 10 · 3,73. **Medido.** Manopla contra el pomo: pala 0,9 mm, pulgar 1,4 mm, sin entrar. Brazos sin quedarse cortos en las fotos. Asa 0,2 mm, base de la jarra 1,2 mm, salero 0,6 mm (banco). Abrazo del 14: palma del nieto a 0,2-1,5 cm de Carmen; la de ella, a 1-2,5 cm de su espalda.
**Cambios de la pasada final.** 07 de frente, llama al triple con `prop_b07.js` (chispas) · 01 arranca en marcha y asustada · 08 agua en tres hebras (`crearChorro` con `rompe` y `fase`) · 09 seria · 10 sin cara cortada · 11 rótulo hasta 4,08 s y vista de arriba despejada · 12 luz normal y tres hilos de humo claro (`prop_b12.js`, `viento` corre la punta; nunca frente a una cara) · 06 y 11 en 4 planos: 06B sigue a los dos hasta el pasillo sin corte, 11A junta tapa y fuego que crece, 11D termina con la raya bajo la puerta · 13 pan sujeto por la corteza · 14 abrazo con contacto · tostador verde agua (`aclararTostador`).
**Tras el juez** (`utileria/ajustes.js`, se aplica solo en `cocina.js`). Mangas: el revés de la tela plegada se pintaba negro; ese tramo va solo por fuera. Delantal nuevo que cae sobre la falda, rodete en la frente, sonrisa `feliz` cerrada, `susto` sin lengua, rejillas con patas. Manopla de una sola malla; tapa del 02 y 03 plana sobre el borde del sartén, del lado de Carmen (`tapaRecostada`), con sombra (`crearSombraTapa`); 01A de medio cuerpo con `C.corte()`.
**Tras el segundo juez** (también en `ajustes.js`). Pelo de Carmen: una sola capa peinada al moño (`peloLiso`) cubre las dos mallas que se cruzaban. Tirantes planos cosidos al peto. Nieto sin cordones, con labios que nacen de la piel, y sin mochila en 02 y 03. Aceite dorado (`doraAceite`; su `clearcoat` no puede ser 0: el sombreador falla).
## Falta o es dudoso
- `ritmo`: los 14 beats ya declaran su `tipo` y tienen de 2 a 4 planos; falta volver a correrlo (lo lanza el coordinador). `auditar:visual` en verde, pero contó 0 rótulos y 0 apoyos: tamaño de letra y objetos flotando no están medidos. Repetir `npm run piezas` y el juicio a ciegas con un agente nuevo. Contacto de la jarra: mirado en fotos; la medida nueva no sirve (el agua abierta la confunde).
**Cierre, rondas de juez 2 a 7 (2026-12-29).** Tapa de 02 y 03 apoyada en la rejilla delantera; 10 sin lenguas al cerrar; Carmen más cerca en 02B; 09B desde el norte (pinza visible); mochila y cordones fuera; tirantes apoyados sobre la blusa; exposición 0,85; acero liso; fuego y agua más densos; emparedado tostado. QA en verde. **Falta:** `piezas` (sin graves; 5 «parecen otra cosa»), el dueño lo autorizó como aviso (2026-12-29) y el MP4 quedó renderizado.
**Voz Stupy Doo (2026-12-30, 63,2 s).** Cortes y gestos reajustados a la voz nueva en todos los beats menos 02 y 07 (no hacía falta); los sonidos del guion conservan su segundo y la imagen sigue cayendo en ellos. Cortes nuevos: 01 1,66 y 2,66 · 03 1,16 · 04 1,56 · 06 3,96 · 09 2,98 · 11 2,86, 4,08 y 5,34 · 12 1,22 y 2,42 · 13 1,30 y 2,80 · 14 1,90. En el 09 el clic (1,43) suena antes de «apaga» (2,18): la perilla empieza a girar con el clic y llega al tope en «estufa» (`MUERE`).
**Brillo y contraste de QA:** el fallo (0,5385 y 0,2591) venía de dos fotogramas negros de `preview.png` (02 y 12 a mitad del beat; subtítulo sí, imagen no). Los mismos segundos salen bien en `fotos`. Con la hoja repetida: 0,5604 y 0,2393, sin tocar luz ni exposición. Si vuelve a fallar, mirar primero si hay celdas negras.
**Nieto (02C y 05D):** encuadre de `antes_voz_stupy` (desde el oeste el pelo parecía un casco) y `preparar({ frutero: false })` quita el frutero solo en esos dos planos.
