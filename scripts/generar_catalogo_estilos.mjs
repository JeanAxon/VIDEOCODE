import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * scripts/generar_catalogo_estilos.mjs — T8 del PLAN_TRASLADO_STICKMAN.md
 *
 * Genera reglas/CATALOGO_ESTILOS.md automáticamente escaneando:
 * - reglas/ESTILO.md (estilo 3D toon / cel-shaded)
 * - reglas/DIRECCION_2D_EDITORIAL.md (estilo 2D editorial)
 * - reglas/ESTUDIO_PAPEL2D.md (estilo Papel 2D Cinético de estudio)
 * - reglas/API_LIBRERIA.md (módulos y zIndex por estilo)
 * - reglas/API_MOTOR.md (PRESETS_ENTORNO, materiales, HUD)
 *
 * Todo en español. Determinista. Se invoca desde actualizar_mapa.mjs
 * para que el catálogo se regenere solo en cada `npm run mapa`.
 */

const RAIZ = process.cwd();
const RUTA_SALIDA = path.join(RAIZ, 'reglas', 'CATALOGO_ESTILOS.md');

function leer(ruta) {
  try {
    return fs.readFileSync(ruta, 'utf8').replace(/^\uFEFF/, '');
  } catch {
    return null;
  }
}

function limpiarCelda(texto) {
  return String(texto || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

/**
 * Genera el catálogo de estilos y escribe reglas/CATALOGO_ESTILOS.md.
 * Se puede llamar repetidamente; solo reescribe si el contenido cambió.
 */
export default function generarCatalogoEstilos() {
  const estilo3d = leer(path.join(RAIZ, 'reglas', 'ESTILO.md'));
  const estilo2d = leer(path.join(RAIZ, 'reglas', 'DIRECCION_2D_EDITORIAL.md'));
  const estiloPapel2d = leer(path.join(RAIZ, 'reglas', 'ESTUDIO_PAPEL2D.md'));
  const apiMotor = leer(path.join(RAIZ, 'reglas', 'API_MOTOR.md'));

  const lineas = [];

  // ---------- Encabezado ----------
  lineas.push('# Catálogo de Estilos Visuales — VIDEOCODE');
  lineas.push('');
  lineas.push('> **Documento autogenerado.** Lo escribe `scripts/generar_catalogo_estilos.mjs` en cada `npm run mapa`. No editar a mano.');
  lineas.push('> Este catálogo resume los 4 estilos disponibles para que puedas pedir el estilo correcto según tu necesidad.');
  lineas.push('');
  lineas.push('## 1. Resumen rápido: 4 estilos, 1 por necesidad');
  lineas.push('');
  lineas.push('| Estilo | Tipo | Regla de referencia | Cuándo usarlo |');
  lineas.push('|---|---|---|---|');
  lineas.push('| **3D toon / cel-shaded** | 3D | `reglas/ESTILO.md` | Videos explicativos 3D, mecánica, ingeniería, objetos físicos, mundos con textura. |');
  lineas.push('| **2D editorial** | 2D | `reglas/DIRECCION_2D_EDITORIAL.md` | Videos cívicos, informativos, con personajes planos y metáforas visuales. |');
  lineas.push('| **Papel 2D Cinético de estudio** | 2D capas | `reglas/ESTUDIO_PAPEL2D.md` | Shorts verticales rápidos, subtítulos karaoke, ritmo cinético. |');
  lineas.push('| **Híbrido 2D + 3D** | Híbrido | `reglas/API_LIBRERIA.md` (§4, §5) | Escenas 3D de fondo con HUD, etiquetas, comparativas y barras de progreso 2D al frente. |');
  lineas.push('| **Fintech Vidrio Líquido (`fintech_vidrio`)** | 3D / Híbrido / Papel 2D | `motor/temas.js` + `libreria/estudioFintech.js` | Comerciales tech/banca, tarjetas metálicas 3D, apps en celular con Liquid Glass, DoF cine y motion blur. |');
  lineas.push('');
  lineas.push('> **Cómo pedirlo:** declara el estilo explícitamente en `guion.json` o al agente. El motor valida que el beat use las librerías y reglas correspondientes.');
  lineas.push('');

  // ---------- 2. Estilo 3D toon ----------
  lineas.push('## 2. Estilo 3D toon / cel-shaded');
  lineas.push('');
  lineas.push('### 2.1 Qué es');
  lineas.push('Escenas 3D con sombreado toon (3 bandas discretas: sombra, medio, luz), contornos negros ink de 1.5–2 px, cámara ortográfica isométrica o perspectiva cinematográfica (FOV 32°–38°), y paleta hexadecimal exacta medida de referencias HD.');
  lineas.push('');
  lineas.push('### 2.2 Regla de referencia');
  lineas.push('`reglas/ESTILO.md`');
  lineas.push('');
  lineas.push('### 2.3 Paleta hexadecimal');
  lineas.push('| Elemento | Rol | Hex |');
  lineas.push('|---|---|---|');
  lineas.push('| Cielo / Fondo superior | Fondo atmosférico | `#91AAC0` |');
  lineas.push('| Césped base (iluminado) | Suelo principal | `#97BC67` |');
  lineas.push('| Contornos / Aristas (Ink) | Siluetas y bordes | `#141414` |');
  lineas.push('| Texto titular neutro | HUD superior estándar | `#161616` |');
  lineas.push('| Texto titular alerta | HUD superior énfasis | `#E5392E` |');
  lineas.push('| Texto detalle / Callout 3D | Etiquetas sobre escena | `#FFFFFF` |');
  lineas.push('');
  lineas.push('### 2.4 Iluminación y sombreado');
  lineas.push('- Material base: `THREE.MeshToonMaterial` con `gradientMap` de 3 bandas discretas.');
  lineas.push('- Luz direccional principal (Sol): `#FFFDF5`, intensidad 1.35, posición diagonal superior izquierda/frontal.');
  lineas.push('- Luz ambiental/hemisférica: HemisphereLight("#DCE8F2", "#7A9A54", 0.72)');
  lineas.push('- `renderer.outputColorSpace = THREE.SRGBColorSpace` y `renderer.toneMapping = THREE.NoToneMapping`.');
  lineas.push('');
  lineas.push('### 2.5 Cámara');
  lineas.push('- `THREE.OrthographicCamera` en vista isométrica / 3/4 picada (elevación 28°–38°).');
  lineas.push('- Sujeto en centro-bajo (40%–72% de la altura) para dejar la zona segura del titular (0%–22%).');
  lineas.push('');
  lineas.push('### 2.6 Librerías recomendadas');
  lineas.push('| Módulo | Función principal |');
  lineas.push('|---|---|');
  lineas.push('| `@libreria/camara3d.js` | Atmósferas, encuadre y coreografía de cámara 3D. |');
  lineas.push('| `@libreria/mecanismos.js` | Engranajes, resortes, tuberías, válvulas (cel-shaded). |');
  lineas.push('| `@libreria/graficosDatos.js` | Barras 3D, pasteles piso, flujos de objetos arco. |');
  lineas.push('| `@libreria/fx.js` | Polvo impacto, lluvia, estallidos, anillos pulso, ondas alerta. |');
  lineas.push('| `@libreria/texturasCanvas.js` | Texturas lienzo, placas, sellos, tarjetas, piezas toon. |');
  lineas.push('| `@libreria/personajeBailando.js` | Personaje 3D articulado y bailando. |');
  lineas.push('| `@libreria/diagramas.js` | Flechas 3D y flujos curva. |');
  lineas.push('| `@libreria/madera.js`, `@libreria/cesped.js`, `@libreria/tornillo.js` | Texturas y piezas mecánicas. |');
  lineas.push('');

  // ---------- 3. Estilo 2D editorial ----------
  lineas.push('## 3. Estilo 2D editorial');
  lineas.push('');
  lineas.push('### 3.1 Qué es');
  lineas.push('Videos verticales 2D explicativos con HyperFrames + GSAP. Una idea por beat, metáfora visual (no tarjetas de texto), personaje + escena + un dato, y sincronía con el audio.');
  lineas.push('');
  lineas.push('### 3.2 Regla de referencia');
  lineas.push('`reglas/DIRECCION_2D_EDITORIAL.md`');
  lineas.push('');
  lineas.push('### 3.3 Principios');
  lineas.push('1. Una idea por beat.');
  lineas.push('2. Metáfora visual, no tarjeta.');
  lineas.push('3. Personaje + escena + un dato.');
  lineas.push('4. Sincronía con el audio (golpes visuales en SFX o palabras clave).');
  lineas.push('5. Movimiento con significado.');
  lineas.push('6. Sistema compartido por bloques (tema por tramo del video).');
  lineas.push('7. Rigor: cero cifras inventadas.');
  lineas.push('8. La semántica manda: la imagen no contradice la narración.');
  lineas.push('');
  lineas.push('### 3.4 Tabla de metáforas visuales');
  lineas.push('| La narración dice… | Usa esta metáfora |');
  lineas.push('|---|---|');
  lineas.push('| La culpa se traslada | Pelota "CULPA" que rebota entre personajes |');
  lineas.push('| Un recurso que no llega | Embudo → tuberías con válvulas que se cierran |');
  lineas.push('| Escasez | Estantería que se vacía frasco a frasco |');
  lineas.push('| Llamado a la acción | Teléfono + avioncito de papel hacia el avatar |');
  lineas.push('');
  lineas.push('### 3.5 Reglas duras');
  lineas.push('- Duraciones: `.clip` interno igual a `data-duration` del host.');
  lineas.push('- Zona segura: `.zona-segura-v2` (x 44, y 196, 560×600); subtítulos en `.zona-subtitulos` (y 816–956).');
  lineas.push('- Tipografía: principal ≥ 40 px, secundaria ≥ 26 px, etiquetas ≥ 24 px.');
  lineas.push('- Determinismo: prohibido `Math.random()`, `Date.now()`, `performance.now()`.');
  lineas.push('- Sin recursos externos: fuentes y GSAP en `utileria/`, sin CDNs.');
  lineas.push('- Sin cifras inventadas (rotular "EJEMPLO ILUSTRATIVO").');
  lineas.push('- Variedad: no más de 2 beats seguidos con la misma estructura.');
  lineas.push('');
  lineas.push('### 3.6 Utilería');
  lineas.push('| Módulo | Función |');
  lineas.push('|---|---|');
  lineas.push('| `utileria/personajes.js` | `window.PERSONAJES.<cargo>(opts)` — SVG de personajes planos. |');
  lineas.push('| `utileria/escenas.js` | `window.ESCENAS.<escena>(opts)` — escenas y props SVG. |');
  lineas.push('| `UtilEditorial` | `empujeCamara`, `golpe`, `transicionEntrada/Salida`, `subtitulos`, `hudCargos`. |');
  lineas.push('');
  lineas.push('### 3.7 Temas CSS por bloque');
  lineas.push('`tema-crisis`, `tema-trampa`, `tema-cargos`, `tema-cierre` (definir bloques por proyecto).');
  lineas.push('');

  // ---------- 4. Estilo Papel 2D Cinético ----------
  lineas.push('## 4. Estilo Papel 2D Cinético de estudio');
  lineas.push('');
  lineas.push('### 4.1 Qué es');
  lineas.push('Motor de 4 capas activas (fondo, medio, heroe, frente), 3 fases reales en segundos (Fase A entrada viva, Fase B transformación en `tBomba` + `crearFXPantalla`, Fase C vida continua hasta `duracion`). Transiciones X1–X6 sin corte visible, cámara K1–K9, subtítulos karaoke.');
  lineas.push('');
  lineas.push('### 4.2 Regla de referencia');
  lineas.push('`reglas/ESTUDIO_PAPEL2D.md`');
  lineas.push('');
  lineas.push('### 4.3 Flujo de producción');
  lineas.push('1. Guion + audio primero (`generar_audio.mjs`).');
  lineas.push('2. Alineación palabra por palabra (`anclas:palabras`).');
  lineas.push('3. Beats en `@libreria/papel2d` con `componerBeatPapel2D`.');
  lineas.push('4. Diseñar viendo (`ver_beats.mjs` cada 4–6 beats).');
  lineas.push('5. Masterización audio + render (`mezcla_pro.mjs --publicar`, `render_video.mjs`).');
  lineas.push('');
  lineas.push('### 4.4 Reglas visuales (720×1280, 30 fps)');
  lineas.push('- Zonas seguras: titular y 64–236 · bomba y 240–340 · héroe x 36–674, y 290–856 · subtítulos y 872–960.');
  lineas.push('- Determinismo: prohibido `Math.random()`, `Date.now()`, `performance.now()`, `requestAnimationFrame`, CSS `transition`. Usa `hash01(semilla)` y `tramo(t, a, b, ease.xxx)`.');
  lineas.push('- Sincronía: golpe visual en [−0.10 s, +0.03 s] del SFX; titular asentado en ≤ 0.35 s; fotograma 0 nunca cubierto.');
  lineas.push('- Paletas: `PALETAS_ESTUDIO` (`pastel_turno`, `editorial_crema`, `editorial_oscuro`, `fintech_vivo`). Rota transiciones X1–X6 y cámara K1–K9 sin repetir dos seguidos.');
  lineas.push('');
  lineas.push('### 4.5 API principal');
  lineas.push('| Función | Qué hace |');
  lineas.push('|---|---|');
  lineas.push('| `componerBeatPapel2D({...})` | Crea un beat con titular, bomba, subtítulos, cámara, transición y render. |');
  lineas.push('| `secuenciaTransiciones(indice, {paleta, semilla})` | `{ entra, sale }` rotando X1–X6 sin repetir consecutivos. |');
  lineas.push('| `camaraCapas(esc, p, durSeg, {...})` | Cámara por capas con parallax real y catálogo K1–K9. |');
  lineas.push('| `transicionBeat(papel, p, durSeg, {entra, sale})` | Transiciones cinéticas X1–X6. |');
  lineas.push('| `crearTitular(...)`, `crearBomba(...)`, `crearSubtitulos(...)` | Sistema tipográfico cinético con auto-ajuste a zona segura. |');
  lineas.push('');
  lineas.push('### 4.6 SFX compartidos (38 en `libreria/audio/sfx/`)');
  lineas.push('`bomba_riser_hit`, `barrido_papel`, `rasgado_ticket`, `sello_goma`, `pagina_voltea`, `puerta_boveda`, `tictac_reloj`, `tecla_maquina`, `odometro_rodar`, `glitch_error`, `hielo_crujir`, `tachon_marcador`, `solari_flip`, `succion_boveda`, `confeti_pop`, `moneda_cae`, `whoosh_corto`, `latido_grave`.');
  lineas.push('');

  // ---------- 5. Estilo Híbrido 2D + 3D ----------
  lineas.push('## 5. Estilo Híbrido 2D + 3D');
  lineas.push('');
  lineas.push('### 5.1 Qué es');
  lineas.push('Escena 3D de fondo con overlays y HUD en 2D al frente. Útil para mostrar un objeto 3D con etiquetas, comparativas, barras de progreso o indicadores 2D sin salir del mundo 3D.');
  lineas.push('');
  lineas.push('### 5.2 Regla de referencia');
  lineas.push('`reglas/API_LIBRERIA.md` (§4 `@libreria/estadoEscena.js`, §5 `@libreria/camara3d.js`, §6 `@libreria/fxPantalla.js`, §7 `@libreria/capas2d.js`)');
  lineas.push('');
  lineas.push('### 5.3 Jerarquía zIndex');
  lineas.push('| Capa | zIndex | Uso |');
  lineas.push('|---|---|---|');
  lineas.push('| `papel2d` / `capas2d` | 5000 | Editoriales 2D sobre la escena. |');
  lineas.push('| `fxPantalla` | 5600 | Efectos de pantalla (flash, vigneta, líneas impacto). |');
  lineas.push('| `HUD` | 9999 | Titular, etiquetas 3D proyectadas, zona segura. |');
  lineas.push('');
  lineas.push('### 5.4 Módulos clave');
  lineas.push('| Módulo | Función en híbrido |');
  lineas.push('|---|---|');
  lineas.push('| `@libreria/estadoEscena.js` | `crearGestorEscena` para gestionar escena 3D + overlays 2D/híbridos de forma idempotente. |');
  lineas.push('| `@libreria/capas2d.js` | `crearCapa2D()` con 4 editoriales: ficha, comparativa, barra progreso, indicador paso. |');
  lineas.push('| `@libreria/fxPantalla.js` | `crearFXPantalla` con `flash`, `vigneta`, `barrasCine`, `lineasImpacto`, `whipPan`, `desaturarCanvas`, `insigniaLateral`. |');
  lineas.push('| `@libreria/zonaSegura.js` | `validarCajaSegura`, `ajustarTextoZona`, `proyectarEtiquetaSegura` para etiquetas 3D proyectadas a pantalla. |');
  lineas.push('');
  lineas.push('### 5.5 Ejemplo de uso');
  lineas.push('```js');
  lineas.push("const g = crearGestorEscena(ctx, { clave: 'gestorEscena', construir: (c, gs) => ({");
  lineas.push("  caja3d: gs.registrar('caja3d', miCaja3d, { agregarAEscena: true }),");
  lineas.push("  capa2d: gs.registrarOverlay('capa2d', crearCapa2D())");
  lineas.push('}) });');
  lineas.push('```');
  lineas.push('');

  // ---------- 6. Presets de entorno 3D ----------
  lineas.push('## 6. Presets de entorno 3D (`@motor/escenaBase.js` → `PRESETS_ENTORNO`)');
  lineas.push('');
  lineas.push('| Preset | Uso sugerido |');
  lineas.push('|---|---|');

  const presetsMatch = apiMotor ? apiMotor.match(/PRESETS_ENTORNO[:\s]*["']([^"']+)["']/) : null;
  const presetsEntorno = presetsMatch ? presetsMatch[1].split(',').map(s => s.trim().replace(/["']/g, '')) : [];

  if (presetsEntorno.length > 0) {
    for (const preset of presetsEntorno) {
      lineas.push(`| \`${preset}\` | Aplicar con configurarEntorno('${preset}') |`);
    }
  } else {
    lineas.push('| `exterior_sol` | Escenas al aire libre con sol. |');
    lineas.push('| `tormenta` | Escenas dramáticas/nubladas. |');
    lineas.push('| `estudio_claro` | Escenas de estudio con luz clara. |');
    lineas.push('| `estudio_oscuro` | Escenas de estudio con luz oscura. |');
    lineas.push('| `maqueta_diorama` | Dioramas 3D tipo maqueta. |');
    lineas.push('| `blueprint_luminoso` | Estilo plano técnico/luminoso. |');
    lineas.push('| `clay_mate` | Estilo arcilla mate. |');
    lineas.push('| `estudio_fintech` | Estudio oscuro comercial con DoF 32 muestras, bloom selectivo y grano cine. |');
  }
  lineas.push('');
  lineas.push('También acepta configuración personalizada: { fondoHex, luzSolIntensidad, luzSolColor, luzHemiIntensidad, mostrarCesped }.');
  lineas.push('');

  // ---------- 7. Tabla de decisión ----------
  lineas.push('## 7. Tabla de decisión rápida');
  lineas.push('');
  lineas.push('| ¿Qué necesitas? | Estilo recomendado | Regla |');
  lineas.push('|---|---|---|');
  lineas.push('| Explicar un mecanismo 3D (válvula, engranaje, tubería) | 3D toon / cel-shaded | `reglas/ESTILO.md` |');
  lineas.push('| Video cívico/informativo con personajes planos | 2D editorial | `reglas/DIRECCION_2D_EDITORIAL.md` |');
  lineas.push('| Short vertical rápido con subtítulos karaoke | Papel 2D Cinético | `reglas/ESTUDIO_PAPEL2D.md` |');
  lineas.push('| Escena 3D con HUD, etiquetas o barras 2D al frente | Híbrido 2D + 3D | `reglas/API_LIBRERIA.md` |');
  lineas.push('| Objeto 3D con texturas realistas (madera, metal, tejido) | 3D toon + mundo vivo | `reglas/ESTILO.md` §7 |');
  lineas.push('| Cámara que orbita o hace dolly alrededor de un sujeto | 3D toon | `reglas/ESTILO.md` §5 |');
  lineas.push('| Transiciones cinéticas entre beats 2D | Papel 2D Cinético | `reglas/ESTUDIO_PAPEL2D.md` |');
  lineas.push('| Apps bancarias, tarjetas 3D, notificaciones Liquid Glass y óptica cine | Fintech Vidrio Líquido (`tema: "fintech_vidrio"`, `postProceso: "optica_cine"`) | `libreria/estudioFintech.js` + `libreria/vidrioLiquido.js` |');
  lineas.push('| Enjambres físicos, desintegración en fragmentos 3D, estelas luminosas, splines C2 y match-cuts | VFX y Movimiento Cinematográfico | `libreria/vfxMovimiento.js` + `motor/camaraPlanos.js` |');
  lineas.push('');

  // ---------- 8. Cómo añadir un nuevo estilo ----------
  lineas.push('## 8. Cómo añadir un nuevo estilo');
  lineas.push('');
  lineas.push('1. Crea `reglas/ESTILO_<NOMBRE>.md` con: qué es, regla de referencia, paleta, cámara, librerías recomendadas y tabla de decisión.');
  lineas.push('2. Ejecuta `npm run mapa` para que este catálogo se regenere automáticamente.');
  lineas.push('3. Si el estilo usa módulos nuevos de `libreria/`, añádelos a la sección correspondiente de este catálogo.');
  lineas.push('4. No modifiques estilos existentes hasta validar el nuevo en un proyecto piloto.');
  lineas.push('');

  // ---------- Pie ----------
  lineas.push('---');
  lineas.push('');
  lineas.push('*Generado automáticamente por `scripts/generar_catalogo_estilos.mjs` en cada `npm run mapa`.*');
  lineas.push('*Fuentes: `reglas/ESTILO.md`, `reglas/DIRECCION_2D_EDITORIAL.md`, `reglas/ESTUDIO_PAPEL2D.md`, `reglas/API_LIBRERIA.md`, `reglas/API_MOTOR.md`.');

  const contenido = lineas.join('\n') + '\n';
  const previo = leer(RUTA_SALIDA);
  if (previo !== contenido) {
    const temporal = `${RUTA_SALIDA}.tmp_${process.pid}`;
    fs.writeFileSync(temporal, contenido, 'utf8');
    fs.renameSync(temporal, RUTA_SALIDA);
    console.log(`[catalogo-estilos] ${RUTA_SALIDA} generado/actualizado.`);
  } else {
    console.log(`[catalogo-estilos] ${RUTA_SALIDA} ya está al día.`);
  }
}

function esInvocacionDirecta() {
  return Boolean(process.argv[1]) && path.resolve(process.argv[1]) === path.join(path.dirname(fileURLToPath(import.meta.url)), 'generar_catalogo_estilos.mjs');
}

if (esInvocacionDirecta()) {
  generarCatalogoEstilos();
}
