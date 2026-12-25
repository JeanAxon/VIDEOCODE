// 13 · No contesta: a ella le da miedo, pero el celular vibra en el bolsillo de su hijo, que está eligiendo pan. Otra persona lo encuentra.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, pulso, mezclar } from '../utileria/animar.js';
import { posarConTelefono, PECHO, CARAS } from '../utileria/elenco.js';
import { pellizcar } from '../utileria/agarres.js';
import { V3, mez, lim } from '../utileria/malla.js';
import { planoCon, construirCon, brillo, COLORES, ELLA } from '../utileria/actores.js';
import { sostenerConPulgar } from '../utileria/pulgar.js';
import { mitades } from '../utileria/mitades.js';
import { panaderia } from '../utileria/panaderia.js';
import { lagrima } from '../utileria/lagrima.js';
import { boca, habla } from '../utileria/llamada.js';
import { agenda, deFrente, trasladar, FILA_PAREJA, FILA_HERMANO, AGARRE_LISTA } from '../utileria/agenda.js';
import { enFila } from '../utileria/contactos.js';
import { cosasBolso } from './beat_08.js';

const w = palabras('beat_13'); const DIN = w('dinero') - 0.06; const PASA = w('pregunta') + 0.12; const TOMA = PASA + 0.36;
export function crear(e) {
  const plano = planoCon(e); const M = e.madre; const H = e.hijo; const [x0] = ELLA; const BOLSA = [0.42, 1.12, -0.86];
  const RISA = { ...CARAS.alegre, abre: 0.62, pena: 0.85, ceja: 0.55, abreBoca: 0.040, luz: 0.5, mira: [0, 0.05] };
  return armarBeat({
    id: 'beat_13', construir: construirCon(e), ambiente: 0.34,
    rotulos: [{ texto: 'SI NO CONTESTA', a: DIN - 0.03, y: 112, px: 56, ...COLORES.azul }, { texto: 'NO MANDES DINERO', de: DIN + 0.06, a: w('Llama') - 0.08, y: 136, px: 51, ...COLORES.rojo }],
    planos: [
      plano({ tipo: 'PM', en: 'Si' }, (camara, t) => {
        const m = mitades(e); const B = cosasBolso(e); const mie = sube(t, w('dará'), 0.5); const elige = gesto(t, w('más') - 0.15, 0.55, 0.3); const el = lim(elige);
        m.pintar(0, (cam) => { e.lado('dia', { madre: true }); B.marca.visible = true; B.pant.ondas(t); posarConTelefono(M, t, { pos: [0, -1.3], giro: 0.14, cabeza: [0.03 + 0.04 * mie, 0.06, 0.03 + 0.05 * mie], cara: mezclar({ ...CARAS.duda, abreBoca: 0, linea: 1, mira: [0.35, 0.10] }, { ...CARAS.terror, abreBoca: 0, linea: 1, boca: -0.85, ancho: 0.042, arriba: 0.1, mira: [-0.10, -0.12] }, mie), manoI: PECHO }, { oreja: B.marca, parpadea: [0.62, 2.05] }); brillo(M, { reflejo: 1.3 }); cam(...viaje(t, [[0, [0.25, 2.50, 2.75], [0.02, 2.47, -1.3], 34], [DIN, [0.22, 2.48, 2.45], [0.02, 2.45, -1.3], 34]])); });
        m.pintar(1, (cam) => { const p = panaderia(e).encender(); e.bolsa.visible = false; p.vibra(t, 0.55 + 0.45 * Math.sign(Math.sin(t * 5.2 + 1))); p.elegido.visible = true; const pan = V3(mez(-0.74, -0.42, el), mez(1.50, 1.98, el), mez(0.46, 0.60, el)); p.elegido.position.copy(pan); p.elegido.rotation.set(0.2, 0.5 + 0.5 * el, 0.35 * el);
          posarConTelefono(H, t, { pos: [0, 0], giro: mez(-0.42, -0.14, el), inclina: 0.05 * (1 - el), cabeza: [mez(0.20, 0.08, el), mez(-0.24, -0.16, el), 0.05 * el], cara: { boca: mez(0.35, 0.85, el), ancho: mez(0.060, 0.082, el), linea: 1, abre: 0.92, ceja: 0.35, mira: [-0.35, mez(-0.35, -0.20, el)], luz: 0.3 }, manoI: { loc: true, en: [0.46, 0.16, -0.24], dedos: [0.1, -1, -0.15], palma: [-1, 0, 0.1], pose: 'relajada', codo: [0.7, -0.3, -0.8] } }, { parpadea: [1.9], fase: 0.6, manos: () => ({ manoD: { en: [pan.x - 0.02, pan.y - 0.10, pan.z - 0.13], dedos: [0.25, 0.42, 0.87], palma: [0.15, 0.90, -0.42], pose: 'copa', codo: [-0.8, -1, 0] } }) }); brillo(H);
          cam(...viaje(t, [[0, [1.75, 1.52, 2.35], [0.12, 1.42, 0.05], 34], [w('te') - 0.15, [1.70, 1.52, 2.25], [0.12, 1.42, 0.05], 34], [w('más') + 0.05, [0.10, 2.24, 6.3], [-0.10, 2.11, 0], 34], [DIN, [0.08, 2.24, 6.1], [-0.10, 2.12, 0], 34]])); });
        e.lado('nada'); m.poner(camara([0, 2, 5], [0, 2, 0]), 0.5);
      }),
      plano({ tipo: 'PM', en: 'dinero' }, (camara, t) => {
        const B = cosasBolso(e); e.lado('dia', { madre: true }); B.poner(); B.marca.visible = true; B.pant.ondas(t); const mete = sube(t, DIN + 0.22, 0.45); const suelta = t > DIN + 0.72; const cubre = gesto(t, DIN + 0.80, 0.36, 0.5); const firme = sube(t, w('todavía') - 0.1, 0.4);
        const T = B.tar; T.visible = !suelta; const c = V3(mez(0.24, BOLSA[0] - 0.03, mete), 1.92 + 0.06 * Math.sin(Math.PI * mete) - 0.36 * mete, mez(-0.72, BOLSA[2], mete)); T.position.copy(c); T.rotation.set(-0.12, -0.12, 0.08); T.updateMatrixWorld(true);
        posarConTelefono(M, t, { pos: [-0.06, -1.42], giro: 0.26, inclina: 0.04, cabeza: [mez(0.18, 0.02, firme), mez(0.20, -0.18, firme), 0.03], cara: { ceja: mez(0.5, 0.25, firme), pena: mez(0.95, 0.75, firme), enojo: mez(0.1, 0.35, firme), boca: mez(-0.55, -0.25, firme), ancho: 0.052, linea: 1, abre: 0.98, mira: [mez(0.35, 0.0, firme), mez(-0.40, 0.02, firme)], luz: 0.35 } }, { oreja: B.marca, parpadea: [3.05], manos: () => { const g = pellizcar(M, 1, T.localToWorld(V3(0.045, 0.032, 0)), { dedos: [0.05, mez(0.5, -1, mete), mez(0.8, 0.15, mete)], palma: [-0.5, -0.1, -0.85], codo: [0.9, -0.5, 0.1] }); const tapa = { en: [BOLSA[0] + 0.02, 1.665, BOLSA[2] - 0.20], dedos: [0.10, -0.18, 1], palma: [0, -1, -0.15], pose: 'apoyada', codo: [0.9, -0.3, -0.3] }; return { manoI: mezclar(g, tapa, cubre) }; } }); brillo(M, { reflejo: 1.3 });
        camara(...viaje(t, [[DIN - 0.06, [0.36, 2.24, 2.70], [0.08, 2.00, -1.2], 34], [w('Llama'), [0.30, 2.26, 2.50], [0.06, 2.02, -1.2], 34]]));
      }),
      plano({ tipo: 'PD', en: 'Llama' }, (camara, t) => {
        const A = agenda(e); e.lado('dia', { madre: true }); A.cel.visible = true; const corre = sube(t, w('Llama') + 0.05, 0.40); const baja = mez(0.6, 2.0, corre); const P = w('pareja') - 0.02; const G = w('hermano') - 0.04; const sig = sube(t, G - 0.16, 0.26); const fila = t < P ? -1 : t < G ? FILA_PAREJA : FILA_HERMANO; A.lista.poner({ baja, marca: fila, toca: 0 }); const a = enFila(FILA_PAREJA, 2, 0.42); const b = enFila(FILA_HERMANO, 2, 0.42); a[1] -= 0.05; b[1] -= 0.05; const llega = sube(t, P - 0.28, 0.30); const barre = lim((t - w('Llama') - 0.02) / 0.42); const u = llega > 0 ? [0.42, mez(mez(-0.05, a[1], llega), b[1], sig)] : [0.28, -0.12 + 0.16 * barre]; const toque = Math.max(pulso(t, P - 0.06, 0.26), pulso(t, G - 0.02, 0.26));
        posarConTelefono(M, t, { pos: ELLA, giro: -0.24, cabeza: [0.14, -0.14, 0.04], cara: { ceja: 0.55, pena: 0.9, boca: -0.4, ancho: 0.050, linea: 1, abre: 1.0, mira: [-0.24, -0.34], luz: 0.3 }, manoI: PECHO }, { manos: () => ({ manoD: sostenerConPulgar(M, -1, A.cel, { centro: V3(x0 - 0.26, 1.90, -0.70), mira: [0.26, 0.08, 1], arriba: [0.05, 1, -0.10], codo: [-0.7, -1, 0.1], ...AGARRE_LISTA }, u, llega > 0 ? 0.018 * (1 - toque) + 0.002 : barre > 0 && barre < 1 ? 0.002 : 0.02) }) }); brillo(M);
        camara(...viaje(t, [[w('Llama') - 0.06, ...deFrente(A.cel, { v: 0.04, d: 0.90, y: 540 })], [w('hermano') + 0.40, ...deFrente(A.cel, { v: 0.0, d: 0.74, y: 540 })]]));
      }),
      plano({ tipo: 'PM', en: 'y' }, (camara, t) => {
        const m = mitades(e); const B = cosasBolso(e); const oye = gesto(t, TOMA + 0.16, 0.36, 0.4); const o = lim(oye); const da = sube(t, PASA, 0.36); const toma = sube(t, TOMA, 0.34); 
        m.pintar(0, (cam) => { e.lado('dia', { madre: true }); B.marca.visible = true; posarConTelefono(M, t, { pos: [0, -1.3], giro: 0.14, inclina: -0.03 * o, cabeza: [0.04 - 0.08 * o, 0.06, 0.03 + 0.08 * o], cara: mezclar({ ...CARAS.terror, abreBoca: 0, linea: 1, boca: -0.6, ancho: 0.044 }, RISA, o), manoI: PECHO }, { oreja: B.marca, respira: 1 + o }); brillo(M, { reflejo: 1.6 }); lagrima(e, M, 1).caer(lim((t - TOMA - 0.18) / 0.8)); cam(...viaje(t, [[w('y') - 0.06, [0.22, 2.40, 2.75], [0.02, 2.24, -1.3], 34], [w.fin, [0.20, 2.40, 2.25], [0.02, 2.20, -1.3], 34]])); });
        m.pintar(1, (cam) => { const p = panaderia(e).encender({ pareja: true }); const P = p.pareja; const cel = p.celular; e.bolsa.visible = false; const medio = { centro: V3(0.08, 2.02, 0.52), mira: [-0.35, 0.05, -1], arriba: [0.05, 1, 0.1], angulo: 1.0, codo: [-0.4, -1, 0.1] };
          const oidoP = () => ({ centro: P.punto([-0.505, -0.115, 0.055]), mira: P.direccion([1, -0.10, -0.12]).toArray(), arriba: P.direccion([0.06, 0.93, -0.36]).toArray(), angulo: 0.62, codo: [-0.2, -1, 0.4] }); const oidoH = () => ({ centro: H.punto([0.505, -0.13, 0.07]), mira: H.direccion([-1, -0.10, -0.12]).toArray(), arriba: H.direccion([-0.06, 0.93, -0.36]).toArray(), angulo: 0.62, codo: [0.4, -1, 0.35] });
          const paraP = () => posarConTelefono(P, t, { pos: [0.66, 0.02], giro: -0.24, cabeza: [0.03, -0.20 * da, 0.05], cara: { ...CARAS.alegre, abreBoca: 0.024 * (1 - da) + habla(t, 5.7, PASA, 0.02), ancho: 0.080, mira: [-0.45 * da, 0.02] } }, { fase: 0.2, manos: () => (t < TOMA + 0.04 ? { manoD: trasladar(P, -1, cel, oidoP(), medio, da, [0, 0, 0.10]) } : { manoD: mezclar(trasladar(P, -1, cel, oidoP(), medio, 1), { en: [0.40, 1.60, 0.42], dedos: [-0.4, 0.2, 0.9], palma: [0.2, 0.9, 0], pose: 'relajada', codo: [-0.4, -1, 0] }, sube(t, TOMA + 0.04, 0.3)) }) });
          const paraH = () => posarConTelefono(H, t, { pos: [-0.36, 0], giro: mez(0.34, 0.12, toma), cabeza: [0.04, mez(0.26, 0.02, toma), -0.05 * toma], cara: mezclar({ boca: 0.5, ancho: 0.066, linea: 1, ceja: 0.65, abre: 1.05, mira: [0.45, -0.05] }, { ...CARAS.alegre, ...boca(0.012 + habla(t, TOMA + 0.2, 9, 0.030), { dientes: 1, boca: 0.8, ancho: 0.080 }), mira: [0, 0.03] }, toma) }, { fase: 0.6, manos: () => (t >= TOMA + 0.04 ? { manoI: trasladar(H, 1, cel, { ...medio, codo: [0.4, -1, 0.1] }, oidoH(), toma, [0.02, 0, 0.10]) } : { manoI: { en: mezclar([0.02, 1.42, 0.45], [0.06, 1.86, 0.40], da), dedos: [0.2, 0.85, 0.45], palma: [0.1, -0.4, 0.9], pose: 'abierta', codo: [0.4, -1, 0] } }) });
          if (t < TOMA + 0.04) { paraH(); paraP(); } else { paraP(); paraH(); } cel.visible = true; brillo(P); brillo(H); cam(...viaje(t, [[w('y') - 0.06, [0.18, 2.16, 6.9], [0.14, 1.98, 0], 34], [w.fin, [0.12, 2.16, 6.6], [0.08, 1.99, 0], 34]])); });
        e.lado('nada'); m.poner(camara([0, 2, 5], [0, 2, 0]), 0.5);
      }),
    ],
  });
}
