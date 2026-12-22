---
name: vc-editorial2d
description: Estación 3B de VIDEOCODE: diseña, edita y audita beats en formato Editorial 2D HTML (compositions/beat_NN.html) con metáforas visuales y auditoría automática ≥ 90/100. Úsala únicamente cuando el proyecto sea de estilo Editorial 2D HTML.
---

# Estación 3B: Visual Editorial 2D HTML — VIDEOCODE

Construye y refina composiciones editoriales 2D en `compositions/beat_NN.html`, manteniendo foco exclusivo en metáfora visual, tipografía, jerarquía y movimiento limpio.

## Referencias bajo demanda

- **Biblia de diseño editorial 2D (leer antes de diseñar o rehacer):** `reglas/DIRECCION_2D_EDITORIAL.md`.
- **Proyecto de referencia completo (`utileria/`, personajes, escenas, subtítulos):** `proyectos/culpa_del_presidente_ec/`.

## Flujo paso a paso

1. **Plan de mejoras (si existe):** revisa `proyectos/<id>/PLAN_MEJORAS.md` antes de editar y actualiza estado con `node scripts/plan_mejoras_estado.mjs --tarea=<ID> --estado=en_progreso|hecha|bloqueada --nota="..."`.
   - Si no existe y vas a mejorar un proyecto completo, créalo con:
     ```bash
     node scripts/auditoria_diseno_2d.mjs --proyecto=<id> --generar-plan
     ```
2. **Compuerta de Styleframes:** muestra primero el frame inicial clave de la tanda al usuario antes de animar todos los beats.
3. **Construir/editar en tandas de ≤ 6 beats** usando `node scripts/contexto_beat.mjs <id> <beat>` para ediciones puntuales.
4. **Auditar diseño sin gastar tokens (objetivo ≥ 90/100):**
   ```bash
   node scripts/auditoria_diseno_2d.mjs --proyecto=<id>
   ```
5. **Validar visualmente y renderizar** pasando a la skill `vc-render-qa`.

## Reglas rápidas de dirección visual Editorial 2D

1. **Metáfora visual y puesta en escena:** cada beat debe expresar una **metáfora visual concreta** o una escena habitable (nunca texto plano decorado con cajas).
2. **Usa `@libreria/editorial2d/index.js` antes de dibujar SVGs a mano:**
   - **Elenco de 8 personajes FK con rig facial 2.5D (`PRESETS_PERSONAJE`):** `chica_editorial`, `hombre_casual`, `nino_casual`, `ejecutivo_banco`, `adulto_mayor`, `doctora_editorial`, `tecnico_editorial`, `joven_urbano`.
   - **8 ambientes panorámicos con parallax (`AMBIENTES_EDITORIALES`):** `parque_dia`, `calle_tarde`, `interior_calido`, `banco_oficina`, `interior_noche`, `clinica_editorial`, `comercio_dia`, `ciudad_lluvia`.
   - **13 props con Y-sorting y sockets (`props2d.js` + `propsExtra2d.js`):** casa, árbol, mesa (`socketSuperficie`), silla/banca (`socketAsiento`), mostrador, laptop, prop mano + `crearAutoEditorial2D`, `crearFarolaEditorial2D`, `crearSofaEditorial2D` (`socketAsiento`), `crearPlantaMacetaEditorial2D`, `crearEstanteriaEditorial2D`, `crearCajeroEditorial2D`.
3. **Cámara cinematográfica continua y variedad de planos (`camaraEditorial.js`):**
   - Nunca repitas el mismo plano en más de 2 beats seguidos. Alterna entre los **7 planos** de `PLANOS_EDITORIALES`: `plano_general`, `plano_americano`, `plano_medio`, `primer_plano`, `plano_detalle`, `plano_holandes` y `plano_ots`.
   - Usa `interpolarCamaraContinua` + `aplicarRespiracionCamara` (para evitar planos congelados) + `aplicarSacudidaEditorial` en impactos + `aplicarEnfoqueCapas` (*rack focus*) + `crearBarridoFrente` (parallax de primer plano).
4. **Plano secuencia, permanencia de objetos y gramática de cine (`reglas/DIRECCION_CINEMATOGRAFICA.md` §6):**
   - **Mundo persistente y plano secuencia:** usa `obtenerMundoEditorial2D` + `interpolarCamaraContinua` para que personajes, muebles y props **permanezcan en su lugar** entre beats del mismo acto y la cámara empalme al píxel sin cortes artificiales.
   - **Regla de los 180°, *lead room* y *staging*:** conserva la orientación (`direccion: 1` vs `-1`) en diálogos, deja aire de mirada (`aireMirada` en `calcularPlanoPersonaje`) y garantiza un solo punto focal dominante por plano con `aplicarEnfoqueCapas`.
   - **Corte en movimiento y *match cut*:** cuando cambies de plano o locación, empalma sobre una acción viva o una forma/color puente.
   - **Escala humana real (prohibido personas gigantes):** respeta las proporciones relativas al adulto (`H = 1.0`): auto `0.75–0.85 H`, cajero/puerta `1.05–1.20 H`, sofá/mesa `0.45–0.50 H`, farola/árbol `1.5–2.2 H`; verifica siempre en styleframes antes de animar.
5. **Atmósfera, bloom y brillo cinematográfico (prohibido estilo corporativo plano):** aplica siempre `aplicarAtmosferaEditorial(svg, { preset, intensidad: 0.55..0.8 })` (`calido | atardecer | tension | frio | alerta | noche_cine | esperanza`, ahora incluye bloom solar + viñeta índigo tintada) para dar contraste cálido/frío y personalidad visual.
6. **Prohibido repetir acciones narrativas del héroe en bucle (`% 1`)** y verifica siempre legibilidad en móvil vertical (zona segura inferior libre para subtítulos y UI de Reels).

## Principios de movimiento y dirección de arte (aplicar siempre)

- **Un solo lenguaje de movimiento por proyecto:** mantén consistente 1 familia de easing (`ease-out` entradas `300–500 ms`, `ease-in` salidas `200–300 ms`, `ease-in-out` reposicionar; `linear` **solo** en loops ambientales) y overshoot mínimo/nulo en temas serios o financieros.
- **Jerarquía Hero / Support / Texture:** exactamente **1 foco dominante por plano**; el soporte cede protagonismo y el fondo solo aporta respiración sutil.
- **Regla del 1/3 y *stagger*:** con 3+ elementos, máximo 1/3 moviéndose a la vez; escalona listas/grupos (`40–80 ms` por ítem, tope `600–800 ms`).
- **Peso físico y contención:** añade anticipación (`60–120 ms`), arcos suaves y *follow-through* (`40–80 ms`); nunca animes texto que se está leyendo ni acumules transición + giro + fade; respeta pausas (*holds* ≥ `0.3 s`) tras cada golpe visual.
