// Emociones completas, para cualquier personaje 3D y cualquier modo: cada una trae cara, porte del cuerpo, brazos y lo que tiembla.
//   EMOCIONES.triste            la cara, lista para `cara` de posar(); lleva dentro su porte y su temblor, que se mezclan solos al cambiar de emoción
//   encarnar(r, { t, desde })   pasa ese porte al cuerpo y le da vida: acento al llegar, cejas que no se quedan quietas, risa y sollozo en los hombros
//   brazosDe(p, 'susto', s)     dónde van los brazos libres con esa emoción (null: caídos como siempre)
// Lo que la escena escribe en cabeza, inclina u hombros manda: ahí el porte pesa menos de la mitad.
import { lim, mez } from './malla.js';
import { vaiven } from '../piezas3d/andar.js';

/** Ángulos: cabeza [baja, gira, ladea]. porte: [inclina, hombros, cabeza x, y, z, dobla rodillas]. temblor: [risa, llanto, miedo, rabia], de 0 a 1. */
/** Cuánto se exagera todo, a gusto del dueño (2026-12-29: «más exageradas»): 1 es lo medido con naturalidad. Aquí se sube o se baja para todos los personajes. */
export const EXAGERA = { cara: 1.32, ojos: 1.35, boca: 1.25, cuerpo: 1.6, hombros: 2.2, brazos: 1.9 };
const TOPES = { ceja: 1.6, pena: 1.6, enojo: 1.35, cejaI: 1.35, cejaD: 1.35, boca: 1.2, ladeo: 1.15, abreBoca: 0.095, ancho: 0.126 };
const E = (cara, porte = [0, 0, 0, 0, 0, 0], temblor = [0, 0, 0, 0]) => {
  const c = { linea: 1, ...cara }; const X = EXAGERA; const sube = (k, m) => { if (c[k]) c[k] = lim(c[k] * m, -TOPES[k], TOPES[k]); };
  for (const k of ['ceja', 'pena', 'enojo', 'cejaI', 'cejaD', 'ladeo']) sube(k, X.cara); for (const k of ['boca', 'abreBoca']) sube(k, X.boca); if (c.boca > 0.8) sube('ancho', 1.06);
  for (const k of ['abre', 'abreI', 'abreD']) if (c[k] > 0.7) c[k] = lim(1 + (c[k] - 1) * X.ojos, 0.62, 1.46); // los ojos casi cerrados ya están en su sitio
  return { ...c, porte: porte.map((v, i) => v * (i === 1 ? X.hombros : X.cuerpo)), temblor };
};
export const EMOCIONES = {
  calma: { linea: 1, ceja: 0.2, boca: 0.45, ancho: 0.092, abre: 1.03, porte: [0, 0, -0.01, 0, 0.02, 0], temblor: [0, 0, 0, 0] }, // la calma no se exagera: es el contraste
  feliz: E({ ceja: 0.6, boca: 1, ancho: 0.120, abre: 1.04, abajo: 0.25, abreBoca: 0.020, dientes: 1, rubor: 0.25 }, [-0.035, 0.012, -0.05, 0, 0.08, 0]),
  risa: E({ ceja: 0.75, boca: 1, ancho: 0.122, abreBoca: 0.070, dientes: 1, abre: 0.85, abajo: 0.45, rubor: 0.4 }, [-0.07, 0.022, -0.15, 0, 0.09, 0.01], [1, 0, 0, 0]),
  enojo: E({ enojo: 1, ceja: -0.75, boca: -0.8, ancho: 0.088, abre: 0.92, abajo: 0.35, nariz: 0.6, rubor: 0.4 }, [0.09, 0.030, 0.07, 0, 0, 0], [0, 0, 0, 1]),
  triste: E({ ceja: 0.5, pena: 1.2, boca: -0.9, ancho: 0.070, abre: 0.88, junta: 0.3, dientes: 0.1, mira: [0, -0.25] }, [0.10, -0.028, 0.20, 0, 0.09, 0.012], [0, 0.25, 0, 0]),
  susto: E({ ceja: 1.25, pena: 0.6, abre: 1.34, boca: -0.15, ancho: 0.066, abreBoca: 0.070, dientes: 0.4 }, [-0.10, 0.042, -0.04, 0, 0, 0.03], [0, 0, 1, 0]),
  duda: E({ cejaI: 1, cejaD: -0.55, enojo: 0.15, boca: -0.25, ladeo: 0.7, ancho: 0.075, abreI: 1.14, abreD: 0.82 }, [-0.03, 0.008, 0.02, 0.07, 0.17, 0]),
  picaro: E({ cejaI: 0.9, cejaD: -0.35, boca: 0.85, ladeo: 0.9, ancho: 0.100, abre: 0.84, abajo: 0.35 }, [0.03, 0.006, 0.05, 0.12, -0.10, 0]),
  dormido: E({ abre: 0, boca: 0.15, ancho: 0.08 }, [0.03, -0.02, 0.16, 0, 0.10, 0]),
  // las que faltaban para que el público se reconozca
  tierno: E({ ceja: 0.45, pena: 0.55, boca: 0.85, ancho: 0.100, abre: 0.94, abajo: 0.35, rubor: 0.45 }, [0.05, 0.010, 0.04, 0, 0.17, 0]),
  orgulloso: E({ ceja: 0.5, boca: 0.9, ancho: 0.112, abre: 0.80, abajo: 0.25 }, [-0.09, 0.018, -0.12, 0, 0, 0]),
  preocupado: E({ ceja: 0.45, pena: 1.1, cejaI: 0.15, boca: -0.4, ancho: 0.082, abre: 1.10, aprieta: 0.6 }, [0.06, 0.030, 0.05, 0, 0.07, 0.01], [0, 0, 0.3, 0]),
  verguenza: E({ ceja: 0.35, pena: 0.9, boca: -0.25, ancho: 0.074, aprieta: 0.8, abre: 0.84, rubor: 1, mira: [0.30, -0.28] }, [0.07, 0.036, 0.17, -0.18, 0.09, 0.01]),
  llanto: E({ ceja: 0.55, pena: 1.35, boca: -1, ancho: 0.080, dientes: 0.1, junta: 0.4, abre: 0.98, abajo: 0.6, nariz: 0.15, rubor: 0.7, lagrimas: 1 }, [0.14, 0.018, 0.17, 0, 0.08, 0.02], [0, 1, 0, 0]),
  alivio: E({ ceja: 0.45, pena: 0.4, boca: 0.8, ancho: 0.100, abre: 0.30, abajo: 0.2 }, [-0.03, -0.028, -0.13, 0, 0.05, 0.01]),
  esperanza: E({ ceja: 0.8, pena: 0.65, boca: 0.7, ancho: 0.096, abre: 1.16, rubor: 0.2, mira: [0, 0.18] }, [0.03, 0.016, -0.12, 0, 0.06, 0]),
  sorpresa: E({ ceja: 1.25, abre: 1.30, boca: 0.1, ancho: 0.070, abreBoca: 0.062, dientes: 0 }, [-0.06, 0.026, -0.08, 0, 0.03, 0]),
  asco: E({ ceja: -0.35, enojo: 0.7, pena: 0.25, boca: -0.75, ladeo: 0.3, ancho: 0.075, abre: 0.55, abajo: 0.55, nariz: 1 }, [-0.10, 0.026, -0.04, 0.20, 0.06, 0]),
  cansado: E({ ceja: 0.1, pena: 0.55, boca: -0.25, ancho: 0.080, abre: 0.46, abajo: 0.1, mira: [0, -0.12] }, [0.12, -0.034, 0.15, 0, 0.12, 0.02]),
  decepcion: E({ ceja: -0.05, pena: 0.75, boca: -0.6, ladeo: 0.25, ancho: 0.080, abre: 0.66, mira: [0.18, -0.25] }, [0.06, -0.030, 0.12, -0.14, 0.06, 0]),
  determinado: E({ enojo: 0.6, ceja: -0.35, boca: 0.1, aprieta: 0.45, ancho: 0.088, abre: 0.94, nariz: 0.25 }, [0.03, 0.006, 0.05, 0, 0, 0]),
  malvado: E({ enojo: 0.9, ceja: -0.5, boca: 0.9, ladeo: 0.5, ancho: 0.110, abre: 0.80, abajo: 0.3 }, [0.08, 0.016, 0.13, 0, -0.06, 0]),
  esfuerzo: E({ enojo: 0.7, ceja: -0.7, boca: -0.3, aprieta: 0.8, ancho: 0.100, abre: 0.55, abajo: 0.6, nariz: 0.5, rubor: 0.6 }, [0.05, 0.030, 0.06, 0, 0, 0], [0, 0, 0, 0.7]),
};
/** Los nombres que ya usaban los actores de Pesado. */
export const APODOS = { neutral: 'calma', panico: 'susto', smug: 'picaro', confundido: 'duda' };
for (const n in EMOCIONES) Object.defineProperty(EMOCIONES[n], 'emo', { value: n, enumerable: true });
export const SIN_PORTE = { porte: [0, 0, 0, 0, 0, 0], temblor: [0, 0, 0, 0], rubor: 0, lagrimas: 0, aprieta: 0, junta: 0, inflar: 0 };

/** Brazo libre (s: 1 su izquierda, -1 su derecha), en metros desde la cadera, según la emoción. null: el brazo cuelga como siempre. */
export function brazosDe(p, emo, s, reposo) {
  const F = p.ficha; const L = F.brazo[0] + F.brazo[1]; const h = F.hombro[1];
  // un brazo libre nunca pide más de lo que mide: queda margen para cuando el cuerpo se echa atrás
  const alcanza = (q) => { const H = [s * F.hombro[0], h, 0]; const d = q.map((v, i) => v - H[i]); const l = Math.hypot(...d); const k = Math.min(1, (0.88 * L) / l); return H.map((v, i) => v + d[i] * k); };
  const caido = (fuera, frente, alza, pose, palma, X = EXAGERA.brazos) => ({ ...reposo, en: alcanza([reposo.en[0] + s * fuera * L * X, reposo.en[1] + alza * L * X, reposo.en[2] + frente * L * X]), pose, ...(palma && { palma }) });
  const pecho = (y) => (p.vestido?.radio || p.rTorso || (() => 0.31))(y) * (F.hondo || 0.8) + (p.frente?.(y) || 0); const juntas = (y, z, dedos) => ({ loc: true, en: [s * 0.052, y, Math.max(z, pecho(y) + 0.13)], dedos: [-s * 0.22, ...dedos], palma: [-s, 0.05, 0.05], pose: 'abierta', codo: [s, -0.7, -0.2] });
  switch (emo) {
    case 'susto': return { loc: true, en: [s * (F.hombro[0] + 0.19), h - 0.02 * L, Math.max(0.52 * L, pecho(h - 0.10 * L) + 0.14)], dedos: [-s * 0.12, 1, 0.1], palma: [-s * 0.1, -0.1, 1], pose: 'abierta', codo: [s * 0.7, -1, -0.2] };
    case 'sorpresa': return caido(0.16, 0.22, 0.16, 'abierta', [-s * 0.5, 0.2, 0.8]);
    case 'enojo': case 'determinado': return caido(0.07, 0.06, 0.05, 'puño');
    case 'orgulloso': return caido(0.09, -0.02, 0.03, 'relajada');
    case 'feliz': case 'risa': return caido(0.09, 0.14, 0.07, 'relajada');
    case 'triste': case 'cansado': case 'decepcion': return caido(0, 0.10, 0.01, 'relajada', [-s * 0.5, 0, -0.9]);
    case 'preocupado': case 'esperanza': return juntas(h - 0.40 * L, 0.34, [0.78, 0.55]);
    case 'verguenza': return juntas(h - 0.80 * L, 0.22, [-0.80, 0.50]);
    default: return null;
  }
}

const TRAZOS = ['ceja', 'pena', 'enojo', 'cejaI', 'cejaD', 'boca', 'ladeo'];
/** Da cuerpo y vida a una pose ya calculada: r es lo que recibe posar(). t: segundo; desde: segundos desde que cambió la emoción; cuerpo: cuánto porte (0 a 1). */
export function encarnar(r, { t = 0, desde = Infinity, semilla = 0, cuerpo = 1 } = {}) {
  const c = r.cara; if (!c?.porte) return r; const q = { ...r }; const f = { ...c }; const n = (v, i) => vaiven(t * v + semilla * 5.3, i + semilla * 7); const [ja, llora, miedo, rabia] = c.temblor || [0, 0, 0, 0];
  // la emoción llega un poco pasada y se asienta: eso es lo que se siente como una reacción
  const golpe = 1 + 0.18 * Math.exp(-(((desde - 0.32) / 0.20) ** 2)); if (golpe > 1.004) { for (const k of TRAZOS) if (f[k]) f[k] *= golpe; for (const k of ['abre', 'abreI', 'abreD']) if (f[k] > 0.7) f[k] = 1 + (f[k] - 1) * golpe; }
  // cejas y párpados nunca se congelan (no mueven la piel de la cara, que es lo caro de dibujar)
  f.vivo = [0.10 * n(0.7, 1), 0.08 * n(0.5, 2), 0.035 * n(0.6, 3)]; const risa = Math.sin(t * 17); const hipo = Math.max(0, Math.sin(t * 5.2)) ** 6;
  if (ja && f.abreBoca) f.abreBoca *= 1 + 0.16 * ja * risa; if (llora) { f.boca -= 0.10 * llora * Math.sin(t * 31) * (0.4 + 0.6 * Math.max(0, n(1.1, 4))); f.gota = t * 0.42 + semilla; } f.vivo[0] -= 0.10 * rabia * Math.max(0, Math.sin(t * 3.1)); // el ceño aprieta por momentos
  const [inc, hom, cx, cy, cz, baja] = c.porte; const manda = (v, tope) => cuerpo * (1 - 0.6 * lim(Math.abs(v || 0) / tope)); const cab = r.cabeza || [0, 0, 0]; const kc = manda(Math.hypot(...cab), 0.14);
  q.inclina = (r.inclina || 0) + inc * manda(r.inclina, 0.14) + 0.012 * ja * risa * cuerpo + 0.030 * llora * hipo * cuerpo; q.hombros = lim((r.hombros || 0) + hom * manda(r.hombros, 0.03) + (0.009 * ja * risa + 0.020 * llora * hipo) * cuerpo, -0.075, 0.085); // más arriba, la costura del hombro se rompe
  q.cabeza = [cab[0] + cx * kc + (0.022 * ja * Math.sin(t * 17 - 0.7) - 0.035 * llora * hipo) * cuerpo, cab[1] + cy * kc + 0.010 * miedo * Math.sin(t * 43) * cuerpo, cab[2] + cz * kc]; q.tuerce = (r.tuerce || 0) + 0.005 * miedo * Math.sin(t * 39 + 1) * cuerpo;
  if (baja && r.pos && r.asiento == null) q.pos = [r.pos[0], r.pos[1] - baja * cuerpo, r.pos[2]]; q.cara = f; return q;
}
/** Boca y cejas al ritmo de la voz (0 a 1): abre, cambia de ancho y sube las cejas en lo que se dice más fuerte. */
export function conVoz(c, voz = 0) {
  const v = lim(voz * 3); const b = Math.max(c.abreBoca || 0, Math.min(0.07, voz * 0.2)); if (!b) return { ...c };
  return { ...c, abreBoca: b, linea: 0, dientes: c.dientes ?? 0.7, ancho: (c.ancho || 0.085) * mez(1, 0.86, v), ceja: (c.ceja || 0) + 0.22 * v * v };
}
