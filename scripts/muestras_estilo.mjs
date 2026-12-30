// Muestras de estilo: el mismo gancho en 2 o 3 estilos, para que el dueño elija mirando.
//
//   npm run estilo:preparar -- --proyecto=<id>   crea proyectos/<id>/muestras/<propuesta>/ desde estilo.json
//   npm run estilo:muestras -- --proyecto=<id>   dibuja las muestras en salida/<id>/muestras/comparacion.png
//   npm run estilo:elegir   -- --proyecto=<id>   → abre una ventana donde elige el dueño (en cualquier programa)
//
// No necesita voz: los tiempos de cada palabra se estiman por su largo. La elección en Claude Code
// la anota scripts/guardian_reparto.mjs cuando el dueño responde la pregunta «Estilo · <id>: ...».
import fs from 'node:fs';
import path from 'node:path';
import { ponerFotografia } from './foto_automatica.mjs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { abrirNavegador, esEscena3D } from './equipo_local.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LETRAS_POR_SEG = 16; // medido en la voz del canal
const FRACCIONES = [0.08, 0.36, 0.64, 0.94];
const leer = (ruta) => JSON.parse(fs.readFileSync(ruta, 'utf8'));
const leerSi = (ruta) => { try { return leer(ruta); } catch { return null; } };
const dirMuestras = (id, raiz) => path.join(raiz, 'proyectos', id, 'muestras');
const dirSalida = (id, raiz) => path.join(raiz, 'salida', id, 'muestras');

/** Lee estilo.json. Devuelve { propuestas, recomendada, faltas }. */
export function leerPropuestas(id, raiz = RAIZ) {
  const datos = leerSi(path.join(raiz, 'proyectos', id, 'estilo.json'));
  if (!datos) return { propuestas: [], faltas: [`Falta proyectos/${id}/estilo.json (skill vc-estilo).`] };
  const { estilos, combinaciones } = leer(path.join(raiz, 'reglas', 'estilos.json'));
  const propuestas = Array.isArray(datos.propuestas) ? datos.propuestas : [];
  const faltas = [];
  const minimo = String(datos.pedido_por_dueno || '').trim() ? 1 : 2;
  if (propuestas.length < minimo || propuestas.length > 3) faltas.push(`estilo.json: ${propuestas.length} propuesta(s); deben ser de ${minimo} a 3.`);
  for (const p of propuestas) {
    const n = p.id || '(sin id)';
    if (!/^[a-z0-9_]+$/.test(p.id || '')) faltas.push(`${n}: "id" solo con minúsculas, números y "_".`);
    if (!estilos[p.estilo]) faltas.push(`${n}: estilo "${p.estilo}" no disponible. Usa: ${Object.keys(estilos).join(', ')}.`);
    for (const k of ['nombre', 'por_que', 'costo', 'riesgo']) if (!String(p[k] || '').trim()) faltas.push(`${n}: falta "${k}".`);
    if (p.combinacion) {
      const c = combinaciones[p.combinacion];
      if (!c) faltas.push(`${n}: combinación "${p.combinacion}" desconocida. Mira reglas/CATALOGO_ESTILOS.md.`);
      else if (c.estado === 'no_disponible') faltas.push(`${n}: "${c.nombre}" todavía no se puede: ${c.como}.`);
      else if (!c.bases.includes(p.estilo)) faltas.push(`${n}: "${c.nombre}" no se hace sobre ${p.estilo}.`);
    }
  }
  for (const k of ['id', 'nombre']) if (new Set(propuestas.map((p) => p[k])).size !== propuestas.length) faltas.push(`estilo.json: hay dos propuestas con el mismo "${k}".`);
  if (!propuestas.some((p) => p.id === datos.recomendada)) faltas.push('estilo.json: "recomendada" debe ser el id de una propuesta.');
  return { propuestas, recomendada: datos.recomendada, faltas };
}

/** Huella de lo que se dibujó: si cambia una muestra o una propuesta, hay que dibujar de nuevo. */
export function huellaMuestras(id, raiz) {
  const h = crypto.createHash('sha256').update(fs.readFileSync(path.join(raiz, 'proyectos', id, 'estilo.json')));
  const recorrer = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const ruta = path.join(dir, e.name);
      if (e.isDirectory()) recorrer(ruta);
      else h.update(e.name).update(fs.readFileSync(ruta));
    }
  };
  if (fs.existsSync(dirMuestras(id, raiz))) recorrer(dirMuestras(id, raiz));
  return h.digest('hex').slice(0, 24);
}

/** Muestras que siguen siendo la plantilla de partida: no dicen nada del video. */
function sinTrabajar(id, propuestas, raiz) {
  const plantillas = Object.values(ARRANQUES);
  return propuestas.filter((p) => {
    const dir = path.join(dirMuestras(id, raiz), p.id);
    // Con personajes, el gancho se dibuja en utileria/planos.js, no en escenas.json.
    if (p.combinacion === 'laboratorio_con_personajes') {
      try { return (fs.readFileSync(path.join(dir, 'utileria', 'planos.js'), 'utf8').match(/\bsvg\s*:/g) || []).length < 2; } catch { return true; }
    }
    if (p.estilo === 'laboratorio_2d') return (leerSi(path.join(dir, 'escenas.json'))?.beats || []).flatMap((b) => b.acciones || []).length < 3;
    try { return plantillas.includes(fs.readFileSync(path.join(dir, 'proyecto.js'), 'utf8')); } catch { return true; }
  }).map((p) => `${p.id}: la muestra es la plantilla de partida; construye el gancho real.`);
}

/** Motivos para no poder elegir todavía (vacío = muestras listas y al día). */
export function motivosMuestras(id, raiz = RAIZ) {
  const { propuestas, faltas } = leerPropuestas(id, raiz);
  if (!faltas.length) faltas.push(...sinTrabajar(id, propuestas, raiz));
  if (faltas.length) return faltas;
  const hecho = leerSi(path.join(dirSalida(id, raiz), 'comparacion.json'));
  if (!hecho || !fs.existsSync(path.join(dirSalida(id, raiz), 'comparacion.png'))) return ['Falta dibujar las muestras: npm run estilo:muestras.'];
  return hecho.huella === huellaMuestras(id, raiz) ? [] : ['Las muestras cambiaron: repite npm run estilo:muestras.'];
}

/** Tiempos por palabra estimados, con la misma forma que utileria/anclasPalabras.js. */
export function estimarAnclas(beat) {
  let t = 0;
  const palabras = String(beat.texto || '').trim().split(/\s+/).filter(Boolean).map((txt) => {
    const t0 = t;
    t += (txt.length + 1) / LETRAS_POR_SEG + (/[.!?…]$/.test(txt) ? 0.25 : 0);
    return { txt, t0: Number(t0.toFixed(2)), t1: Number(t.toFixed(2)), clave: null };
  });
  const voz = Number(t.toFixed(2));
  return { duracion: Number(Math.max(3, voz + 0.3).toFixed(2)), vozIni: 0, vozFin: voz, titular: beat.titularSugerido || '', palabras };
}

/* ------------------------------------------------------------------ arranques por estilo */

const HTML = (titulo) => `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" href="data:," />
    <title>${titulo}</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html, body, #app { position: relative; width: 720px; height: 1280px; overflow: hidden; background: #0c0c10; }
    </style>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="./proyecto.js"></script>
  </body>
</html>
`;

const CABECERA = `import { crearEscenaBase } from '@motor/escenaBase.js';
import { crearHUD } from '@motor/hud.js';
import { crearTimeline, sincronizarBeatsConProyecto } from '@motor/timeline.js';
`;

const ARRANQUES = {
  laboratorio2d: `// Muestra en Laboratorio 2D: solo se edita escenas.json.
${CABECERA}import { precargarFuentes, construirBeatsLaboratorio } from '@libreria/laboratorio2d/index.js';
import manifiesto from './proyecto.json';
import escenas from './escenas.json';
import anclas from './anclas.json';

const contenedor = document.getElementById('app');
await precargarFuentes('/libreria/fuentes');
const base = crearEscenaBase({ contenedor, colorFondo: 0x0c0c10, frustumAltura: 8.4, grosorContorno: 1.3 });
base.configurarEntorno({ mostrarCesped: false, fondoHex: 0x0c0c10 });
const beats = sincronizarBeatsConProyecto(construirBeatsLaboratorio(escenas, anclas), manifiesto);
crearTimeline(base, crearHUD({ contenedor }), beats, { fpsPorDefecto: 30, manifiesto, postproceso: 'ninguno' });
`,
  estudio3d: `// Muestra en Estudio 3D: cambia el escenario, el personaje y la cámara por los del gancho.
${CABECERA}import { componerEscena3D, crearActor } from '@libreria/estudio3d/index.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json'; // anclas[id].palabras: { txt, t0, t1 }

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0x3d82de, tipoCamara: 'perspectiva', fov: 44, grosorContorno: 0 });
const { id, duracion } = manifiesto.beats[0];
void anclas;

const gancho = componerEscena3D({
  id,
  duracion,
  atmosfera: 'dia_soleado',
  escenario: { preset: 'parque_dia' },
  construir(ctx, { grupo }) {
    const persona = crearActor({ base: 'hombre', ropa: 'traje' }, { altura: 2.6 }) /* ficha y elenco: libreria/personajes3d/GUIA.md */;
    persona.grupo.position.set(0, 0, 4);
    grupo.add(persona.grupo);
    return { persona };
  },
  planosCamara: [
    { t0: 0, t1: duracion, tipo: 'deslizar', desdePos: [-1.6, 2.4, 9.5], hastaPos: [0.8, 2.3, 7.4], desdeObj: [0, 1.6, 4], hastaObj: [0, 1.9, 4], fovDesde: 44, fovHasta: 38 },
  ],
  actualizar(ctx, t, p, { elementos }) {
    elementos.persona.actualizar({ animacion: 'saludando', expresion: 'feliz', t });
  },
});

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
`,
  procedural3d: `// Muestra en 3D procedural: cambia el objeto y la acción por los del gancho.
// Piezas de partida (calle, casa, árbol, auto, gato, llave, perro, persona) en la utilería de la demo.
import * as THREE from 'three';
${CABECERA}import { crearEntornoCieloIBL } from '@proyectos/_pruebas/demo_skill_3d_procedural/utileria/texturasPBR.js';
import { crearCalleProcedural, crearAutoProcedural } from '@proyectos/_pruebas/demo_skill_3d_procedural/utileria/entornoYObjetos.js';
import manifiesto from './proyecto.json';
import anclas from './anclas.json'; // anclas[id].palabras: { txt, t0, t1 }

const contenedor = document.getElementById('app');
const base = crearEscenaBase({ contenedor, colorFondo: 0xcbe3fc, tipoCamara: 'perspectiva', fov: 42, grosorContorno: 0 });
base.renderizador.toneMapping = THREE.ACESFilmicToneMapping;
base.renderizador.shadowMap.type = THREE.PCFSoftShadowMap;
base.escena.environment = crearEntornoCieloIBL(base.renderizador);
base.escena.add(new THREE.HemisphereLight(0xdff0ff, 0x8b8378, 0.82));
const sol = new THREE.DirectionalLight(0xfff5e4, 1.48);
sol.position.set(11, 18, 11);
sol.castShadow = true;
base.escena.add(sol);

const grupoDe = (x) => x.grupo || x;
base.escena.add(grupoDe(crearCalleProcedural()));
base.escena.add(grupoDe(crearAutoProcedural()));
const { id, duracion } = manifiesto.beats[0];
void anclas;

const gancho = {
  id,
  duracion,
  actualizar(ctx, t) {
    const giro = 0.6 + (t / duracion) * 0.5;
    ctx.camara.position.set(Math.sin(giro) * 9, 2.6, Math.cos(giro) * 9);
    ctx.camara.lookAt(0, 0.9, 0);
  },
};

crearTimeline(base, crearHUD({ contenedor }), sincronizarBeatsConProyecto([gancho], manifiesto), { fpsPorDefecto: 30 });
`,
};

export function preparar(id, raiz = RAIZ) {
  const { propuestas, faltas } = leerPropuestas(id, raiz);
  if (faltas.length) throw new Error(faltas.join('\n  '));
  const beat = leerSi(path.join(raiz, 'proyectos', id, 'guion.json'))?.beats?.[0];
  if (!beat?.texto) throw new Error(`proyectos/${id}/guion.json no tiene un primer beat con texto.`);
  const { estilos } = leer(path.join(raiz, 'reglas', 'estilos.json'));
  const anclas = { [beat.id]: estimarAnclas(beat) };
  const { duracion } = anclas[beat.id];
  for (const p of propuestas) {
    const dir = path.join(dirMuestras(id, raiz), p.id);
    fs.mkdirSync(dir, { recursive: true });
    const { arranque } = estilos[p.estilo];
    const json = (x) => `${JSON.stringify(x, null, 2)}\n`;
    const archivos = {
      'index.html': HTML(`Muestra ${p.id}`),
      'proyecto.js': ARRANQUES[arranque],
      'proyecto.json': json({ id: `${id}/muestras/${p.id}`, titulo: `Muestra: ${p.nombre}`, fps: 30, ancho: 720, alto: 1280, beats: [{ id: beat.id, duracion }] }),
      'anclas.json': json(anclas),
    };
    if (arranque === 'laboratorio2d') {
      archivos['escenas.json'] = json({
        version: 'escenas/2', motor: 'laboratorio2d', fondo: 'rejilla', subtitulos: 'completos',
        actores: { tu: { tipo: 'objeto', objeto: 'persona', valor: 30, acento: 'azul' } },
        beats: [{ id: beat.id, acciones: [{ en: anclas[beat.id].palabras[0].txt, hacer: 'aparecer', actor: 'tu' }] }],
      });
    }
    for (const [nombre, texto] of Object.entries(archivos)) {
      const ruta = path.join(dir, nombre);
      // Los tiempos se rehacen con el guion; lo que el agente ya trabajó no se pisa.
      if (fs.existsSync(ruta) && !/^(anclas|proyecto)\.json$/.test(nombre)) continue;
      fs.writeFileSync(ruta, texto);
    }
    console.log(`[estilo] proyectos/${id}/muestras/${p.id}/ listo · edita ${arranque === 'laboratorio2d' ? 'escenas.json' : 'proyecto.js'}`);
  }
  console.log(`[estilo] Gancho (${duracion} s estimados): «${beat.texto}»`);
}

/* ------------------------------------------------------------------ dibujo */

const limpiar = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export async function dibujar(id, raiz = RAIZ) {
  const { propuestas, recomendada, faltas } = leerPropuestas(id, raiz);
  if (faltas.length) throw new Error(faltas.join('\n  '));
  const [{ createServer }, { chromium }, { default: config }] = await Promise.all([import('vite'), import('playwright-core'), import('../vite.config.mjs')]);
  const huella = huellaMuestras(id, raiz);
  const salida = dirSalida(id, raiz);
  fs.mkdirSync(salida, { recursive: true });
  // Sin los plugins: el del mapa reescribiría la documentación con cada muestra.
  const servidor = await createServer({ ...config, configFile: false, plugins: [], logLevel: 'error', server: { host: '127.0.0.1', port: 0 } });
  let navegador = null;
  try {
    await servidor.listen();
    const { port } = servidor.httpServer.address();
    navegador = await abrirNavegador(chromium, { gpu: propuestas.some((p) => esEscena3D(path.join(dirMuestras(id, raiz), p.id))) });
    const errores = [];
    const cuadros = {};
    await Promise.all(propuestas.map(async (p) => {
      const pagina = await navegador.newPage({ viewport: { width: 720, height: 1280 } });
      const propios = [];
      pagina.on('pageerror', (e) => propios.push(e.message));
      pagina.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) propios.push(m.text()); });
      // El motor busca los tiempos de la voz; una muestra todavía no los tiene.
      pagina.on('response', (x) => { if (x.status() >= 400 && !x.url().endsWith('/audio_tiempos.json')) propios.push(`${x.status()} en ${new URL(x.url()).pathname}`); });
      try {
        await pagina.goto(`http://127.0.0.1:${port}/proyectos/${id}/muestras/${p.id}/index.html`, { waitUntil: 'networkidle', timeout: 60000 });
        await pagina.waitForFunction(() => window.__VIDEOCODE_LISTO__ === true, null, { timeout: 90000 });
        const total = await pagina.evaluate(() => window.__TIMELINE_INFO__.duracionTotal);
        cuadros[p.id] = [];
        for (const f of FRACCIONES) {
          await pagina.evaluate((n) => window.irAFrame(n, 30), Math.round(total * f * 30));
          cuadros[p.id].push((await pagina.screenshot({ type: 'png' })).toString('base64'));
        }
        if (new Set(cuadros[p.id]).size === 1) propios.push('los cuatro fotogramas son iguales: la muestra no se mueve');
      } catch (e) { propios.push(e.message.split('\n')[0]); }
      errores.push(...[...new Set(propios)].map((x) => `${p.id}: ${x}`));
      await pagina.close();
    }));
    if (errores.length) throw new Error(errores.join('\n  '));

    const hoja = await navegador.newPage({ viewport: { width: 1500, height: 900 } });
    await hoja.setContent(`<style>body{margin:0;padding:32px;background:#f4f3ef;color:#17171c;font:22px/1.4 system-ui,sans-serif}
      section{display:flex;gap:28px;margin-bottom:32px}section>div:first-child{width:380px;flex:none}h2{margin:0 0 6px;font-size:34px;line-height:1.15}
      em{display:inline-block;font-style:normal;background:#17171c;color:#fff;padding:3px 12px;border-radius:6px;font-size:18px;margin-bottom:10px}p{margin:0 0 12px}
      .f{display:flex;gap:12px}.f img{width:246px;border-radius:8px}</style>${propuestas.map((p) => `<section><div><h2>${limpiar(p.nombre)}</h2>${p.id === recomendada ? '<em>Recomendada</em>' : ''}
      <p>${limpiar(p.por_que)}</p><p><b>Costo:</b> ${limpiar(p.costo)}</p><p><b>Riesgo:</b> ${limpiar(p.riesgo)}</p></div>
      <div class="f">${cuadros[p.id].map((c) => `<img src="data:image/png;base64,${c}">`).join('')}</div></section>`).join('')}`);
    await hoja.screenshot({ path: path.join(salida, 'comparacion.png'), fullPage: true });
    fs.writeFileSync(path.join(salida, 'comparacion.json'), `${JSON.stringify({ huella, propuestas: propuestas.map((p) => p.id) }, null, 2)}\n`);
    console.log(`[estilo] salida/${id}/muestras/comparacion.png · ${propuestas.map((p) => p.nombre).join(' | ')}`);
  } finally {
    await navegador?.close();
    await servidor.close();
  }
}

/* ------------------------------------------------------------------ CLI */

async function principal() {
  const [accion, ...resto] = process.argv.slice(2);
  const op = Object.fromEntries(resto.filter((x) => x.startsWith('--')).map((x) => { const [k, ...v] = x.slice(2).split('='); return [k, v.join('=')]; }));
  if (!/^(?:_pruebas\/)?[\w-]+$/.test(op.proyecto || '') || !fs.existsSync(path.join(RAIZ, 'proyectos', op.proyecto))) throw new Error('Indica un proyecto que exista: --proyecto=<id>');
  if (accion === 'preparar') return preparar(op.proyecto);
  if (accion === 'dibujar') {
    await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, { sinAudio: true });
    return dibujar(op.proyecto);
  }
  if (accion !== 'elegir') throw new Error('Acciones: preparar, dibujar, elegir.');
  const faltas = motivosMuestras(op.proyecto);
  if (faltas.length) throw new Error(faltas.join('\n  '));
  const { propuestas } = leerPropuestas(op.proyecto);
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const pedido = norm(op.estilo || '');
  if (!pedido) throw new Error(`Indica --estilo="<nombre o id>" según lo que eligió el dueño en el chat. Opciones: ${propuestas.map((x) => x.nombre).join(', ')}`);
  const p = propuestas.find((x) => norm(x.nombre) === pedido || norm(x.id) === pedido || norm(x.estilo) === pedido);
  if (!p) throw new Error(`No coincide «${op.estilo}». Opciones de este proyecto: ${propuestas.map((x) => `${x.nombre} (${x.id})`).join(', ')}`);
  const { anotarEstilo } = await import('./guardian_reparto.mjs');
  anotarEstilo(op.proyecto, p, 'chat');
  console.log(`[estilo] El dueño eligió «${p.nombre}» (desde el chat).`);
  const foto = ponerFotografia(path.join(RAIZ, 'proyectos', op.proyecto)); if (foto) console.log(foto);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().catch((e) => { console.error(`[estilo] ERROR: ${e.message}`); process.exitCode = 1; });
}
