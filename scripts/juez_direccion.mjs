// =============================================================================
// Juez de dirección (escenas/2): mide lo que VE el espectador en cada palabra.
//
//   1. Lectura (universal): cuando la voz nombra algo (una acción sobre un actor o una
//      fila), eso está en cuadro y se lee (≥ 28 px y sin apagar) poco después.
//   2. Cifras (universal): la cifra que se dice aparece en pantalla; una cifra en cero no
//      se queda sola en cuadro; dinero y porcentajes mal mostrados son error.
//   3. Cámara (universal): el paneo y el zoom no pasan lo que el ojo puede seguir.
//   4. Storyboard (de cada video): cada fila aprobada de proyectos/<id>/storyboard.md
//      ocurre en su frase con las piezas que promete (columna "Piezas"), y se leen.
//
// El contexto lo pone el storyboard que aprobó el dueño, no reglas de estilo.
// Uso: npm run juez:direccion -- --proyecto=<id>        (0 tokens; Chromium local)
// =============================================================================
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { RAIZ_REPO as RAIZ, resolverRutasProyecto } from './nucleo_proyectos.mjs';
import { partituraDirector } from './esquema_laboratorio.mjs';
import { abrirNavegador } from './equipo_local.mjs';
import { abrirProyecto, repartir } from './paginas_paralelas.mjs';

const NOMBRE_INFORME = 'juez_direccion.json';
const CFG = {
  minPx: 28,
  opacidadMin: 0.6,
  paso: 0.1, // s entre muestras
  ventanaAccion: [0.2, 1.6], // s tras la palabra en que lo nombrado debe leerse
  areaMin: 0.02, // fracción del cuadro que debe ocupar un actor sin texto
  enCuadroMin: 0.6, // fracción de su caja que debe estar dentro del cuadro
  panMax: 1300, // px/s de pantalla
  zoomMax: 1.3, // log(escala)/s
  excesoMinSeg: 0.3, // tiempo sostenido sobre el límite para contar
  ceroMaxSeg: 1.5, // una cifra en cero sola en cuadro
  ventanaCifra: 2.0, // s tras decir una cifra para que aparezca
  piezaMinPx: 60, // lado mayor en pantalla de cada pieza que viaja (decidido por el dueño 2026-12-22)
};

export function aplicaJuezDireccion(id) {
  try {
    const r = resolverRutasProyecto(id, RAIZ);
    const e = JSON.parse(fs.readFileSync(path.join(r.carpetaProyecto, 'escenas.json'), 'utf8'));
    return e.version === 'escenas/2' && e.motor === 'laboratorio2d';
  } catch {
    return false;
  }
}

function hashJuez(r) {
  const h = crypto.createHash('sha256');
  const archivos = [
    path.join(r.carpetaProyecto, 'escenas.json'),
    path.join(r.carpetaProyecto, 'storyboard.md'),
    path.join(r.carpetaProyecto, 'utileria', 'anclasPalabras.js'),
    path.join(r.carpetaSalida, 'audio_tiempos.json'),
  ];
  const lib = path.join(RAIZ, 'libreria', 'laboratorio2d');
  for (const f of fs.readdirSync(lib).filter((n) => n.endsWith('.js')).sort()) archivos.push(path.join(lib, f));
  for (const a of archivos) if (fs.existsSync(a)) h.update(path.basename(a)).update(fs.readFileSync(a));
  return h.digest('hex');
}

/** Motivos de bloqueo para el render (lista vacía = aprobado). */
export function motivosJuezDireccion(id) {
  if (!aplicaJuezDireccion(id)) return [];
  const r = resolverRutasProyecto(id, RAIZ);
  const cmd = `npm run juez:direccion -- --proyecto=${r.id}`;
  let rep;
  try { rep = JSON.parse(fs.readFileSync(path.join(r.carpetaSalida, NOMBRE_INFORME), 'utf8')); }
  catch { return [`Falta el juez de dirección. Ejecuta: ${cmd}`]; }
  if (rep.hash !== hashJuez(r)) return [`Las escenas, el storyboard o la librería cambiaron después del juez de dirección. Ejecuta: ${cmd}`];
  return rep.ok ? [] : [`Juez de dirección en fallo (${rep.fallos.length}): ${rep.fallos.slice(0, 4).join(' | ')}. Ejecuta: ${cmd}`];
}

/* ------------------------------------------------------------------ medición en la página */

/** Se ejecuta en la página: cámara, actores, filas y textos visibles del cuadro actual. */
export function medirDireccion() {
  const W = 720;
  const H = 1280;
  const opacidad = (el) => {
    let o = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement || n.parentNode) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
      o *= Number(cs.opacity);
      if (n.id === 'laboratorio-director') break;
    }
    return o;
  };
  const dentro = (r) => {
    const ix = Math.max(0, Math.min(W, r.right) - Math.max(0, r.left));
    const iy = Math.max(0, Math.min(H, r.bottom) - Math.max(0, r.top));
    const a = Math.max(1, r.width * r.height);
    return { frac: (ix * iy) / a, area: (ix * iy) / (W * H) };
  };
  const textos = (raiz) => [...raiz.querySelectorAll('text')].map((t) => {
    const m = t.getScreenCTM();
    const fs = Number(t.getAttribute('font-size')) || 0;
    const px = m ? fs * Math.hypot(m.a, m.b) : 0;
    const r = t.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    return { txt: (t.textContent || '').trim(), fs, px, op: opacidad(t), enCuadro: cx >= 0 && cx <= W && cy >= 0 && cy <= H };
  }).filter((t) => t.txt);
  // ¿Pinta algo? Una forma sin relleno visible y sin borde visible es una guía invisible.
  const pinta = (n) => {
    if (n.tagName === 'image' || n.tagName === 'text') return true;
    const cs = getComputedStyle(n);
    const sinColor = (c) => !c || c === 'none' || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);
    const relleno = !sinColor(cs.fill) && Number(cs.fillOpacity) > 0.05;
    const borde = !sinColor(cs.stroke) && Number(cs.strokeOpacity) > 0.05 && parseFloat(cs.strokeWidth) > 0;
    return relleno || borde;
  };
  // Caja de lo VISIBLE: ignora tramas recortadas (rectángulos gigantes), piezas apagadas y guías.
  const cajaVisible = (el) => {
    let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
    for (const n of el.querySelectorAll('rect, circle, ellipse, path, polygon, line, text, image')) {
      if (n.closest('defs, clipPath')) continue;
      const q = n.getBoundingClientRect();
      if (!q.width && !q.height) continue;
      if (q.width * q.height > W * H * 1.5) continue;
      if (opacidad(n) < 0.05) continue;
      if (!pinta(n)) continue; // guías de maquetación sin relleno ni borde: no se ven
      x0 = Math.min(x0, q.left); y0 = Math.min(y0, q.top); x1 = Math.max(x1, q.right); y1 = Math.max(y1, q.bottom);
    }
    if (x0 === Infinity) return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
    return { left: x0, top: y0, right: x1, bottom: y1, width: x1 - x0, height: y1 - y0 };
  };
  const medir = (el) => {
    const op = opacidad(el);
    const r = cajaVisible(el);
    const d = dentro(r);
    // Piezas: hijos directos visibles y en cuadro; se guarda el lado mayor de la más grande.
    let piezaMax = 0;
    for (const h of el.children) {
      if (h.tagName !== 'g' || opacidad(h) < 0.6) continue;
      const q = cajaVisible(h);
      if (!q.width || dentro(q).frac < 0.6) continue;
      piezaMax = Math.max(piezaMax, Math.max(q.width, q.height));
    }
    return { op, frac: d.frac, area: d.area, textos: textos(el), piezaMax };
  };
  const out = { camara: null, objetivos: {}, visibles: [] };
  const cam = document.querySelector('[data-vc-camara]');
  if (cam) {
    const tr = cam.getAttribute('transform') || '';
    const nums = (tr.match(/-?\d+(\.\d+)?/g) || []).map(Number);
    // translate(cx cy) scale(s) translate(-x -y)
    if (nums.length >= 5) out.camara = { s: nums[2], x: -nums[3], y: -nums[4] };
  }
  for (const a of document.querySelectorAll('[data-vc-actor]')) {
    const nombre = a.getAttribute('data-vc-actor');
    out.objetivos[nombre] = medir(a);
    for (const f of a.querySelectorAll('[data-vc-fila]')) out.objetivos[`${nombre}.${f.getAttribute('data-vc-fila')}`] = medir(f);
  }
  const subt = document.querySelector('[data-vc-subtitulos]');
  const raiz = document.getElementById('laboratorio-director') || document.body;
  for (const t of raiz.querySelectorAll('text')) {
    if (subt && subt.contains(t)) continue;
    const m = t.getScreenCTM();
    const px = m ? (Number(t.getAttribute('font-size')) || 0) * Math.hypot(m.a, m.b) : 0;
    const r = t.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const txt = (t.textContent || '').trim();
    if (txt && px >= 28 && opacidad(t) >= 0.6 && cx >= 0 && cx <= W && cy >= 0 && cy <= H) out.visibles.push(txt);
  }
  return out;
}

/* ------------------------------------------------------------------ cifras habladas */

const UNIDADES = {
  cero: 0, uno: 1, un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
  diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18,
  diecinueve: 19, veinte: 20, veintiuno: 21, veintiun: 21, veintidos: 22, veintitres: 23, veinticuatro: 24,
  veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29,
};
const DECENAS = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
const CENTENAS = {
  cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400,
  cuatrocientas: 400, quinientos: 500, quinientas: 500, seiscientos: 600, seiscientas: 600, setecientos: 700,
  setecientas: 700, ochocientos: 800, ochocientas: 800, novecientos: 900, novecientas: 900,
};
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%$.,]/g, '');
const limpio = (s) => norm(s).replace(/[.,]+$/, '');

/** Encuentra cifras dichas en una lista de palabras {txt, t0, t1}. */
export function cifrasHabladas(palabras) {
  const out = [];
  let i = 0;
  while (i < palabras.length) {
    const w = limpio(palabras[i].txt);
    const esNum = (x) => x in UNIDADES || x in DECENAS || x in CENTENAS || x === 'mil' || /^\d+([.,]\d+)?$/.test(x);
    const sueltoCiento = w === 'ciento' && limpio(palabras[i - 1]?.txt) === 'por';
    if (sueltoCiento || !esNum(w) || ((w === 'un' || w === 'una' || w === 'uno') && !esNum(limpio(palabras[i + 1]?.txt)))) {
      i += 1;
      continue;
    }
    let total = 0;
    let parcial = 0;
    let j = i;
    let decimal = 0;
    for (; j < palabras.length; j += 1) {
      const x = limpio(palabras[j].txt);
      if (/^\d+([.,]\d+)?$/.test(x)) parcial += Number(x.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
      else if (x in UNIDADES) parcial += UNIDADES[x];
      else if (x in DECENAS) parcial += DECENAS[x];
      else if (x in CENTENAS) parcial += CENTENAS[x];
      else if (x === 'mil') { total += (parcial || 1) * 1000; parcial = 0; }
      else if (x === 'y' && limpio(palabras[j + 1]?.txt) === 'medio') { decimal = 0.5; j += 2; break; }
      else if (x === 'y' && esNum(limpio(palabras[j + 1]?.txt))) continue;
      else break;
      if (/[.,]$/.test(norm(palabras[j].txt)) && !/\d/.test(palabras[j].txt)) { j += 1; break; }
    }
    const valor = total + parcial + decimal;
    const siguientes = palabras.slice(j, j + 3).map((p) => limpio(p.txt)).join(' ');
    const anterior = limpio(palabras[i - 1]?.txt);
    const porcentaje = /^(por ciento|porciento|%)/.test(siguientes) || /^por ciento/.test(siguientes);
    const dinero = /^(de )?(dolares|dolar|pesos|euros|soles)/.test(siguientes) || anterior === '$';
    out.push({ valor, t0: palabras[i].t0, t1: palabras[Math.max(i, j - 1)].t1 ?? palabras[Math.max(i, j - 1)].t0, dicho: palabras.slice(i, j).map((p) => p.txt).join(' '), porcentaje, dinero });
    i = Math.max(j + (porcentaje && !siguientes.startsWith('%') ? 2 : 0), i + 1);
  }
  return out;
}

function variantesCifra(v) {
  if (Number.isInteger(v)) {
    const miles = String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return [miles, miles.replace(/\./g, ','), String(v)];
  }
  return [String(v).replace('.', ','), String(v)];
}

/* ------------------------------------------------------------------ storyboard */

/** Lee la tabla del storyboard: [{beat, frase, piezas:[...] }]. */
export function leerStoryboard(md) {
  const filas = [];
  let cab = null;
  for (const linea of md.split('\n')) {
    if (!linea.trim().startsWith('|')) { cab = linea.trim() ? cab : cab; continue; }
    const celdas = linea.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (celdas.every((c) => /^:?-+:?$/.test(c))) continue;
    if (!cab) { cab = celdas.map((c) => norm(c)); continue; }
    const iBeat = cab.findIndex((c) => c.startsWith('beat'));
    const iFrase = cab.findIndex((c) => c.startsWith('frase'));
    const iPiezas = cab.findIndex((c) => c.startsWith('piezas'));
    if (iFrase < 0) continue;
    const nBeat = Number((celdas[iBeat] || '').match(/\d+/)?.[0]);
    filas.push({
      beat: Number.isFinite(nBeat) ? `beat_${String(nBeat).padStart(2, '0')}` : null,
      frase: (celdas[iFrase] || '').replace(/^["“«]|["”»]$/g, '').trim(),
      piezas: iPiezas >= 0 ? [...(celdas[iPiezas] || '').matchAll(/`([a-z0-9_.]+)`/g)].map((m) => m[1]) : null,
    });
  }
  return filas;
}

/** Tramo de tiempo global de una frase dentro de su beat (tolera "…" y cortes). */
function tramoFrase(frase, palabrasBeat, inicioBeat) {
  const toks = frase.split(/…|\.\.\./).map((p) => p.split(/\s+/).map(limpio).filter(Boolean));
  const primeros = toks.find((x) => x.length) || [];
  const ultimos = [...toks].reverse().find((x) => x.length) || [];
  const ws = palabrasBeat.map((p) => limpio(p.txt));
  const buscar = (seq, desde = 0) => {
    for (let i = desde; i < ws.length; i += 1) {
      let k = 0;
      while (k < seq.length && ws[i + k] === seq[k]) k += 1;
      if (k === seq.length || (k >= 2 && k === Math.min(seq.length, ws.length - i))) return i;
    }
    return -1;
  };
  const a = buscar(primeros.slice(0, 3));
  if (a < 0) return null;
  const fin = ultimos.slice(-3);
  const b0 = buscar(fin, a);
  const b = b0 < 0 ? Math.min(ws.length - 1, a + primeros.length - 1) : b0 + fin.length - 1;
  const p0 = palabrasBeat[a];
  const p1 = palabrasBeat[b];
  return { t0: inicioBeat + Number(p0.t0), t1: inicioBeat + Number(p1.t1 ?? p1.t0) + 0.3 };
}

/* ------------------------------------------------------------------ análisis */

function legible(muestras, clave, t0, t1, modo) {
  // modo 'fila': todos sus textos deben leerse; 'actor': su texto principal (el mayor).
  const dentroV = muestras.filter((m) => m.t >= t0 && m.t <= t1);
  let visto = false;
  const mejores = new Map();
  let principal = null;
  for (const m of dentroV) {
    const o = m.objetivos[clave];
    if (!o) continue;
    if (o.op >= CFG.opacidadMin && o.frac >= CFG.enCuadroMin && (o.textos.length || o.area >= CFG.areaMin)) visto = true;
    for (const t of o.textos) {
      const ef = t.op >= CFG.opacidadMin && t.enCuadro ? t.px : 0;
      mejores.set(t.txt, Math.max(mejores.get(t.txt) || 0, ef));
      // Texto principal: el mayor entre los que de verdad se muestran (no filas ocultas).
      if (t.op >= CFG.opacidadMin && (!principal || t.fs > principal.fs)) principal = t;
    }
  }
  // Lo que viaja se juzga pieza por pieza: basta con que cada pieza en vuelo sea reconocible.
  if (modo === 'viaje') {
    const mayor = Math.max(0, ...dentroV.map((m) => { const o = m.objetivos[clave]; return o && o.op >= CFG.opacidadMin ? o.piezaMax || 0 : 0; }));
    if (mayor >= CFG.piezaMinPx) return { ok: true };
    if (mayor > 0) return { ok: false, codigo: 'pieza_chica', motivo: `lo que viaja se ve muy pequeño (${mayor.toFixed(0)} px; mínimo ${CFG.piezaMinPx})` };
  }
  if (!visto) return { ok: false, codigo: 'fuera_de_cuadro', motivo: 'no está en cuadro (o está apagado) cuando se nombra' };
  // Un objeto ilustrado se reconoce por su forma: basta con que se vea grande y entero.
  if (modo === 'objeto') {
    const grande = dentroV.some((m) => { const o = m.objetivos[clave]; return o && o.op >= CFG.opacidadMin && o.frac >= CFG.enCuadroMin && o.area >= CFG.areaMin; });
    return grande ? { ok: true } : { ok: false, codigo: 'objeto_chico', motivo: `se ve muy pequeño (menos del ${(CFG.areaMin * 100).toFixed(0)} % del cuadro)` };
  }
  if (!mejores.size) return { ok: true };
  if (modo !== 'fila' && !principal) return { ok: false, codigo: 'texto_apagado', motivo: 'sus textos están apagados cuando se nombra' };
  const revisar = modo === 'fila' ? [...mejores.keys()] : [principal.txt];
  const malos = revisar.filter((k) => (mejores.get(k) || 0) < CFG.minPx);
  if (!malos.length) return { ok: true };
  return { ok: false, codigo: 'texto_chico', motivo: `no se lee: ${malos.slice(0, 3).map((k) => `«${k}» ${(mejores.get(k) || 0).toFixed(0)} px`).join(', ')}` };
}

export function analizar({ muestras, escenas, anclas, storyboardMd }) {
  const modoDe = (obj) => (obj.includes('.') ? 'fila' : escenas.actores?.[obj]?.tipo === 'objeto' ? 'objeto' : 'actor');
  const fallos = [];
  const avisos = [];
  const registro = []; // {codigo, severidad, mensaje}: lo que aprende el sistema (ver CODIGOS_JUEZ)
  const F = (codigo, msg) => { fallos.push(msg); registro.push({ codigo, severidad: 'fallo', mensaje: msg }); };
  const A = (codigo, msg) => { avisos.push(msg); registro.push({ codigo, severidad: 'aviso', mensaje: msg }); };
  const { filas: acciones } = partituraDirector(escenas, anclas);

  // 1. Lectura: lo nombrado se ve y se lee.
  const vistos = new Set();
  for (const a of acciones) {
    if (a.hacer === 'salir') continue;
    const objetivos = [];
    if (a.hacer === 'transformar') objetivos.push(a.a);
    // En `aparecer`, `fila` es la fila del actor de `sobre` donde se coloca: se juzga al actor que entra.
    else objetivos.push(a.fila && a.hacer !== 'aparecer' ? `${a.actor}.${a.fila}` : a.actor);
    if ((a.hacer === 'viajar' || a.hacer === 'conectar') && a.a) objetivos.push(a.a);
    for (const obj of objetivos) {
      const k = `${obj}@${a.t.toFixed(1)}`;
      if (vistos.has(k)) continue;
      vistos.add(k);
      const modo = a.hacer === 'viajar' && obj === a.actor ? 'viaje' : modoDe(obj);
      const r = legible(muestras, obj, a.t + CFG.ventanaAccion[0], a.t + CFG.ventanaAccion[1], modo);
      if (!r.ok) F(`lectura_${r.codigo}`, `${a.beat} «${a.en}» (${a.t.toFixed(1)} s) ${a.hacer} ${obj}: ${r.motivo}`);
    }
  }

  // 2. Cifras: lo que se dice aparece; ceros solos.
  let inicio = 0;
  for (const b of escenas.beats || []) {
    const ab = anclas?.[b.id];
    if (!ab) continue;
    for (const c of cifrasHabladas(ab.palabras || [])) {
      if (!c.porcentaje && c.valor < 10) continue;
      const t0 = inicio + Number(c.t0);
      const vars = variantesCifra(c.valor);
      const aparece = muestras.some((m) => m.t >= t0 - 0.5 && m.t <= t0 + CFG.ventanaCifra && m.visibles.some((v) => vars.some((x) => v.includes(x))));
      if (!aparece) {
        const msg = `${b.id} «${c.dicho}» (${t0.toFixed(1)} s): se dice ${vars[0]}${c.porcentaje ? ' %' : ''} y no aparece en pantalla en ${CFG.ventanaCifra} s`;
        if (c.dinero || c.porcentaje) F('cifra_ausente', msg);
        else A('cifra_ausente', msg);
      }
    }
    inicio += Number(ab.duracion) || 0;
  }
  let tCero = null;
  for (const m of muestras) {
    const hayCero = m.visibles.some((v) => /^[$]?0([.,]0+)?$/.test(v.replace(/\s/g, '')));
    if (hayCero && tCero === null) tCero = m.t;
    if ((!hayCero || m === muestras[muestras.length - 1]) && tCero !== null) {
      if (m.t - tCero > CFG.ceroMaxSeg) A('cero_solo', `${tCero.toFixed(1)}–${m.t.toFixed(1)} s: una cifra en 0 queda ${(m.t - tCero).toFixed(1)} s en pantalla (¿se entiende que es cero?)`);
      tCero = null;
    }
  }

  // 3. Cámara: velocidad legible.
  let exceso = null;
  for (let i = 1; i < muestras.length; i += 1) {
    const a = muestras[i - 1].camara;
    const b = muestras[i].camara;
    if (!a || !b) continue;
    const dt = muestras[i].t - muestras[i - 1].t;
    const pan = (Math.hypot(b.x - a.x, b.y - a.y) * Math.sqrt(a.s * b.s)) / dt;
    const zoom = Math.abs(Math.log(b.s / a.s)) / dt;
    const malo = pan > CFG.panMax || zoom > CFG.zoomMax;
    if (malo && !exceso) exceso = { t0: muestras[i - 1].t, pan, zoom };
    if (malo) { exceso.pan = Math.max(exceso.pan, pan); exceso.zoom = Math.max(exceso.zoom, zoom); }
    if (!malo && exceso) {
      if (muestras[i].t - exceso.t0 >= CFG.excesoMinSeg) F('camara_rapida', `${exceso.t0.toFixed(1)}–${muestras[i].t.toFixed(1)} s: cámara demasiado rápida (paneo ${exceso.pan.toFixed(0)} px/s, zoom ${exceso.zoom.toFixed(2)}/s; máximo ${CFG.panMax} y ${CFG.zoomMax})`);
      exceso = null;
    }
  }

  // 4. Storyboard: el contrato aprobado de ESTE video.
  const storyboard = { filas: 0, verificadas: 0 };
  if (!storyboardMd) A('storyboard_falta', 'No hay storyboard.md aprobado: no se puede verificar que el video cuente lo acordado.');
  else {
    const filasSb = leerStoryboard(storyboardMd);
    storyboard.filas = filasSb.length;
    const inicios = {};
    let ac = 0;
    for (const b of escenas.beats || []) { inicios[b.id] = ac; ac += Number(anclas?.[b.id]?.duracion) || 0; }
    if (filasSb.some((f) => f.piezas === null)) A('storyboard_sin_piezas', 'storyboard.md no tiene columna "Piezas": solo se verifica que cada frase tenga acción.');
    for (const f of filasSb) {
      const ab = anclas?.[f.beat];
      const tramo = ab ? tramoFrase(f.frase, ab.palabras || [], inicios[f.beat]) : null;
      if (!tramo) { A('storyboard_frase_no_encontrada', `storyboard ${f.beat || '?'} «${f.frase.slice(0, 40)}»: no encuentro esa frase en la voz.`); continue; }
      const enTramo = acciones.filter((a) => a.t >= tramo.t0 - 0.3 && a.t <= tramo.t1 + 0.3);
      if (!enTramo.length) { F('storyboard_sin_accion', `storyboard ${f.beat} «${f.frase.slice(0, 40)}»: no pasa nada mientras se dice.`); continue; }
      let ok = true;
      for (const pz of f.piezas || []) {
        const [actor, fila] = pz.split('.');
        const actua = enTramo.some((a) => (a.actor === actor || a.a === actor) && (!fila || a.fila === fila));
        if (!actua) { ok = false; F('storyboard_pieza_no_actua', `storyboard ${f.beat} «${f.frase.slice(0, 40)}»: prometió \`${pz}\` y no actúa en esa frase.`); continue; }
        const r = legible(muestras, pz, tramo.t0, tramo.t1 + 1.2, modoDe(pz));
        if (!r.ok) { ok = false; F(`storyboard_pieza_${r.codigo}`, `storyboard ${f.beat} «${f.frase.slice(0, 40)}»: \`${pz}\` ${r.motivo}.`); }
      }
      if (ok) storyboard.verificadas += 1;
    }
  }
  return { fallos, avisos, registro, storyboard, acciones: acciones.length };
}

/* ------------------------------------------------------------------ ejecución */

export async function juzgarDireccion(id, { entornoCompartido = null } = {}) {
  const r = resolverRutasProyecto(id, RAIZ);
  const tiempos = JSON.parse(fs.readFileSync(path.join(r.carpetaSalida, 'audio_tiempos.json'), 'utf8'));
  const escenas = JSON.parse(fs.readFileSync(path.join(r.carpetaProyecto, 'escenas.json'), 'utf8'));
  const { ANCLAS } = await import(pathToFileURL(path.join(r.carpetaProyecto, 'utileria', 'anclasPalabras.js')).href);
  const rutaSb = path.join(r.carpetaProyecto, 'storyboard.md');
  const storyboardMd = fs.existsSync(rutaSb) ? fs.readFileSync(rutaSb, 'utf8') : null;
  const fps = tiempos.fps || 30;
  const total = tiempos.beats.reduce((m, b) => Math.max(m, b.inicioSeg + b.duracionSeg), 0);

  // Agrupar instantes t = 0.05, 0.15, ... por beat en orden cronológico ascendente para repartir entre páginas.
  const beatsOrdenados = [...tiempos.beats].sort((a, b) => a.inicioSeg - b.inicioSeg);
  const grupos = [];
  let idxBeat = 0;
  for (let t = 0.05; t < total; t += CFG.paso) {
    while (idxBeat + 1 < beatsOrdenados.length && t >= beatsOrdenados[idxBeat + 1].inicioSeg) {
      idxBeat += 1;
    }
    if (!grupos.length || grupos[grupos.length - 1].idxBeat !== idxBeat) {
      grupos.push({ idxBeat, tiempos: [] });
    }
    grupos[grupos.length - 1].tiempos.push(t);
  }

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
    const porGrupo = await repartir(
      grupos,
      () => abrirProyecto(navegador, { url, tiempos, omitirFrameInicial: true }),
      async (pagina, grupo) => {
        const parcial = [];
        for (const t of grupo.tiempos) {
          await pagina.evaluate(([f, v]) => window.irAFrame(f, v), [Math.round(t * fps), fps]);
          parcial.push({ t, ...(await pagina.evaluate(medirDireccion)) });
        }
        return parcial;
      },
      undefined,
      { cerrarPaginas: esCompartido }
    );
    muestras.push(...porGrupo.flat());
  } finally {
    if (!esCompartido) {
      await navegador?.close();
      await servidor?.close();
    }
  }
  const { fallos, avisos, registro, storyboard, acciones } = analizar({ muestras, escenas, anclas: ANCLAS, storyboardMd });
  const rep = { version: 'juez_direccion/1', proyecto: r.id, hash: hashJuez(r), ok: fallos.length === 0, acciones, storyboard, fallos, avisos, registro };
  fs.writeFileSync(path.join(r.carpetaSalida, NOMBRE_INFORME), `${JSON.stringify(rep, null, 2)}\n`);
  return rep;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const id = process.argv.find((a) => a.startsWith('--proyecto='))?.slice(11);
  if (!id) { console.error('Uso: npm run juez:direccion -- --proyecto=<id>'); process.exit(1); }
  if (!aplicaJuezDireccion(id)) { console.error('[juez] Solo aplica a escenas/2 (laboratorio2d).'); process.exit(1); }
  await (await import('./en_colab.mjs')).pasarAColab(import.meta.url, { sinAudio: true });
  const rep = await juzgarDireccion(id);
  console.log(`[juez] ${rep.proyecto}: ${rep.ok ? 'APROBADO' : 'FALLO'} · ${rep.acciones} acciones · storyboard ${rep.storyboard.verificadas}/${rep.storyboard.filas} filas verificadas · ${rep.fallos.length} fallo(s) · ${rep.avisos.length} aviso(s)`);
  for (const f of rep.fallos) console.log(`  ✗ ${f}`);
  for (const a of rep.avisos) console.log(`  ⚠ ${a}`);
  if (!rep.ok) process.exit(1);
}
