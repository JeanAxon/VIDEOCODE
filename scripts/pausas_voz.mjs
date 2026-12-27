// Pausas con intención: quien escribe el guion las marca en el texto y aquí se vuelven silencio exacto, sin repetir la voz.
//   [pausa]         corta: que se entienda lo dicho
//   [pausa larga]   antes de la sorpresa, o después de la revelación o del chiste
//   [seguido]       sin respirar: prisa, lista, discusión
// Van justo después de una palabra. En guion.json quedan como beat.pausas = [{ tras: <palabras antes>, tipo }], con el texto limpio.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

/** Segundos de silencio real: dentro de una frase cualquier hueco se nota; tras un punto la voz ya calla cerca de medio segundo. */
export const SILENCIO = { pausa: { dentro: 0.35, punto: 0.7 }, larga: { dentro: 0.65, punto: 1 }, seguido: { dentro: 0.05, punto: 0.12 } };
const TIPOS = { pausa: 'pausa', 'pausa corta': 'pausa', 'pausa larga': 'larga', seguido: 'seguido' };
const palabras = (t) => String(t || '').trim().split(/\s+/).filter(Boolean);
const terminaFrase = (p) => /[.!?…]["»”)]*$/.test(p || '');

/** Quita las señas del texto y dice detrás de qué palabra va cada una. */
export function leerPausas(texto) {
  const pausas = []; let limpio = '';
  for (const trozo of String(texto || '').split(/(\[[^\]]*\])/)) {
    const tipo = /^\[/.test(trozo) ? TIPOS[trozo.slice(1, -1).toLowerCase().replace(/\s+/g, ' ').trim()] : null;
    if (!tipo) { limpio += trozo; continue; }
    const tras = palabras(limpio).length;
    if (tras && pausas.at(-1)?.tras !== tras) pausas.push({ tras, tipo });
    limpio += ' ';
  }
  limpio = limpio.replace(/\s+/g, ' ').replace(/ ([.,;:!?…])/g, '$1').trim();
  return pausas.length ? { texto: limpio, pausas } : { texto: String(texto || '').trim() };
}

/** Lo que se le da a la voz: una coma donde hay pausa a mitad de frase, para que la entone y calle de verdad. */
export function textoParaVoz({ texto = '', pausas = [] }) {
  const w = palabras(texto), comas = new Set(pausas.filter((p) => p.tipo !== 'seguido' && p.tras < w.length && /[\p{L}\p{N}]$/u.test(w[p.tras - 1])).map((p) => p.tras - 1));
  return comas.size ? w.map((x, i) => (comas.has(i) ? `${x},` : x)).join(' ') : String(texto).trim();
}

/** Consejos para quien escribe. No bloquean. */
export function avisosPausas(beats = []) {
  const todas = beats.flatMap((b, i) => (b.pausas || []).map((p) => ({ ...p, i, id: b.id, w: palabras(b.texto) }))), largas = todas.filter((p) => p.tipo === 'larga'), avisos = [];
  const total = beats.reduce((n, b) => n + palabras(b.texto).length, 0), tope = Math.max(2, Math.round(total / 60));
  if (beats.length >= 5 && !largas.length) avisos.push('Ninguna [pausa larga]: todas las pausas sonarán iguales. Marca la revelación más fuerte.');
  if (largas.length > tope) avisos.push(`${largas.length} pausas largas; con más de ${tope} dejan de sorprender y la gente se va.`);
  for (const p of todas) {
    const donde = `${p.id}, tras «${p.w[p.tras - 1]}»`;
    if (p.i === 0 && p.tipo === 'larga') avisos.push(`${donde}: una pausa larga en el arranque invita a irse.`);
    if (p.tipo !== 'seguido' && p.tras < p.w.length && !terminaFrase(p.w[p.tras - 1]) && p.w.length - p.tras < 2 && p.tras < 3) avisos.push(`${donde}: la frase queda partida en dos trozos muy cortos.`);
    if (p.tipo !== 'seguido' && /^(el|la|los|las|un|una|de|del|al|a|en|con|por|y|o|que|se|lo|le|me|te|su|tu|mi)$/i.test(p.w[p.tras - 1])) avisos.push(`${donde}: esa palabra va pegada a la siguiente. Pon la pausa antes de ella.`);
  }
  return avisos;
}

/* ------------------------------------------------------------------ sonido */

export function leerWav(ruta) {
  const b = fs.readFileSync(ruta); let o = 12, canales = 1, sr = 24000, bits = 16;
  while (o + 8 <= b.length) {
    const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4);
    if (id === 'fmt ') { canales = b.readUInt16LE(o + 10); sr = b.readUInt32LE(o + 12); bits = b.readUInt16LE(o + 22); }
    if (id === 'data') {
      if (bits !== 16) throw new Error(`[pausas] ${path.basename(ruta)} no es de 16 bits.`);
      const largo = Math.floor(Math.min(n, b.length - o - 8) / (2 * canales)) * canales, x = new Int16Array(largo);
      for (let i = 0; i < largo; i += 1) x[i] = b.readInt16LE(o + 8 + i * 2);
      return { x, canales, sr, seg: largo / canales / sr };
    }
    o += 8 + n + (n % 2);
  }
  throw new Error(`[pausas] ${path.basename(ruta)} no tiene sonido.`);
}
function escribirWav(ruta, { x, canales, sr }) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(canales, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * canales * 2, 28); b.writeUInt16LE(canales * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i += 1) b.writeInt16LE(x[i], 44 + i * 2);
  fs.writeFileSync(ruta, b);
}

const PASO = 0.005;
/** Volumen cada 5 ms y el nivel por debajo del cual se considera silencio. */
function volumen({ x, canales, sr }) {
  const h = Math.round(sr * PASO) * canales, v = new Float32Array(Math.floor(x.length / h));
  for (let k = 0; k < v.length; k += 1) { let e = 0; for (let i = k * h; i < (k + 1) * h; i += 1) e += x[i] * x[i]; v[k] = Math.sqrt(e / h); }
  return { v, corte: Float32Array.from(v).sort()[Math.floor(v.length * 0.95)] * 0.04 };
}
/** El silencio más largo que empieza o sigue en esa ventana. null si la voz lo dijo de corrido: cortar ahí parte una palabra. */
function hueco({ v, corte }, desde, hasta) {
  const a = Math.max(0, Math.floor(desde / PASO)), z = Math.min(v.length, Math.ceil(hasta / PASO)); let mejor = null;
  for (let k = a; k < z; k += 1) {
    if (v[k] >= corte) continue;
    let i = k, j = k; while (i > a && v[i - 1] < corte) i -= 1; while (j < v.length - 1 && v[j + 1] < corte) j += 1;
    if (!mejor || j - i > mejor[1] - mejor[0]) mejor = [i, j];
    k = j;
  }
  return mejor && mejor[1] - mejor[0] >= 8 ? [mejor[0] * PASO, (mejor[1] + 1) * PASO] : null;
}
/** Cambia tramos [desde, hasta) por `seg` de silencio, con bordes suaves. */
function cambiar({ x, canales, sr }, cambios) {
  const trozos = []; let desde = 0;
  const f = (t) => Math.max(0, Math.min(x.length / canales, Math.round(t * sr)));
  const trozo = (a, z, entra, sale) => {
    const t = x.slice(a * canales, z * canales), n = z - a, b = Math.min(Math.round(sr * 0.008), n >> 1);
    for (let i = 0; i < b; i += 1) for (let c = 0; c < canales; c += 1) { if (entra) t[i * canales + c] *= i / b; if (sale) t[(n - 1 - i) * canales + c] *= i / b; }
    trozos.push(t);
  };
  for (const c of cambios) { trozo(desde, f(c.desde), desde > 0, true); trozos.push(new Int16Array(Math.round(c.seg * sr) * canales)); desde = f(c.hasta); }
  trozo(desde, x.length / canales, desde > 0, false);
  const y = new Int16Array(trozos.reduce((n, t) => n + t.length, 0)); let o = 0;
  for (const t of trozos) { y.set(t, o); o += t.length; }
  return { x: y, canales, sr };
}

/** Vuelve a los tiempos de la voz original. Dice si había pausas puestas. */
export function quitarPausas(tiempos) {
  let habia = false;
  for (const b of tiempos.beats || []) if (b.sinPausas) { Object.assign(b, b.sinPausas); delete b.sinPausas; delete b.suspenso; habia = true; }
  return habia;
}

/**
 * Pone las pausas del guion en la voz ya hecha: escribe una copia de cada parte que cambia y rehace todos los tiempos.
 * `tiempos` (tras quitarPausas) y `anclas` llegan con la voz original y salen con la nueva: repetirla da lo mismo.
 */
export function aplicarPausas({ guion, tiempos, anclas, raiz, habia = false, fps = tiempos.fps || 30 }) {
  const marcas = new Map((guion.beats || []).map((b) => [b.id, b.pausas || []])), beats = tiempos.beats, hechas = [];
  if (!habia && ![...marcas.values()].some((m) => m.length)) return hechas;
  const voces = beats.map((b) => { if (!b.archivoVoz) return null; const w = leerWav(path.join(raiz, b.archivoVoz)), n = volumen(w); const oye = [...n.v.keys()].filter((k) => n.v[k] >= n.corte); return { w, n, ini: (oye[0] ?? 0) * PASO, fin: ((oye.at(-1) ?? 0) + 1) * PASO }; });
  const original = beats.map((b) => ({ archivoVoz: b.archivoVoz, duracionVozSeg: b.duracionVozSeg, pausaPreSeg: b.pausaPreSeg, pausaPostSeg: b.pausaPostSeg })), cambios = beats.map(() => []);
  beats.forEach((b, i) => {
    const voz = voces[i], a = anclas[b.id]?.palabras || [], pre = Number(b.pausaPreSeg) || 0;
    if (!voz) return;
    for (const { tras, tipo } of marcas.get(b.id) || []) {
      const p = a[tras - 1], q = a[tras];
      if (!p) continue;
      if (!q) { // al final de la parte: manda el silencio total hasta la voz siguiente
        const seg = SILENCIO[tipo].punto, sig = beats[i + 1], vs = voces[i + 1], cola = 0.03;
        if (voz.w.seg - voz.fin > cola + 0.02) cambios[i].push({ desde: voz.fin + cola, hasta: voz.w.seg, seg: 0 });
        const resto = Math.min(cola, voz.w.seg - voz.fin); let cabeza = vs?.ini || 0;
        if (sig) sig.pausaPreSeg = 0;
        if (vs && cabeza > seg - resto) { const quita = cabeza - Math.max(0.02, seg - resto); cambios[i + 1].unshift({ desde: 0, hasta: quita, seg: 0 }); cabeza -= quita; }
        b.pausaPostSeg = Number(Math.max(0, seg - resto - cabeza).toFixed(3));
        hechas.push({ id: b.id, tras: p.txt, tipo, seg });
        continue;
      }
      const punto = terminaFrase(p.txt), seg = SILENCIO[tipo][punto ? 'punto' : 'dentro'];
      // Whisper cierra las palabras hasta 0,3 s antes de tiempo: a mitad de frase se busca de ahí en adelante.
      const h0 = punto ? hueco(voz.n, (p.t0 + p.t1) / 2 - pre, (q.t0 + q.t1) / 2 - pre) : hueco(voz.n, p.t1 - pre - 0.03, Math.max(q.t0, p.t1 + 0.2) - pre + 0.05);
      if (!h0) { if (tipo !== 'seguido') hechas.push({ id: b.id, tras: p.txt, tipo, seg: 0, deCorrido: true }); continue; }
      const [d, h] = h0;
      if (tipo !== 'seguido' && h - d >= seg) { hechas.push({ id: b.id, tras: p.txt, tipo, seg: h - d }); continue; } // ya respiraba lo suficiente
      if (tipo === 'seguido' && h - d <= seg) continue;
      const margen = Math.min(0.02, (h - d) / 3); // deja morir la palabra
      cambios[i].push({ desde: d + margen, hasta: h - margen, seg: Math.max(0, seg - 2 * margen), tras, suspenso: !punto && tipo !== 'seguido' });
      hechas.push({ id: b.id, tras: p.txt, tipo, seg });
    }
  });
  let cuadro = 0;
  beats.forEach((b, i) => {
    const voz = voces[i], c = cambios[i].sort((x, y) => x.desde - y.desde), antes = original[i], preAntes = Number(antes.pausaPreSeg) || 0, pre = Number(b.pausaPreSeg) || 0;
    /** Segundo de la voz original → segundo de la nueva. */
    const mover = (t, fin) => { let s = t; for (const x of c) { if (t >= x.hasta - 1e-6) s += x.seg - (x.hasta - x.desde); else if (t > x.desde) s += (fin ? x.desde - t : x.desde + x.seg - t); } return s; };
    if (c.length) {
      const nueva = cambiar(voz.w, c), clave = crypto.createHash('sha1').update(JSON.stringify([c, voz.w.x.length])).digest('hex').slice(0, 8);
      const rel = path.join(path.dirname(antes.archivoVoz), `${b.id}__pausas_${clave}.wav`);
      for (const f of fs.readdirSync(path.join(raiz, path.dirname(rel)))) if (f.startsWith(`${b.id}__pausas_`)) fs.rmSync(path.join(raiz, path.dirname(rel), f));
      escribirWav(path.join(raiz, rel), nueva);
      b.archivoVoz = rel.split(path.sep).join('/'); b.duracionVozSeg = Number((nueva.x.length / nueva.canales / nueva.sr).toFixed(6));
      const susp = c.filter((x) => x.suspenso).map((x) => { const d = c.filter((y) => y.hasta <= x.desde).reduce((s, y) => s + y.seg - (y.hasta - y.desde), x.desde); return [d + pre, d + pre + x.seg].map((t) => Number(t.toFixed(3))); });
      if (susp.length) b.suspenso = susp;
    }
    if (c.length || b.pausaPostSeg !== antes.pausaPostSeg || pre !== preAntes) b.sinPausas = antes;
    const a = anclas[b.id];
    if (a) {
      const t3 = (t) => Number(t.toFixed(3));
      a.palabras.forEach((p, k) => { // cada palabra queda del lado de la pausa que le toca, aunque su marca sea imprecisa
        const lado = (t) => c.reduce((u, y) => (!y.tras ? u : k < y.tras ? Math.min(u, y.desde) : Math.max(u, y.hasta)), t);
        const ini = mover(lado(p.t0 - preAntes), false) + pre, fin = mover(lado(p.t1 - preAntes), true) + pre; p.t0 = t3(Math.max(0, ini)); p.t1 = t3(Math.max(ini + 0.04, fin)); });
      a.vozIni = a.palabras[0]?.t0 ?? pre; a.vozFin = a.palabras.at(-1)?.t1 ?? t3(pre + b.duracionVozSeg);
    }
    const iniAntes = b.inicioSeg;
    b.frames = Math.max(1, Math.ceil(Math.max(pre + b.duracionVozSeg + (Number(b.pausaPostSeg) || 0), b.duracionMinSeg || 0) * fps - 1e-6));
    b.inicioFrame = cuadro; cuadro += b.frames;
    b.inicioSeg = Number((b.inicioFrame / fps).toFixed(6)); b.duracionSeg = Number((b.frames / fps).toFixed(6)); b.finSeg = Number((cuadro / fps).toFixed(6));
    if (a) a.duracion = Number(b.duracionSeg.toFixed(4));
    for (const s of tiempos.sfx || []) if ((s.beatId || s.beat) === b.id && Number.isFinite(s.enSeg)) s.enSeg = Number((s.enSeg + b.inicioSeg - iniAntes).toFixed(6));
  });
  tiempos.framesTotales = cuadro; tiempos.duracionTotalSeg = Number((cuadro / fps).toFixed(6)); tiempos.duracionMezclaSeg = tiempos.duracionTotalSeg;
  return hechas;
}
