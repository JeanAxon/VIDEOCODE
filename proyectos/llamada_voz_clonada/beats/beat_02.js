// 02 · La voz está en dos sitios: en su mano y, con la boca cerrada, delante de ella.
import { armarBeat } from '../utileria/montaje.js';
import { palabras, sube, gesto, viaje, actuar } from '../utileria/animar.js';
import { posarConTelefono, enPie, PECHO, CARAS } from '../utileria/elenco.js';
import { sostener, MOSTRAR } from '../utileria/telefono.js';
import { mez } from '../utileria/malla.js';
import { planoCon, construirCon, hijoConPan, puerta, brillo, COLORES, X, Z } from '../utileria/actores.js';

const w = palabras('beat_02');
export function crear(e) {
  const plano = planoCon(e); const M = e.madre;
  return armarBeat({
    id: 'beat_02', construir: construirCon(e), ambiente: 0.34,
    rotulos: [{ texto: 'SUENA IGUAL QUE ÉL', de: w('Suena'), a: w('ruega') - 0.08, y: 128, px: 56, ...COLORES.amarillo }, { texto: '«NO LE DIGAS|A NADIE»', de: w('ruega') + 0.05, y: 128, px: 62, ...COLORES.rojo }],
    planos: [
      plano({ tipo: 'POV', en: 'Miras' }, (camara, t) => {
        e.lado('dia', { madre: true, celular: true, hijo: true }); puerta(e, 1); e.pantalla.reloj(13 + t); M.cabeza.visible = M.torso.visible = false; for (const q of M.piernas) q.muslo.visible = q.pie.visible = q.sombra.visible = false;
        const sig = sube(t, w('sigue') - 0.1, 0.5); const mama = sube(t, w('mamá') - 0.05, 0.45); const sal = 1 - sube(t, w('voz') - 0.1, 0.4);
        hijoConPan(e, t, { pos: [X - 0.10, Z + 1.55 + 0.25 * mama], giro: -0.12, inclina: 0.05 * mama, cabeza: [0.02, -0.05, 0.05 + 0.17 * mama], cara: { boca: mez(0.75, 0.15, mama), ancho: mez(0.080, 0.058, mama), linea: 1, abre: mez(0.92, 1.05, mama), ceja: mez(0.3, 0.6, sig), cejaI: 0.35 * mama, pena: 0.25 * mama, mira: [mez(0, -0.28, sig), mez(0, -0.14, sig)] } }, { saluda: sal, mueve: 0.20 * Math.sin(t * 11) * sal, parpadea: [1.7, 3.1] });
        const k = gesto(t, 0.0, 0.50, 0.5); const c = [0.36 - 0.05 * sig, mez(1.80, 2.24, k), -0.05];
        actuar(M, t, [{ pos: [0.02, enPie(M), 0.50], giro: Math.PI - 0.10, manoD: sostener(M, -1, e.celular, { centro: c, mira: [0.09, 0.08, 1], arriba: [0.06, 1, -0.08], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [0.5, -1, 0.2] }), cara: CARAS.duda }], { fase: 0.3 });
        camara(...viaje(t, [[0, [0.46, 2.42, 1.62], [0.62, 2.00, -2.85], 34], [w('voz'), [0.46, 2.42, 1.50], [0.60, 2.02, -2.85], 34], [w('diciendo') + 0.1, [0.40, 2.38, 1.12], [0.46, 2.08, -2.85], 34], [w('mamá'), [0.41, 2.38, 1.12], [0.48, 2.08, -2.85], 34], [w('Suena'), [0.56, 2.42, 0.92], [0.84, 2.10, -2.85], 34]]));
      }),
      plano({ tipo: 'PP', en: 'Suena' }, (camara, t) => {
        e.lado('dia', { celular: true, hijo: true }); puerta(e, 1); e.pantalla.reloj(13 + t); const cae = sube(t, w('igual') + 0.12, 0.55); const ll = gesto(t, w('Suena') - 0.05, 0.45, 0.4); const oye = sube(t, w('pero') - 0.05, 0.35);
        hijoConPan(e, t, { pos: [0.42, -2.0], giro: -0.20, inclina: 0.03 + 0.03 * cae, lado: 0.03, cabeza: [0.04 + 0.05 * oye, mez(-0.05, 0.10, cae), mez(0.03, 0.13, ll)], cara: { boca: mez(0.80, -0.50, cae), ancho: mez(0.082, 0.050, cae), linea: 1 - oye, abreBoca: 0.030 * oye, dientes: 0, abre: mez(0.92, 1.14, cae), ceja: mez(0.35, 0.80, cae), pena: mez(0, 0.85, cae), abajo: 0.3 * (1 - cae), mira: [mez(-0.30, 0.06, cae), mez(-0.05, 0.03, cae)] } }, { oreja: e.celular, parpadea: [4.45] });
        camara(...viaje(t, [[w('Suena'), [0.24, 2.44, 2.30], [0.28, 2.26, -2.0], 34], [w('ruega'), [0.26, 2.42, 1.90], [0.30, 2.28, -2.0], 34]]));
      }),
      plano({ tipo: 'PM', en: 'ruega' }, (camara, t) => {
        e.lado('dia', { madre: true, celular: true, hijo: true }); puerta(e, 1); e.pantalla.reloj(13 + t); const nad = gesto(t, w('nadie') - 0.10, 0.36, 0.5); const jun = sube(t, w('ruega') - 0.1, 0.5);
        hijoConPan(e, t, { pos: [0.50, -1.98], giro: mez(-0.30, -0.42, jun), inclina: 0.06 * jun, cabeza: [mez(0.22, 0.04, nad), mez(-0.10, -0.42, nad), 0.05], cara: { boca: -0.45, ancho: 0.050, linea: 1, abre: mez(0.98, 1.16, nad), ceja: mez(0.45, 0.85, nad), pena: 0.75, mira: [mez(-0.24, -0.36, nad), mez(-0.30, 0.02, nad)] } }, { parpadea: [5.75], respira: 0.2 });
        posarConTelefono(M, t, { pos: [-0.52, -1.9], giro: mez(0.30, 0.42, jun), inclina: 0.06 * jun, cabeza: [mez(0.20, 0.02, nad), mez(0.08, 0.42, nad), -0.04], cara: { ...CARAS.duda, abre: mez(1.02, 1.18, nad), pena: 0.9, cejaD: 0.2, abreBoca: mez(0.0, 0.034, nad), linea: 1 - nad, mira: [mez(0.22, 0.36, nad), mez(-0.30, 0.03, nad)] }, manoI: PECHO }, { parpadea: [5.9], respira: 0.2,
          manos: () => ({ manoD: sostener(M, -1, e.celular, { centro: [-0.10, 1.74, -1.18], mira: [0.02, 0.72, -0.70], arriba: [0.02, 0.70, 0.72], angulo: 1.15, baja: 0.075, q: [0.010, -0.052, 0.098], pose: MOSTRAR, codo: [-0.8, -1, 0.1] }) }) }); brillo(M);
        camara(...viaje(t, [[w('ruega'), [0.0, 1.62, 3.60], [0.02, 2.12, -1.95], 34], [w('nadie') - 0.1, [0.0, 1.66, 3.35], [0.02, 2.14, -1.95], 34], [w.fin, [0.0, 1.86, 2.95], [0.02, 2.24, -1.95], 34]]));
      }),
    ],
  });
}
