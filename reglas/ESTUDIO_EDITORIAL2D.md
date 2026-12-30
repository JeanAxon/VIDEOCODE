# Estándar de Producción — Rig Editorial 2D (`@libreria/editorial2d`)

> **Alcance:** Editorial 2D está retirado: esta guía solo sirve para mantener videos que ya lo usan. En 2D, los nuevos usan `vc-laboratorio2d`.

> Guía compacta para agentes IA en VIDEOCODE. Monta personajes, criaturas, props y entorno editorial sobre `@libreria/papel2d/` reutilizando `@libreria/editorial2d/index.js`, sin abrir sus `.js` completos.
> **Firmas exactas de todas las exportaciones:** lee la sección 9 de [reglas/API_LIBRERIA.md](API_LIBRERIA.md).
> **Proyecto de referencia:** `proyectos/_pruebas/demo_editorial2d/` (mundo persistente parque en beats 1–2, interior en beat 3).

## 1. Principios visuales (720×1280, 30 fps)
- **Ilustración editorial plana:** sin contornos negros rígidos; el volumen se logra con color base + sombra plana suave del mismo tono y un realce puntual.
- **Rig biomecánico:** caminata FK de 8 fotogramas (Richard Williams), bloqueo vertical de suela sobre 3 puntos y rig facial 2.5D. No reescribir esa matemática al usar el módulo.
- **Grano global:** si se monta overlay de grano, con semilla fija y opacidad mínima; nunca animado con azar por fotograma.
- **Módulos:** `nucleo.js` (matemáticas/SVG), `presets.js` (datos), `personaje2d.js`, `entorno2d.js`, `props2d.js`, `criaturas2d.js`, `compositor.js` (Y-sorting), `camaraEditorial.js` (cámara/mundo).

## 2. Determinismo obligatorio
- Prohibido `Date.now()`, `performance.now()`, `Math.random()`, `requestAnimationFrame` y **estado acumulado entre fotogramas**.
- Toda pose, desplazamiento y cámara se calcula puramente desde `tSeg`/`tLocal`: cualquier salto de `window.irAFrame(frame, fps)` (scrub, `ver:beats`, workers) reproduce el fotograma exacto.
- Aleatoriedad solo vía `hash01(semilla)`; IDs internos de SVG (`clipPath`, filtros) con `idInstancia` determinista por beat/entidad, nunca reutilizados entre personajes simultáneos.

## 3. Flujo recomendado sobre `@libreria/papel2d/`
1. **Mundo persistente por acto:** `obtenerMundoEditorial2D(ctx, clave, construirMundo, { padreSvg: capas.heroe })` construye el mundo una sola vez (gestor de `estadoEscena`) y lo migra de capa al cambiar de beat. Si `irAFrame` salta directo a un beat intermedio, el mundo se inicializa ahí sin depender de beats previos.
2. **Cada beat solo fija estado:** poses desde `tLocal` (+ desfase de mundo constante entre beats continuos, p. ej. `tMundo = 4 + tSeg`), visibilidad y expresiones se escriben en cada fotograma; nada se acumula.
3. **Planos semánticos con lead room:** `calcularPlanoPersonaje(personaje, 'plano_general'|'plano_americano'|'plano_medio'|'primer_plano', { x, sueloY, direccion, aireMirada, zoom? })` respeta `ZONA_SEGURA` y deja aire delante de la mirada/caminata.
4. **Plano continuo entre beats:** `interpolarCamaraContinua(desde, hasta, progreso)` devuelve copias exactas en los extremos: el estado final del `beat_N` (con los mismos parámetros) es el inicial exacto del `beat_N+1`, sin corte.
5. **Rack focus:** `aplicarEnfoqueCapas(escena, { fondoBlur: 1.2–2.2, medioBlur, frenteBlur: 0, contrasteFondo })` desenfoca fondo/medio y mantiene nítidas las entidades; filtros con región generosa (`x="-20%" width="140%"`) para no recortar bordes.
6. **Barrido en primer plano:** `crearBarridoFrente(capas.frente, { tipo: 'tronco'|'poste'|'marco', direccion })` + `actualizar(progreso)`; el tronco mide ~150–170 px, oscuro y suavemente desenfocado, y cruza limpio sin ramitas sueltas.
7. **Atmósfera:** `aplicarAtmosferaEditorial(escena, { preset: 'neutro'|'calido'|'atardecer'|'tension'|'frio', intensidad })` (tinte + viñeta deterministas, nodos reutilizados).

## 4. Reglas de composición aprendidas
- **Separación por `ySuelo`/`zSuelo`:** personajes, criaturas y props que se cruzan nunca comparten suelo; el Y-sorting del compositor pinta encima lo de mayor suelo. Ej.: banca/mesa detrás del caminante u hombre en `ySuelo` claramente separado de la banca; perro desfasado en x respecto al pie trasero de la chica y con `ySuelo` 10–15 px distinto.
- **Sockets:** `silla.socketAsiento` ancla la pelvis en `sentado` y `mesa.socketSuperficie` guía los antebrazos/manos sobre el tablero (IK del rig); el respaldo de la silla debe quedar visible tras el torso (silla trasera en z, color con contraste).
- **Acciones vivas:** `parado`/`saludar`/`sentado` respiran y se balancean desde `tSeg` (nunca una pose rígida que congele el beat); el perro `sentado` va con torso ~38°, delanteras verticales, ancas en el suelo y cola meneando.
- **Zonas seguras:** titular `y 64–236` · bomba `y 240–340` · héroe `x 36–674, y 290–856` · subtítulos `y 872–960` · prohibido UI Shorts `x > 674` o `y > 980`. Los planos no cortan cabezas contra la banda superior ni empujan el foco a subtítulos.
- **Hombros/brazos:** las cápsulas de manga nacen en el borde de la silueta del suéter (ancla 1.0·mHom) para que no queden bloques camuflados sobre el torso ni extremos sobresaliendo sobre la curva del hombro en primer plano.

## 5. Contrato de riqueza (medido por `ver:beats`)
- Revisa cada tanda con `npm run ver:beats -- --proyecto=<id> --beats=A..B` y abre `salida/<id>/ver_beats.png`; confirma en `ver_beats_congelamiento.json`: `okAhora === true`, `congeladosAhora` vacío, `puntaje === 100`, `beatsBasicos` vacío y `densidadBordes > 0.0065` en todos los beats.
- Fase C viva hasta el final del beat (caminata, meneos, respiración, paralaje o cámara continua); nada de elementos flotantes sin apoyo ni follaje suelto en el cielo.
