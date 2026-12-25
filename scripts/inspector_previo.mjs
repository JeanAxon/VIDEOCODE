#!/usr/bin/env node
// Inspector pre-render unificado (0 tokens): ejecuta todas las auditorías previas con navegador
// compartiendo 1 solo servidor Vite y 1 sola instancia de Chromium para el proyecto.
//
// Uso independiente:
//   node scripts/inspector_previo.mjs --proyecto=<id>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAIZ_REPO, leerJsonOpcional, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { abrirNavegador } from './equipo_local.mjs';
import { aplicaRitmo, auditarRitmo, motivosRitmo } from './auditoria_ritmo.mjs';
import { aplicaAuditoriaVisual, auditarVisual, motivosVisual } from './auditoria_visual.mjs';
import { auditarContraste } from './auditoria_contraste.mjs';
import { verBeats } from './ver_beats.mjs';
import { aplicaJuezDireccion, juzgarDireccion, motivosJuezDireccion } from './juez_direccion.mjs';
import { aplicaPiezas, avisosPiezas, capturarPiezas, motivosPiezas } from './piezas.mjs';
import { renderizarPreview } from './render_preview.mjs';

const CONCURRENCIA_DEFECTO = 2;
const MAX_LINEAS_ERROR = 12;

export const PASOS_NAVEGADOR = new Set([
  'ritmo',
  'visual',
  'piezas',
  'juez_direccion',
  'contraste',
  'ver_beats',
  'preview',
]);

const esTiempoAgotado = (texto) => /TimeoutError|Timeout \d+ms exceeded/.test(String(texto || ''));

function resumirLineasError(texto) {
  const lineas = String(texto || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const claves = lineas.filter((l) => /✗|\bfall[oó]|error|bloqueado|falta\b|congelad|^- /i.test(l) && !/\b0 (fallos?|error)/i.test(l));
  return [...new Set(claves.length ? claves : lineas.slice(-6))]
    .slice(0, MAX_LINEAS_ERROR)
    .map((l) => (l.length > 240 ? `${l.slice(0, 239)}…` : l));
}

function encontrarChromiumOpcional(chromium) {
  try {
    const canonica = chromium.executablePath();
    if (canonica && fs.existsSync(canonica)) return canonica;
  } catch {
    /* continuar con búsqueda local */
  }
  const esWin = process.platform === 'win32';
  const esMac = process.platform === 'darwin';
  const bases = esWin
    ? [path.join(process.env.LOCALAPPDATA || '', 'ms-playwright')]
    : esMac
      ? [path.join(process.env.HOME || '', 'Library', 'Caches', 'ms-playwright')]
      : [path.join(process.env.XDG_CACHE_HOME || path.join(process.env.HOME || '', '.cache'), 'ms-playwright')];
  const relativos = esWin
    ? ['chrome-win64/chrome.exe', 'chrome-win/chrome.exe']
    : esMac
      ? ['chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium']
      : ['chrome-linux64/chrome', 'chrome-linux/chrome'];
  for (const base of bases) {
    if (!base || !fs.existsSync(base)) continue;
    const carpetas = fs.readdirSync(base).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse();
    for (const c of carpetas) {
      for (const rel of relativos) {
        const candidato = path.join(base, c, ...rel.split('/'));
        if (fs.existsSync(candidato)) return candidato;
      }
    }
  }
  return undefined;
}

/**
 * Construye el plan determinista de tareas con navegador para el inspector pre-render.
 * - Omite pasos no aplicables (`aplica === false`), sin navegador (`navegador === false`)
 *   y ya aprobados (`aprobado === true` o `aprobados[id] === true` sin motivos pendientes).
 * - Si tanto `ritmo` como `visual` quedan pendientes (y `juntasRitmoVisual !== false`),
 *   los fusiona en una sola tarea `ritmo_y_visual` para dibujar los fotogramas una única vez.
 */
export function construirPlanInspeccion({
  pasosPendientes = [],
  aprobados = null,
  juntasRitmoVisual = null,
} = {}) {
  const omitidos = [];
  const pendientes = [];
  const vistos = new Set();

  for (const entrada of Array.isArray(pasosPendientes) ? pasosPendientes : []) {
    const paso = typeof entrada === 'string' ? { id: entrada } : entrada;
    if (!paso || !paso.id) continue;
    if (vistos.has(paso.id)) continue;

    if (paso.aplica === false) {
      omitidos.push({ id: paso.id, motivo: 'no_aplica' });
      continue;
    }

    const usaNavegador = paso.navegador === undefined
      ? PASOS_NAVEGADOR.has(paso.id)
      : Boolean(paso.navegador);
    if (!usaNavegador) {
      omitidos.push({ id: paso.id, motivo: 'sin_navegador' });
      continue;
    }

    const marcadoAprobado = paso.aprobado === true || Boolean(aprobados?.[paso.id]);
    const motivosActuales = marcadoAprobado && typeof paso.motivos === 'function'
      ? (paso.motivos() || [])
      : [];
    if (marcadoAprobado && motivosActuales.length === 0) {
      omitidos.push({ id: paso.id, motivo: 'aprobado' });
      continue;
    }

    vistos.add(paso.id);
    pendientes.push(paso);
  }

  const pasoRitmo = pendientes.find((p) => p.id === 'ritmo') || null;
  const pasoVisual = pendientes.find((p) => p.id === 'visual') || null;
  const fusionaRitmoVisual = juntasRitmoVisual !== false && Boolean(pasoRitmo && pasoVisual);

  const tareas = [];
  for (const paso of pendientes) {
    if (fusionaRitmoVisual && paso.id === 'visual') continue;
    if (fusionaRitmoVisual && paso.id === 'ritmo') {
      tareas.push({
        id: 'ritmo_y_visual',
        tipo: 'ritmo_y_visual',
        ids: ['ritmo', 'visual'],
        conVisual: true,
        pasos: [pasoRitmo, pasoVisual],
        pasoRitmo,
        pasoVisual,
      });
    } else {
      tareas.push({
        id: paso.id,
        tipo: paso.id,
        ids: [paso.id],
        conVisual: false,
        pasos: [paso],
        paso,
      });
    }
  }

  return {
    tareas,
    idsPendientes: tareas.flatMap((t) => t.ids),
    omitidos,
    fusionaRitmoVisual,
  };
}

/**
 * Ejecuta en paralelo controlado (máx. `concurrencia` tareas dentro del mismo Chromium)
 * todos los pasos pendientes con navegador compartiendo 1 solo Vite y 1 solo Chromium.
 */
export async function ejecutarInspeccionPrevia({
  proyecto,
  pasosPendientes = [],
  aprobados = null,
  dirLog = null,
  totalBeats = null,
  juntasRitmoVisual = null,
  concurrencia = CONCURRENCIA_DEFECTO,
  onPasoTerminado = null,
} = {}) {
  if (!proyecto) throw new Error('Indica el id del proyecto para ejecutarInspeccionPrevia.');

  const plan = construirPlanInspeccion({ pasosPendientes, aprobados, juntasRitmoVisual });
  if (plan.tareas.length === 0) return [];

  const r = resolverRutasProyecto(proyecto, RAIZ_REPO);
  const carpetaLogs = dirLog || path.join(r.carpetaSalida, 'cierre');
  fs.mkdirSync(carpetaLogs, { recursive: true });

  const escribirLog = (idPaso, contenido) => {
    fs.writeFileSync(path.join(carpetaLogs, `${idPaso}.txt`), contenido, 'utf8');
  };

  const resultados = [];
  const emitir = async (resultado) => {
    resultados.push(resultado);
    if (typeof onPasoTerminado === 'function') await onPasoTerminado(resultado);
    return resultado;
  };

  const construirFalloExcepcion = (paso, err, duracionSeg) => {
    const detalle = err?.stack || err?.message || String(err);
    const texto = `[inspector_previo] ${paso.id} falló:\n${detalle}\n`;
    escribirLog(paso.id, texto);
    let motivosPaso = [];
    try {
      motivosPaso = typeof paso.motivos === 'function' ? (paso.motivos() || []) : [];
    } catch {
      motivosPaso = [];
    }
    const utiles = motivosPaso.filter((m) => !/^Falta\b/.test(m));
    const tiempoAgotado = esTiempoAgotado(detalle);
    const motivos = (!tiempoAgotado && utiles.length)
      ? motivosPaso
      : resumirLineasError(err?.message || detalle);
    return {
      id: paso.id,
      ok: false,
      motivos,
      tiempoAgotado,
      duracionSeg,
      texto,
    };
  };

  const { createServer } = await import('vite');
  const { chromium } = await import('playwright-core');
  let servidor = null;
  let navegador = null;

  try {
    servidor = await createServer({
      configFile: path.join(RAIZ_REPO, 'vite.config.mjs'),
      server: { host: '127.0.0.1', port: 0, strictPort: false },
      logLevel: 'silent',
    });
    await servidor.listen();
    const { port } = servidor.httpServer.address();
    const url = `http://127.0.0.1:${port}/proyectos/${r.id}/index.html`;
    const ejecutable = encontrarChromiumOpcional(chromium);
    navegador = await abrirNavegador(chromium, {
      ...(ejecutable ? { executablePath: ejecutable } : {}),
      carpeta: r.carpetaProyecto,
    });
    const entornoCompartido = { url, navegador };

    const ejecutarPasoIndividual = async (paso) => {
      const t0 = Date.now();
      try {
        if (paso.id === 'ritmo') {
          const rep = await auditarRitmo(r.id, { conVisual: false, entornoCompartido });
          const texto = `[inspector_previo] ritmo\n${JSON.stringify(rep, null, 2)}\n`;
          escribirLog('ritmo', texto);
          const motivosPaso = typeof paso.motivos === 'function' ? (paso.motivos() || []) : motivosRitmo(r.id);
          const ok = Boolean(rep?.ok) && motivosPaso.length === 0;
          const motivos = ok ? [] : (motivosPaso.length ? motivosPaso : (rep?.fallos?.length ? rep.fallos : resumirLineasError(texto)));
          return await emitir({ id: 'ritmo', ok, motivos, tiempoAgotado: false, duracionSeg: Math.round((Date.now() - t0) / 1000), texto });
        }

        if (paso.id === 'visual') {
          const rep = await auditarVisual(r.id, { entornoCompartido });
          const texto = `[inspector_previo] visual\n${JSON.stringify(rep, null, 2)}\n`;
          escribirLog('visual', texto);
          const motivosPaso = typeof paso.motivos === 'function' ? (paso.motivos() || []) : motivosVisual(r.id);
          const ok = Boolean(rep?.ok) && motivosPaso.length === 0;
          const motivos = ok ? [] : (motivosPaso.length ? motivosPaso : (rep?.fallos?.length ? rep.fallos : resumirLineasError(texto)));
          return await emitir({ id: 'visual', ok, motivos, tiempoAgotado: false, duracionSeg: Math.round((Date.now() - t0) / 1000), texto });
        }

        if (paso.id === 'piezas') {
          const capturas = await capturarPiezas(r.id, null, { entornoCompartido });
          const avisos = avisosPiezas(r.id);
          const motivosPaso = typeof paso.motivos === 'function' ? (paso.motivos() || []) : motivosPiezas(r.id);
          const lineas = [
            `[piezas] ${capturas.length} captura(s) en salida/${r.id}/piezas/`,
            ...avisos.map((a) => `[piezas] aviso · ${a}`),
            ...motivosPaso.map((m) => `- ${m}`),
          ];
          const texto = `${lineas.join('\n')}\n`;
          escribirLog('piezas', texto);
          const ok = motivosPaso.length === 0;
          return await emitir({ id: 'piezas', ok, motivos: ok ? [] : motivosPaso, tiempoAgotado: false, duracionSeg: Math.round((Date.now() - t0) / 1000), texto });
        }

        if (paso.id === 'juez_direccion') {
          const rep = await juzgarDireccion(r.id, { entornoCompartido });
          const lineas = [
            `[juez] ${rep.proyecto}: ${rep.ok ? 'APROBADO' : 'FALLO'} · ${rep.acciones} acciones · storyboard ${rep.storyboard.verificadas}/${rep.storyboard.filas} filas verificadas · ${rep.fallos.length} fallo(s) · ${rep.avisos.length} aviso(s)`,
            ...rep.fallos.map((f) => `  ✗ ${f}`),
            ...rep.avisos.map((a) => `  ⚠ ${a}`),
          ];
          const texto = `${lineas.join('\n')}\n`;
          escribirLog('juez_direccion', texto);
          const motivosPaso = typeof paso.motivos === 'function' ? (paso.motivos() || []) : motivosJuezDireccion(r.id);
          const ok = Boolean(rep?.ok) && motivosPaso.length === 0;
          const motivos = ok ? [] : (motivosPaso.length ? motivosPaso : (rep?.fallos?.length ? rep.fallos : resumirLineasError(texto)));
          return await emitir({ id: 'juez_direccion', ok, motivos, tiempoAgotado: false, duracionSeg: Math.round((Date.now() - t0) / 1000), texto });
        }

        if (paso.id === 'contraste') {
          const { ok: okContraste, informe } = await auditarContraste(
            { proyecto: r.id, silencioso: true },
            { entornoCompartido }
          );
          const resC = informe.resumen;
          const lineas = [
            `[contraste] ${r.id}: ${resC.aprobado ? 'OK' : 'FALLO'} · ${resC.violacionesUnicas} violación(es) única(s) · ${resC.avisosRevisionVisual} aviso(s) de revisión visual · contraste mínimo ${resC.contrasteMinimo ?? 'n/d'}:1`,
            `[contraste] Decorado (data-vc-ambiente): ${resC.textosDecoradoIgnorados} texto(s) ignorado(s) en ${resC.textosDecoradoIgnoradosMuestras} medición(es)`,
            ...(informe.archivoInforme ? [`[contraste] Informe: ${informe.archivoInforme}`] : []),
            ...(informe.motivos || []).map((m) => `  - ${m}`),
          ];
          const texto = `${lineas.join('\n')}\n`;
          escribirLog('contraste', texto);
          const motivosExtra = typeof paso.motivos === 'function' ? (paso.motivos() || []) : [];
          const motivos = [...(informe?.motivos || []), ...motivosExtra];
          const ok = Boolean(okContraste) && motivos.length === 0;
          if (!ok && !motivos.length) motivos.push('La auditoría de contraste falló.');
          return await emitir({ id: 'contraste', ok, motivos: ok ? [] : motivos, tiempoAgotado: false, duracionSeg: Math.round((Date.now() - t0) / 1000), texto });
        }

        if (paso.id === 'ver_beats') {
          const beatsSpec = totalBeats ? `1..${totalBeats}` : null;
          const res = await verBeats({ proyecto: r.id, beatsSpec, entornoCompartido, silencioso: true });
          const motivos = [...(res?.errores || [])];
          if (res?.congelamiento?.congelados?.length) {
            const det = res.congelamiento.congelados
              .map((c) => `${c.id} (dif=${c.difMedia50_75_92}, px=${(c.pctPixelesCambiados * 100).toFixed(2)}%)`)
              .join(', ');
            motivos.push(`FALLO DE CONGELAMIENTO: ${res.congelamiento.congelados.length} beat(s) sin movimiento suficiente entre 50%/75%/92% -> ${det}`);
          }
          if (res?.riqueza?.paresSimilares?.length) {
            const det = res.riqueza.paresSimilares
              .map((p) => `${p.beatA}↔${p.beatB} (sim=${p.similitud})`)
              .join(', ');
            motivos.push(`BEATS VISUALMENTE REPETITIVOS: ${res.riqueza.paresSimilares.length} par(es) -> ${det}`);
          }
          if (typeof paso.motivos === 'function') motivos.push(...(paso.motivos() || []));
          const texto = `${JSON.stringify(res, null, 2)}\n${motivos.map((m) => `✗ ${m}`).join('\n')}\n`;
          escribirLog('ver_beats', texto);
          const ok = Boolean(res?.ok) && motivos.length === 0;
          if (!ok && !motivos.length) motivos.push('ver_beats falló sin detalle adicional.');
          return await emitir({ id: 'ver_beats', ok, motivos: ok ? [] : motivos, tiempoAgotado: false, duracionSeg: Math.round((Date.now() - t0) / 1000), texto });
        }

        if (paso.id === 'preview') {
          const rutaPreview = await renderizarPreview({ proyecto: r.id, entornoCompartido, silencioso: true });
          const texto = `[preview] Hoja de contactos generada en: ${rutaPreview}\n`;
          escribirLog('preview', texto);
          const motivos = typeof paso.motivos === 'function' ? (paso.motivos() || []) : [];
          const ok = Boolean(rutaPreview) && motivos.length === 0;
          return await emitir({ id: 'preview', ok, motivos: ok ? [] : motivos, tiempoAgotado: false, duracionSeg: Math.round((Date.now() - t0) / 1000), texto });
        }

        throw new Error(`Paso de inspección previa no soportado: ${paso.id}`);
      } catch (err) {
        return await emitir(construirFalloExcepcion(paso, err, Math.round((Date.now() - t0) / 1000)));
      }
    };

    const ejecutarTarea = async (tarea) => {
      if (tarea.tipo !== 'ritmo_y_visual') {
        await ejecutarPasoIndividual(tarea.paso);
        return;
      }
      const { pasoRitmo, pasoVisual } = tarea;
      const rutaInformeVisual = path.join(r.carpetaSalida, 'auditoria_visual.json');
      fs.rmSync(rutaInformeVisual, { force: true });
      const t0 = Date.now();
      let resRitmo;
      try {
        const rep = await auditarRitmo(r.id, { conVisual: true, entornoCompartido });
        const texto = `[inspector_previo] ritmo (+visual)\n${JSON.stringify(rep, null, 2)}\n`;
        escribirLog('ritmo', texto);
        const motivosPaso = typeof pasoRitmo.motivos === 'function' ? (pasoRitmo.motivos() || []) : motivosRitmo(r.id);
        const ok = Boolean(rep?.ok) && motivosPaso.length === 0;
        const motivos = ok ? [] : (motivosPaso.length ? motivosPaso : (rep?.fallos?.length ? rep.fallos : resumirLineasError(texto)));
        resRitmo = await emitir({
          id: 'ritmo',
          ok,
          motivos,
          tiempoAgotado: false,
          duracionSeg: Math.round((Date.now() - t0) / 1000),
          texto,
        });
      } catch (err) {
        resRitmo = await emitir(construirFalloExcepcion(pasoRitmo, err, Math.round((Date.now() - t0) / 1000)));
      }

      if (fs.existsSync(rutaInformeVisual)) {
        const informeVisual = leerJsonOpcional(rutaInformeVisual);
        const textoVis = `[inspector_previo] visual (en la misma pasada que ritmo)\n${JSON.stringify(informeVisual, null, 2)}\n`;
        escribirLog('visual', textoVis);
        const motivosVis = typeof pasoVisual.motivos === 'function' ? (pasoVisual.motivos() || []) : motivosVisual(r.id);
        const okVis = motivosVis.length === 0;
        await emitir({
          id: 'visual',
          ok: okVis,
          motivos: okVis ? [] : motivosVis,
          tiempoAgotado: false,
          duracionSeg: 0,
          enMismaPasada: true,
          texto: textoVis,
        });
      } else if (resRitmo.tiempoAgotado) {
        const textoVis = '[inspector_previo] visual pendiente por tiempo agotado en ritmo_y_visual.\n';
        escribirLog('visual', textoVis);
        await emitir({
          id: 'visual',
          ok: false,
          motivos: resRitmo.motivos,
          tiempoAgotado: true,
          duracionSeg: 0,
          texto: textoVis,
        });
      } else {
        await ejecutarPasoIndividual(pasoVisual);
      }
    };

    const limite = Math.max(1, Math.min(Number(concurrencia) || CONCURRENCIA_DEFECTO, plan.tareas.length));
    let siguiente = 0;
    await Promise.all(Array.from({ length: limite }, async () => {
      while (siguiente < plan.tareas.length) {
        const idx = siguiente;
        siguiente += 1;
        await ejecutarTarea(plan.tareas[idx]);
      }
    }));
  } finally {
    try { await navegador?.close(); } catch { /* mejor esfuerzo */ }
    try { await servidor?.close(); } catch { /* mejor esfuerzo */ }
  }

  return resultados;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const proyecto = process.argv.find((a) => a.startsWith('--proyecto='))?.slice('--proyecto='.length).trim();
  if (!proyecto) {
    console.error('Uso: node scripts/inspector_previo.mjs --proyecto=<id>');
    process.exit(1);
  }
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, { sinAudio: true });
  const r = resolverRutasProyecto(proyecto, RAIZ_REPO);
  const tiempos = leerJsonOpcional(path.join(r.carpetaSalida, 'audio_tiempos.json'));
  if (!tiempos?.beats?.length) {
    console.error(`[inspector_previo] Falta salida/${r.id}/audio_tiempos.json.`);
    process.exit(1);
  }
  const pasosPendientes = [
    { id: 'ritmo', aplica: aplicaRitmo(r.id), motivos: () => motivosRitmo(r.id), navegador: true },
    { id: 'visual', aplica: aplicaAuditoriaVisual(r.id), motivos: () => motivosVisual(r.id), navegador: true },
    { id: 'piezas', aplica: aplicaPiezas(r.id), motivos: () => motivosPiezas(r.id), navegador: true },
    { id: 'juez_direccion', aplica: aplicaJuezDireccion(r.id), motivos: () => motivosJuezDireccion(r.id), navegador: true },
    { id: 'contraste', navegador: true },
    { id: 'ver_beats', navegador: true },
    { id: 'preview', navegador: true },
  ];
  const resultados = await ejecutarInspeccionPrevia({
    proyecto: r.id,
    pasosPendientes,
    dirLog: path.join(r.carpetaSalida, 'cierre'),
    totalBeats: tiempos.beats.length,
    juntasRitmoVisual: true,
    onPasoTerminado: (res) => {
      console.log(`  ${res.ok ? '✓' : '✗'} ${res.id} · ${res.enMismaPasada ? 'en la misma pasada' : `${res.duracionSeg} s`}`);
      if (!res.ok) for (const m of (res.motivos || []).slice(0, 8)) console.log(`      ${m}`);
    },
  });
  if (resultados.some((x) => !x.ok)) process.exitCode = 1;
}
