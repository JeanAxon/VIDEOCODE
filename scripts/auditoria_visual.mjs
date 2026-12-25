#!/usr/bin/env node
// Auditoría visual previa al render: revisa lo que un espectador ve mal y los promedios de color no detectan.
//   1) Rótulos ilegibles   — tamaño real en pantalla (con cámara y escala) por debajo del mínimo, o desenfocados.
//   2) Rostros tapados     — gráficas, etiquetas o subtítulos encima de la cara (`data-vc-rostro`).
//   3) Objetos flotando    — props con sombra de contacto (`data-vc-apoyo`) sin superficie debajo (`data-vc-superficie`).
//   4) Subtítulos encima   — el subtítulo pisa una boca (`data-vc-boca`) o letras de la escena (`data-vc-letras`).
//      Sin `data-vc-boca`, la boca se estima dentro del rostro y solo da un aviso.
// Uso: node scripts/auditoria_visual.mjs --proyecto=<id> [--beats=1..5]
//   Con --beats solo mide esa tanda y no escribe el informe: sirve para revisar mientras se construye.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { cargarLimitesDuros } from './limites_duros.mjs';
import { RAIZ_REPO as RAIZ, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { aplicaRitmo } from './auditoria_ritmo.mjs';
import { abrirNavegador, esEscena3D } from './equipo_local.mjs';
import { abrirProyecto, repartir } from './paginas_paralelas.mjs';

const DEFECTO = { rotuloMinPx: 28, rotuloPrincipalMinPx: 44, desenfoqueMaxPx: 1, rostroTapadoMax: 0.25, sinApoyoMax: 0.5, pisadoMax: 0.2, pasoSeg: 0.5 };
const NOMBRE_INFORME = 'auditoria_visual.json';

export { esEscena3D };

/** Proyectos nuevos en modo cine (los de `ritmoVisual.proyectosExentos` quedan fuera). */
export function aplicaAuditoriaVisual(id) {
  if (!aplicaRitmo(id)) return false;
  const carpeta = resolverRutasProyecto(id, RAIZ).carpetaProyecto;
  try {
    const e = JSON.parse(fs.readFileSync(path.join(carpeta, 'escenas.json'), 'utf8'));
    if (e.motor === 'laboratorio2d') return true; // el director 2D también se audita (no tiene beats/)
  } catch { /* sin escenas.json */ }
  // Las escenas 3D programadas también se auditan: antes se omitían y nadie se enteraba.
  if (esEscena3D(carpeta)) return true;
  const contiene = (sub, texto) => {
    const dir = path.join(carpeta, sub);
    return fs.existsSync(dir) && fs.readdirSync(dir).some((f) => f.endsWith('.js') && fs.readFileSync(path.join(dir, f), 'utf8').includes(texto));
  };
  // Las escenas 3D no usan componerEscenaCine: se auditan si marcan sus rostros.
  return contiene('beats', 'componerEscenaCine') || contiene('utileria', 'data-vc-rostro');
}

function hashVisual(r) {
  const h = crypto.createHash('sha256');
  const dirs = [
    path.join(r.carpetaProyecto, 'beats'),
    path.join(r.carpetaProyecto, 'utileria'),
    path.join(r.carpetaProyecto, 'escenas'),
    path.join(RAIZ, 'libreria', 'papel2d'),
    path.join(RAIZ, 'libreria', 'laboratorio2d'),
  ];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.js')).sort()) h.update(f).update(fs.readFileSync(path.join(dir, f)));
  }
  for (const a of [path.join(r.carpetaSalida, 'audio_tiempos.json'), path.join(RAIZ, 'reglas', 'limites_duros.json'), path.join(r.carpetaProyecto, 'escenas.json')]) {
    if (fs.existsSync(a)) h.update(fs.readFileSync(a));
  }
  return h.digest('hex');
}

/** Motivos de bloqueo para QA y render (lista vacía = aprobado). */
export function motivosVisual(id) {
  if (!aplicaAuditoriaVisual(id)) return [];
  const r = resolverRutasProyecto(id, RAIZ);
  const cmd = `npm run auditar:visual -- --proyecto=${r.id}`;
  let rep;
  try { rep = JSON.parse(fs.readFileSync(path.join(r.carpetaSalida, NOMBRE_INFORME), 'utf8')); }
  catch { return [`Falta la auditoría visual. Ejecuta: ${cmd}`]; }
  if (rep.hash !== hashVisual(r)) return [`Los beats o la librería cambiaron después de la auditoría visual. Ejecuta: ${cmd}`];
  return rep.ok ? [] : [`Auditoría visual en fallo (${rep.fallos.length}): ${rep.fallos.slice(0, 5).join(' | ')}. Ejecuta: ${cmd}`];
}

/** Se ejecuta dentro de la página: mide rótulos, rostros y apoyos del cuadro actual. */
export function medirCuadro() {
  const ANCHO = 720;
  const ALTO = 1280;
  const app = document.getElementById('app');
  const estadoDe = (el) => {
    let opacidad = 1;
    let blur = 0;
    for (let x = el; x && x !== app.parentElement; x = x.parentElement) {
      const c = getComputedStyle(x);
      if (c.display === 'none' || c.visibility === 'hidden') return { opacidad: 0, blur: 0 };
      opacidad *= Number(c.opacity);
      const m = /blur\(([\d.]+)px/.exec(c.filter);
      if (m) blur = Math.max(blur, Number(m[1]));
    }
    return { opacidad, blur };
  };
  const planoDe = (el) => el.closest('[data-vc-plano]')?.dataset.vcPlano || 'beat';
  const dentro = (x, y) => x > 0 && y > 0 && x < ANCHO && y < ALTO;

  const rotulos = [];
  for (const el of app.querySelectorAll('svg text')) {
    const texto = el.textContent.trim();
    if (texto.replace(/[^\p{L}\p{N}]/gu, '').length < 2) continue;
    const { opacidad, blur } = estadoDe(el);
    if (opacidad < 0.6) continue;
    const b = el.getBoundingClientRect();
    if (!dentro(b.left + b.width / 2, b.top + b.height / 2)) continue;
    const m = el.getScreenCTM();
    rotulos.push({
      plano: planoDe(el), texto, px: parseFloat(getComputedStyle(el).fontSize) * Math.hypot(m.a, m.b), blur,
      cortado: b.left < -2 || b.right > ANCHO + 2,
      ambiente: Boolean(el.closest('[data-vc-ambiente]')),
    });
  }

  // Subtítulo contra boca y letras: se cruza el texto línea a línea, no la caja completa del bloque.
  const lineas = [];
  for (const s of app.querySelectorAll('.subtitulo, [data-vc-subtitulo]')) {
    if (!s.textContent.trim() || estadoDe(s).opacidad < 0.6) continue;
    const rango = document.createRange();
    rango.selectNodeContents(s);
    lineas.push(...rango.getClientRects());
  }
  const zonas = [];
  const zona = (el, tipo, id, r, seguro) => zonas.push({ plano: planoDe(el), tipo, id, r, seguro });
  if (lineas.length) {
    for (const [atributo, tipo] of [['data-vc-boca', 'la boca'], ['data-vc-letras', 'las letras']]) {
      for (const el of app.querySelectorAll(`[${atributo}]`)) if (estadoDe(el).opacidad >= 0.6) zona(el, tipo, el.getAttribute(atributo), el.getBoundingClientRect(), true);
    }
    for (const cara of app.querySelectorAll('[data-vc-rostro]')) {
      if (cara.closest('[data-vc-personaje]')?.querySelector('[data-vc-boca]') || estadoDe(cara).opacidad < 0.6) continue;
      const b = cara.getBoundingClientRect();
      zona(cara, 'la boca', cara.dataset.vcRostro, { left: b.left + b.width * 0.32, right: b.left + b.width * 0.68, top: b.top + b.height * 0.66, bottom: b.top + b.height * 0.82 }, false);
    }
  }
  const pisados = [];
  for (const { plano, tipo, id, r, seguro } of zonas) {
    const area = (r.right - r.left) * (r.bottom - r.top);
    if (area <= 0 || !dentro((r.left + r.right) / 2, (r.top + r.bottom) / 2)) continue;
    const parte = lineas.reduce((m, l) => Math.max(m, (Math.max(0, Math.min(l.right, r.right) - Math.max(l.left, r.left)) * Math.max(0, Math.min(l.bottom, r.bottom) - Math.max(l.top, r.top))) / area), 0);
    if (parte > 0) pisados.push({ plano, tipo, id, parte, seguro });
  }

  // El DOM usa pointer-events:none; se activa solo durante la consulta de capas.
  const estilo = document.createElement('style');
  estilo.textContent = '#app *{pointer-events:auto!important}';
  document.head.appendChild(estilo);
  const rostros = [];
  const apoyos = [];
  try {
    for (const cara of app.querySelectorAll('[data-vc-rostro]')) {
      if (estadoDe(cara).opacidad < 0.6) continue;
      const personaje = cara.closest('[data-vc-personaje]');
      const b = cara.getBoundingClientRect();
      let total = 0;
      let tapados = 0;
      for (let i = 1; i <= 5; i += 1) {
        for (let j = 1; j <= 5; j += 1) {
          const x = b.left + (b.width * (i + 0.5)) / 7;
          const y = b.top + (b.height * (j + 0.5)) / 7;
          if (!dentro(x, y)) continue;
          total += 1;
          for (const el of document.elementsFromPoint(x, y)) {
            if (personaje.contains(el)) break;
            if (!app.contains(el) || el === app || el.tagName === 'svg' || el.tagName === 'CANVAS') continue;
            const r = el.getBoundingClientRect();
            if (r.width * r.height > ANCHO * ALTO * 0.85) continue; // viñetas, flashes y luz a pantalla completa
            const c = getComputedStyle(el);
            const esSvg = Boolean(el.ownerSVGElement);
            if (!esSvg && !el.textContent.trim()) continue;
            if (esSvg && c.fill === 'none') continue; // trazos finos: vapor, ondas, líneas
            if (estadoDe(el).opacidad * Number(esSvg ? c.fillOpacity : 1) < 0.5) continue;
            tapados += 1;
            break;
          }
        }
      }
      if (total >= 8) rostros.push({ plano: planoDe(cara), id: cara.dataset.vcRostro, tapado: tapados / total });
    }
    for (const sombra of app.querySelectorAll('[data-vc-apoyo]')) {
      if (estadoDe(sombra.parentElement).opacidad < 0.6) continue;
      const b = sombra.getBoundingClientRect();
      const x = b.left + b.width / 2;
      const y = b.top + b.height / 2;
      if (!dentro(x, y)) continue;
      const conApoyo = document.elementsFromPoint(x, y).some((el) => el.closest('[data-vc-superficie]') && estadoDe(el).opacidad > 0.4);
      apoyos.push({ plano: planoDe(sombra), id: sombra.dataset.vcApoyo, conApoyo });
    }
  } finally {
    estilo.remove();
  }
  return { rotulos, rostros, apoyos, pisados };
}

/** Convierte las mediciones por cuadro en fallos y avisos. */
export function resumirMediciones(muestras, limites = {}) {
  const cfg = { ...DEFECTO, ...limites };
  const rot = new Map();
  const caras = new Map();
  const apo = new Map();
  const pis = new Map();
  for (const { beat, t, rotulos, rostros, apoyos, pisados = [] } of muestras) {
    for (const r of pisados) {
      if (r.parte <= cfg.pisadoMax) continue;
      const k = `${beat}|${r.plano}|${r.tipo}|${r.id}`;
      const a = pis.get(k) || { ...r, beat, t, n: 0 };
      a.n += 1;
      pis.set(k, a);
    }
    for (const r of rotulos) {
      const k = `${beat}|${r.plano}|${r.texto}`;
      const a = rot.get(k) || { beat, plano: r.plano, texto: r.texto, px: 0, blur: Infinity, cortes: 0, n: 0, ambiente: r.ambiente };
      a.px = Math.max(a.px, r.px);
      a.blur = Math.min(a.blur, r.blur);
      a.cortes += r.cortado ? 1 : 0;
      a.n += 1;
      rot.set(k, a);
    }
    for (const r of rostros) {
      const k = `${beat}|${r.plano}|${r.id}`;
      const a = caras.get(k) || { beat, plano: r.plano, peor: 0, t: 0 };
      if (r.tapado > a.peor) { a.peor = r.tapado; a.t = t; }
      caras.set(k, a);
    }
    for (const r of apoyos) {
      const k = `${beat}|${r.plano}|${r.id}`;
      const a = apo.get(k) || { beat, plano: r.plano, id: r.id, sin: 0, n: 0 };
      a.sin += r.conApoyo ? 0 : 1;
      a.n += 1;
      apo.set(k, a);
    }
  }
  const fallos = [];
  const avisos = [];
  // Sin nada que medir no hay aprobado: las escenas no llevan las marcas que esta revisión busca.
  if (muestras.length && !rot.size && !caras.size && !apo.size) {
    fallos.push('no se midió nada (0 rótulos, 0 rostros, 0 apoyos): marca las escenas con data-vc-plano, data-vc-rostro, data-vc-apoyo y data-vc-superficie');
  }
  const mayorPorPlano = new Map();
  for (const a of rot.values()) {
    if (a.ambiente) continue; // letreros de decorado (p. ej. el friso "ROMA")
    const donde = `${a.beat}/${a.plano} «${a.texto}»`;
    if (a.px < cfg.rotuloMinPx - 0.05) fallos.push(`${donde}: rótulo de ${a.px.toFixed(1)} px (mínimo ${cfg.rotuloMinPx})`);
    if (a.blur > cfg.desenfoqueMaxPx) fallos.push(`${donde}: rótulo desenfocado (${a.blur.toFixed(1)} px, máximo ${cfg.desenfoqueMaxPx})`);
    if (a.cortes / a.n > 0.5) fallos.push(`${donde}: rótulo cortado por el borde del cuadro`);
    const kp = `${a.beat}/${a.plano}`;
    mayorPorPlano.set(kp, Math.max(mayorPorPlano.get(kp) || 0, a.px));
  }
  for (const [donde, px] of mayorPorPlano) {
    if (px < cfg.rotuloPrincipalMinPx) avisos.push(`${donde}: el rótulo principal mide ${px.toFixed(0)} px (recomendado ${cfg.rotuloPrincipalMinPx})`);
  }
  for (const a of caras.values()) {
    if (a.peor > cfg.rostroTapadoMax) fallos.push(`${a.beat}/${a.plano}: rostro tapado al ${(a.peor * 100).toFixed(0)} % en ${a.t.toFixed(1)} s`);
  }
  for (const a of apo.values()) {
    if (a.sin / a.n > cfg.sinApoyoMax) fallos.push(`${a.beat}/${a.plano}: «${a.id}» flota sin superficie debajo`);
  }
  for (const a of pis.values()) {
    const texto = `${a.beat}/${a.plano}: el subtítulo pisa ${a.tipo} de «${a.id}» desde ${a.t.toFixed(1)} s`;
    if (!a.seguro) avisos.push(`${texto} (boca estimada: míralo)`);
    else if (a.n > 1) fallos.push(texto); // un solo cuadro es un cruce de paso
    else avisos.push(`${texto}, solo un instante`);
  }
  return { fallos, avisos, conteo: { rotulos: rot.size, rostros: caras.size, apoyos: apo.size, cuadros: muestras.length } };
}

export const limitesVisual = () => ({ ...DEFECTO, ...(cargarLimitesDuros()?.legibilidadVisual || {}) });

/** Escribe el informe del video entero a partir de lo medido en cada fotograma. */
export function informarVisual(r, muestras, cfg = limitesVisual()) {
  const { fallos, avisos, conteo } = resumirMediciones(muestras, cfg);
  const rep = { version: 'auditoria_visual/1', proyecto: r.id, hash: hashVisual(r), ok: fallos.length === 0, conteo, fallos, avisos };
  fs.writeFileSync(path.join(r.carpetaSalida, NOMBRE_INFORME), `${JSON.stringify(rep, null, 2)}\n`);
  return rep;
}

export async function auditarVisual(id, { tanda = null, entornoCompartido = null } = {}) {
  const cfg = limitesVisual();
  const r = resolverRutasProyecto(id, RAIZ);
  const tiempos = JSON.parse(fs.readFileSync(path.join(r.carpetaSalida, 'audio_tiempos.json'), 'utf8'));
  const fps = tiempos.fps || 30;
  const muestras = [];
  const esCompartido = Boolean(entornoCompartido?.url && entornoCompartido?.navegador);
  let servidor = null;
  let navegador = entornoCompartido?.navegador || null;
  let url = entornoCompartido?.url || null;
  try {
    if (!esCompartido) {
      const { createServer } = await import('vite');
      const { chromium } = await import('playwright-core');
      servidor = await createServer({ configFile: path.join(RAIZ, 'vite.config.mjs'), server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
      await servidor.listen();
      navegador = await abrirNavegador(chromium, { carpeta: r.carpetaProyecto });
      url = `http://127.0.0.1:${servidor.httpServer.address().port}/proyectos/${r.id}/index.html`;
    }
    const beats = tanda ? tiempos.beats.slice(tanda[0] - 1, tanda[1]) : tiempos.beats;
    const porBeat = await repartir(beats, () => abrirProyecto(navegador, { url, tiempos, omitirFrameInicial: true }), async (pagina, b) => {
      const medidas = [];
      for (let t = cfg.pasoSeg / 2; t < b.duracionSeg; t += cfg.pasoSeg) {
        await pagina.evaluate(([f, v]) => window.irAFrame(f, v), [Math.round((b.inicioSeg + t) * fps), fps]);
        medidas.push({ beat: b.id, t, ...(await pagina.evaluate(medirCuadro)) });
      }
      return medidas;
    }, undefined, { cerrarPaginas: esCompartido });
    muestras.push(...porBeat.flat());
  } finally {
    if (!esCompartido) {
      await navegador?.close();
      await servidor?.close();
    }
  }
  if (!tanda) return informarVisual(r, muestras, cfg);
  const { fallos, avisos, conteo } = resumirMediciones(muestras, cfg);
  return { version: 'auditoria_visual/1', proyecto: r.id, parcial: `beats ${tanda.join(' a ')}`, ok: fallos.length === 0, conteo, fallos, avisos };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const id = process.argv.find((a) => a.startsWith('--proyecto='))?.slice(11);
  if (!id) { console.error('Uso: node scripts/auditoria_visual.mjs --proyecto=<id>'); process.exit(1); }
  const pedido = process.argv.find((a) => a.startsWith('--beats='))?.slice(8);
  const m = pedido && /^(\d+)(?:\.\.(\d+))?$/.exec(pedido);
  if (pedido && !m) { console.error('Usa --beats=N o --beats=A..B'); process.exit(1); }
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, { sinAudio: true });
  const rep = await auditarVisual(id, { tanda: m ? [Number(m[1]), Number(m[2] || m[1])] : null });
  console.log(JSON.stringify(rep, null, 2));
  if (!rep.ok) process.exit(1);
}
