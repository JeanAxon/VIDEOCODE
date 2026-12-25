#!/usr/bin/env node
// Compuerta de ritmo visual: captura la escena (sin subtítulos) a 4 fps y exige cambios reales.
// Un temblor o la respiración de cámara no alcanzan el umbral, así que no cuentan.
// Uso: node scripts/auditoria_ritmo.mjs --proyecto=<id>
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cargarLimitesDuros } from './limites_duros.mjs';
import { PLANOS_MAESTROS_PAPEL2D } from '../libreria/papel2d/catalogoFabrica.js';
import { PLANOS_POR_PLANTILLA_LAB } from '../libreria/laboratorio2d/catalogo.js';
import { RAIZ_REPO as RAIZ, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { abrirNavegador } from './equipo_local.mjs';
import { abrirProyecto, paginasPorRevision, repartir } from './paginas_paralelas.mjs';
import { informarVisual, limitesVisual, medirCuadro } from './auditoria_visual.mjs';

export const aplicaRitmo = (id) => {
  const c = cargarLimitesDuros()?.ritmoVisual;
  return Boolean(c) && !id.startsWith('_pruebas') && !c.proyectosExentos.includes(id);
};

function hashFuentes(r) {
  const h = crypto.createHash('sha256');
  const archivos = ['beats', 'utileria'].flatMap((d) => {
    const dir = path.join(r.carpetaProyecto, d);
    return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort().map((f) => path.join(dir, f)) : [];
  });
  archivos.push(path.join(r.carpetaSalida, 'audio_tiempos.json'), path.join(RAIZ, 'reglas', 'limites_duros.json'), path.join(r.carpetaProyecto, 'escenas.json'));
  const lab = path.join(RAIZ, 'libreria', 'laboratorio2d');
  if (fs.existsSync(lab)) archivos.push(...fs.readdirSync(lab).filter((f) => f.endsWith('.js')).sort().map((f) => path.join(lab, f)));
  for (const a of archivos) if (fs.existsSync(a)) h.update(path.basename(a)).update(fs.readFileSync(a));
  return h.digest('hex');
}

/** Motivos de bloqueo para el render (lista vacía = aprobado). */
export function motivosRitmo(id) {
  if (!aplicaRitmo(id)) return [];
  const r = resolverRutasProyecto(id, RAIZ);
  const cmd = `npm run ritmo -- --proyecto=${r.id}`;
  let rep;
  try { rep = JSON.parse(fs.readFileSync(path.join(r.carpetaSalida, 'ritmo_visual.json'), 'utf8')); }
  catch { return [`Falta la compuerta de ritmo visual. Ejecuta: ${cmd}`]; }
  if (rep.hash !== hashFuentes(r)) return [`Los beats cambiaron después de medir el ritmo. Ejecuta: ${cmd}`];
  return rep.ok ? [] : [`Ritmo visual en fallo (${rep.fallos.length}): ${rep.fallos.slice(0, 5).join(' | ')}. Ejecuta: ${cmd}`];
}

/**
 * Con `conVisual`, mide de paso la legibilidad y los apoyos (auditoria_visual.mjs): usa fotogramas que aquí ya se dibujan,
 * y dibujarlos es casi todo lo que cuestan las dos revisiones.
 */
export async function auditarRitmo(id, { conVisual = false, entornoCompartido = null } = {}) {
  const cfg = cargarLimitesDuros().ritmoVisual;
  const cfgVisual = limitesVisual();
  const r = resolverRutasProyecto(id, RAIZ);
  const tiempos = JSON.parse(fs.readFileSync(path.join(r.carpetaSalida, 'audio_tiempos.json'), 'utf8'));
  const fps = 30;
  const fallos = [];
  // Modo Fábrica: un plano maestro de escenas.json siempre compone 2 planos con corte seco.
  const rutaEscenas = path.join(r.carpetaProyecto, 'escenas.json');
  const escenas = fs.existsSync(rutaEscenas) ? JSON.parse(fs.readFileSync(rutaEscenas, 'utf8').replace(/^\uFEFF/, '')) : null;
  const plantillaDe = (idBeat) => escenas?.beats?.find((x) => x.id === idBeat)?.plantilla || null;
  const info = tiempos.beats.map((b) => {
    const ruta = path.join(r.carpetaProyecto, 'beats', `${b.id}.js`);
    const txt = fs.existsSync(ruta) ? fs.readFileSync(ruta, 'utf8') : '';
    // escenas/2 (plano secuencia): no hay cortes ni planos que contar; cada acción hace entrar,
    // transformarse o salir un elemento → se mide con la vara de infografía (cambio cada ≤ 2 s).
    const infografico = /@modo\s+infografico/.test(txt) || escenas?.version === 'escenas/2';
    const planos = escenas?.motor === 'laboratorio2d'
      ? PLANOS_POR_PLANTILLA_LAB[plantillaDe(b.id)] || 0
      : PLANOS_MAESTROS_PAPEL2D.includes(plantillaDe(b.id))
      ? 2
      : (txt.match(/\btipo\s*:\s*['"](PG|PM|PP|PD|PR|POV|OTS)['"]/g) || []).length;
    if (!infografico && (planos < cfg.planosMin || planos > cfg.planosMax)) {
      fallos.push(`${b.id}: ${planos} plano(s), se exigen ${cfg.planosMin}-${cfg.planosMax} (o marca // @modo infografico)`);
    }
    return { ...b, infografico };
  });

  const esCompartido = Boolean(entornoCompartido?.url && entornoCompartido?.navegador);
  let servidor = null;
  let navegador = entornoCompartido?.navegador || null;
  let url = entornoCompartido?.url || null;
  const capturas = [];
  const muestras = [];
  try {
    if (!esCompartido) {
      const { createServer } = await import('vite');
      const { chromium } = await import('playwright-core');
      servidor = await createServer({ configFile: path.join(RAIZ, 'vite.config.mjs'), server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
      await servidor.listen();
      navegador = await abrirNavegador(chromium, { carpeta: r.carpetaProyecto });
      url = `http://127.0.0.1:${servidor.httpServer.address().port}/proyectos/${r.id}/index.html`;
    }
    const porBeat = await repartir(info, () => abrirProyecto(navegador, { url, tiempos, omitirFrameInicial: true }), async (pagina, b) => {
      const tomas = [];
      const medidas = [];
      const deRitmo = new Set();
      const deVisual = new Set();
      for (let t = 0; t < b.duracionSeg; t += 0.25) deRitmo.add(t);
      if (conVisual) for (let t = cfgVisual.pasoSeg / 2; t < b.duracionSeg; t += cfgVisual.pasoSeg) deVisual.add(t);
      for (const t of [...new Set([...deRitmo, ...deVisual])].sort((x, y) => x - y)) {
        const tAbs = b.inicioSeg + t;
        await pagina.evaluate(([f, v]) => window.irAFrame(f, v), [Math.round(tAbs * fps), fps]);
        if (deVisual.has(t)) medidas.push({ beat: b.id, t, ...(await pagina.evaluate(medirCuadro)) });
        if (deRitmo.has(t)) tomas.push({ t: tAbs, b, foto: await pagina.screenshot({ type: 'jpeg', quality: 70, clip: { x: 0, y: 0, width: 720, height: 860 } }) });
      }
      return { tomas, medidas };
    }, paginasPorRevision() + (conVisual ? 1 : 0), { cerrarPaginas: esCompartido });
    for (const { foto, ...muestra } of porBeat.flatMap((x) => x.tomas)) { capturas.push(foto); muestras.push(muestra); }
    if (conVisual) informarVisual(r, porBeat.flatMap((x) => x.medidas), cfgVisual);
  } finally {
    if (!esCompartido) {
      await navegador?.close();
      await servidor?.close();
    }
  }

  const W = 45, H = 54, N = W * H;
  const ff = spawnSync('ffmpeg', ['-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'],
    { input: Buffer.concat(capturas), maxBuffer: 256 * 1024 * 1024 });
  if (ff.status !== 0 || ff.stdout.length !== N * muestras.length) throw new Error(`ffmpeg falló: ${ff.stderr}`);

  let ref = null, ultimo = 0, iniciales = 0, peor = 0;
  const marcados = new Set();
  muestras.forEach(({ t, b }, i) => {
    const fr = ff.stdout.subarray(i * N, (i + 1) * N);
    if (!ref) { ref = fr; return; }
    const modo = b.infografico ? cfg.infografico : cfg.narrativo;
    let dif = 0;
    for (let k = 0; k < N; k++) if (Math.abs(fr[k] - ref[k]) > 28) dif++;
    if (dif / N >= modo.pctCambio && t - ultimo >= 0.5) {
      ref = fr; ultimo = t;
      if (t <= 3) iniciales++;
    }
    peor = Math.max(peor, t - ultimo);
    if (t - ultimo > modo.maxSegSinCambio && !marcados.has(`${b.id}|${ultimo}`)) {
      marcados.add(`${b.id}|${ultimo}`);
      fallos.push(`${b.id}: sin novedad desde ${ultimo.toFixed(1)} s (máximo ${modo.maxSegSinCambio} s)`);
    }
  });
  if (iniciales < cfg.cambiosMinPrimeros3s) fallos.push(`gancho: ${iniciales} cambio(s) en los primeros 3 s, se exigen ${cfg.cambiosMinPrimeros3s}`);

  const rep = { version: 'ritmo_visual/1', proyecto: r.id, hash: hashFuentes(r), ok: fallos.length === 0, tramoMaximoSeg: Number(peor.toFixed(2)), cambiosPrimeros3s: iniciales, fallos };
  fs.writeFileSync(path.join(r.carpetaSalida, 'ritmo_visual.json'), `${JSON.stringify(rep, null, 2)}\n`);
  return rep;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const id = process.argv.find((a) => a.startsWith('--proyecto='))?.slice(11);
  if (!id) { console.error('Uso: node scripts/auditoria_ritmo.mjs --proyecto=<id>'); process.exit(1); }
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, { sinAudio: true });
  const rep = await auditarRitmo(id, { conVisual: process.argv.includes('--con-visual') });
  console.log(JSON.stringify(rep, null, 2));
  if (!rep.ok) process.exit(1);
}
