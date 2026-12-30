#!/usr/bin/env node
// Regresión visual de la librería (fase 3): un set dorado de fotogramas que cubre personaje, planos
// maestros, cine artesanal y la fábrica clásica. Cualquier cambio en libreria/ o motor/ debe dejar
// estos fotogramas iguales, o el dueño debe aprobar el cambio viendo la hoja antes/después.
//
// Uso:
//   npm run regresion:visual              → captura, compara con el set dorado y escribe el informe
//   npm run regresion:aprobar             → acepta las capturas como nuevo dorado. Lo decide el dueño: con el botón de la
//                                           pregunta «Dibujos · librería: ...» (permiso_regresion.mjs) o en su terminal
//   node scripts/regresion_visual.mjs --hook   → lo llama el pre-commit: exige informe verde de la librería actual
//
// Criterios por fotograma (reglas/limites_duros.json → regresionVisual):
//   - píxeles distintos (algún canal > umbralCanal) ≤ maxPixelesDistintos
//   - el juez estético no puede bajar más de maxCaidaEstetica puntos
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cargarLimitesDuros } from './limites_duros.mjs';
import { RAIZ_REPO as RAIZ, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { puntuarImagenes, cargarModelo } from './medidor_estetico.mjs';
import { OPCION_APROBAR, anotarRespuesta, gastarPermiso, huellaCapturas, huellaLibreria, prepararPregunta } from './permiso_regresion.mjs';
import { NO_INSISTAS, preguntar } from './permiso_dueno.mjs';
import { abrirNavegador } from './equipo_local.mjs';
import { queAfectan } from './regresion_alcance.mjs';

const DIR_DORADO = path.join(RAIZ, 'reglas', 'regresion_visual');
const RUTA_MANIFIESTO = path.join(DIR_DORADO, 'manifiesto.json');
const DIR_TRABAJO = path.join(RAIZ, 'salida', '_agente', 'regresion_visual');
const RUTA_INFORME = path.join(RAIZ, 'salida', '_agente', 'regresion_visual.json');
const ANCHO = 360;
const ALTO = 640;

/** Set dorado: proyecto → beats → fracciones del beat. Solo demos: ningún video del canal hace de referencia (lo pidió el dueño el 2026-12-25). */
export const SET_DORADO = [
  { proyecto: '_pruebas/fabrica_planos', beats: ['beat_01', 'beat_02', 'beat_03', 'beat_04', 'beat_05', 'beat_06'], ps: [0.25, 0.75] },
  { proyecto: '_pruebas/planos_maestros', beats: ['beat_02', 'beat_06', 'beat_07', 'beat_08'], ps: [0.5] },
  { proyecto: '_pruebas/piloto_cine_banco', beats: ['beat_01'], ps: [0.3, 0.7] },
  { proyecto: '_pruebas/demo_guion_2fases', beats: ['beat_01', 'beat_04'], ps: [0.5] },
];

function criterios() {
  const c = cargarLimitesDuros().regresionVisual || {};
  return {
    umbralCanal: Number(c.umbralCanal ?? 40),
    maxPixelesDistintos: Number(c.maxPixelesDistintos ?? 0.004),
    maxCaidaEstetica: Number(c.maxCaidaEstetica ?? 3),
  };
}

export { huellaLibreria };

/** Tiempos del set: la copia congelada junto al dorado (salida/ no se versiona) o, si no existe, la de salida/. */
const rutaTiemposDorado = (proyecto) => path.join(DIR_DORADO, 'tiempos', `${proyecto.replace(/[\\/]/g, '__')}.json`);
function leerTiempos(proyecto, carpetaSalida) {
  const congelada = rutaTiemposDorado(proyecto);
  const ruta = fs.existsSync(congelada) ? congelada : path.join(carpetaSalida, 'audio_tiempos.json');
  return JSON.parse(fs.readFileSync(ruta, 'utf8'));
}

const nombreArchivo = (proyecto, beat, p) => `${proyecto.replace(/[\\/]/g, '__')}__${beat}_p${Math.round(p * 100)}.png`;

/** Renderiza todos los fotogramas del set en `dirSalida` (PNG 360×640). */
async function capturar(dirSalida) {
  const { createServer } = await import('vite');
  const { chromium } = await import('playwright-core');
  fs.mkdirSync(dirSalida, { recursive: true });
  const servidor = await createServer({ configFile: path.join(RAIZ, 'vite.config.mjs'), server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
  const casos = [];
  let navegador;
  try {
    await servidor.listen();
    const puerto = servidor.httpServer.address().port;
    navegador = await abrirNavegador(chromium);
    for (const grupo of SET_DORADO) {
      const r = resolverRutasProyecto(grupo.proyecto, RAIZ);
      const tiempos = leerTiempos(grupo.proyecto, r.carpetaSalida);
      const fps = tiempos.fps || 30;
      // Página nueva por proyecto: estado limpio y determinista
      const pagina = await navegador.newPage({ viewport: { width: 720, height: 1280 } });
      const errores = [];
      pagina.on('pageerror', (e) => errores.push(String(e.message || e)));
      await pagina.addInitScript((d) => { window.__VIDEOCODE_AUDIO_TIEMPOS__ = d; }, tiempos);
      await pagina.goto(`http://127.0.0.1:${puerto}/proyectos/${r.id}/index.html`, { waitUntil: 'networkidle' });
      await pagina.waitForFunction(() => window.__VIDEOCODE_LISTO__ === true, null, { timeout: 90000 });
      for (const beat of grupo.beats) {
        const b = tiempos.beats.find((x) => x.id === beat);
        if (!b) throw new Error(`[regresion] ${grupo.proyecto}: no existe ${beat} en audio_tiempos.json`);
        for (const p of grupo.ps) {
          const frame = Math.round((Number(b.inicioSeg) + Number(b.duracionSeg) * p) * fps);
          // Dos pasadas: la primera monta el plano, la segunda pinta con todo resuelto (fuentes, degradados)
          await pagina.evaluate(([f, v]) => window.irAFrame(f, v), [frame, fps]);
          await pagina.evaluate(([f, v]) => window.irAFrame(f, v), [frame, fps]);
          await pagina.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
          const archivo = nombreArchivo(grupo.proyecto, beat, p);
          const png = await pagina.screenshot({ type: 'png' });
          const tmp = path.join(dirSalida, `${archivo}.full.png`);
          fs.writeFileSync(tmp, png);
          const ff = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', tmp, '-vf', `scale=${ANCHO}:${ALTO}:flags=area`, path.join(dirSalida, archivo)]);
          fs.rmSync(tmp, { force: true });
          if (ff.status !== 0) throw new Error(`[regresion] ffmpeg falló en ${archivo}: ${ff.stderr}`);
          casos.push({ proyecto: grupo.proyecto, beat, p, archivo, errores: [...errores] });
        }
      }
      await pagina.close();
    }
  } finally {
    await navegador?.close();
    await servidor.close();
  }
  return casos;
}

function leerRGB(ruta) {
  const ff = spawnSync('ffmpeg', ['-v', 'error', '-i', ruta, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 64 * 1024 * 1024 });
  if (ff.status !== 0) throw new Error(`[regresion] no se pudo leer ${ruta}`);
  return ff.stdout;
}

function fraccionDistinta(a, b, umbral) {
  if (a.length !== b.length) return 1;
  let n = 0;
  for (let i = 0; i < a.length; i += 3) {
    if (Math.abs(a[i] - b[i]) > umbral || Math.abs(a[i + 1] - b[i + 1]) > umbral || Math.abs(a[i + 2] - b[i + 2]) > umbral) n++;
  }
  return n / (a.length / 3);
}

/** Hoja dorado | actual | diferencia (en rojo) de los fotogramas que fallan. */
function hojaDiferencias(fallos, rutaPng) {
  if (!fallos.length) return null;
  const filas = fallos.slice(0, 8);
  const entradas = [];
  const filtros = [];
  filas.forEach((f, i) => {
    entradas.push('-i', path.join(DIR_DORADO, f.archivo), '-i', path.join(DIR_TRABAJO, f.archivo));
    const a = 2 * i;
    const b = 2 * i + 1;
    filtros.push(`[${a}]split[g${i}][g${i}b];[${b}]split[n${i}][n${i}b];[g${i}b][n${i}b]blend=all_mode=difference,eq=contrast=4,colorchannelmixer=rr=1:gg=0:bb=0[d${i}];[g${i}][n${i}][d${i}]hstack=3[f${i}]`);
  });
  filtros.push(`${filas.map((_, i) => `[f${i}]`).join('')}vstack=${filas.length}`);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...entradas, '-filter_complex', filtros.join(';'), rutaPng]);
  return r.status === 0 ? rutaPng : null;
}

/** Sin set dorado: una hoja con todos los fotogramas, para que el dueño vea qué quedaría como referencia. */
function hojaReferencia(casos, rutaPng) {
  const columnas = 8;
  const filas = Math.ceil(casos.length / columnas);
  const entradas = casos.flatMap((c) => ['-i', path.join(DIR_TRABAJO, c.archivo)]);
  const filtros = casos.map((_, i) => `[${i}]scale=216:384[c${i}]`);
  const posiciones = casos.map((_, i) => `${(i % columnas) * 222}_${Math.floor(i / columnas) * 390}`).join('|');
  filtros.push(`${casos.map((_, i) => `[c${i}]`).join('')}xstack=inputs=${casos.length}:layout=${posiciones}:fill=black`);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...entradas, '-filter_complex', filtros.join(';'), '-frames:v', '1', rutaPng]);
  if (r.status !== 0) throw new Error(`[regresion] no se pudo armar la hoja (${filas} filas): ${r.stderr}`);
  return rutaPng;
}

async function comparar() {
  const crit = criterios();
  const sinReferencia = !fs.existsSync(RUTA_MANIFIESTO);
  const manifiesto = sinReferencia ? { huellaLibreria: null, casos: [] } : JSON.parse(fs.readFileSync(RUTA_MANIFIESTO, 'utf8'));
  fs.rmSync(DIR_TRABAJO, { recursive: true, force: true });
  const casos = await capturar(DIR_TRABAJO);
  const puntajes = cargarModelo() ? puntuarImagenes(casos.map((c) => path.join(DIR_TRABAJO, c.archivo))) : [];
  const resultados = casos.map((c, i) => {
    const dorado = manifiesto.casos.find((d) => d.archivo === c.archivo);
    const rutaDorado = path.join(DIR_DORADO, c.archivo);
    const puntaje = puntajes[i]?.puntaje ?? null;
    if (!dorado || !fs.existsSync(rutaDorado)) {
      return { ...c, estado: 'nuevo', motivo: 'sin fotograma dorado (apruébalo con regresion:aprobar)', puntaje };
    }
    const distinto = fraccionDistinta(leerRGB(rutaDorado), leerRGB(path.join(DIR_TRABAJO, c.archivo)), crit.umbralCanal);
    const caida = dorado.puntaje != null && puntaje != null ? +(dorado.puntaje - puntaje).toFixed(1) : 0;
    const motivos = [];
    if (c.errores.length) motivos.push(`errores de página: ${c.errores.slice(0, 2).join(' | ')}`);
    if (distinto > crit.maxPixelesDistintos) motivos.push(`${(distinto * 100).toFixed(2)} % de píxeles distintos (máx. ${(crit.maxPixelesDistintos * 100).toFixed(2)} %)`);
    if (caida > crit.maxCaidaEstetica) motivos.push(`el juez estético baja ${caida} puntos (${dorado.puntaje} → ${puntaje})`);
    return { ...c, estado: motivos.length ? 'distinto' : 'igual', distinto: +distinto.toFixed(5), puntajeDorado: dorado.puntaje, puntaje, caida, motivo: motivos.join('; ') };
  });
  const fallos = resultados.filter((r) => r.estado !== 'igual');
  // Los fotogramas sin referencia no caben en la hoja de diferencias: se enseñan enteros.
  const hoja = fallos.some((f) => f.estado === 'nuevo')
    ? hojaReferencia(casos, path.join(RAIZ, 'salida', '_agente', 'regresion_visual_referencia.png'))
    : hojaDiferencias(fallos, path.join(RAIZ, 'salida', '_agente', 'regresion_visual_diferencias.png'));
  const informe = {
    version: 'regresion_visual/1',
    fecha: new Date().toISOString(),
    huellaLibreria: huellaLibreria(),
    huellaCapturas: huellaCapturas(),
    sinReferencia,
    huellaDorado: manifiesto.huellaLibreria,
    ok: fallos.length === 0,
    criterios: crit,
    totales: { casos: resultados.length, iguales: resultados.length - fallos.length, distintos: fallos.length },
    hojaDiferencias: hoja ? path.relative(RAIZ, hoja) : null,
    resultados,
  };
  fs.writeFileSync(RUTA_INFORME, `${JSON.stringify(informe, null, 2)}\n`);
  return informe;
}

async function aprobar({ confirmadoEnChat = false } = {}) {
  // Permiso del dueño, de un solo uso y solo para estos fotogramas: confirmado en el chat.
  let permiso = gastarPermiso();
  const via = permiso ? 'pregunta' : 'chat';
  if (!permiso) {
    const falta = prepararPregunta();
    if (falta) throw new Error(`[regresion] Aún no se puede aprobar: ${falta}`);
    const { hojaDiferencias } = JSON.parse(fs.readFileSync(RUTA_INFORME, 'utf8'));
    if (!confirmadoEnChat) throw new Error(`[regresion] Enseña ${hojaDiferencias} al dueño en el chat (no se abren ventanas). Cuando apruebe, corre: npm run regresion:aprobar -- --confirmado-en-chat`);
    if (!anotarRespuesta(OPCION_APROBAR)) throw new Error(`[regresion] ${NO_INSISTAS}`);
    permiso = gastarPermiso();
  }
  // Se aprueba exactamente lo que el dueño vio en la última comparación, si es de esta misma librería.
  const informe = fs.existsSync(RUTA_INFORME) ? JSON.parse(fs.readFileSync(RUTA_INFORME, 'utf8')) : null;
  const vigente = informe?.huellaLibreria === huellaLibreria() && fs.existsSync(DIR_TRABAJO);
  if (!vigente) fs.rmSync(DIR_TRABAJO, { recursive: true, force: true });
  const casos = vigente ? null : await capturar(DIR_TRABAJO);
  const lista = casos || SET_DORADO.flatMap((g) => g.beats.flatMap((beat) => g.ps.map((p) => ({ proyecto: g.proyecto, beat, p, archivo: nombreArchivo(g.proyecto, beat, p) }))));
  const puntajes = cargarModelo() ? puntuarImagenes(lista.map((c) => path.join(DIR_TRABAJO, c.archivo))) : [];
  // Congela los tiempos con los que se dibujó el dorado antes de borrar el set anterior
  const tiemposVigentes = SET_DORADO.map((g) => ({ proyecto: g.proyecto, datos: leerTiempos(g.proyecto, resolverRutasProyecto(g.proyecto, RAIZ).carpetaSalida) }));
  fs.rmSync(DIR_DORADO, { recursive: true, force: true });
  fs.mkdirSync(path.join(DIR_DORADO, 'tiempos'), { recursive: true });
  for (const t of tiemposVigentes) fs.writeFileSync(rutaTiemposDorado(t.proyecto), `${JSON.stringify(t.datos, null, 2)}\n`);
  const manifiesto = {
    version: 'regresion_visual/1',
    fecha: new Date().toISOString(),
    huellaLibreria: huellaLibreria(),
    aprobado: { via, fecha: permiso.fecha },
    casos: lista.map((c, i) => {
      fs.copyFileSync(path.join(DIR_TRABAJO, c.archivo), path.join(DIR_DORADO, c.archivo));
      return { proyecto: c.proyecto, beat: c.beat, p: c.p, archivo: c.archivo, puntaje: puntajes[i]?.puntaje ?? null };
    }),
  };
  fs.writeFileSync(RUTA_MANIFIESTO, `${JSON.stringify(manifiesto, null, 2)}\n`);
  return manifiesto;
}

/** Pre-commit: si el commit toca algo de libreria/ o motor/ que usan las imágenes del set, exige un informe verde. */
function verificarHook() {
  const r = spawnSync('git', ['diff', '--cached', '--name-only', '--no-renames', '-z'], { cwd: RAIZ, encoding: 'utf8' });
  const tocados = (r.stdout || '').split('\0').filter((f) => /^(libreria|motor)\//.test(f));
  if (!tocados.length) return 0;
  const afectan = queAfectan(tocados, SET_DORADO.map((g) => g.proyecto), RAIZ);
  if (!afectan.length) {
    console.error(`[regresion] No hace falta: ninguno de los ${tocados.length} archivo(s) cambiados de libreria/ o motor/ interviene en las imágenes de la revisión.`);
    return 0;
  }
  const huella = huellaLibreria();
  const informe = fs.existsSync(RUTA_INFORME) ? JSON.parse(fs.readFileSync(RUTA_INFORME, 'utf8')) : null;
  const dorado = fs.existsSync(RUTA_MANIFIESTO) ? JSON.parse(fs.readFileSync(RUTA_MANIFIESTO, 'utf8')) : null;
  // Recién aprobado por el dueño: el dorado ya es esta librería
  if (dorado?.huellaLibreria === huella) return 0;
  if (informe?.ok && informe.huellaLibreria === huella) return 0;
  console.error(
    `\n[regresion] Este commit cambia ${afectan.length} archivo(s) que usan las imágenes de la revisión (${afectan.slice(0, 5).join(', ')}${afectan.length > 5 ? '…' : ''}) y no hay regresión visual en verde para esta versión.\n` +
      (informe && informe.huellaLibreria === huella && !informe.ok
        ? `  Último resultado: ${informe.totales.distintos} fotograma(s) distintos → ${informe.hojaDiferencias}\n` +
          '  Si el cambio es intencional, enséñale la imagen al dueño en el chat y, cuando apruebe, corre npm run regresion:aprobar -- --confirmado-en-chat\n'
        : '  Corre: npm run regresion:visual\n') +
      '  Los agentes no pueden aprobar por su cuenta ni saltarse esta compuerta (nunca uses git commit --no-verify).\n'
  );
  return 1;
}

async function principal() {
  const args = process.argv.slice(2);
  if (args.includes('--hook')) process.exit(verificarHook());
  const dirCaptura = args.find((a) => a.startsWith('--capturar='))?.slice('--capturar='.length);
  if (dirCaptura) {
    const casos = await capturar(path.resolve(dirCaptura));
    console.log(`[regresion] ${casos.length} fotogramas en ${dirCaptura}`);
    return;
  }
  if (args.includes('--aprobar')) {
    try {
      const m = await aprobar({ confirmadoEnChat: args.includes('--confirmado-en-chat') });
      console.log(`[regresion] ✓ Set dorado aprobado: ${m.casos.length} fotogramas (huella ${m.huellaLibreria}).`);
    } catch (e) {
      console.error(e.message);
      process.exit(3);
    }
    return;
  }
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, {
    ids: SET_DORADO.map((g) => g.proyecto),
    sinAudio: true,
    devolver: ['regresion_visual', 'regresion_visual.json', 'regresion_visual_diferencias.png', 'regresion_visual_referencia.png'].map((n) => `salida/_agente/${n}`),
  });
  const informe = await comparar();
  console.log(`[regresion] ${informe.ok ? '✓ verde' : '✗ rojo'} · ${informe.totales.iguales}/${informe.totales.casos} iguales · huella ${informe.huellaLibreria}`);
  for (const r of informe.resultados.filter((x) => x.estado !== 'igual')) {
    console.log(`  ✗ ${r.proyecto} ${r.beat} p${Math.round(r.p * 100)}: ${r.motivo}`);
  }
  if (informe.sinReferencia) console.log('  Aún no hay set dorado: estos fotogramas serían la primera referencia.');
  if (informe.hojaDiferencias) console.log(`  Imagen para el dueño: ${informe.hojaDiferencias}`);
  if (!informe.ok) {
    console.log('  Si el cambio es intencional, enseña la imagen al dueño en el chat y, cuando apruebe, corre: npm run regresion:aprobar -- --confirmado-en-chat');
    process.exit(2);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  principal().catch((e) => {
    console.error(e?.stack || e);
    process.exit(1);
  });
}
