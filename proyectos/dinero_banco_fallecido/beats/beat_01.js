// Beat 01 — «TU FAMILIA NO COBRA PRIMERO» · Acto 1 (durazno · gancho).
// Idea: fotograma 0 ya encuadrado con dispensador TU TURNO + tarjeta genérica; salen tickets 1 DEUDAS, 2 IMPUESTO, 3 FAMILIA.
import { C, obtenerPapel, crearTarjeta, crearTicket, crearBillete, crearPegatina, volarBillete } from '../utileria/papel2d.js';
import { crearDispensadorTurnos } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_01;
const SFX = sfxEn(1);
const tW = SFX.whoosh_entrada?.[0] ?? 1.41;
const tI = SFX.impacto_suave?.[0] ?? 3.38;
const tBomba = Math.max(0.35, tW - 0.04);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const dispensador = crearDispensadorTurnos(medio);
  const tarjeta = crearTarjeta(heroe, { saldo: '$ •••••' }); // saldo genérico (sin cifra, rigor §9.3)
  const t1 = crearTicket(heroe, { num: '1', label: 'DEUDAS', color: C.rojo });
  const t2 = crearTicket(heroe, { num: '2', label: 'IMPUESTO', color: C.violeta });
  const t3 = crearTicket(heroe, { num: '3', label: 'FAMILIA', color: C.naranja, texto: C.tinta });
  const billetes = Array.from({ length: 6 }, () => crearBillete(frente));
  const interr = crearPegatina(frente, { fs: 58, relleno: '2px 20px 6px', radio: 16 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'TU FAMILIA NO COBRA PRIMERO',
    palabraAcento: 'FAMILIA',
    colorAcento: C.naranja,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'COBRAR',
    fondo: C.verde,
    color: C.tinta,
    fs: 68,
    x: 360,
    y: 288,
    rotFinal: -3,
    extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_01', { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { dispensador, tarjeta, t1, t2, t3, billetes, interr, titular, bomba, subtitulos };
}

function render(o, t) {
  // Fotograma 0 ya encuadrado: dispensador + tarjeta visibles desde t=0 (corrige H6)
  const qDesp = tramo(t, 0.35, 0.8, ease.out);
  o.dispensador.poner({ x: mezcla(210, 178, qDesp), y: 452, s: 0.72, r: -4, op: 1 });
  o.tarjeta.poner({ x: mezcla(468, 454, qDesp), y: 458, s: 0.56, r: 2.5, op: 1 });

  // Tickets 1 y 2 entran antes del vuelo de billetes (y dentro de 290..856)
  const q1 = tramo(t, 0.45, 0.85, ease.back);
  const q2 = tramo(t, 0.85, 1.25, ease.back);
  const q3 = tramo(t, 2.25, 2.7, ease.back);
  o.t1.poner({ x: mezcla(-300, 352, q1), y: 604, s: 0.72, r: -2, op: q1 > 0.01 ? 1 : 0 });
  o.t2.poner({ x: mezcla(1020, 372, q2), y: 702, s: 0.72, r: 1.5, op: q2 > 0.01 ? 1 : 0 });
  const meneo = t > 2.75 ? Math.sin((t - 2.75) * 28) * 2.4 * Math.max(0, 1 - (t - 2.75) * 1.1) : 0;
  o.t3.poner({ x: mezcla(-300, 356, q3), y: 800, s: 0.72, r: -1.2 + meneo, op: q3 > 0.01 ? 1 : 0 });

  // Billetes vuelan en arco hacia tickets 1 y 2 sincronizados en w1.41
  const origen = { x: 454, y: 458 };
  const dests = [{ x: 352, y: 604 }, { x: 352, y: 604 }, { x: 352, y: 604 }, { x: 372, y: 702 }, { x: 372, y: 702 }, { x: 372, y: 702 }];
  o.billetes.forEach((b, i) => {
    const ini = tW - 0.04 + i * 0.22;
    volarBillete(b, (t - ini) / 0.65, origen, dests[i], { arco: 72 + (i % 3) * 18, giro: 170 + i * 24, s0: 0.42, s1: 0.26, fase: i * 33 });
  });

  // Sello "?" cae sobre el turno 3 en i3.38
  const qQ = tramo(t, tI - 0.04, tI + 0.24, ease.back);
  o.interr.poner({ texto: '?', fondo: C.blanco, color: C.rojo, x: 590, y: 792, s: mezcla(1.6, 1, qQ), r: 8, op: qQ });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat01 = {
  id: 'beat_01',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(1, C.durazno, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [-0.5, 0.5],
      pullBack: true,
      punch: [{ t: tI - 0.04, amp: 0.07 }],
      sacudidas: [[tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X6_INICIAL', foco: [360, 520] },
      sale: { tipo: 'X1', color: C.violeta, dir: 'der' },
    });
  },
};
