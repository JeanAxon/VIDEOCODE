// Un personaje que actúa por nombre: crearActor('hija' | { base, piel, ropa, … }).actualizar({ animacion: 'saludando', expresion: 'feliz', t }).
// `grupo` se coloca, gira y escala como cualquier objeto; los pies van en su y = 0. Izquierda del personaje = +X.
import * as THREE from 'three';
import { crearPersona } from './persona.js';
import { V3, mez, lim, suave } from './malla.js';
import { EMOCIONES, APODOS, SIN_PORTE, encarnar, brazosDe, conVoz } from './emociones.js';

const TAU = Math.PI * 2; const { sin, cos, max, abs } = Math;
/** Caras por nombre: las mismas de Flash 3D (emociones.js), con su porte, más los nombres de siempre. */
export const EXPRESIONES_3D = { ...EMOCIONES, ...Object.fromEntries(Object.entries(APODOS).map(([n, de]) => [n, EMOCIONES[de]])) };
const LISA = { ceja: 0, pena: 0, enojo: 0, cejaI: 0, cejaD: 0, abre: 1, abajo: 0, boca: 0, ancho: 0.085, abreBoca: 0, dientes: 0.7, ladeo: 0, nariz: 0, mira: [0, 0], ...SIN_PORTE };
/** Actuaciones por nombre y lo que tarda cada vuelta, en segundos. */
export const ANIMACIONES_PERSONAJE = { respirar: 2.8, caminar: 0.95, correr: 0.56, sigilo: 1.45, martillar: 0.85, celebrar: 0.78, saludando: 1.1, encoger_hombros: 1.6, senalar: 1.2, sentado: 2.6, dormido_silla: 3.4, hablar: 1.35, asustarse: 1.8 };

/** Pose de una actuación en la fase f (radianes). Las manos van en medidas del cuerpo: x hacia fuera desde el centro, y desde el hombro, z al frente. */
function poseDe(n, f, m) {
  const { hx, hy, L, asiento } = m; const mano = (s, x, y, z, o) => ({ loc: true, en: [s * x, hy + y * L, z * L], dedos: o.dedos, palma: o.palma, codo: o.codo || [s * 0.3, -0.7, -0.6], pose: o.pose || 'relajada' });
  const quieta = (s, dz = 0) => { const r = m.reposo(s); return { ...r, en: [r.en[0], r.en[1] + 0.12 * L * dz * dz, r.en[2] + dz * L], pose: 'relajada' }; }; const P = { y: 0.004 * sin(f), inclina: 0, tuerce: 0, lado: 0, cabeza: [0.01 * sin(f), 0.02 * sin(f / 2), 0], hombros: 0.003 * sin(f), manos: [quieta(-1), quieta(1)] };
  const paso = (A, B, codo, baja, inclina) => { // dos apoyos en contrafase; el brazo va con la pierna contraria
    const q = (s) => f + (s > 0 ? 0 : Math.PI); P.pies = [-1, 1].map((s) => [s * m.pie, B * max(0, -sin(q(s))), A * cos(q(s)), 0.5 * max(0, -cos(q(s))) * max(0, -sin(q(s) - 0.6))]); P.y = -baja + 0.018 * cos(2 * f); P.inclina = inclina; P.tuerce = 0.10 * cos(f); P.cabeza = [-inclina * 0.7, -0.08 * cos(f), 0];
    P.manos = [-1, 1].map((s) => { const c = -cos(q(s)); if (!codo) return quieta(s, 0.34 * c); return mano(s, hx + 0.02, -0.52 + 0.16 * c, 0.26 + 0.30 * c, { dedos: [-s * 0.3, 0.45 + 0.4 * c, 0.8], palma: [-s, 0, 0], codo: [s * 0.25, -0.4, -1], pose: 'puño' }); }); };
  if (n === 'caminar') paso(0.27, 0.10, 0, 0.045, 0.03); else if (n === 'correr') paso(0.40, 0.26, 1, 0.09, 0.20); else if (n === 'sigilo') { paso(0.24, 0.17, 1, 0.16, 0.26); P.cabeza[1] = 0.5 * sin(f / 2); }
  else if (n === 'hablar') { P.manos = [-1, 1].map((s) => { const k = 0.5 + 0.5 * sin(f + s * 0.9); return mano(s, hx * 0.92 + 0.05 * k, -0.50 + 0.13 * k, 0.44 + 0.07 * k, { dedos: [-s * 0.25, 0.35 + 0.3 * k, 0.9], palma: [-s * 0.75, 0.55, 0.1], pose: 'abierta' }); }); P.cabeza = [0.05 * sin(f * 2), 0.07 * sin(f), 0.03 * sin(f)]; P.tuerce = 0.04 * sin(f); }
  else if (n === 'saludando') { P.manos[0] = mano(-1, hx + 0.23, 0.40, 0.26, { dedos: [0.42 * sin(f * 2), 1, 0], palma: [0, 0.05, 1], codo: [-0.7, -1, -0.1], pose: 'abierta' }); P.lado = -0.03; P.cabeza = [0, 0.05, 0.08 + 0.02 * sin(f)]; }
  else if (n === 'senalar') { const k = 0.02 * sin(f); P.manos[0] = mano(-1, hx * 0.75, 0.02 + k, 0.86, { dedos: [0.12, 0.05, 1], palma: [0, -1, 0.05], pose: 'uno' }); P.inclina = 0.05; P.tuerce = 0.12; P.cabeza = [0, -0.08, 0]; }
  else if (n === 'encoger_hombros') { const k = suave(0.5 - 0.5 * cos(f)); P.hombros = 0.055 * k; P.manos = [-1, 1].map((s) => mano(s, hx + 0.20, mez(-0.60, -0.48, k), 0.34, { dedos: [s * 0.75, 0.05, 0.65], palma: [0, 1, 0.15], codo: [s * 0.2, -1, -0.4], pose: 'abierta' })); P.cabeza = [0, 0, 0.12 * k]; }
  else if (n === 'celebrar') { const salto = max(0, sin(f)); P.sube = 0.16 * salto; P.y = -0.05 * max(0, -sin(f)); P.manos = [-1, 1].map((s) => mano(s, hx + 0.20 + 0.04 * sin(f), 0.70 + 0.06 * salto, 0.10, { dedos: [s * 0.15, 1, 0], palma: [0, 0, 1], codo: [s, -0.2, 0], pose: 'puño' })); P.cabeza = [-0.10, 0, 0.05 * sin(f)]; }
  else if (n === 'asustarse') { const v = 0.006 * sin(f * 9); P.inclina = -0.12; P.y = -0.03; P.hombros = 0.04; P.manos = [-1, 1].map((s) => mano(s, hx * 0.98 + v, -0.02 + v, 0.46, { dedos: [-s * 0.12, 1, -0.05], palma: [0, 0.05, 1], codo: [s * 0.5, -1, -0.2], pose: 'abierta' })); P.cabeza = [0.04, 0.05 + v * 2, 0]; }
  else if (n === 'martillar') { const u = ((f / TAU) % 1 + 1) % 1; const alza = u < 0.6 ? suave(u / 0.6) : 1 - suave((u - 0.6) / 0.14); P.manos[0] = mano(-1, hx * 0.85, mez(-0.42, 0.46, alza), mez(0.70, 0.12, alza), { dedos: [0.15, mez(-0.15, 0.9, alza), mez(1, 0.3, alza)], palma: [1, 0, 0], codo: [-0.7, -0.5, -0.4], pose: 'puño' }); P.inclina = mez(0.22, -0.04, alza); P.cabeza = [mez(0.05, 0, alza), 0.05, 0]; }
  if (n === 'sentado' || n === 'dormido_silla') { const duerme = n === 'dormido_silla'; P.sentado = asiento; P.pies = [-1, 1].map((s) => [s * m.pie * 1.05, 0, m.muslo * 0.96, 0]); P.inclina = duerme ? 0.10 : 0.02; P.cabeza = duerme ? [0.42 + 0.05 * sin(f), 0.05, 0.16] : [0.02 * sin(f), 0.03 * sin(f / 2), 0]; P.manos = [-1, 1].map((s) => ({ loc: true, en: [s * m.pie * 1.05, m.rMuslo + 0.035, m.muslo * 0.70], dedos: [-s * 0.25, -0.12, 1], palma: [0, -1, 0], codo: [s * 0.6, -0.5, -0.7], pose: 'apoyada' })); }
  return P;
}
const mezcla = (a, b, k) => (typeof b === 'number' ? mez(a ?? b, b, k) : Array.isArray(b) ? b.map((v, i) => mezcla(a?.[i], v, k)) : b && typeof b === 'object' ? Object.fromEntries(Object.entries(b).map(([q, v]) => [q, mezcla(a?.[q], v, k)])) : b);

/** quien: nombre del elenco o ficha (GUIA.md). altura en metros. Devuelve { grupo, persona, partes, actualizar, cambiarExpresion }. */
export function crearActor(quien, { altura, ...opciones } = {}) {
  const p = crearPersona(quien, opciones); const F = p.ficha; const grupo = new THREE.Group(); const caja = new THREE.Group(); grupo.add(caja); caja.add(p.grupo); const alto = p.alto + F.cabezaY + F.R * F.cara.alto * (F.esc || 1); const K = (altura || F.estatura) / alto; caja.scale.setScalar(K);
  const m = { hx: F.hombro[0], hy: F.hombro[1], L: F.brazo[0] + F.brazo[1], pie: F.cadera * 1.05, muslo: F.pierna[0], rMuslo: F.rMuslo[1], asiento: 0.45 / K + F.rMuslo[1], reposo: p.reposo }; const libra = (q) => { const f = p.frente(q.en[1]); return f < 0.01 || q.en[2] < 0.08 || q.en[1] < 0 ? q : { ...q, en: [q.en[0], q.en[1], q.en[2] + f * 0.9 * suave((F.hombro[0] * 1.35 - abs(q.en[0])) / 0.06)] }; }; /* la mano pasa por delante del busto y la barriga */ const v = V3(); const caras = (n) => ({ ...LISA, ...(EXPRESIONES_3D[n] || EMOCIONES.calma) }); let ultimo = { animacion: 'respirar', expresion: 'neutral', t: 0 };
  const actor = { grupo, persona: p, ficha: F, partes: { cabeza: p.cabeza, torso: p.torso, manoI: p.brazos[1].mano, manoD: p.brazos[0].mano },
    /** habla: 0 a 1, o déjalo vacío y «hablar» mueve la boca solo. mirada: { x, y } de -1 a 1, o un punto del mundo ([x, y, z] o camara.position: mira al público). desfase: segundos, para que dos no respiren a la vez. */
    actualizar(o = {}) {
      const e = ultimo = { ...ultimo, animacionAnterior: null, expresionAnterior: null, habla: undefined, mirada: null, ...o }; const t = (e.t || 0) + (e.desfase || 0); const vel = e.velocidad || 1; const fase = (n) => (t * vel * TAU) / (ANIMACIONES_PERSONAJE[n] || 2.8);
      let P = poseDe(e.animacion, fase(e.animacion), m); const k = lim(e.mezclaAnimacion ?? 1); if (e.animacionAnterior && k < 1) { const A = poseDe(e.animacionAnterior, fase(e.animacionAnterior), m); const pose = (k < 0.5 ? A : P).manos.map((q) => q.pose); const base = { pies: [-1, 1].map((s) => [s * m.pie, 0, 0.02, 0]), sentado: p.alto, sube: 0 }; P = mezcla({ ...base, ...A }, { ...base, ...P }, suave(k)); P.manos.forEach((q, i) => { q.pose = pose[i]; }); }
      const y = (P.sentado ?? p.alto) + P.y + (P.sube || 0); grupo.updateWorldMatrix(true, true); const mundo = (x, h, z) => caja.localToWorld(v.set(x, h, z)).toArray();
      const pies = (P.pies || [-1, 1].map((s) => [s * m.pie, 0, 0.02, 0])).map(([x, h, z, punta]) => [...mundo(x, F.tobillo + h + (P.sube || 0), z), null, punta]); const punto = Array.isArray(e.mirada) || e.mirada?.isVector3 ? e.mirada : null; const { x: mx = 0, y: my = 0 } = punto ? {} : e.mirada || {};
      let c = caras(e.expresion); if (e.expresionAnterior && (e.mezclaExpresion ?? 1) < 1) { const a = caras(e.expresionAnterior); for (const q in c) if (typeof c[q] !== 'string' && c[q] != null) c[q] = mezcla(a[q] ?? c[q], c[q], lim(e.mezclaExpresion)); }
      const habla = e.habla ?? (e.animacion === 'hablar' ? max(0, 0.45 + 0.4 * sin(t * 17) + 0.3 * sin(t * 29 + 1)) : 0); const parpadeo = e.parpadeo ?? suave(1 - abs(((t + 1.3) % 3.1) - 0.08) / 0.08); for (const q of ['abre', 'abreI', 'abreD']) if (c[q] != null) c[q] *= 1 - lim(parpadeo); c = conVoz(c, lim(habla) * 0.3); if (e.mirada && !punto) c.mira = [mx * 0.45, -my * 0.35];
      const quieto = /^(respirar|sentado|dormido_silla)$/.test(e.animacion); if (e.animacion === 'respirar') { // los brazos pasan de una emoción a otra, no saltan
        const con = (n, q, i) => brazosDe(p, caras(n).emo, i ? 1 : -1, q) || q; const ke = e.expresionAnterior ? suave(lim(e.mezclaExpresion ?? 1)) : 1; const ka = e.animacionAnterior ? suave(k) : 1;
        P.manos = P.manos.map((q, i) => { const B = con(e.expresion, q, i); const A = ke < 1 ? con(e.expresionAnterior, q, i) : B; const M = ke < 1 ? { ...mezcla({ ...A, pose: 0 }, { ...B, pose: 0 }, ke), pose: ke < 0.5 ? A.pose : B.pose } : B; return ka < 1 ? { ...mezcla({ ...q, pose: 0 }, { ...M, pose: 0 }, ka), pose: ka < 0.5 ? q.pose : M.pose } : M; }); }
      p.posar(encarnar({ pos: [0, y, 0], ...(P.sentado != null && { asiento: P.sentado }), inclina: P.inclina, tuerce: P.tuerce, lado: P.lado, hombros: P.hombros, cabeza: [P.cabeza[0] + my * 0.16, P.cabeza[1] + mx * 0.24, P.cabeza[2]], pies, manoD: libra(P.manos[0]), manoI: libra(P.manos[1]), cara: c }, { t, desde: e.expresionAnterior ? (e.mezclaExpresion ?? 1) * 0.32 + ((e.mezclaExpresion ?? 1) >= 1 ? 9 : 0) : Infinity, semilla: e.desfase || 0, cuerpo: quieto ? 1 : 0.6 })); if (punto) { const G = punto.isVector3 ? punto : new THREE.Vector3(...punto); p.mirar(G); } return actor;
    },
    cambiarExpresion(expresion) { return actor.actualizar({ expresion }); }, destruir() { grupo.traverse((o) => o.geometry?.dispose?.()); } };
  return actor.actualizar();
}

const ROPA_ESTUDIO = { traje: 'traje', overol: 'overol', bata: 'laboratorio', vestido: 'vestido', vestido_lunares: 'vestido', chamarra: 'sudadera', sueter: 'sueter', sudadera: 'sudadera', mandil: 'casa', bano: 'bano' };
/** El mismo actor pedido con las palabras de Estudio 3D (sexo: 'hombre' | 'mujer'; sin él, pelo_largo es mujer): { piel, ropa (color), pantalon, pelo, gorro, vestuario, altura, … }. */
export function crearPersonajeEstudio3D({ piel = '#F3C5A2', ropa = '#2F6FED', pantalon = '#2B3A55', pelo = 'pelo_corto', gorro, vestuario = 'camisa', altura = 1.75, colorPelo = '#3B2820', colorGorro = '#E04F3E', colorZapatos, colorAcento = '#F5C443', lentes = false, complexion, rasgos, cabeza, sexo, expresion = 'neutral' } = {}) {
  const css = (c) => (c === undefined ? undefined : `#${new THREE.Color(c).getHexString()}`); const largo = pelo === 'pelo_largo'; const tipo = ['gorra', 'casco', 'sombrero'].includes(gorro) ? gorro : null;
  const a = crearActor({ base: (sexo || (largo ? 'mujer' : 'hombre')), piel: css(piel), pelo: css(colorPelo), peinado: /^(calvo|ninguno)$/.test(pelo) ? null : largo ? 'melena' : sexo === 'mujer' ? 'corto' : 'lado', lentes, complexion, ropa: ROPA_ESTUDIO[vestuario] || 'camisa', colores: { ropa: css(ropa), pantalon: vestuario === 'traje' ? undefined : css(pantalon), zapatos: css(colorZapatos), corbata: css(colorAcento) }, ...(tipo && { gorro: { tipo, color: css(colorGorro), acento: css(colorAcento) } }), rasgos }, { altura, ...(cabeza === 'comic' && { cabeza }) });
  return a.cambiarExpresion(expresion);
}
