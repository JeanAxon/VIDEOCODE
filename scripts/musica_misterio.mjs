// «Misterio»: música a medida, solo si el dueño la pide (por defecto suena el fondo de Stupy Doo). Dura lo que el video, cambia de energía con el guion y golpea en las palabras clave.
// El mapa sale de proyectos/<id>/sonidos.json ("musica": [{ "energia", "beat", "palabra"?, "golpe"?, "calla"? }]) o, si no está, del texto.
//   Sin golpe:   el tramo empieza al decirse `palabra` (o al empezar el beat).
//   Con golpe:   la música calla al decirse `palabra` (o antes, desde `calla`) y el boom cae en cuanto la palabra termina de sonar.
// Compone scripts/musica_misterio.py (numpy y scipy, ya instalados para la voz).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolverPythonTts } from './util_python.mjs';

const SR = 48000, CUADRO = SR / 100; // la voz se mide cada 10 ms
export const PISTA_MISTERIO = 'misterio';
export const ENERGIAS = ['gancho', 'ritmo', 'calma', 'tension', 'fuerte', 'maximo', 'cierre'];
/** Volumen bajo la voz y en las pausas con el que el dueño aprobó la prueba. Van en guion.json para que la auditoría mida lo mismo. */
export const DUCKING_MISTERIO = { duckingVozDb: -5.5, duckingPausaDb: -1.5 };
const PULSO_SEG = 0.5;
const ENTRE_GOLPES_SEG = 7; // si todo golpea, nada impacta
const TENSION_MAX_SEG = 6, FUERTE_MAX_SEG = 10, TRAMO_MIN_SEG = 1;

const limpia = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9$%]/g, '');

/** Nivel de la voz en dB cada 10 ms. */
export function nivelesVoz(voz) {
  if (!voz) return null;
  const n = Math.floor(voz.length / CUADRO), r = new Float32Array(n);
  for (let k = 0; k < n; k += 1) { let e = 0; for (let i = k * CUADRO; i < (k + 1) * CUADRO; i += 1) e += voz[i] * voz[i]; r[k] = 10 * Math.log10(e / CUADRO + 1e-12); }
  return r;
}
/** Las anclas marcan el final de una palabra hasta 0,3 s antes de tiempo: espera a que la voz calle 60 ms. */
function finReal(t, niveles) {
  if (!niveles) return t;
  const i = Math.floor(t * 100);
  for (let j = i; j < Math.min(i + 50, niveles.length - 6); j += 1) if (niveles.subarray(j, j + 6).every((x) => x < -45)) return j / 100;
  return t;
}
export function tramosHabla(niveles) {
  const salida = [];
  niveles?.forEach((x, k) => {
    if (x < -38) return;
    const a = Math.max(0, k / 100 - 0.15), z = k / 100 + 0.16, u = salida.at(-1);
    if (u && a <= u[1]) u[1] = z; else salida.push([a, z]);
  });
  return salida;
}

/** Palabras con su segundo absoluto. */
const palabrasDe = (tiempos, anclas) => (tiempos.beats || []).flatMap((b) => (anclas?.[b.id]?.palabras || []).map((p) => ({ beat: b.id, txt: limpia(p.txt), ini: b.inicioSeg + p.t0, fin: b.inicioSeg + p.t1 })));

function deLoEscrito({ escritos, tiempos, palabras, niveles, validas = ENERGIAS }) {
  return escritos.map((m) => {
    const quien = `${m.energia || '?'} en ${m.beat || '?'}`;
    if (!validas.includes(m.energia)) throw new Error(`[misterio] sonidos.json · energía no válida (${quien}). Usa: ${validas.join(', ')}.`);
    const b = (tiempos.beats || []).find((x) => x.id === m.beat);
    if (!b) throw new Error(`[misterio] sonidos.json · no existe el beat (${quien}).`);
    const buscar = (texto) => {
      const [w, n] = String(texto).split('#');
      const p = palabras.filter((x) => x.beat === b.id && x.txt === limpia(w))[(Number(n) || 1) - 1];
      if (!p) throw new Error(`[misterio] sonidos.json · «${texto}» no se dice en ${m.beat} o faltan las anclas de palabras.`);
      return p;
    };
    if (m.golpe && !m.palabra && m.en === undefined) throw new Error(`[misterio] sonidos.json · un golpe necesita su "palabra" (${quien}).`);
    const p = m.palabra ? buscar(m.palabra) : null;
    if (m.golpe && m.en !== undefined) { // manda la imagen: el golpe cae en ese segundo exacto
      const calla = m.calla ? buscar(m.calla).ini : m.en - 0.35;
      if (calla >= m.en) throw new Error(`[misterio] "calla" debe ir antes de lo que se ve (${quien}).`);
      return { energia: m.energia, guia: m.guia, ini: m.en, golpe: true, calla };
    }
    if (!m.golpe) return { energia: m.energia, guia: m.guia, ini: p ? p.ini : b.inicioSeg + (Number(b.pausaPreSeg) || 0) };
    const calla = m.calla ? buscar(m.calla).ini : p.ini, ini = finReal(p.fin, niveles);
    if (calla >= ini) throw new Error(`[misterio] sonidos.json · "calla" debe ir antes de «${m.palabra}» (${quien}).`);
    return { energia: m.energia, guia: m.guia, ini, golpe: true, calla };
  }).sort((a, b) => a.ini - b.ini);
}

/** Convierte los momentos deducidos del texto (gancho, duda, respuesta) en energías y golpes. */
function deLosMomentos({ momentos, tiempos, palabras, niveles }) {
  const total = Number(tiempos.duracionTotalSeg), ultimo = tiempos.beats?.at(-1), salida = [];
  momentos.slice(1).forEach((m, i) => {
    const hasta = momentos[i + 2]?.desde ?? total, largo = hasta - m.desde;
    if (m.momento !== 'respuesta') {
      salida.push({ energia: 'tension', ini: m.desde });
      if (largo > TENSION_MAX_SEG + 3) salida.push({ energia: 'ritmo', ini: m.desde + TENSION_MAX_SEG });
      return;
    }
    const antes = palabras.filter((p) => p.fin <= m.desde + 0.05).at(-1);
    const ini = antes ? Math.min(finReal(antes.fin, niveles), Math.max(antes.fin, m.desde - 0.02)) : m.desde;
    salida.push({ energia: 'fuerte', ini, golpe: true, calla: antes ? antes.ini : m.desde - 0.46 });
    if (largo > FUERTE_MAX_SEG + 3) salida.push({ energia: 'ritmo', ini: m.desde + FUERTE_MAX_SEG });
  });
  // El último beat siempre es el cierre
  if (ultimo && (tiempos.beats.length > 1)) {
    const t = ultimo.inicioSeg + (Number(ultimo.pausaPreSeg) || 0), propio = salida.find((x) => x.ini >= ultimo.inicioSeg - 0.6);
    if (propio) { salida.splice(salida.indexOf(propio) + 1); propio.energia = 'cierre'; } else salida.push({ energia: 'cierre', ini: t });
  }
  // Golpes separados; manda el más cercano al final. El último antes del cierre es el mayor.
  let previo = Infinity;
  for (const x of [...salida].reverse()) if (x.golpe) { if (previo - x.ini < ENTRE_GOLPES_SEG) { delete x.golpe; delete x.calla; } else previo = x.ini; }
  const mayor = salida.filter((x) => x.golpe && x.energia === 'fuerte').at(-1);
  if (mayor) mayor.energia = 'maximo';
  return salida;
}

/**
 * Mapa para el compositor: { version, total, final, tramos: [{ energia, ini, suena, fin, golpe? }] }.
 * `suena` es cuando la música calla; `fin`, cuando empieza el tramo siguiente.
 */
export function mapaMisterio({ tiempos, anclas = null, escritos = null, momentos = [], voz = null, validas = ENERGIAS, pulsoSeg = PULSO_SEG, aplazar = false }) {
  const total = Number(tiempos.duracionTotalSeg), niveles = nivelesVoz(voz), palabras = palabrasDe(tiempos, anclas);
  const cambios = escritos?.length ? deLoEscrito({ escritos, tiempos, palabras, niveles, validas }) : deLosMomentos({ momentos, tiempos, palabras, niveles });
  const primero = cambios[0]?.ini < 0.6 && !cambios[0].golpe ? cambios.shift() : { energia: 'gancho' };
  const tramos = [{ energia: primero.energia, guia: primero.guia, ini: 0, golpe: true }];
  for (const c of cambios) {
    const u = tramos.at(-1);
    if (!c.golpe) c.ini = u.ini + Math.round((c.ini - u.ini) / pulsoSeg) * pulsoSeg; // sin golpe, el cambio espera al pulso: si no, el ritmo tropieza
    if (aplazar && !c.golpe && u.golpe && c.ini - u.ini < TRAMO_MIN_SEG) c.ini = u.ini + Math.ceil(TRAMO_MIN_SEG / pulsoSeg) * pulsoSeg; // el remate respira y el tramo siguiente no se pierde
    if (c.ini >= total - 0.6) continue;
    if (c.ini - u.ini < TRAMO_MIN_SEG) { // demasiado seguidos: manda el golpe
      if (!c.golpe || tramos.length === 1) { if (!u.golpe) { u.energia = c.energia; u.guia = c.guia; } continue; }
      if (!u.golpe) tramos.pop(); else continue;
    }
    tramos.push({ ...c });
  }
  const ultima = palabras.at(-1);
  const final = Math.min(ultima ? finReal(ultima.fin, niveles) : total, total - 0.35);
  tramos.forEach((t, i) => {
    const s = tramos[i + 1];
    t.fin = s ? s.ini : Math.max(final, t.ini + 0.1);
    t.suena = s?.calla !== undefined ? Math.max(t.ini + 0.4, Math.min(s.calla, t.fin)) : t.fin;
  });
  const r3 = (x) => Math.round(x * 1000) / 1000;
  return { version: PISTA_MISTERIO, total: r3(total), final: r3(final), tramos: tramos.map((t) => ({ energia: t.energia, ini: r3(t.ini), suena: r3(t.suena), fin: r3(t.fin), ...(t.golpe ? { golpe: true } : {}), ...(t.guia !== undefined ? { guia: t.guia } : {}) })) };
}

/** Compone la música del mapa: `muestras` muestras estéreo a 48 kHz. */
export const componerMisterio = ({ total, final, tramos, muestras, voz = null }) => componerCon('musica_misterio.py', { total, final, tramos }, { muestras, voz });

/** Lanza un compositor de Python con su mapa y devuelve el estéreo. */
export function componerCon(guionPython, datos, { muestras, voz = null }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'misterio_'));
  try {
    const mapa = path.join(dir, 'mapa.json'), crudo = path.join(dir, 'musica.f32');
    const rutaVoz = path.join(dir, 'voz.f32'), oye = voz && guionPython === 'musica_historia.py'; // la historia escucha la voz para afinarse con ella
    if (oye) fs.writeFileSync(rutaVoz, Buffer.from(voz.buffer, voz.byteOffset, voz.byteLength));
    fs.writeFileSync(mapa, JSON.stringify({ ...datos, ...(oye ? { voz: rutaVoz } : {}), habla: tramosHabla(nivelesVoz(voz)) }));
    const r = spawnSync(resolverPythonTts(), [fileURLToPath(new URL(`./${guionPython}`, import.meta.url)), mapa, crudo], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`[misterio] No se pudo componer la música: ${r.error?.message || r.stderr.slice(-900)}`);
    if (r.stdout.trim()) console.log(`[musica] ${r.stdout.trim()}`);
    const b = fs.readFileSync(crudo), f = new Float32Array(b.buffer, b.byteOffset, b.length / 4);
    const L = new Float32Array(muestras), R = new Float32Array(muestras);
    for (let i = 0; i < Math.min(muestras, f.length / 2); i += 1) { L[i] = f[2 * i]; R[i] = f[2 * i + 1]; }
    return { L, R, n: muestras };
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
