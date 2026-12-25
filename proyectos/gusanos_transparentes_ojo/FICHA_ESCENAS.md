# FICHA_ESCENAS — `gusanos_transparentes_ojo`

> Guía compacta de las **5 piezas heroicas 3D** y utilerías base para las tandas de beats D1–D3 (Estudio 3D humano). No leas el código interno de los módulos si esta ficha ya da la API.

## Base compartida (`proyectos/gusanos_transparentes_ojo/utileria/`)
- `malla.js`: `V3, lim, suave, paso, mez, gauss, azar, mate, pielSSS, paño, madera, metal, malla, caja, bola, cilindro, crearTubo, tubo, lienzo, sombraApoyo`.
- `montaje.js`: `prepararBase(base)` (ACESFilmic + RoomEnvironment IBL) y `lucesEscena(grupo, preset)` con presets `'cielo' | 'clinico_oscuro' | 'retina_macro' | 'interior_calido' | 'consultorio'`.
- `mano.js`: `crearMano(matPiel, { lado, escala, uñas, antebrazo, colorManga })` + poses `'relajada' | 'abierta' | 'pinza_gotero' | 'pinza_apretar' | 'frotar_parpado' | 'copa' | 'uno' | 'puño'`.
- `banco.js` / `banco/index.html`: vistas quietas de las 5 piezas (`npm run fotos -- --proyecto=gusanos_transparentes_ojo --pagina=banco --fotos="v:<vista>"`).

## Catálogo de piezas heroicas (importar desde `../utileria/<modulo>.js`)

### 1. `ojo_rostro_macro` (`utileria/ojo_rostro_macro.js`)
- **Import:** `crearOjoRostroMacro({ tonoPiel, colorPelo, iris })` · `crearGloboOjoOrganico(opts)`
- **Escala/eje:** globo `R = 0.96` centrado en `(0, 0, 0)` mirando a `+Z`; canto nasal/puente en `-X`, sien en `+X`. Encuadre macro sugerido: cámara `[0.48, 0.34, 7.65] → [-0.22, 0.34, 0.30]`, `fov: 40`.
- **Estado:** `actualizar({ parpadeo = 0..1, mirada = [x, y], contraccionPupila = 0..1, modoReflejo = 'cielo'|'habitacion'|'hendidura', cejaArriba = -1..1, luzIris = 1.06 })`.

### 2. `camara_vitrea_y_grumos` (`utileria/camara_vitrea_y_grumos.js`)
- **Import:** `crearCamaraVitreaYGrumos()` · `crearMaterialColageno(opts)` · `crearGrumoColageno3D(opts)`
- **Escala/eje:** globo `R_ext = 1.62` en `(0,0,0)`; eje óptico `+X` (córnea/iris/cristalino) → `-X` (retina/nervio óptico); corte abierto hacia `+Z`. Cámara sugerida: `[0.36, 0.16, 9.85] → [0.06, 0.02, -0.15]`, `fov: 39`.
- **Estado:** `actualizar(t, { encogimiento = 0..1, densidadGrumos = 0..1, inercia = [dx, dy], intensidadHaz = 0..1.5, traccion = 0..1 })`. Expone `anclaRetina` (`Vector3`).

### 3. `retina_y_desgarro_laser` (`utileria/retina_y_desgarro_laser.js`)
- **Import:** `crearRetinaYDesgarroLaser()`
- **Escala/eje:** copa retiniana cóncava `R = 2.65` (borde 3 capas `r = 1.62`) mirando a `+Z`; papila óptica abajo-izquierda, desgarro en herradura centro-derecha. Cámara sugerida: `[0.34, 0.16, 7.25] → [0.02, 0.02, 0.15]`, `fov: 39`.
- **Estado:** `actualizar(t, { traccion = 0..1, aperturaDesgarro = 0..1, nivelLiquido = 0..1, progresoLaser = 0..1, intensidadHaz = 0..1, modoArco7 = false })`. Expone `puntoDesgarro`.

### 4. `gotero_y_mano_cercana` (`utileria/gotero_y_mano_cercana.js`)
- **Import:** `crearGoteroYManoCercana({ tonoPiel, colorManga, escala })` · `crearFrascoGotero()`
- **Escala/eje:** métrica real (`1 u = 1 m`); frasco ~10.8 cm boca abajo con gota colgante en `-Y`, mano entrando por `+X` mirando a `+Z`. Cámara sugerida: `[0.02, -0.01, 0.59] → [0.04, -0.02, 0.02]`, `fov: 35`.
- **Estado:** `actualizar(t, { modo = 'gotero'|'frotar', presion = 0..1, faseGota = 0..1, inclinacion = rad })`.

### 5. `lampara_hendidura_consultorio` (`utileria/lampara_hendidura_consultorio.js`)
- **Import:** `crearLamparaHendidura({ conMesa = true, escala = 1 })`
- **Escala/eje:** métrica real (`1 u = 1 m`), mesa apoyada en `y = 0`, altura ~0.55 m; lado doctor (oculares + joystick) en `+Z`, arco de paciente (mentonera + apoyafrente) en `-Z`. Cámara sugerida (con `grupo.rotation.y = -0.64`): `[0.12, 0.44, 1.54] → [0, 0.24, 0]`, `fov: 36`.
- **Estado:** `actualizar(t, { anguloTorre = rad, intensidadHaz = 0..1.6, inclinacionJoystick = [x, z], focoX = -1..1, focoZ = -1..1, modoLaser = 0..1 })`.

## Estado de estación
- **Fase piezas:** 5/5 piezas heroicas construidas, revisadas a tamaño completo y capturadas vía `npm run piezas` (`piezas.json` + `encargo_juez.md` listo para juez ciego).
- **Beats:** 0/11 (pendientes tandas D1–D3; al agregar cada beat en `proyecto.js` `REALES`, actualizar su `seg` en `piezas.json` solo si cambia encuadre/enfoque).
