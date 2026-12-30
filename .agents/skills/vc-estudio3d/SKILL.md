---
name: vc-estudio3d
description: Estación 3C de VIDEOCODE: diseña y anima escenas 3D estilizadas con @libreria/estudio3d/index.js (personajes articulados con emociones de cara y cuerpo y animaciones, escenarios cotidianos y de feria, 4 looks de iluminación 3 puntos + rim light, 8 planos cinematográficos 3D y VFX volumétricos). Úsala cuando el video sea en estilo Estudio 3D / Pixar estilizado o híbrido 2D↔3D.
---

# Estación 3C: Estudio 3D Animado — VIDEOCODE

> Compuertas visuales obligatorias en Pesado: `reglas/COMPUERTAS.md`.

Construye escenas 3D estilizadas y cinematográficas usando `@libreria/estudio3d/index.js`, **enfocado 100 % en dirección visual 3D, iluminación, cámara y actuación** (0 `Math.random` / `Date.now` / `performance.now`).

## Referencias bajo demanda

- **Piezas 3D artesanales listas para importar:** `libreria/piezas3d/GUIA.md` (`@libreria/piezas3d/index.js`: materiales, tubos, manos SDF, cabeza, ojos GLSL, oreja, agarres, zapato, espejo).
- **Guía de arquitectura Estudio 3D:** `reglas/ESTUDIO_3D.md`.
- **Dirección cinematográfica y continuidad (8 leyes de cine):** `reglas/DIRECCION_CINEMATOGRAFICA.md`.
- **API completa de primitivas:** `reglas/API_LIBRERIA.md` (§8).

## Flujo paso a paso

0. **Piezas antes que escenas (compuerta `npm run piezas`).** Declara en `proyectos/<id>/piezas.json` las 4 a 8 cosas que más tiempo están en pantalla (formato en la cabecera de `scripts/piezas.mjs`) y llévalas a buen nivel **antes** de animar:
   - Lee antes la skill `vc-piezas3d`: es corta y trae pares de imágenes mal/bien de fallas reales.
   - Mírala cerca, a tamaño completo y sin rótulos. Pregunta: *¿qué diría que es alguien que no conoce el guion?* Si duda, está mal.
   - **Antes de modelar, reutiliza código (sin pedir fotos de otros videos propios).** Primero importa la base de `@libreria/piezas3d/index.js` (lee solo `libreria/piezas3d/GUIA.md`: `malla`, `mano`, `mano_fina`, `cabeza`, `ojo`, `oreja`, `agarres`, `zapato`, `espejo`). Personas, lugares, objetos y efectos ya aprobados: `npm run piezas:inventario -- --buscar=<x> --estilo=3d` (dice medida y foto; la foto de una ficha del catálogo sí se abre). Que caminen, señalen, agarren o carguen: `libreria/actuacion3d/GUIA.md`. Trae las piezas con `npm run piezas:reutilizar -- --proyecto=<id> --pieza=<video>/<archivo>` (copia el módulo y todo lo que importa). Nunca abras imágenes de otros proyectos propios para imitar su estilo o modelado a ojo; modela de cero solo lo que no exista.
   - **Una pieza por vez:** `npm run piezas -- --proyecto=<id> --pieza=<pieza>`. Abre solo su par (o su imagen, sin referencia), nombra en una línea la diferencia **más grande** y corrige solo esa.
   - **Máximo 3 vueltas por pieza.** Si no sale, no insistas ni añadas detalle: simplifica la forma, cambia el plano para que esa pieza no sea la protagonista, o detente y dile al dueño qué pieza falta.
   - Cambia la **forma** antes que la textura. Añadir detalles (líneas, poros, grumos) sobre una forma mala la empeora.
   - Trampas ya vistas: líneas paralelas repetidas = madera; óvalos sueltos = semillas; un cilindro encima = varilla, no cicatriz; esfera + cápsula = maniquí con juntas; mano sin dedos.
   - Lo que toca se une: el hilo entra en la piel, la herida se hunde, el objeto da sombra donde apoya.
   - Repite la compuerta si cambia el enfoque, la cámara o la escala: una pieza buena de lejos puede fallar de cerca.

1. **Guion visual previo:** planifica en `proyectos/<id>/guion_visual.md` los planos 3D por beat (`PG / PM / PP / OTS / Contrapicado / Holandés / Órbita`) y la continuidad entre beats.
2. **Compuerta de Styleframes (obligatoria con el usuario):** muestra primero los frames iniciales de la tanda (`npm run ver:beats -- --proyecto=<id> --beats=A..B`) para validar iluminación, proporciones y composición antes de animar toda la secuencia.
3. **Marca las bocas y las letras de la escena** para que `npm run auditar:visual` detecte subtítulos encima: desde la cámara 3D, coloca un `<div data-vc-boca="<nombre>">` del tamaño real de los labios dentro del `data-vc-personaje`, y `data-vc-letras="<qué dice>"` sobre letras u optotipos. Revisa tu tanda con `npm run auditar:visual -- --proyecto=<id> --beats=A..B` (unos 5 s por segundo de video; máximo 2 beats por orden).
4. **Construir en tandas de ≤ 5 beats** usando `componerEscena3D` y `node scripts/contexto_beat.mjs <id> <beat>` para ediciones puntuales.
5. **Mira mientras animas** con `npm run fotos -- --proyecto=<id> --fotos="04:3.1,04:palabra,13:2..4x6"`: mira primero la hoja (movimiento, composición, qué falla) y abre a tamaño completo solo las fotos que haya que juzgar. Las piezas se abren siempre completas. No escribas scripts de capturas.
6. **Validar visualmente y renderizar** pasando a `vc-render-qa`.

## Reglas duras de calidad visual 3D

1. **Iluminación cinematográfica, texturas PBR y efectos volumétricos (prohibido cajas lisas sin textura):**
   - **Fotografía por nombre:** `"foto": "intriga"` en `proyecto.json` (arriba, o en un beat y vale desde ahí) tiñe las luces y pone color y contraste sola: `hogar intriga clinica epoca dinero campo taller revelacion`. Se elige sola por el tema al compilar el guion; para cambiarla, edítala ahí y quita `fotoAutomatica`. No programes luces por video ni la sumes a `aplicarLookCine3D`. Con motor propio, sin `crearTimeline`: `crearFotografia` de `@motor/postProceso.js`.
   - Nunca dejes materiales de color plano liso ni iluminación neutra. Usa `aplicarLookCine3D(ctx, preset)` (`pixar_dorado` | `noir_electrico` | `estudio_vibrante` | `alerta_dramatica`), texturas Canvas + `bumpMap` (`crearTexturaPintada`), sombras de contacto (`crearSombraContacto3D`) y efectos atmosféricos 3D (`crearEfectosAtmosfera3D`: `polvo_dorado`, `lluvia_neon`, god rays y halos aditivos en farolas/lámparas).
2. **Escenarios habitables a escala humana real (adulto ≈ 1.75 u):**
   - **Cotidianos (`escenariosCotidianos3d.js`):** `crearEscenarioCalleUrbana3D({ modo: 'dia'|'tarde'|'noche' })`, `crearEscenarioOficina3D()`, `crearEscenarioSalaHogar3D()`.
   - **Exteriores/feria (`escenarios3d.js`):** `crearEscenario3D('parque_dia'|'parque_noche'|'feria_dia'|'feria_noche'|'atardecer_colinas'|'estudio')`.
   - **Prohibido personas gigantes:** respeta altura real de muebles (`escritorio 0.78 u`, `sofá 0.95 u`), farolas (`4.4 u`) y vehículos frente al personaje (`1.75 u`).
3. **Variedad real de planos 3D (`construirPlanoCine3D`):**
   - Nunca mantengas cámara frontal estática. Alterna entre `PG_ESTABLECIMIENTO`, `PM_ACCION`, `PP_EMOCION`, `OTS_CONFRONTACION`, `CONTRAPICADO_HEROE`, `HOLANDES_TENSION`, `ORBITA_REVELACION` y `DOLLY_ZOOM_SHOCK`.
4. **Personajes con actuación viva y mezcla suave:** `crearActor(ficha, { altura })`, de la base única (lee solo `libreria/personajes3d/GUIA.md`; una persona nueva es una ficha), con `animacion` / `animacionAnterior` / `mezclaAnimacion` y `expresion` / `expresionAnterior` / `mezclaExpresion`; pies siempre apoyados en `y = 0` (`sueloY`).
5. **Continuidad, plano secuencia y regla de los 180°:** conserva vestuario, posición de props y orientación de miradas entre beats de la misma locación; usa `enlazado: true` / `transicionSeg` en `camaraCine` para planos secuencia sin cortes bruscos.
6. **Mundo vivo, cinemática física y fauna 3D (`@libreria/estudio3d/mundoVivo3d.js`):**
   - **Vehículos sin patinaje:** usa siempre `animarVehiculoConRuedas(vehiculo, { desde, hasta, progreso, radioRueda })` para girar las 4 llantas exactamente `distancia / radioRueda` con suspensión real (nunca arrastres un carro moviendo solo `.position.x`).
   - **Naturaleza viva:** añade `crearNubes3D`, `crearViento3D` + `aplicarVientoObjeto(arbol, t)`, `crearAguaCorriente3D` y `crearCicloSolar3D` (amanecer/atardecer dinámico).
   - **Animales 3D articulados:** `crearPerro3D` (trote diagonal real + cola/orejas) y `crearBandadaPajaros3D` (aleteo en vuelo).
7. **Física, anti-interpenetración y objetos rompibles (`@libreria/estudio3d/fisicaEstudio3d.js`):**
   - **Cero traspasos ni flotación:** usa `apoyarSobreSuperficie3D(obj, sueloOMesa)` para clavar apoyos exactos (`0 mm`), `separarSinTraspasar3D(personaje, obstaculos)` para evitar que personajes/props se atraviesen, y `auditarColisiones3D(pares)` para verificar `ok === true`.
   - **Choques y fractura física:** usa `simularChoque3D` para impactos con fricción y `crearObjetoRompible3D({ forma: 'vidrio'|'caja'|'pared'|'placa', ... })` para romper objetos en pedazos con gravedad, rebote real y escombros persistentes en el suelo.
8. **VFX y ritmo:** combina `crearSistemaChispas3D`, `crearNubeHumo3D`, `crearExplosionHongo3D`, `crearConfeti3D`, `crearEstelaLuminosa3D` y `sacudidaImpacto` sincronizados a `tBomba` / SFX.

## Rendimiento 3D (lo que hace lento un video es la CPU)

- La T4 dibuja un fotograma en 30 ms. Mover vértices en JavaScript cuesta 10 veces más y decide cuánto tarda todo.
- **Se esculpe una vez, al construir.** Por fotograma solo se mueven grupos, huesos y uniformes. Fundir pieles, alisar uniones o llamar a `computeVertexNormals()` en cada fotograma es el gasto principal: guarda el resultado y repítelo solo si cambió la pose.
- Un personaje que está quieto no se vuelve a posar: compara la pose con la anterior y sal.
- Una mano `fina: true` se vuelve a esculpir en cada fotograma y cuesta varios segundos en cada uno: solo en planos muy cortos, y mejor con la mano quieta respecto a la muñeca.
- Apoyar una prenda con `THREE.Raycaster` sale barato (`motor/rayosRapidos.js` lo acelera solo). No escribas otro.
- Sin contornos negros, `grosorContorno: 0`: el motor se ahorra dibujar la escena dos veces.
- **Preparación perezosa y beats solo 2D:** activa `preparacionPerezosa: true` en `proyecto.json` (o `perezoso: true` / `crear(ctx)` por beat) para que cada worker de render o revisión construya solo los beats 3D que le tocan y no los 16–20 beats enteros; en proyectos híbridos 2D↔3D, marca con `solo2d: true` los beats puramente 2D para omitir WebGL en esos tramos.
- **Utilería privada por beat:** separa los props específicos de cada beat en archivos propios (`utileria/prop_bXX.js`) para que el caché incremental por grafo de imports de `scripts/render_video.mjs` no invalide los demás beats al corregir uno.

## Principios de movimiento y dirección de arte (aplicar siempre)

- **Un solo lenguaje de movimiento por proyecto:** fija 1 familia de easing (`ease-out` entradas `300–500 ms`, `ease-in` salidas `200–300 ms`, `ease-in-out` cámara/reposición; `linear` **solo** en loops continuos) y escala duraciones al tamaño/distancia del objeto (objetos grandes/pesados +30–50 % más lentos y menos overshoot).
- **Jerarquía Hero / Support / Texture:** exactamente **1 sujeto/acción dominante por plano**; props secundarios y clima/fauna nunca compiten por el ojo.
- **Peso físico y contención:** aplica anticipación (`60–120 ms`), arcos orgánicos y *follow-through* (`40–80 ms`) en extremidades/props; evita mover más de 1/3 de los elementos a la vez y respeta pausas de lectura (*holds* ≥ `0.3 s`) tras impactos o revelaciones.
