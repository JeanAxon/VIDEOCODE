# Ficha de escenas — hijo_que_cuido_a_mama

## Estado (2026-12-26)
- Beats 01 a 05 dibujados; 09 y 11 retocados. Los demás siguen en negro. Nada aprobado por el dueño.
- Hubo una sola tanda de fotos (32, por Colab). Después se corrigieron los defectos de abajo y **esas correcciones no se han visto**: Colab estaba ocupado con `ejercicios_en_silla`.
- Las fotos de esa tanda se perdieron: `npm run fotos` vacía `ultima/` antes de comprobar si Colab está libre. Copiar siempre la tanda antes de pedir otra.
- `libreria/personajes2d/persona.js` cambió a las 11:42, después de los fotogramas aprobados (11:33), y no desde esta estación: Rosa, Marta y Andrés salen con otro peinado.

## Archivos
- `utileria/montaje.js`: elenco, casa, silla, colores comunes.
- `utileria/planos_b01_b05.js`: tomas de 01 a 05. `utileria/planos.js`: 09, 11 y la tabla `PLANOS`.
- `utileria/_reuso/tres_cocos/`: `vaso(nivel, t, agita)`, sin cambios.

## Utilería (`montaje.js`)
- Personas: `HIJOS` (`andres rosa luis marta`), `andresCano` (desde 05), `mama` (sin bastón: 01, 03, sentada en 05), `mamaBaston` (04), `mamaCansada` (05, encorvada), `esposo` (retrato).
- Casa: `casaEntera({x,y,foco})`, `casaPartida({hueco,k,id,mueve})` solo en tiras, `trozoDe(i,{id})`. `k` 0 = color de la casa, 1 = color de cada hijo. Cada uso en una toma lleva su propio `id`.
- `sillaFrente(color)`; para mamá se escala a 0.76. `LAMPARA`, `CREMA`, `mesaDeMadera`: siempre estas.
- En `planos_b01_b05.js`: `llega(lado, {x,y,e,cad}, px, py, z, mano)` lleva la muñeca a un punto del cuadro; el puño queda unos 30–45 px más allá, hacia `dir`. El brazo alcanza unas 235 unidades desde el hombro: más lejos se queda corto sin avisar.

## Luz y encuadres
- 01: jardín de día; empieza cerca de mamá (zoom 1.62) y abre con «faltes». Medio en la sala desenfocada. Detalle de calendario.
- 02: mesa de madera cenital; cocina muy desenfocada para la cara.
- 03: cocina de día; susto con la cámara inclinada; piso; cuarto de noche que se aleja y se apaga en «sola».
- 04: jardín; puerta; cuarto de visitas de día (acerca al calendario en «dos»); sala.
- 05: la misma sala; oficina azul fría; lista en la pared y se abre en «medicinas».

## Continuidad
- Vestido turquesa claro (#3CC6BE) y silla turquesa oscuro (#2FA9A4), para que no se confundan.
- Bastón desde el 04, salvo sentada en el sofá (05). Andrés con pelo negro hasta «años» del 05, también en 01 y 02.
- Sofá mostaza, piso #C9A577 y pared crema en toda la casa.
- Cortes por palabra: 04 pasa al paseo en «volvías» y 05 a la oficina en «Entonces»; en «caminar» y «trabajo» quedaban 0,7 s y 0,5 s.

## Qué no funcionó
- `sentar` de lado con `prenda: 'vestido'`: el borde de la falda sale como un plato. Se gira menos el cuerpo (14°) y más la cabeza.
- `sostiene`: el objeto va en coordenadas del cuadro, no en (0,0).
- `escritorio` trae una taza que tapa lo que se apoya a la derecha: se usa `espejo: true`.
- Aclarar con `brightness` por encima de 1.08 quema el rojo de la pared y deja los bordes verdosos.
- `tarjeta` es bancaria: la credencial de Andrés es una `hoja` pequeña.

## Mirar primero en la próxima tanda
- 01 (3.0 y 5.0): manos en los trozos y manos de mamá y Andrés. 02 (4.7): trozo entre las manos. 04 (2.4 y 6.2): abrazo recortado y manos en el paseo. 05 (4.5): credencial sin la taza. Canas en 05 y 11; bordes de 11.
