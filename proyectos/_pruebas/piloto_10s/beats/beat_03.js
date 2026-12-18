// Beat 03 · Cierre: el mejor momento es ahora. Sello final, calendario y confeti.
import {
  C, ease, tramo, mezcla, componerBeatPapel2D, secuenciaTransiciones,
  crearCalendario, crearSelloCircular, crearPin, crearAnillo, crearRayas, crearParticulas,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { crearRejillaPuntos, crearManchaPapel, crearNumeroFantasma, crearMarcoRasgado } from '../utileria/propsPiloto.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_03;

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: C.menta,
  titular: { texto: 'EMPIEZA HOY', palabraAcento: 'HOY', colorAcento: C.rojo },
  bomba: { texto: 'AHORA', fondo: C.amarillo, color: C.tinta, t: A.tBomba },
  transicion: secuenciaTransiciones(2, { semilla: 37 }),
  camara: {
    zoom: [1.0, 1.1],
    rot: [-0.4, 0.4],
    punch: [{ t: A.tBomba, amp: 0.09 }],
    sacudidas: [[A.tBomba, 0.16, 11]],
  },
  construir({ capas }) {
    const { fondo, heroe } = capas;
    const medio = capas.medio;
    const frente = capas.frente;
    const rejilla = crearRejillaPuntos(fondo, { color: 'rgba(20,18,31,0.13)', n: 3 });
    const mancha = crearManchaPapel(fondo, { color: C.rosa, n: 3 });
    const fantasma = crearNumeroFantasma(fondo, { numero: '03', color: C.verde });
    const marco = crearMarcoRasgado(medio);
    const cal = crearCalendario(heroe, { mes: 'HOY', num: '1', colorCab: C.rojo });
    const pin = crearPin(frente, { color: C.rojo });
    const sello = crearSelloCircular(frente, { texto: 'DECIDE HOY', color: C.verde, ancho: 360 });
    const anillo = crearAnillo(heroe, { color: C.amarillo });
    const rayas = crearRayas(heroe, { cantidad: 12, color: C.naranja, grosor: 7 });
    const confeti = crearParticulas(frente, 16, 'papel');
    return { rejilla, mancha, fantasma, marco, cal, pin, sello, anillo, rayas, confeti };
  },
  render(o, t, { tBomba, duracion, ctx }) {
    const p = t / duracion;
    o.fx = o.fx || crearFXPantalla(null, { ctx });
    o.fx.flash(t, { inicio: tBomba, duracion: 0.1 });
    o.fx.lineasImpacto(t, { inicio: tBomba, duracion: 0.3, intensidad: 0.8 });
    const qEnt = tramo(t, 0, 0.4, ease.back);

    o.rejilla.poner({ x: 360, y: 640, op: 1 });
    o.mancha.poner({ x: 360 + Math.sin(t * 0.9) * 8, y: 600, s: 1.04, r: Math.sin(t * 0.8) * 2.5, op: 0.9 });
    o.fantasma.poner({ x: 546, y: 440, s: 1, r: -7 + Math.sin(t * 1.1) * 2, op: 0.5 });
    o.marco.poner({ x: 360, y: 585, s: mezcla(0.74, 0.8, qEnt), r: mezcla(-3, 0, qEnt), op: qEnt * 0.8 });

    o.cal.poner({
      x: 360,
      y: 566,
      s: mezcla(0.86, 1, qEnt),
      r: mezcla(-10, 0, qEnt) + Math.sin(t * 1.3) * 1.5,
      op: qEnt,
    });
    o.cal.ponerNumero(String(1 + Math.floor(p * 9))); // Fase C: el día avanza.
    o.pin.poner({ x: 360, y: 452 + Math.sin(t * 1.8) * 3, s: 0.8, r: Math.sin(t * 1.4) * 6, op: tramo(t, 0.1, 0.4) });

    const qSello = tramo(t, tBomba - 0.05, tBomba + 0.2, ease.back);
    o.sello.poner({ x: 360, y: 796, s: mezcla(1.6, 1, qSello), r: -6, op: qSello });

    o.anillo.poner(t, tBomba, { x: 360, y: 566, r0: 46, r1: 270, dur: 0.45, col: C.amarillo });
    o.rayas.poner(t, tBomba, { x: 360, y: 566, r0: 70, r1: 260, largo: 46, dur: 0.38, modo: 'explosion', col: C.naranja });
    o.confeti.poner(t, tBomba, {
      origen: { x: 360, y: 620 },
      vel: [220, 520],
      ang: [0, Math.PI * 2],
      g: 700,
      vida: 1.1,
      semilla: 29,
      escala: 1.2,
    });
  },
});
