---
name: vc-papel2d
description: Estación 3A de VIDEOCODE: crea y edita escenas visuales en estilo Papel 2D Cinético (@libreria/papel2d/index.js), puesta en escena cinematográfica (componerEscenaCine) y Modo Fábrica (escenas.json). Úsala únicamente cuando el video sea de estilo Papel 2D.
---

# Estación 3A: Visual Papel 2D Cinético — VIDEOCODE

Construye escenas 2D cinematográficas y vivas usando `@libreria/papel2d/*`, **enfocado 100 % en dirección visual y animación** (sin distraerte con reglas de TTS o publicación).

## Referencias bajo demanda (lee solo la que necesites)

- **Dirección cinematográfica (obligatoria para beats narrativos):** `reglas/DIRECCION_CINEMATOGRAFICA.md`.
- **API de primitivas (en vez de leer `libreria/*.js` completos):** `reglas/API_LIBRERIA.md`.
- **Modo Fábrica (beats infográficos/declarativos sin `beats/*.js`):** `reglas/GUIA_MODO_FABRICA.md`. **Proyectos nuevos: usa los planos maestros** (`situacion_cercana`, `objeto_heroe`, `dos_personas`, `comparacion`, `dato_grande`, `lugar`): solo llenas datos y el motor compone; las plantillas clásicas quedan para proyectos `legado` y `custom` exige `npm run aprobar:custom` del dueño.
- **Beats artesanales/custom:** `reglas/ESTUDIO_PAPEL2D.md`.
- **Proyectos de referencia:** `proyectos/_pruebas/piloto_cine_banco/` (cine multi-plano), `proyectos/dinero_banco_fallecido/` (clásico), `proyectos/_pruebas/demo_guion_2fases/` (Modo Fábrica clásico), `proyectos/_pruebas/fabrica_planos/` (planos maestros).

## Flujo paso a paso

1. **Guion visual previo (obligatorio y completo):** redacta `proyectos/<id>/guion_visual.md` con **tabla detallada obligatoria para TODOS los beats del proyecto** (sin colapsar beats de Tanda 2 o Tanda 3 a una sola línea ni resúmenes sueltos). Cada beat debe especificar: tramos sincronizados con `tiempoPalabra(...)`, tipo de plano (`PG / PM / PR / PP / PD / POV / OTS`), locación/escenografía (`conMesa: true|false`), acción física muda (blocking y método del rig), cámara (`ESCALAS_PLANO_CINE`) y **Prueba del Mudo** (la historia debe entenderse sin audio ni letreros See-Say).
2. **Generar esqueletos:**
   ```bash
   npm run esqueleto:beat -- --proyecto=<id> --modo=papel2d --todos
   ```
   *(Para Modo Fábrica: edita `escenas.json` y corre `npm run sincronizar:sfx -- --proyecto=<id>`).*
3. **Compuerta de Styleframes (obligatoria con el usuario):** construye y muestra primero los **frames iniciales** de las escenas para validar estética, composición y metáfora visual antes de animar Fases A/B/C.
4. **Animar por tandas de máximo 6 beats** y revisar cada tanda con `vc-render-qa` (`npm run ver:beats -- --proyecto=<id> --beats=A..B`).

## Reglas duras de calidad visual

1. **Cero síndrome *See-Say*:** prohibido poner «ícono + flecha + letrero» repitiendo lo que dice la voz. Usa `componerEscenaCine` (`@libreria/papel2d/cine.js`) para beats narrativos con cortes secos entre planos; reserva `titular/bomba` o Modo Fábrica solo para datos y resúmenes.
2. **Acabado visual de estudio (prohibido vector plano crudo):**
   - **Nunca** uses fondos lisos de un solo color ni blanco puro (`#FFFFFF`) o negro puro (`#000000`) en masas grandes (rompen el acabado y disparan fallos de `contraste_visual` / `saturacion_visual` en QA).
   - **Usa siempre atmósfera y color por emoción (`@libreria/papel2d/acabado2d.js`):** declara `atmosfera` en `componerBeatPapel2D` o `componerEscenaCine` (o por micro-plano) con una de las 10 paletas de `PALETAS_EMOCION` (`cotidiano_calido`, `tension_urbana`, `alerta_critica`, `revelacion_editorial`, `alivio_solucion`, `nocturno_cine`, `pasado_memoria`, `tecnico_preciso`, `calle_atardecer`, `fintech_premium`).
   - **Volumen 2D en 3 bandas (cel-shading + rim light):** en props, arquitectura y personajes SVG usa `crearGradienteCel`, `generarTonosCel`, `crearVolumenCelSVG` y `registrarAcabadosSVG` (sombras tintadas hacia `paleta.sombraTinte`, luz de borde con `paleta.luzBorde`, nunca sombras gris muerto).
   - **Look de estudio obligatorio (prohibido estilo clip-art apagado):** cierra siempre la escena con `aplicarLookEstudio2D(capas, preset)` (`cine_dorado` | `kurzgesagt_vivo` | `editorial_revista` | `noir_vibrante`) para añadir bloom solar, contraste cálido/frío y brillo óptico.
   - **Profundidad de campo real (DoF):** activa `dof: 'heroe'` (o `aplicarProfundidadCapas` / `interpolarProfundidadCapas` para *rack focus*) para separar visualmente `fondo`, `medio`, `heroe` y `frente`.
3. **Guía rápida de color por tramo narrativo:**
   - Gancho / apertura → `calle_atardecer` o `revelacion_editorial` (con `rayosLuz: true` si hay foco dramático)
   - Contexto cotidiano → `cotidiano_calido`
   - Conflicto / trámite / problema → `tension_urbana`
   - Riesgo / trampa / error grave → `alerta_critica`
   - Dato / mecanismo / cifra → `tecnico_preciso` o `fintech_premium`
   - Flashback / antecedente → `pasado_memoria`
   - Noche / misterio → `nocturno_cine`
   - Solución / alivio / cierre → `alivio_solucion`
4. **Lenguaje de cámara y planos 2.5D (prohibido plano frontal estático repetido):**
   - Nunca repitas el mismo tipo de plano en dos beats o micro-planos seguidos. Alterna escala y movimiento usando `crearPresetCamara2D(nombre)` (`PLANOS_CAMARA_2D`) en `componerBeatPapel2D`, o los modos de `componerEscenaCine`:
     - Establecer lugar → `PG_ESTABLECIMIENTO` o `revealVertical`
     - Acción / diálogo → `PM_ACCION`, `tracking` o `ots` (+ `crearSiluetaPrimerPlano(capas.frente, { tipo: 'hombro' })`)
     - Tensión / trampa → `HOLANDES_TENSION` (`holandes`) o `camaraEnMano`
     - Giro / shock → `VERTIGO_GIRO` (`dollyZoom` 2.5D) o `PP_IMPACTO` (`pushIn` + `sacudidas`)
     - Revelación de objeto/sujeto → `RACK_FOCO_REVELA` (`rackFocus` animado de `frente`/`fondo` → `heroe`) o `PD_DETALLE`
     - Cambio rápido de foco → `WHIP_CAMBIO` (`whipPan`)
   - En planos `PG`, `PM` u `OTS`, añade profundidad real colocando una silueta desenfocada en `capas.frente` con `crearSiluetaPrimerPlano` (`hombro | marco | columna | rama`).
5. **Principios de animación y acting (`@libreria/papel2d/acting2d.js`):**
   - Prohibido mover objetos en línea recta rígida o dejarlos congelados en Fase C.
   - Usa `aplicarActingObjeto(obj, t, { tipo })` (`aterrizar`, `selloImpacto`, `sobresalto`, `asentir`, `negar`, `empujar`, `flotarVivo`), `evaluarArcoOrganico` para vuelos con arco + squash/stretch, `evaluarAccionConPeso` (anticipación → impulso → squash → asentamiento) y `calcularFollowThrough` para partes secundarias (2–4 frames detrás).
   - En `crearPersonajeCine` (`@libreria/papel2d/personajeCine.js`, rig articulado de 2 segmentos con IK y sockets) usa el repertorio completo de acting según el guion: `caminar`, `pelear`, `reaccionar`, `hablar`, `senalar`, `pensar`, `celebrar`, `frustrarse`, `sentado`, `descansar` (`'alivio'` por defecto), `comer` y `empujar`; acopla props con `obtenerSocketsMano()` y superficies con `socketAsiento`/`socketSuperficie`.
6. **Catálogo de escenarios habitables y props cel-shaded (antes de dibujar SVGs a mano):**
   - **Escenarios habitables (`@libreria/papel2d/escenariosCine.js`):** usa `crearEscenarioCine(capas, tipo, { hora, emocion, paleta, conMesa })` con 6 locaciones listas (`calle_ciudad`, `sala_casa`, `oficina_escritorio`, `tienda_supermercado`, `hospital_clinica`, `carretera_auto`; defecto `conMesa: false` salvo `oficina_escritorio` legado). Si el plano necesita mesa, móntala explícitamente con `crearMesaCine(capas.medio, { estilo, ySuperficie, ancho, paleta })` y pasa `socketAsiento` + `socketSuperficie` al personaje.
   - **Props cotidianos cel-shaded (`@libreria/papel2d/propsEstudio.js`):** usa `crearPropEstudio(padre, tipo, { paleta, ... })` con 12 props listos (`auto_urbano`, `celular_pro`, `laptop_pro`, `casa_moderna`, `contrato_legal`, `billetera_monedas`, `llave_casa`, `caja_paquete`, `bolsa_compras`, `reloj_pared`, `semaforo`, `pastilla_salud`). Todos tienen gradientes cel-shading, *rim light* y compatibilidad directa con `aplicarActingObjeto`.
   - **Personajes modulares (`ROLES_PERSONAJE_CINE`):** pasa `rol: 'casual'|'ejecutivo'|'medico'|'tecnico'|'abuelo'|'joven'` (o `lentes`, `gorra`, `corbata`, `cabello: 'corto'|'largo'|'rizado'|'canoso'`) a `crearPersonajeCine`.
   - **VFX 2D expresivos (`@libreria/papel2d/vfx2d.js`) y transiciones `X7` / `X8`:** usa `crearTrazoAnimado` (`subrayado|circulo|flechaCurva|tachon|ruta`), `crearClima2D` (`lluvia|nieve|chispas|bruma`), `crearLineasVelocidad2D`, `crearOndaChoque2D`, `crearDestelloEstrella` y `crearGloboDialogo2D`; para cambios de acto cinematográficos usa `X7` (*light leak*) o `X8` (doble banda diagonal editorial).
7. **Continuidad, plano secuencia y gramática de cine (`reglas/DIRECCION_CINEMATOGRAFICA.md` §6):**
   - **Plano secuencia:** cuando dos o más beats ocurren en la misma escena sin salto temporal, usa `crearPlanoSecuencia2D` (o cámara continua con `transicion: false`) en vez de cortar con cortinillas.
   - **Permanencia de objetos y vestuario (*raccord*):** un prop que entra en la escena permanece en los beats siguientes del mismo acto; cada personaje conserva su mismo `rol`/vestuario todo el video.
   - **Regla de los 180°, tercios y *lead room*:** mantén constante el lado de mirada (`mirar: 1` vs `-1`) en diálogos/conflictos y deja aire delante de la mirada/recorrido (evita centrar todo en `x = 360`).
   - **Corte en acción / *match cut* y *staging*:** corta en medio de un movimiento (nunca en poses muertas) y mantén un solo foco dominante por plano con separación figura/fondo por DoF.
8. **4 capas activas obligatorias:** `fondo` (siempre vivo con `crearAtmosferaEscena`, `crearEscenarioCine` o `poblarFondo*` y partículas continuas), `medio`, `heroe` y `frente`. Nunca dejes `<div>` estáticos congelados ni teléfonos con fuente `< 54 px`.
9. **3 fases reales en segundos:** Fase A (entrada) → Fase B (acción/giro en `tBomba` + `crearFXPantalla`) → Fase C (consecuencia/estado final vivo hasta `duracion`).
10. **Prohibido repetir animaciones en bucle (`% 1`) en el héroe:** una acción narrativa ocurre **una sola vez** por beat (nunca rebobines golpes, billetes ni transferencias con `(t * k) % 1`).
11. **Portada limpia en `beat_01`:** usa `entra: null` (sin iris negro `X6_INICIAL` tapando el frame 0).
12. **Chequeo en Compuerta de Styleframes:** antes de animar, verifica en los frames iniciales que exista: (a) paleta emocional coherente con el acto, (b) gradiente + luz direccional + sombra tintada (sin planos crudos), (c) separación de profundidad (DoF/parallax y plano variado), (d) **escala humana real** (auto a altura de pecho/hombros, muebles/puertas/farolas proporcionales al personaje, sin personas gigantes), (e) continuidad/tercios/*lead room*, y (f) Prueba del Mudo aprobada.
13. **Edición puntual:** para tocar un solo beat existente usa `node scripts/contexto_beat.mjs <id> <beat>` en lugar de leer todo el proyecto.

## Principios de movimiento y dirección de arte (aplicar siempre)

- **Un solo lenguaje de movimiento por proyecto:** elige y mantén consistente 1 familia de easing (`ease-out` entradas `300–500 ms`, `ease-in` salidas `200–300 ms`, `ease-in-out` reposicionar; `linear` **solo** en loops ambientales) y 1 intensidad de overshoot (en temas serios/financieros, overshoot mínimo o 0 %).
- **Jerarquía Hero / Support / Texture:** exactamente **1 héroe por plano** recibe el movimiento dominante; el soporte llega más rápido sin competir y el fondo solo respira en bajo contraste.
- **Regla del 1/3 y *stagger*:** con 3+ elementos, mantén máximo 1/3 en movimiento activo a la vez; escalona listas/grupos (`40–80 ms` por ítem, tope `600–800 ms`).
- **Peso físico y contención:** usa anticipación breve (`60–120 ms`), arcos orgánicos y *follow-through* (`40–80 ms` en sombras/etiquetas); nunca animes texto mientras se lee ni apiles transición + giro + fade a la vez; deja *holds* ≥ `0.3 s` tras cada golpe visual.


## Ritmo visual (compuerta obligatoria antes del render)

- `npm run ritmo -- --proyecto=<id>` debe quedar en verde: ningún tramo de más de 3 s sin algo nuevo y al menos 2 cambios en los primeros 3 s.
- Cada beat narrativo lleva de 2 a 4 planos (`componerEscenaCine`, cada plano con su `tipo`).
- Un beat de infografía se marca con `// @modo infografico`: cada 2 s como máximo entra, se transforma o sale un elemento.
- La respiración de cámara y los temblores son adorno: nunca la única animación (no cuentan en la medición).
