---
name: video-3d-procedural-remotion
description: Genera proyectos y episodios de video 3D 100% procedurales en formato vertical 9:16 con acabado fino (personaje anatómico con torso LatheGeometry, cabello con cobertura total de nuca y frente despejada, tenis esculpidos, auto con pasos de rueda recortados y pilares A/B/C, llantas LatheGeometry con rines profundos, disco de freno y 5 espárragos, texturas PBR en CanvasTexture e IBL), física creíble, cinemática inversa (IK) de 2 huesos con verificación de alcance y sin cruce de brazos, y secuencias mecánicas reales (ej. cambio de llanta en 8 pasos). Compatible con Remotion + R3F y con VIDEOCODE (Three.js vanilla). Usar siempre que el usuario pida crear o refinar un video 3D programático sin modelos externos GLB/VRM ni imágenes externas.
---

# video-3d-procedural-remotion (v5 — Auditoría Visual Corregida: Personaje, Vehículo, Llanta y Mecánica Real)

Flujo de trabajo profesional para producir videos 3D 100% procedurales en **formato vertical 9:16** (`1080×1920` en Remotion o `720×1280` en VIDEOCODE). Esta versión **corrige fallos reales detectados en auditoría visual fotograma a fotograma** (cabello roto/nuca pelada, gafas sobre pelo, camiseta como franja plana, brazos cruzados en X o fuera de alcance, «silla invisible», zapatos de ladrillo, carrocería sin hueco de rueda, pasos de rueda invertidos, z-fighting en ventanillas, llanta pinchada deformada en «huevo» lateral y secuencia mecánica incoherente).

## Cuándo usar esta skill

- El usuario pide crear o mejorar un video/episodio 3D vertical de personas resolviendo problemas cotidianos sin modelos `.glb`/`.vrm` ni imágenes externas.
- El usuario requiere un personaje procedural limpio desde **cualquier ángulo** (frente, perfil, espalda y nuca) con gestos creíbles (`idle`, `walk`, `kneel_fix`, `crouch_fix`, `carry_two_hands`, `celebrate`).
- El usuario necesita un **vehículo coherente** (con pasos de rueda recortados, pilares A/B/C, ventanillas sin clipping, interiores de guardafangos), **llantas con detalle real** (flanco curvo `LatheGeometry`, rin profundo de 5 radios, disco ventilado, mordaza fija, 5 espárragos + tuercas desmontables) y **acción mecánica real**.
- El usuario trabaja en **Remotion + R3F** o en **VIDEOCODE (Three.js vanilla)**.

## Arquitectura modular recomendada (5 módulos separados)

- **Texturas PBR e IBL:** `proceduralTextures.ts` / `utileria/texturasPBR.js` → `references/texturas-y-modelado-fino.md`
- **Física, IK, alcance y manos sin cruce:** `kinematics.ts` / `utileria/fisicaIK.js` → `references/fisica-e-interaccion.md`
- **Personaje anatómico estilizado con IK:** `ProceduralPerson.tsx` / `utileria/personajeProcedural.js` → `references/personaje-procedural.md`
- **Vehículo, llanta de alta definición y gato:** `Vehicles.tsx` / `utileria/vehiculoYLlanta.js` → `references/vehiculo-y-llanta.md`
- **Entorno urbano, animales y props:** `utileria/entornoYObjetos.js` o `src/components/world/` → `references/entorno-y-objetos.md`

> En VIDEOCODE esos `utileria/*.js` son nombres sugeridos para los módulos del proyecto: se crean dentro de `proyectos/<id>/utileria/` cuando la escena los necesita. No son archivos del motor ni se cargan desde la raíz del repo.

## Reglas duras v5 (OBLIGATORIAS — nacidas de fallos reales)

### A. Personaje sin defectos anatómicos ni de vestuario
1. **Un solo sistema de coordenadas craneal:** frente despejada visible entre cejas y línea del pelo (`>= 15%` de la altura de la cabeza), **nuca completamente cubierta hasta la base del cráneo** (prohibido casquete inclinado hacia adelante que deje la parte trasera pelada), mechones integrados al contorno (sin bolitas flotando sobre la frente) y lentes asentados sobre el puente nasal con `0` colisión con el cabello.
2. **Torso esculpido (`LatheGeometry`):** prohibido cilindro recto o cajas apiladas. Hombros en pendiente natural, camiseta interior en V calculada con el mismo radio `r(y)` del torso (nunca una franja vertical rectangular), solapas pegadas al pecho y cinturón ceñido a `r(cintura) + 0.004 m`.
3. **Articulaciones y calzado continuos:** muslos, pantorrillas, brazos y antebrazos con ahusado anatómico y esferas de unión del mismo diámetro; **zapatos esculpidos** (`ExtrudeGeometry` con talón, arco, empeine redondeado y lengüeta donde entra el tobillo — nunca ladrillos rectangulares).
4. **Postura natural al trabajar:** usa **`kneel_fix` (una rodilla apoyada en el suelo)** o sentadilla profunda abierta con pies separados en V. Prohibida la «silla invisible» rígida con el trasero flotando atrás y los brazos rígidos.

### B. Vehículo y llanta con ingeniería real
5. **Pasos de rueda recortados en la carrocería (`Shape.absarc`):** prohibido dibujar una línea recta inferior y pegar discos encima. El perfil lateral debe recortar los dos huecos semicirculares y llevar forros internos oscuros correctamente orientados (`CylinderGeometry(..., -Math.PI/2, Math.PI)` + `rotateX(-Math.PI/2)` → arco en `+Y`, `side: BackSide`).
6. **Cristales, pilares y detalles sin z-fighting:** separa parabrisas, medallón y ventanillas laterales con pilares **A/B/C**, marcos oscuros (`weatherstripping`), líneas de puertas, espejos con vástago real (no cubos flotando), faros con lente + proyector + direccional ámbar, parrilla con profundidad y matrícula.
7. **Llanta real (`LatheGeometry`) y deformación por carga:** prohibido `CylinderGeometry` liso para neumáticos y prohibido `scale.set(1.07, 1.0, 0.76)` después de rotar (produce un «huevo» lateral absurdo). El pinchazo solo achata la **base en contacto con el suelo (`-Y` mundo)** en proporción a `cargaContacto` (`0` en el aire). El rin debe tener barril profundo, 5 radios esculpidos con espacios vacíos, **disco ventilado visible atrás**, **mordaza fija** en el portamangueta y **5 espárragos roscados + tuercas hexagonales desmontables**.
8. **Suspensión y gato acoplados por matemática exacta:** une los cubos de rueda (`knuckles`) al grupo del chasis que pivota al elevarse (cero desfase entre llanta y disco de freno). Coloca el gato en el punto `pinch-weld` **detrás de la rueda delantera** entrando perpendicular desde afuera (`+Z`), nunca bajo la llanta. Resuelve `anguloBrazo = Math.asin((yPuntoApoyo - yPivote) / L_brazo)` para contacto de `0 mm`.

### C. Física, alcance IK y ejecución real
9. **Verificación obligatoria de alcance (`validarAlcanceIK`):** antes de animar, comprueba `dist(hombro, ancla) <= (upperArm + forearm) * 0.95`. Si el objetivo queda lejos (ej. `0.98 m` para un brazo de `0.54 m`), **acerca la raíz del personaje** y aumenta la inclinación del torso/rodilla — nunca dejes el IK recortando en el aire.
10. **Asignación de manos sin cruce (`asignarManosSinCruce`):** elige qué ancla recibe `manoIzq` y cuál `manoDer` proyectando sobre el vector local `+X` (izquierda real del personaje). **Prohibido asignar a mano fija**, porque cuando el personaje gira `Math.PI` los brazos se cruzan en X y atraviesan el torso creando aspecto de muñón.
11. **Secuencia mecánica verídica (cero props que desaparecen):** sigue el orden real de 8 pasos para cambiar una llanta (`references/fisica-e-interaccion.md`): (1) diagnosticar/señalizar → (2) **aflojar tuercas `1/4` con la llanta en el suelo** → (3) posicionar y bombear gato en `pinch-weld` → (4) retirar las 5 tuercas y dejarlas visibles → (5) sacar llanta pinchada en línea recta `+Z` con ambas manos y apoyarla al costado → (6) cargar repuesto con ambas manos y encajar en los 5 espárragos → (7) colocar y aproximar tuercas → (8) bajar gato, retirar gato, apriete final y cierre con la llanta vieja y herramientas todavía visibles en escena.
12. **Zona segura de UI y encuadre 9:16:** ningún cartel/subtítulo inferior puede tapar los zapatos o el punto de contacto de la herramienta. Mantén el personaje y la zona de trabajo en el tercio central vertical (`fov` `46–52`, cámara 3/4 lateral-frontal sin espalda bloqueando).

## Flujo de trabajo obligatorio (con compuerta de validación de 4 ángulos)

0. **Piezas antes que escenas (compuerta `npm run piezas`).** Declara en `proyectos/<id>/piezas.json` las 4 a 8 cosas que más tiempo están en pantalla (formato en la cabecera de `scripts/piezas.mjs`) y llévalas a buen nivel **antes** de animar:
   - Lee antes la skill `vc-piezas3d`: es corta y trae pares de imágenes mal/bien de fallas reales.
   - Mírala cerca, a tamaño completo y sin rótulos. Pregunta: *¿qué diría que es alguien que no conoce el guion?* Si duda, está mal.
   - **Antes de modelar, reutiliza.** Busca la pieza en `reglas/API_LIBRERIA.md` y en los videos 3D aprobados. `proyectos/policoria_dos_pupilas/utileria/` tiene persona con ropa y gestos (`persona.js`), manos con agarres (`mano.js`), ojos (`ojo.js`), lugares y luces (`lugares.js`), objetos (`objetos_policoria.js`) y materiales y tubos (`malla.js`). Copia el archivo a la `utileria/` de tu proyecto con los que importa. Modela de cero solo lo que no exista.
   - **Una pieza por vez:** `npm run piezas -- --proyecto=<id> --pieza=<pieza>`. Abre solo su par (o su imagen, sin referencia), nombra en una línea la diferencia **más grande** y corrige solo esa.
   - **Máximo 3 vueltas por pieza.** Si no sale, no insistas ni añadas detalle: simplifica la forma, cambia el plano para que esa pieza no sea la protagonista, o detente y dile al dueño qué pieza falta.
   - Cambia la **forma** antes que la textura. Añadir detalles (líneas, poros, grumos) sobre una forma mala la empeora.
   - Trampas ya vistas: líneas paralelas repetidas = madera; óvalos sueltos = semillas; un cilindro encima = varilla, no cicatriz; esfera + cápsula = maniquí con juntas; mano sin dedos.
   - Lo que toca se une: el hilo entra en la piel, la herida se hunde, el objeto da sombra donde apoya.
   - Repite la compuerta si cambia el enfoque, la cámara o la escala: una pieza buena de lejos puede fallar de cerca.

1. **Leer las 5 referencias según lo que construyas:**
   - `references/personaje-procedural.md`
   - `references/vehiculo-y-llanta.md`
   - `references/fisica-e-interaccion.md`
   - `references/entorno-y-objetos.md`
   - `references/texturas-y-modelado-fino.md`
2. **Compuerta de activos (ANTES de animar la historia):** renderiza 4 vistas de inspección (frente, 3/4 derecho, espalda/nuca y close-up de mano/rueda/gato) y verifica con visión:
   - [ ] **Personaje:** frente despejada con cejas visibles, nuca 100% cubierta, lentes sin clipping, camiseta en V integrada, cinturón ceñido, hombros suaves, tenis esculpidos (cero ladrillos).
   - [ ] **Vehículo:** huecos de rueda recortados reales, forro oscuro en `+Y`, cero z-fighting en ventanas, pilares A/B/C visibles, espejos/faros/parrilla/líneas de puerta.
   - [ ] **Llanta:** perfil curvo `LatheGeometry`, rin profundo con radios biselados, disco ventilado + mordaza + 5 espárragos/tuercas reales, deformación del pinchazo **solo abajo** con carga.
3. **Compuerta de física por acto (en resolución completa, NO solo miniaturas):** extrae al menos 1 frame por subfase clave (`aflojar`, `bombeo abajo`, `bombeo arriba`, `retiro tuercas`, `sacar llanta`, `cargar repuesto`, `montar`, `bajar`, `cierre`) e inspecciona con visión:
   - [ ] `validarAlcanceIK` OK (cero manos en el aire por clamping).
   - [ ] `asignarManosSinCruce` OK (cero brazos en X o atravesando el pecho).
   - [ ] Pies/rodilla clavados exactamente en `y = 0` (`sueloY`), cero flotación ni hundimiento.
   - [ ] Cero objetos teletransportados ni desaparecidos mágicamente.
   - [ ] UI inferior sin tapar zapatos ni contacto mano↔herramienta.
4. **Render final MP4 vertical:**
   - **Remotion:** `npx remotion render <CompositionId> out/video.mp4 --codec=h264 --crf=18 --gl=angle`
   - **VIDEOCODE (sin audio):** `npm run render -- --proyecto=<id> --mudo --forzar`
   - **VIDEOCODE (con audio):** `npm run audio` + `npm run render -- --proyecto=<id>`.

> **Rendimiento multi-worker y caché incremental en VIDEOCODE:** activa `preparacionPerezosa: true` en `proyecto.json` (o declara `perezoso: true` / `crear(ctx)` por beat en `motor/timeline.js`, y `solo2d: true` en beats puramente 2D) para que cada worker construya solo los beats asignados al arrancar. Mantén la utilería exclusiva de cada beat en módulos privados (`utileria/prop_bXX.js`) para que `scripts/render_video.mjs` conserve el caché incremental de los beats intactos al corregir uno.
