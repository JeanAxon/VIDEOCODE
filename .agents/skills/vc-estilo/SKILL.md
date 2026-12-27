---
name: vc-estilo
description: Estación de estilo de VIDEOCODE, entre el guion y el storyboard. Propone 2 o 3 estilos visuales para un video nuevo, construye una muestra del mismo gancho en cada uno y deja que el dueño elija mirando. Úsala en todo video nuevo antes de vc-direccion, y cuando el usuario pregunte qué estilo usar, quiera combinar estilos o traiga una referencia de un estilo nuevo.
---

# Elegir el estilo mirando

El dueño no tiene por qué saber qué estilo conviene: tú recomiendas, él mira y decide. Lee solo `guion.json` y `reglas/CATALOGO_ESTILOS.md` (estilos, combinaciones, costo y riesgo).

## Pasos

1. **Propón** en `proyectos/<id>/estilo.json` 2 propuestas (3 solo si de verdad aportan). Tienen que ser distintas en cómo **cuentan** el gancho, no solo en el color.

```json
{
  "recomendada": "app",
  "propuestas": [
    { "id": "app", "nombre": "Laboratorio 2D", "estilo": "laboratorio_2d",
      "por_que": "La historia ocurre en una app y un estado de cuenta", "costo": "bajo", "riesgo": "la persona casi no actúa" },
    { "id": "persona", "nombre": "Estudio 3D", "estilo": "estudio_3d", "combinacion": "3d_con_rotulos_2d",
      "por_que": "Se ve en su cara cómo pasa del alivio al susto", "costo": "alto: cada escena se programa", "riesgo": "caras y manos" }
  ]
}
```

   - `nombre` es el texto del botón: corto y sin jerga.
   - `combinacion` es opcional y sale del catálogo. Las que no se pueden hacer se rechazan.
   - Si el dueño ya pidió un estilo, copia sus palabras en `"pedido_por_dueno"`: basta una propuesta. Si crees que no conviene, añade la tuya y dilo.
2. **Prepara:** `npm run estilo:preparar -- --proyecto=<id>`. Crea una muestra por propuesta, con los tiempos de las palabras ya estimados (no hace falta voz).
3. **Construye el gancho real** en cada muestra: `escenas.json` en Laboratorio 2D, `proyecto.js` en 3D. Carga la skill del estilo solo para su muestra. Trabaja las dos con el mismo cuidado: una alternativa pobre no deja elegir.
4. **Dibuja:** `npm run estilo:muestras -- --proyecto=<id>` y mira `salida/<id>/muestras/comparacion.png`. Para corregir una sola: `npm run fotos -- --proyecto=<id> --pagina=muestras/<muestra> --fotos="s:0..5x6"`. Corrige lo que se vea roto, vacío o repetido.
5. **Devuelve** al coordinador, en 10 líneas o menos: la ruta de la comparación, tu recomendación y qué perdería el dueño con cada opción.

## Cómo pregunta el coordinador

Primero enseña `comparacion.png`. Después, con `AskUserQuestion`, una opción por propuesta con su `nombre` exacto (la recomendada primero, y en la descripción su costo y su riesgo):

> Estilo · mi_video: ¿cuál prefieres para este video?

- La respuesta queda anotada sola. Hasta entonces nadie puede escribir el storyboard ni las escenas.
- Si responde otra cosa ("como la 2 pero más oscura"), se rehacen las muestras con eso y se vuelve a preguntar.
- Para cambiar de estilo más tarde se repite la pregunta.
- En OpenCode, Antigravity u otro programa: enséñale la comparación (ruta completa), pregunta en el chat con las mismas opciones y anota la que elija con `npm run estilo:elegir -- --proyecto=<id> --estilo="<nombre>"`.

## Estilo nuevo o combinado

- **Combinar:** solo lo que el catálogo marca como posible. En lo que está "por probar", la muestra debe enseñar los dos estilos **en el mismo fotograma**: ahí se ve si comparten paleta, luz, letra y nivel de detalle.
- **Aspecto nuevo sobre un estilo existente** (colores, fondo, letra): es una propuesta más, con su muestra.
- **Lenguaje visual nuevo:** no lo improvises dentro de un video. Dile al dueño que va aparte, como demo en `proyectos/_pruebas/`, y sigue los pasos del catálogo. Mientras tanto ofrece el estilo existente más cercano.
- **Referencia de un video propio de VIDEOCODE:** **no abras fotogramas de otros proyectos para copiar su estilo a ojo** (gasta visión innecesaria). Usa el código real directamente: importa de `@libreria/piezas3d/index.js` (lee solo `libreria/piezas3d/GUIA.md`) o trae las piezas/luces exactas con `npm run piezas:inventario` y `npm run piezas:reutilizar -- --proyecto=<id> --pieza=<video>/<archivo>`.
- **Referencia externa** (`referencias/`, o enlace con `descargar-referencias-ytdlp`): sirve para el acabado; las imágenes salen del guion. Solo ahí (cuando no existe código) abre 6 a 10 fotogramas suyos antes de dibujar, y si el dueño pidió **replicarla**, pon en la muestra al menos dos de sus planos con el mismo ángulo, fondo y profundidad.

`muestras/` no es el video: las escenas definitivas se hacen después del storyboard, aunque pueden reutilizar lo que gustó.
