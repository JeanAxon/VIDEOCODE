// Reglas de montaje de Flash 3D (0 tokens): las aplica directo_montar.mjs sobre planos.json, sin que nadie las pida.
//  · acomodarCortes: ningún plano dura un parpadeo; el corte se corre a la palabra de al lado que menos se note.
//  · suavizarSalto: dos planos seguidos de lo mismo nunca se parecen tanto que el corte parezca un tirón.
import { filas, limpia, lista } from '../.agents/skills/vc-directo/base/web/historia.js';

export const MIN_PLANO = 1.2, IDEAL_CORRE = 1; // segundos: lo que dura como poco un plano, y lo que puede moverse un corte
const ANTES = .05; // filas() empieza el plano un poco antes de la palabra

/** Devuelve { ens, movidos, cortos }: dónde empieza cada plano, cuáles se movieron y cuáles siguen cortos porque no hay sitio. */
export function acomodarCortes(planos, voz, nombra = {}) {
  const F = filas({ planos }, voz), ens = planos.map((p) => p.en), iguales = { ens, movidos: [], cortos: [] };
  if (F.every((p) => p.fin - p.ini >= MIN_PLANO)) return iguales;
  const palabras = voz.lines.flatMap((l, i) => { const veces = new Map(); return l.words.map((w, k) => { const n = limpia(w[0]), v = (veces.get(n) || 0) + 1; veces.set(n, v); return { t: Math.max(0, w[1] - ANTES), en: k ? (v > 1 ? [i + 1, n, v] : [i + 1, n]) : [i + 1] }; }); });
  const llave = (s) => limpia(s).normalize('NFD').replace(/\p{M}/gu, ''), dichas = new Set(Object.entries(nombra).filter(([, v]) => !String(v).startsWith('-')).map(([k]) => llave(k)));
  const marcas = voz.lines.flatMap((l) => l.words).filter((w) => dichas.has(llave(w[0]))).map((w) => w[1]);
  // lo que nombra la voz se tiene que seguir viendo en su plano: el corte no puede pasar al otro lado de esa palabra
  const topes = F.map((p) => { const m = marcas.filter((t) => t >= p.ini - .1 && t < p.fin); return m.length ? [m[0] + .25, m.at(-1) + .35] : null; });
  const sitios = F.map((p, i) => (i ? [{ t: p.ini, en: p.en }, ...palabras.filter((w) => Math.abs(w.t - p.ini) <= IDEAL_CORRE && Math.abs(w.t - p.ini) > .01)] : [{ t: p.ini, en: p.en }]).filter((w) => w.t === p.ini || ((!topes[i] || w.t <= topes[i][0]) && (!topes[i - 1] || w.t >= topes[i - 1][1]))));
  const falta = (d) => (d < .3 ? 1e6 : d < MIN_PLANO ? 40 * (MIN_PLANO - d) ** 2 + .5 : 0), corre = (i, w) => { const m = w.t - F[i].ini; return m ? m * m * (m > 0 ? 1.4 : 1) + .02 : 0; }; // adelantar la imagen se nota menos que retrasarla
  let filasDe = [sitios[0].map((w) => ({ coste: 0, w, de: null }))];
  for (let i = 1; i < F.length; i += 1) filasDe.push(sitios[i].map((w) => filasDe[i - 1].map((q) => ({ coste: q.coste + falta(w.t - q.w.t) + corre(i, w), w, de: q })).reduce((a, b) => (b.coste < a.coste ? b : a))));
  let q = filasDe.at(-1).map((x) => ({ ...x, coste: x.coste + falta(voz.dur - x.w.t) })).reduce((a, b) => (b.coste < a.coste ? b : a)); const r = [];
  for (; q; q = q.de) r.unshift(q.w);
  const cortos = r.flatMap((w, i) => ((r[i + 1]?.t ?? voz.dur) - w.t < MIN_PLANO - .15 ? [i] : []));
  return { ens: r.map((w) => w.en), movidos: r.flatMap((w, i) => (w.t === F[i].ini ? [] : [i])), cortos };
}

const RAD = Math.PI / 180, vuelta = (g) => ((g + 540) % 360) - 180;
/** Cuánto cabe en el cuadro: igual para dos encuadres que se ven del mismo tamaño aunque cambie la lente. */
export const abarca = (d, fov) => d * Math.tan(fov * RAD / 2);
/** ¿El corte entre estos dos encuadres de lo mismo parecería un tirón? { az, cabe } */
export const pareceSalto = (a, b) => Math.abs(vuelta(b.az - a.az)) < 25 && b.cabe / a.cabe > .74 && b.cabe / a.cabe < 1.35;

/**
 * Qué hacer con un corte que parecería un tirón, de lo que menos se nota a lo que más: girar un poco más, cambiar el tamaño o buscar otro ángulo.
 * cabe(az): si ese ángulo queda limpio · solo: se mira a una persona y nada más importa en el cuadro (se puede acercar) ·
 * tope: hasta dónde puede abrirse sin chocar con la pared · otro(): otro ángulo limpio, o null · sigue: el encuadre pedido para después, para no repetirlo.
 * Devuelve {} si no hay nada que tocar, { cabe } o { az }, o null si no hay arreglo.
 */
export function suavizarSalto(antes, ahora, { solo, tope, limpio, otro, sigue = null }) {
  if (!pareceSalto(antes, ahora)) return {};
  const lado = Math.sign(vuelta(ahora.az - antes.az)) || 1;
  for (const az of [antes.az + 30 * lado, antes.az - 30 * lado].map((g) => Math.round(vuelta(g)))) if (limpio(az)) return { az };
  const libre = (cabe) => !sigue || !pareceSalto({ ...ahora, cabe }, sigue), cerca = antes.cabe * .64, lejos = antes.cabe * 1.5;
  if (solo && cerca >= .42 && libre(cerca)) return { cabe: cerca }; if (lejos <= tope && libre(lejos)) return { cabe: lejos };
  const az = otro(); return az === null ? null : { az };
}
/** Tres veces seguidas el mismo movimiento cansa: a la tercera, otro. En un plano corto la cámara casi no se mueve. */
export function variarMovimiento(mov, anteriores, { dur, puede }) {
  if (['seguir', 'hombro', 'golpe', 'barrido', 'ojos'].includes(mov)) return mov; if (dur < 1.5) return 'quieta';
  if (anteriores.length < 2 || anteriores.slice(-2).some((x) => x !== mov)) return mov;
  return ['alejar', 'orbitar', 'grua', 'acercar'].find((x) => x !== mov && puede(x)) || mov;
}
