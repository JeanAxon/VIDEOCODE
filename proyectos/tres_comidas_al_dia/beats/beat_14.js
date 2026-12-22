// Beat 14 — Regla clara (callback visual al Beat 01 sin reloj industrial, 4 micro-planos con tiempoPalabra, 0 See-Say):
// P1 (PD holandes(rot)): El reloj de fábrica 3× se tacha y desvanece bajo la luz del comedor.
// P2 (PM dolly en "no"): Comedor luminoso con mesa (conMesa: true); protagonista tranquilo junto a bandejas 2× y 3×.
// P3 (PR tracking en "eso"): Protagonista feliz hablando relajado ante su mesa soleada (0 píldoras See-Say).
// P4 (PG pushIn en "siempre"): Ventanal solar desplegando el arco diurno 07:00-19:00 con destello en "luz".
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  aplicarLookEstudio2D,
  crearDestelloEstrella,
  crearTrazoAnimado,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearComedorSolCine, PROTA_COMIDA } from '../utileria/escenariosComidaCine.js';
import { crearRelojFabricaCine, crearArcoSolarCine, crearBandejaMultiCine } from '../utileria/propsComidaCine.js';

const tCorteNo = Math.max(0.8, tiempoPalabra(ANCLAS, 14, 'necesitas').t0 - 0.28);
const tCorteEso = Math.max(tCorteNo + 1.0, tiempoPalabra(ANCLAS, 14, 'eso').t0 - 0.14);
const tCorteSiempre = Math.max(tCorteEso + 0.8, tiempoPalabra(ANCLAS, 14, 'siempre').t0 - 0.14);
const tLuzLocal = Math.max(0.25, tiempoPalabra(ANCLAS, 14, 'luz').t0 - tCorteSiempre - 0.12);

export const beat14 = componerEscenaCine({
  numero: 14,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#F7C96B', foco: [360, 480] },
    sale: { tipo: 'X8', color: '#48A07A', colorSecundario: '#FFE2A6', dir: 'izq' },
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteNo) — PD holandés(rot): reloj industrial 3× tachado y retirado
    {
      id: 'b14_p1_libera',
      tipo: 'PD',
      desde: 0,
      hasta: tCorteNo,
      atmosfera: { emocion: 'revelacion_editorial', dof: 'heroe', rayosLuz: true, particulasLuz: 7 },
      camara: { modo: 'holandes', rot: [-1.8, 0.4], zoom: [1.5, 1.6], orig: [360, 470] },
      construir({ capas }) {
        const coc = crearComedorSolCine(capas, { id: 'b14-p1', conMesa: false });
        const rel = crearRelojFabricaCine(capas.heroe, { id: 'b14-rel', etiqueta: '3×' });
        const tach = crearTrazoAnimado(capas.heroe, {
          tipo: 'tachon',
          x: 360,
          y: 470,
          ancho: 210,
          alto: 195,
          color: '#3E8E6B',
          grosor: 13,
          id: 'b14-tach',
        });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.54, id: 'b14-p1-lk' });
        return { coc, rel, tach };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.rel.poner({
          x: 360,
          y: 470,
          s: mezcla(1.06, 0.78, ease.in(tramo(p, 0.25, 0.92))),
          r: mezcla(0, 18, p),
          op: mezcla(1, 0.35, tramo(p, 0.3, 0.92)),
          horaDeg: t * 35,
          minDeg: t * 90,
          engDeg: t * 12,
        });
        o.tach.actualizar(t, { tInicio: 0.28, duracion: 0.34 });
      },
    },
    // PLANO 2 (tCorteNo -> tCorteEso) — PM comedor soleado con mesa + bandejas 2× y 3× conviviendo
    {
      id: 'b14_p2_libre',
      tipo: 'PM',
      desde: tCorteNo,
      hasta: tCorteEso,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true, particulasLuz: 8 },
      camara: { modo: 'dolly', zoom: [1.15, 1.24], orig: [360, 590] },
      construir({ capas }) {
        const coc = crearComedorSolCine(capas, { id: 'b14-p2', conMesa: true, estiloMesa: 'madera' });
        const pj = crearPersonajeCine(coc.detrasMesa, {
          id: 'b14-pj2',
          ...PROTA_COMIDA,
          x: 360,
          y: coc.sueloY,
          escala: 1.2,
          mirar: 1,
          expresionInicial: 'alivio',
        });
        const p2 = crearBandejaMultiCine(capas.heroe, { id: 'b14-pl2', cantidad: 2, etiqueta: '2× DÍA', color: '#3E8E6B' });
        const p3 = crearBandejaMultiCine(capas.heroe, { id: 'b14-pl3', cantidad: 3, etiqueta: '3× DÍA', color: '#D48A2C' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.56, id: 'b14-p2-lk' });
        return { coc, pj, p2, p3 };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.pj.descansar(t, {
          socketAsiento: { x: 360, y: o.coc.socketAsiento?.y ?? 747 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
          expresion: 'alivio',
          semilla: 14,
        });
        const ySurf = o.coc.socketSuperficie?.y ?? 725;
        o.p2.poner({ x: 224, y: ySurf + 22, s: mezcla(0.62, 0.72, ease.back(tramo(p, 0, 0.42))), op: 1 });
        o.p3.poner({ x: 496, y: ySurf + 22, s: mezcla(0.62, 0.72, ease.back(tramo(p, 0.18, 0.6))), op: 1 });
      },
    },
    // PLANO 3 (tCorteEso -> tCorteSiempre) — PR tracking(desde/hasta): protagonista tranquilo sonriendo
    {
      id: 'b14_p3_tranquilo',
      tipo: 'PR',
      desde: tCorteEso,
      hasta: tCorteSiempre,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', rayosLuz: true, particulasLuz: 7 },
      camara: {
        modo: 'tracking',
        desde: [332, 585],
        hasta: [388, 575],
        zoom: [1.32, 1.4],
        orig: [360, 585],
      },
      construir({ capas }) {
        const coc = crearComedorSolCine(capas, { id: 'b14-p3', conMesa: true, estiloMesa: 'madera' });
        const pj = crearPersonajeCine(coc.detrasMesa, {
          id: 'b14-pj3',
          ...PROTA_COMIDA,
          x: 360,
          y: coc.sueloY,
          escala: 1.24,
          mirar: 1,
          expresionInicial: 'feliz',
        });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.56, id: 'b14-p3-lk' });
        return { coc, pj };
      },
      render(o, t) {
        o.coc.actualizar(t);
        o.pj.hablar(t, {
          socketAsiento: { x: 360, y: o.coc.socketAsiento?.y ?? 747 },
          socketSuperficie: o.coc.socketSuperficie,
          sueloY: o.coc.sueloY,
          expresion: 'feliz',
          semilla: 15,
        });
      },
    },
    // PLANO 4 (tCorteSiempre -> duracion) — PG arco solar luminoso + destello sincronizado a "luz"
    {
      id: 'b14_p4_luz',
      tipo: 'PG',
      desde: tCorteSiempre,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true, particulasLuz: 8 },
      camara: { modo: 'pushIn', zoom: [0.96, 1.06], orig: [360, 505] },
      construir({ capas }) {
        const coc = crearComedorSolCine(capas, { id: 'b14-p4', conMesa: false });
        const arco = crearArcoSolarCine(capas.heroe, { id: 'b14-arco' });
        const star = crearDestelloEstrella(capas.heroe, { color: '#FFE69C', tamano: 44, id: 'b14-st' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.58, id: 'b14-p4-lk' });
        return { coc, arco, star };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.arco.poner({ x: 360, y: 505, s: 1.02, progresoSol: ease.out(tramo(p, 0.04, 0.85)) });
        o.star.actualizar(t, { x: 360, y: 315, tInicio: tLuzLocal, duracion: 0.85, escala: 1.05 });
      },
    },
  ],
});
