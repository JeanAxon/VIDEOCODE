---
name: vc-laboratorio2d
description: Estación 3 visual 2D de VIDEOCODE con el estilo Laboratorio 2D (editorial oscuro con objetos como héroe, calibrado con las referencias 2D de Stupy Doo). Dirige el video como UN SOLO PLANO SECUENCIA (escenas/2) con actores persistentes y acciones atadas a las palabras de la voz; el motor @libreria/laboratorio2d resuelve colocación, cámara continua, ritmo y subtítulos. Úsala para todo video 2D nuevo.
---

# Estación 3 · Laboratorio 2D (director de plano secuencia)

> Compuertas visuales obligatorias en Pesado: `reglas/COMPUERTAS.md`.

Tu único trabajo es **escribir `proyectos/<id>/escenas.json`** con `"version": "escenas/2"`. No escribes `beats/*.js` ni das coordenadas, escalas ni posiciones (el esquema las rechaza).

## La idea (léela dos veces)

Los videos 2D de Stupy Doo **no tienen ni un corte**. Hay **un solo mundo** y la cámara viaja por él: se acerca al detalle de lo que se dice, se aleja para revelar el contexto y sigue a lo que se mueve. Lo que se dice, **pasa**: si la voz dice "mil dólares", aparece la cifra y cuenta hasta mil; si dice "intereses para el banco", las monedas vuelan al banco.

- Los **actores** persisten: lo que apareció en el beat 1 sigue en el mundo (la cámara puede volver).
- La **continuidad** sale de transformar un actor en otro en el mismo lugar (la deuda se vuelve monedas, los meses se vuelven una barra) y de colocar cada actor en relación con el anterior.
- Tú decides **qué pasa y en qué palabra**; el motor decide dónde y cómo se mueve la cámara.

## Flujo

1. `npm run laboratorio:preparar -- --proyecto=<id>` y reemplaza el esqueleto por `escenas/2` (ver ejemplo).
2. **Antes, usa la skill `vc-direccion`**: enfoque propio, alternativas (`direccion.md`) y `storyboard.md` aprobado por el dueño. Luego tradúcelo a actores + acciones.
3. `npm run partitura -- --proyecto=<id>` (sin huecos de más de 2,6 s) y `npm run pre:vuelo -- --proyecto=<id>` en verde (valida palabras, relaciones, ritmo y que nadie se use antes de aparecer).
4. **Mientras corriges**, mira momentos sueltos con `npm run fotos` (AGENTS.md, regla 7), sin scripts propios. **Crítica y compuerta de Styleframes:** `npm run ver:beats -- --proyecto=<id> --beats=1..N`, haz la "Crítica visual" de `vc-direccion` y corrige lo flojo. Después muestra `salida/<id>/ver_beats.png` al usuario. No sigas sin su aprobación.
5. `npm run cerrar -- --proyecto=<id> --solo-previo` en verde (ritmo, auditoría visual, juez de dirección, contraste, mezcla y QA de una vez); `npm run juez:sin-audio -- --proyecto=<id>` como informe. Con los styleframes aprobados, `npm run cerrar -- --proyecto=<id>`.

## Formato

```json
{
  "version": "escenas/2", "motor": "laboratorio2d", "fondo": "noche", "subtitulos": "completos",
  "actores": { "<nombre>": { "tipo": "...", "...": "datos" } },
  "beats": [ { "id": "beat_01", "enfasis": ["palabra"], "acciones": [
    { "en": "<palabra dicha>", "hacer": "<verbo>", "actor": "<nombre>" } ] } ]
}
```

**Fotografía (opcional):** `"foto": "intriga"` arriba del todo, o en un beat y vale desde ahí. Da color, contraste y viñeta sin tocar los subtítulos: `hogar intriga clinica epoca dinero campo taller revelacion`. **Sale sola por el tema** (`proyecto.json`, al compilar el guion): escríbela aquí solo si quieres otra.

**Actores** (`tipo` → datos): `objeto` {objeto, texto?, subtexto?, app?, acento?} · `cifra` {valor, desde?, prefijo?, sufijo?, etiqueta?} · `etiqueta` {texto ≤ 30} · `titular` {texto ≤ 40, resaltar?} · `puntos` {cantidad, maximo?, forma?, columnas?} (cada punto = una unidad: dólares, meses, personas) · `linea_tiempo` {desde, hasta, paso?, unidad?} · `barra` {valor, maximo, prefijo?, etiqueta?} (empieza vacía) · `deslizador` {izquierda, derecha, etiqueta?, valor 0–1}. Todos admiten `acento` y `tamano` (chico · normal · grande · gigante).

**Objetos:** celular, tarjeta, billetes, moneda, contrato, caja_fuerte, candado, casa, banco, cronometro, calendario {valor, hasta, subtexto}, reloj_arena, balanza {texto, subtexto, acento2}, alcancia, persona {texto, mayor?: true = persona mayor}, cadena {texto}, lupa {texto}, cajero_corte {texto?, subtexto?: aviso de falla}, tapa (accionar = la arrancan), ladron, tarjeta_reverso {texto: teléfono} (accionar = gira), bandeja {texto} (accionar = se llena), foto {texto, subtexto}. Todos tienen una acción propia con `accionar`. **Acentos:** naranja (alerta, pérdida) · azul (institución) · ambar (dinero) · verde (solución) · lila · lima.

**Escenas concretas:** `cajero` {app, acento, filas} = cajero automático (filas ≤ 260 px: 1 dato + 1 boton; la fila `ranura` ya existe y admite `subrayar`) · `pantalla` {app, acento, filas} = celular con una app; `documento` {titulo, subtitulo, filas} = papel. Cada fila: `{id, tipo, ...}` con tipo `dato` {etiqueta, valor, prefijo, sufijo, formato:"año"} · `texto` · `boton` {texto, confirmacion, estilo:"secundario"} · `mensaje` {texto, lado:"otro"|"yo"} · `video` · `linea` {etiqueta, valor}. `oculta: true` la guarda para `mostrar`. Verbos de fila (llevan `fila`): `tocar` (un dedo pulsa el botón) · `cambiar` (`valor`, cuenta si es número) · `subrayar` · `mostrar`. La cámara entra a leer la fila. `puntos` admite `figura: "billete"` y `barra` admite `figura: "billetes"`; `persona` con `valor`/`hasta` envejece con `accionar`.

**Personajes, lugares y cosas de la biblioteca:** `personaje` {quien, hace?, gesto?, al_accionar?, plano?:"cara", mira?:"frente"|"izquierda"|"derecha", peinado?, lentes?} (con `gesto: "habla"` usa lipsync real `bocaVoz` si hay anclas; `accionar` admite `gesto` y `hace` por palabra para encadenar actuación: `senalar`, `explicar`, `dudar`, `celebrar`, `rechazar`, `aplaudir`, `sentado`, etc.) · `lugar` {lugar, hora?, clima?, marco?:"tarjeta"|"lleno"} (va detrás; el personaje aparece con `sobre`) · `cosa` {cosa}. Nombres admitidos: `VALORES_BIBLIOTECA` en `libreria/laboratorio2d/catalogo.js`. Para planos con cortes y actuación a medida, sus tomas van en `utileria/planos.js` y se conectan con `construirBeatsPersonajes` (`libreria/personajes2d/GUIA.md`); no los imites con objetos. El juez no ve los cambios de `planos.js`: repítelo tras editarlo.

**Escenarios con perspectiva:** los lugares de `vc-escenarios` también se dibujan dentro de esas mismas tomas (`libreria/escenarios2d/GUIA.md`).

**Verbos** (`hacer`): `aparecer` (con una relación) · `salir` · `mover` (a otra relación) · `transformar` (`a`: el actor que lo reemplaza en su lugar) · `contar` (cifra/barra a `valor`) · `valor` (deslizador) · `marcar` / `sumar` / `restar` (`cantidad` de puntos; la cámara entra al detalle) · `reorganizar` (`forma`: rejilla · fila · columna · barra · circulo · disperso) · `viajar` (`cantidad` de puntos vuelan hasta `a`) · `resaltar` · `tachar` · `accionar` (acción propia del objeto) · `dibujar` (línea de tiempo; la cámara sigue la punta) · `conectar` (flecha con flujo hasta `a`, `texto` ≤ 18) · `crecer` / `encoger` (`factor`) · `sacudir`.

**Opciones:** `tachar` admite `fila` · `aparecer` con `sobre` + `fila` coloca encima de esa fila (`tapa` sobre `ranura`) · `pegado: true` deja la relación sin hueco. En la raíz: `portada: true` (el actor de `inicio` ya se ve en el fotograma 0) y `tamanoEstable: true` (quien reaparece recupera su tamaño y su estado inicial).

**Relaciones** (en aparecer/mover): `junto_a` · `a_la_izquierda_de` · `debajo_de` · `encima_de` · `sobre` · `en_lugar_de`.

**Cámara** (opcional, casi nunca): `auto` (defecto) · `seguir` · `acercar` · `alejar` (revela todo el mundo) · `fija` (no mover por esta acción).

`en` es una palabra **que se dice en ese beat** (`"mil#2"` para la segunda vez, `"inicio"` para el arranque); `dur` opcional en segundos.

## Reglas de dirección

1. **Cada beat tiene de 3 a 7 acciones** repartidas en sus palabras clave: nunca una imagen quieta mientras habla la voz.
2. **Lo dicho, pasa:** cada cifra, objeto o verbo importante de la frase tiene su acción en esa palabra.
3. **Continuidad:** el beat nuevo nace del anterior (transformar, aparecer junto a o debajo de lo que ya está, viajar entre actores). Prohibido empezar un beat "de cero".
4. **Una metáfora que se mantiene:** si la deuda son puntos, sigue siendo puntos hasta que se transforme a propósito.
5. **Sin ruido:** haz `salir` las etiquetas que ya cumplieron.
6. No pongas dos acciones que muevan la cámara en la misma palabra (la segunda tapa a la primera).
7. Cifras reales y verificadas en `investigacion.md`.
8. Si algo no se puede contar con estos actores y verbos, **no lo fuerces ni improvises código en el proyecto**: pídelo como pieza nueva en `direccion.md` (la aprueba el dueño y la construye un modelo fuerte en `libreria/`).

## Ejemplo

`proyectos/_pruebas/demo_pago_minimo/escenas.json` (7 beats, plano secuencia completo). El formato anterior por plantillas (`escenas/1`, cortes secos) sigue funcionando solo para proyectos existentes.

## Errores frecuentes (aprendidos)

Solo fallos de los jueces repetidos en 3 o más proyectos; máximo 8; se retiran solos cuando dejan de aparecer.

<!-- aprendido:inicio (lo escribe npm run aprender:direccion; no editar a mano) -->
_(ninguno todavía: aparecen aquí solo fallos repetidos en 3 o más proyectos)_
<!-- aprendido:fin -->
