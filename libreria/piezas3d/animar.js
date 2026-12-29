// Movimiento determinista: todo depende solo del tiempo del beat, así cualquier fotograma se puede pedir suelto.
import { POSES_MANO } from './mano.js';
import { lim, mez } from './malla.js';
import { pasar, vida } from './andar.js';

/** Crea un buscador de tiempos a partir de `ANCLAS` del proyecto: `const w = palabras(ANCLAS, 'beat_01'); w('ojo')`. */
export const palabras = (anclas, beat) => {
  const fuente = beat ? anclas?.[beat] : anclas;
  const w = (palabra, n = 1) => {
    const p = fuente.palabras.filter((x) => x.txt.replace(/[.,]/g, '') === palabra)[n - 1];
    if (!p) throw new Error(`${beat || 'beat'}: no está la palabra «${palabra}» (${n})`);
    return p.t0;
  };
  w.fin = fuente.duracion;
  return w;
};

export const curva = (x) => { const k = lim(x); return k * k * k * (k * (k * 6 - 15) + 10); };
/** Sube de 0 a 1 desde `a` y tarda `d` segundos. */
export const sube = (t, a, d = 0.4) => curva((t - a) / d);
/** Llega pasándose un poco y se asienta: para gestos con peso. */
export const gesto = (t, a, d = 0.45, q = 0.9) => { const x = lim((t - a) / d); if (x <= 0) return 0; if (x >= 1) return 1; const u = x - 1; return 1 + (q + 1) * u * u * u + q * u * u; };
/** Va y vuelve entre `a` y `a + d`. */
export const pulso = (t, a, d) => { const x = lim((t - a) / d); return Math.sin(Math.PI * x) ** 2; };
export const onda = (t, periodo, fase = 0) => Math.sin((t / periodo + fase) * Math.PI * 2);

export function mezclar(a, b, k) {
  if (k <= 0 || b === undefined || b === null) return a; if (k >= 1 || a === undefined || a === null) return b;
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
  if (Array.isArray(a) && Array.isArray(b)) return b.map((v, i) => mezclar(a[i], v, k));
  if (typeof a === 'object' && typeof b === 'object') { const r = { ...a }; for (const c of Object.keys(b)) r[c] = mezclar(a[c], b[c], k); return r; }
  return k < 0.5 ? a : b;
}

const CARA = { ceja: 0, pena: 0, enojo: 0, cejaI: 0, cejaD: 0, abreI: 1, abreD: 1, abajo: 0, boca: 0, ancho: 0.06, abreBoca: 0, arriba: 0.5, ladeo: 0, linea: 0, dientes: 0, mira: [0, 0], luz: 0.2 };
const girarY = ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
const posMano = (p) => (typeof p === 'string' ? POSES_MANO[p] : p || POSES_MANO.relajada);

/** Rellena lo que falta y pasa las manos a coordenadas del cuerpo, para poder mezclar dos poses cualesquiera. */
function completar(p, previa, F, escala = 1) {
  const r = { giro: 0, inclina: 0, lado: 0, tuerce: 0, cabeza: [0, 0, 0], ...previa, ...p }; const c = p.cara || {}; const abre = c.abre === undefined ? {} : { abreI: c.abre, abreD: c.abre };
  const { abre: _1, ...resto } = c; for (const k of ['abreI', 'abreD']) if (resto[k] === null) delete resto[k]; r.cara = { ...CARA, ...(previa?.cara || {}), ...abre, ...resto };
  for (const [k, s] of [['manoI', 1], ['manoD', -1]]) {
    const q = p[k]; if (q === undefined && previa) { r[k] = previa[k]; continue; }
    const base = { loc: true, en: [s * (F.hombro[0] + 0.12), F.hombro[1] - (F.brazo[0] + F.brazo[1]) * 0.93, 0.07], dedos: [0, -1, 0.12], palma: [-s, 0, 0.1], codo: [s * 0.55, -0.6, -0.55], estira: 1, fija: q && !q.loc ? 1 : 0 }; const m = { ...base, ...(q || {}), pose: posMano(q?.pose) };
    if (q && !q.loc) { m.en = girarY([q.en[0] - r.pos[0], q.en[1] - r.pos[1], q.en[2] - r.pos[2]].map((v) => v / escala), -r.giro); for (const d of ['dedos', 'palma', 'codo']) if (q[d]) m[d] = girarY(q[d], -r.giro); m.loc = true; } r[k] = m;
  }
  if (r.pies) r.pies = r.pies.map((f, i) => [f[0], f[1], f[2], f[3] ?? r.giro + (i ? 0.08 : -0.08), f[4] || 0]); return r;
}

/**
 * claves: [{ …pose }, { t, d, …cambios }, …]. Cada clave hereda la anterior: solo se escribe lo que cambia.
 * parpadea: segundos en que cierra los ojos un instante.
 * natural: true mueve el cuerpo por partes (ojos, cabeza, tronco, manos en arco) y le da vida al estar quieto; sin él, todo va a la vez, como en los videos anteriores.
 */
export function actuar(persona, t, claves, { parpadea = [], fase = 0, respira = 1, luego = null, natural = false } = {}) {
  const F = persona.ficha; const esc = persona.grupo.scale.y; let ult = completar(claves[0], null, F, esc);
  let r = ult;
  for (const c of claves.slice(1)) { const { t: t0, d = 0.45, seco = false, ...p } = c; ult = completar(p, ult, F, esc); r = seco ? mezclar(r, ult, sube(t, t0, d)) : natural ? pasar(r, ult, lim((t - t0) / d), mezclar) : mezclar(r, ult, gesto(t, t0, d, 0.5)); }
  if (natural) r = vida(r, t, { semilla: fase, fuerza: respira, escala: esc });
  else { const s = onda(t, 3.3, fase); r = { ...r, inclina: r.inclina + 0.010 * s * respira, cabeza: [r.cabeza[0] - 0.012 * s * respira, r.cabeza[1] + 0.014 * onda(t, 4.7, fase + 0.3) * respira, r.cabeza[2] + 0.010 * onda(t, 5.3, fase) * respira] }; }
  const p = parpadea.reduce((m, a) => Math.max(m, pulso(t, a, natural ? 0.17 : 0.2)), 0); if (p > 0) r.cara = { ...r.cara, abreI: r.cara.abreI * (1 - p), abreD: r.cara.abreD * (1 - p) };
  if (luego) r = luego(r) || r; persona.posar(r); return r;
}

/** Caminar en línea recta: cada pie queda clavado mientras sostiene el peso. Devuelve pos, pies, giro y manos. */
export function caminar(t, { de, a, t0, t1, alto, tobillo = 0.09, paso: L = 1.0, separa = 0.15, giro, brazo = 0.2, F }) {
  const D = Math.hypot(a[0] - de[0], a[1] - de[1]); const u = [(a[0] - de[0]) / D, (a[1] - de[1]) / D]; const x = lim((t - t0) / (t1 - t0)); const v = x < 0.18 ? (x * x) / 0.36 : x > 0.82 ? 0.82 - (1 - x) ** 2 / 0.36 : x - 0.09; const s = (v / 0.82) * D; const g = giro ?? Math.atan2(u[0], u[1]);
  const lat = [Math.cos(g), -Math.sin(g)]; const amp = Math.min(1, x / 0.18, (1 - x) / 0.18); const f = s / L; const c = Math.max(0, amp);
  const pie = (lado, off) => { const n = Math.floor(f + off); const q = f + off - n; const p0 = lim((n + 0.25 - off) * L, 0, D); const p1 = lim((n + 1.25 - off) * L, 0, D); const k = curva((q - 0.5) / 0.5); const e = mez(p0, p1, k); const alza = q > 0.5 && p1 > p0 ? Math.sin(Math.PI * (q - 0.5) * 2) : 0; return [de[0] + u[0] * e + lat[0] * separa * lado, tobillo + 0.10 * alza, de[1] + u[1] * e + lat[1] * separa * lado, g, 0.45 * alza]; };
  const bam = Math.sin(f * Math.PI * 2) * c; const mano = (lado) => ({ loc: true, en: [lado * (F.hombro[0] + 0.10), F.hombro[1] - (F.brazo[0] + F.brazo[1]) * 0.90, 0.05 + brazo * bam * lado], dedos: [0, -1, 0.15 + 0.4 * bam * lado], palma: [-lado, 0, 0.1], pose: 'relajada', codo: [lado * 0.4, -0.3, -1] });
  return { pos: [de[0] + u[0] * s, alto - 0.022 * c * Math.cos(f * Math.PI * 4), de[1] + u[1] * s], giro: g, pies: [pie(-1, 0), pie(1, 0.5)], tuerce: 0.05 * bam, manoI: mano(1), manoD: mano(-1), x };
}

/** Cámara que viaja entre claves [t, pos, mira, fov]. */
export function viaje(t, claves) {
  let i = 0; while (i < claves.length - 2 && t >= claves[i + 1][0]) i += 1; if (claves.length === 1) return claves[0].slice(1); const [t0, ...A] = claves[i]; const [t1, ...B] = claves[i + 1]; return mezclar([A[0], A[1], A[2] ?? 34], [B[0], B[1], B[2] ?? 34], curva((t - t0) / (t1 - t0)));
}
