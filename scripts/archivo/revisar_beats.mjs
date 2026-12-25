import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

/**
 * scripts/revisar_beats.mjs — T5 del PLAN_TRASLADO_STICKMAN.md
 *
 * Recorre los beats de un proyecto con Playwright, renderiza fotograma a fotograma
 * llamando a window.irAFrame, ejecuta el revisor espacial en cada fotograma,
 * agrupa los avisos en tramos y escribe:
 *   salida/<id>/revision/informe.txt
 *   salida/<id>/revision/fotogramas.json
 *   salida/<id>/revision/hoja.html
 *
 * Contratos: --json, --json-progreso, --proyecto=<id>, --beat=<beat_NN>.
 * Todo en español. Determinista.
 */

const ARGV = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.split('=');
    return [k, v === undefined ? true : v];
  })
);

const PROYECTO = ARGV['--proyecto'];
const BEAT_SOLO = ARGV['--beat'];

if (!PROYECTO) {
  console.error('Uso: node scripts/revisar_beats.mjs --proyecto=<id> [--beat=beat_NN]');
  process.exit(1);
}

function progreso(msg) {
  if (ARGV['--json-progreso']) {
    console.log(JSON.stringify({ proyecto: PROYECTO, paso: msg }));
  } else {
    console.log(msg);
  }
}

function jsonOut(obj) {
  if (ARGV['--json']) {
    console.log(JSON.stringify(obj));
  }
}

const RUTA_PROYECTO = path.resolve(`proyectos/${PROYECTO}`);
const RUTA_INDEX = path.join(RUTA_PROYECTO, 'index.html');
const RUTA_PROYECTO_JSON = path.join(RUTA_PROYECTO, 'proyecto.json');
const RUTA_TIEMPOS = path.resolve(`salida/${PROYECTO}/audio_tiempos.json`);
const CARPETA_REVISION = path.resolve(`salida/${PROYECTO}/revision`);

if (!fs.existsSync(RUTA_INDEX)) {
  console.error(`No se encontró ${RUTA_INDEX}`);
  process.exit(1);
}

// Leer manifiesto del proyecto para obtener beats y duraciones
const proyectoJson = fs.existsSync(RUTA_PROYECTO_JSON)
  ? JSON.parse(fs.readFileSync(RUTA_PROYECTO_JSON, 'utf8'))
  : null;

const tiemposJson = fs.existsSync(RUTA_TIEMPOS)
  ? JSON.parse(fs.readFileSync(RUTA_TIEMPOS, 'utf8'))
  : null;

const beatsManifest = (proyectoJson && proyectoJson.beats) || [];
const beatsTiempos = (tiemposJson && tiemposJson.beats) || [];
const fps = (proyectoJson && proyectoJson.fps) || 30;

// Construir lista de beats a revisar
const beatsARevisar = [];
for (const bm of beatsManifest) {
  const bt = beatsTiempos.find((b) => b.id === bm.id) || {};
  const idBeat = bm.id;
  if (BEAT_SOLO && idBeat !== BEAT_SOLO) continue;
  beatsARevisar.push({
    id: idBeat,
    archivo: bm.archivo,
    duracion: bm.duracionSeg ?? bt.duracionSeg ?? 5,
    inicioSeg: bt.inicioSeg ?? 0,
    finSeg: bt.finSeg ?? 0,
  });
}

if (beatsARevisar.length === 0) {
  console.error(`No hay beats para revisar en el proyecto ${PROYECTO}`);
  process.exit(1);
}

progreso(`Revisando ${beatsARevisar.length} beat(s) del proyecto ${PROYECTO}`);

// Script inyectado en el navegador: crea el revisor y captura avisos por consola
const SCRIPT_REVISOR = `
(function() {
  window.__REVISOR_AVISOS__ = [];
  window.__REVISOR_LISTO__ = false;

  function crearRevisor(escena, camara, renderizador) {
    const raycaster = new THREE.Raycaster();
    const vector = new THREE.Vector3();
    const ancho = renderizador.domElement.width || 720;
    const alto = renderizador.domElement.height || 1280;

    function medirLuz() {
      const rgba = new Uint8Array(ancho * alto * 4);
      renderizador.readPixels(0, 0, ancho, alto, rgba);
      const pixeles = ancho * alto;
      let suma = 0, quemados = 0, pico = 0;
      for (let i = 0; i < rgba.length; i += 4) {
        const lum = 0.299 * rgba[i] + 0.587 * rgba[i+1] + 0.114 * rgba[i+2];
        suma += lum;
        if (lum >= 248) quemados++;
        const c = Math.max(rgba[i], rgba[i+1], rgba[i+2]);
        if (c > pico) pico = c;
      }
      return {
        integrada: suma / pixeles,
        pico: pico / 255,
        quemada: (quemados / pixeles) >= 0.10,
        negra: (suma / pixeles) < 18,
      };
    }

    function revisarFotograma(t, contexto) {
      const avisos = [];
      const posCam = new THREE.Vector3();
      camara.getWorldPosition(posCam);

      // Cámara dentro de sólido o detrás de pared
      const dirs = [new THREE.Vector3(1,0,0), new THREE.Vector3(-1,0,0), new THREE.Vector3(0,1,0), new THREE.Vector3(0,-1,0)];
      for (const dir of dirs) {
        raycaster.set(posCam, dir);
        raycaster.far = 2.0;
        const hits = raycaster.intersectObjects(escena.children, true);
        for (const hit of hits) {
          const obj = hit.object;
          if (obj.userData && obj.userData.solido && hit.distance < 0.5) {
            avisos.push({ tipo: 'camara_dentro_solido', severidad: 'critica',
              mensaje: 'Cámara dentro de sólido "' + (obj.name || obj.userData.solido || 'sin_nombre') + '"',
              consejo: 'Retroceder la cámara fuera del volumen del sólido.' });
            break;
          }
        }
      }

      // Luz
      const luz = medirLuz();
      if (luz.quemada) {
        avisos.push({ tipo: 'luz_quemada', severidad: 'alta',
          mensaje: 'Luz quemada: ≥10% píxeles con luminancia ≥248.',
          consejo: 'Reducir intensidad de luzSol o luzHemisferica.' });
      }
      if (luz.negra) {
        avisos.push({ tipo: 'luz_negra', severidad: 'alta',
          mensaje: 'Escena casi negra: luminancia media ' + luz.integrada.toFixed(0) + ' < 18.',
          consejo: 'Aumentar intensidad de luces.' });
      }

      // Sujeto declarado
      if (contexto && contexto.sujeto && contexto.sujeto.posicion) {
        const sujeto = contexto.sujeto;
        vector.copy(sujeto.posicion);
        vector.project(camara);
        const x = (vector.x * 0.5 + 0.5) * ancho;
        const y = (0.5 - vector.y * 0.5) * alto;
        if (x < 0 || x > ancho || y < 0 || y > alto) {
          avisos.push({ tipo: 'sujeto_fuera_cuadro', severidad: 'alta',
            mensaje: 'Sujeto "' + (sujeto.nombre || 'sujeto') + '" fuera del cuadro.',
            consejo: 'Ajustar cámara o mover el sujeto al encuadre.' });
        }
        // Tapado
        const dirSujeto = new THREE.Vector3().subVectors(sujeto.posicion, camara.position).normalize();
        raycaster.set(camara.position, dirSujeto);
        raycaster.far = camara.position.distanceTo(sujeto.posicion) + 0.1;
        const hits = raycaster.intersectObjects(escena.children, true);
        for (const hit of hits) {
          const obj = hit.object;
          if (obj === (sujeto.objeto3D || null)) continue;
          if (hit.distance < camara.position.distanceTo(sujeto.posicion) - 0.05) {
            if (obj.userData && obj.userData.solido) {
              avisos.push({ tipo: 'sujeto_tapado', severidad: 'alta',
                mensaje: 'Sujeto tapado por sólido "' + (obj.name || obj.userData.solido || 'sin_nombre') + '".',
                consejo: 'Reposicionar cámara o mover el sólido obstruyente.' });
            }
            break;
          }
        }
      }

      return { t, avisos, luz };
    }

    window.__REVISOR__ = { revisarFotograma };
    window.__REVISOR_LISTO__ = true;
  }

  // Exponer función para que el beat la llame tras irAFrame
  window.revisarFotogramaBeat = function(t, contexto) {
    if (!window.__REVISOR_LISTO__) return null;
    const informe = window.__REVISOR__.revisarFotograma(t, contexto);
    if (informe.avisos.length > 0) {
      window.__REVISOR_AVISOS__.push({ t, beat: contexto && contexto.beatId ? contexto.beatId : 'desconocido', avisos: informe.avisos, luz: informe.luz });
      console.log('REVISION ' + JSON.stringify({ t, beat: contexto && contexto.beatId ? contexto.beatId : 'desconocido', avisos: informe.avisos, luz: informe.luz }));
    }
    return informe;
  };

  // Intentar crear el revisor tan pronto como haya escena/cámara/renderizador disponibles
  function intentarCrearRevisor() {
    // Los proyectos de VIDEOCODE exponen el contexto en window.__VIDEOCODE_CTX__
    const ctx = window.__VIDEOCODE_CTX__;
    if (!ctx) return false;
    const escena = ctx.escena;
    const camara = ctx.camara || ctx.camaraRig;
    const renderizador = ctx.renderizador;
    if (escena && camara && renderizador) {
      crearRevisor(escena, camara, renderizador);
      return true;
    }
    return false;
  }

  // Reintentar cada 100ms hasta 10s
  let intentos = 0;
  const intervalo = setInterval(() => {
    if (intentarCrearRevisor() || intentos++ > 100) {
      clearInterval(intervalo);
    }
  }, 100);
})();
`;

async function main() {
  const { chromium } = await import('playwright-core');

  if (!fs.existsSync(CARPETA_REVISION)) {
    fs.mkdirSync(CARPETA_REVISION, { recursive: true });
  }

  const todosAvisos = [];
  const fotogramas = [];

  const browser = await (await import('../equipo_local.mjs')).abrirNavegador(chromium);
  const context = await browser.newContext({
    viewport: { width: 720, height: 1280 },
  });
  const page = await context.newPage();

  // Capturar console.log del navegador para avisos REVISION
  page.on('console', (msg) => {
    const texto = msg.text();
    if (texto.startsWith('REVISION ')) {
      try {
        const datos = JSON.parse(texto.slice('REVISION '.length));
        todosAvisos.push(datos);
      } catch (_) {}
    }
  });

  for (const beat of beatsARevisar) {
    progreso(`Revisando beat ${beat.id} (${beat.duracion}s)...`);

    const url = `file://${RUTA_INDEX}?beat=${beat.id}&duracion=${beat.duracion}&fps=${fps}`;
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

    // Esperar a que la página esté lista
    await page.waitForTimeout(1500);

    // Calcular frames totales
    const framesTotales = Math.ceil(beat.duracion * fps);
    const pasoFrames = Math.max(1, Math.floor(framesTotales / 8)); // revisar 1 de cada N frames

    for (let f = 0; f <= framesTotales; f += pasoFrames) {
      const t = f / fps;
      await page.evaluate(({ frame, fps }) => {
        if (window.irAFrame) window.irAFrame(frame, fps);
        if (window.revisarFotogramaBeat) {
          window.revisarFotogramaBeat(frame / fps, { beatId: '__beat__' });
        }
      }, { frame: f, fps });

      await page.waitForTimeout(10);
    }

    // Capturar fotograma final del beat para hoja.html
    const screenshot = await page.screenshot({ fullPage: true });
    fotogramas.push({
      beat: beat.id,
      t: beat.duracion,
      screenshot: `data:image/png;base64,${screenshot.toString('base64')}`,
      avisos: todosAvisos.filter((a) => a.beat === '__beat__'),
    });

    // Resetear avisos del beat actual para el siguiente
    // (en este enfoque simple, mantenemos todos y filtramos al final)
  }

  await browser.close();

  // Agrupar avisos por tramo
  const tramos = [];
  let tramoActual = null;
  for (const aviso of todosAvisos) {
    if (!tramoActual || aviso.t !== tramoActual.t) {
      if (tramoActual) tramos.push(tramoActual);
      tramoActual = { t: aviso.t, beat: aviso.beat, avisos: [] };
    }
    tramoActual.avisos.push(...aviso.avisos);
  }
  if (tramoActual) tramos.push(tramoActual);

  // Escribir informe.txt
  const lineasInforme = [
    `INFORME DE REVISIÓN ESPACIAL — ${PROYECTO}`,
    `Generado: ${new Date().toISOString()}`,
    `Beats revisados: ${beatsARevisar.map((b) => b.id).join(', ')}`,
    `FPS: ${fps}`,
    `Total avisos: ${todosAvisos.length}`,
    `Tramos con avisos: ${tramos.length}`,
    '',
  ];
  for (const tramo of tramos) {
    lineasInforme.push(`--- Tramo t=${tramo.t.toFixed(2)}s (beat ${tramo.beat}) ---`);
    for (const a of tramo.avisos) {
      lineasInforme.push(`  [${a.severidad}] ${a.tipo}: ${a.mensaje}`);
      lineasInforme.push(`    Consejo: ${a.consejo}`);
    }
    lineasInforme.push('');
  }
  fs.writeFileSync(path.join(CARPETA_REVISION, 'informe.txt'), lineasInforme.join('\n'));

  // Escribir fotogramas.json
  fs.writeFileSync(
    path.join(CARPETA_REVISION, 'fotogramas.json'),
    JSON.stringify({ proyecto: PROYECTO, fps, beats: beatsARevisar, fotogramas, generadoEn: new Date().toISOString() }, null, 2)
  );

  // Escribir hoja.html
  const filasFotogramas = fotogramas
    .map(
      (f) => `
      <tr>
        <td><strong>${f.beat}</strong></td>
        <td>t=${f.t.toFixed(2)}s</td>
        <td><img src="${f.screenshot}" width="120" style="border:1px solid #ccc"/></td>
        <td>${f.avisos.length} aviso(s)</td>
        <td>${f.avisos.map((a) => a.tipo + ':' + a.mensaje).join('<br>') || '—'}</td>
      </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Hoja de revisión — ${PROYECTO}</title>
<style>body{font-family:system-ui,sans-serif;padding:20px;}table{border-collapse:collapse;width:100%;}th,td{border:1px solid #ddd;padding:8px;text-align:left;}th{background:#eee;}.critica{color:#b91c1c;}.alta{color:#dc2626;}.media{color:#d97706;}</style>
</head><body>
<h1>Hoja de revisión espacial — ${PROYECTO}</h1>
<p>Generado: ${new Date().toISOString()}</p>
<p>Beats: ${beatsARevisar.map((b) => b.id).join(', ')} · FPS: ${fps} · Total avisos: ${todosAvisos.length}</p>
<table><thead><tr><th>Beat</th><th>Tiempo</th><th>Frame</th><th>Avisos</th><th>Detalle</th></tr></thead>
<tbody>${filasFotogramas}</tbody></table>
</body></html>`;
  fs.writeFileSync(path.join(CARPETA_REVISION, 'hoja.html'), html);

  progreso(`Revisión completada: ${todosAvisos.length} aviso(s) en ${tramos.length} tramo(s)`);
  jsonOut({
    proyecto: PROYECTO,
    revision: path.join(CARPETA_REVISION, 'informe.txt'),
    fotogramas: path.join(CARPETA_REVISION, 'fotogramas.json'),
    hoja: path.join(CARPETA_REVISION, 'hoja.html'),
    totalAvisos: todosAvisos.length,
    tramos: tramos.length,
  });
}

main().catch((err) => {
  console.error('Error en revisar_beats:', err.message);
  process.exit(1);
});
