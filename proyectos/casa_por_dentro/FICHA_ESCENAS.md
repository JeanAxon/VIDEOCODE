# Ficha de escenas — casa_por_dentro

Estado: tanda 1 (beats 01 a 04) en **fotogramas iniciales, sin aprobar por el dueño**. No hay animación fina ni ritmo medido.
Fotos: `salida/casa_por_dentro/fotos/tanda1/` y `fotos/corte/`. Quien dibuja no juzga las piezas: falta `npm run piezas`.

## Cómo se arma
- `proyecto.js` une los beats. Al añadir uno: importarlo y sumarlo a `beats`; el manifiesto se recorta solo a los que existen.
- `utileria/montaje.js`: `armarBeat(id, w => rótulos, (t, w, cam) => ...)`, `ver(['mundo'], ambiente)`, `acercar(a, b, k)`.
- Mundos (`ver`): `sala`, `macro`, `casa`, `calle`, `familia`, `corte`, `lluvia`. Uno nuevo se suma a `HACER`; se construye la primera vez que se pide.
- `cam(pos, mira, fov, giro, sacudida, cerca)`: con `cerca` < 0.01 solo se ve hasta 14 m.

## Columna abierta (`corte_columna.js`, mundo `corte`, `e.corte.poner({...})`)
Lado 2.4, alto 6.4, corte en z = 0 mirando a +z, varillas en x = ±0.78. Todo va de 0 a 1 y se mezcla.
| Estado | Opciones |
|---|---|
| Sana | `{}` |
| Cerrada / se abre como puerta | `{ tapa: 0 }` / `{ tapa: 0, abre: k }` (beat 9) |
| Túneles que suben | `{ tuneles: k }` (6, 10) |
| Agrietada | `{ grietas: k }`; en la piel, con `tapa: 0` (8, 10) |
| Con tubo / tubo abierto | `{ tubo: 1 }` / `{ tubo: 'cortado' }` (9, 10) |
| Maciza | `{ macizo: k }` (8, 12, 13) |
| Mojada desde el pie | `{ humedad: k }` (6, 7, 13) |
| El concreto llega y rodea al acero | `{ crece: k }` (12), sin probar en fotos |
| Óxido en la varilla derecha | `{ oxido: radio, foco: [x, y, z] }` |
Con el tubo cortado se quita el tramo central del anillo: el tubo no cruza ni corta acero.
`e.tono('lluvia' | 'calido' | 'claro')` cambia el fondo. Banco: `--pagina=banco --fotos="s:0.5,s:1.5"`, un estado por segundo.

## Otras piezas
- `calle.js`: `.hora('atardecer' | 'obra' | 'mediodia' | 'manana')`, `.epoca('hoy' | 'obra')`, `.poner(t)`. Solo se ha mirado `atardecer`.
- `casa.js`: `.poner(t, tFuera)`. Para armarla (beat 11), recorrer el tiempo al revés.
- `columna.js`: columna de fuera; `sitioMacro(HEROE)` y `ESCALA` colocan el macro justo en su grieta.
- `varilla.js`: `crearVarilla().oxido(radio, foco)` (0 = sana, 99 = toda). `crearMacro().poner({ tapas, abre, tiembla, infla, noches, calor, polvo, deSala })`.
- `agua.js`: `crearLluvia`, `crearGotas`, `crearHilo`. `lluvia_corte.js`: silueta con cubeta; la cubeta del beat 5 debe repetirla.
- `familia.js`: abrazo (`NINO_ABRAZADO`, `PAPA_ABRAZA`) y los dos de espaldas. El beat 14 reutiliza el abrazo con otra cara.

## Continuidad
- 02: el macro va a escala dentro del muro de la sala (`ESC_SALA`); la cámara avanza sin cambio de mundo.
- 03 → 04: óxido en primer plano → la misma varilla vista por la grieta. Es un corte por color, no un plano seguido.
- 04: `CRUCE` es la distancia a la que la cara de la columna pasa a ser el macro. Misma grieta; la luz se acerca con `calor`, sin igualarse del todo.
- 04 termina con trozos volando: el beat 5 los congela y los devuelve (`polvo` hacia atrás).

## Diferencias con el storyboard
- 04: al salir no se cruza la sala; la grieta da directo a la calle, porque solo hay 0.8 s hasta «desarma».

## Pendiente
- **04 en 4.15 a 4.2 s: el cambio de mundo aún se nota.** El contorno ya coincide; falta igualar el óxido (en el macro sale más oscuro y con costillas a la vista) y el tono del concreto (sale más rosado).
- 02 en 2.4 s: puntos blancos de ruido en la orilla de la pintura, al pasar pegados a ella (canto de `crearMuro`; dar uv propia a la columna 1 no lo quitó).
- 03 en 6.8 s: la mancha mojada tiene el borde dentado. 03 en 1.62 a 1.7 s: cambian las motas del concreto.
- Animación fina, `ritmo` y `auditar:visual` de 01 a 04, después de la aprobación.
- Rótulo del beat 2: pasa por delante de la parte alta de la varilla.
- Piezas nuevas de otras tandas: albañiles, cimbra, armado, mezcla, cubeta, jarra, manguera, esponja, ducto, teléfono.
