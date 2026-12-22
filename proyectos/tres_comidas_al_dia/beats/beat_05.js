// Beat 05 — Quince ensayos clínicos (4 micro-planos sincronizados con tiempoPalabra, 0 See-Say, ritmo < 3 s):
// P1 (PG dolly): Laboratorio limpio (conMesa: false) + monitor "15 ENSAYOS"; médica señala el monitor.
// P2 (PM pushIn en "quemar"): Mesa clínica (conMesa: true) con médica evaluando el protocolo científico.
// P3 (PM tracking en "dos"): Entran secuencialmente las 3 bandejas ilustradas (2×, 3×, 6×) en "dos", "tres", "seis".
// P4 (PD pushIn en "sin"): Comparativa de grasa perdida empatada "= IGUAL" con onda, destello y flash (0 medallón See-Say).
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  aplicarLookEstudio2D,
  crearDestelloEstrella,
  crearOndaChoque2D,
  crearPersonajeCine,
  crearPedestalCine,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearLaboratorioComidaCine } from '../utileria/escenariosComidaCine.js';
import { crearBandejaMultiCine, crearComparativaGrasaCine } from '../utileria/propsComidaCine.js';

const tCorteQuemar = Math.max(0.4, tiempoPalabra(ANCLAS, 5, 'quemar').t0 - 0.12);
const tCorteDos = Math.max(tCorteQuemar + 0.8, tiempoPalabra(ANCLAS, 5, 'dos').t0 - 0.14);
const tCorteSin = Math.max(tCorteDos + 0.8, tiempoPalabra(ANCLAS, 5, 'sin').t0 - 0.12);
const tTresLocal = Math.max(0.4, tiempoPalabra(ANCLAS, 5, 'tres').t0 - tCorteDos - 0.12);
const tSeisLocal = Math.max(tTresLocal + 0.35, tiempoPalabra(ANCLAS, 5, 'seis').t0 - tCorteDos - 0.12);
const tVentajaLocal = Math.max(0.25, tiempoPalabra(ANCLAS, 5, 'ventaja').t0 - tCorteSin - 0.1);

export const beat05 = componerEscenaCine({
  numero: 5,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#244666', colorSecundario: '#7FE3F4', dir: 'der' },
    sale: { tipo: 'X7', color: '#4BA4C4', foco: [360, 480] },
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteQuemar) — PG laboratorio sin mesa + médica señalando monitor
    {
      id: 'b5_p1_lab',
      tipo: 'PG',
      desde: 0,
      hasta: tCorteQuemar,
      atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'dolly', zoom: [0.96, 1.04], orig: [360, 480] },
      construir({ capas }) {
        const lab = crearLaboratorioComidaCine(capas, { id: 'b5-p1', tituloMonitor: '15 ENSAYOS', conMesa: false });
        const doc = crearPersonajeCine(capas.heroe, {
          id: 'b5-doc1',
          rol: 'medico',
          x: 508,
          y: lab.sueloY,
          escala: 1.24,
          mirar: -1,
          expresionInicial: 'pensativo',
        });
        crearPedestalCine(capas.medio, { id: 'b5-pd', x: 222, yTope: 672, yBase: 892, ancho: 296, estilo: 'laboratorio' });
        const ban = crearBandejaMultiCine(capas.heroe, { id: 'b5-p1-b', cantidad: 3, etiqueta: '3× DÍA', color: '#F0B44C' });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.54, id: 'b5-p1-lk' });
        return { lab, doc, ban };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.doc.senalar(t, { tInicio: 0.14, expresion: 'pensativo' });
        o.ban.poner({ x: 222, y: 642, s: mezcla(0.9, 1.08, ease.back(tramo(p, 0.06, 0.45))), op: 1 });
      },
    },
    // PLANO 2 (tCorteQuemar -> tCorteDos) — PM mesa clínica con médica comparando protocolo
    {
      id: 'b5_p2_protocolo',
      tipo: 'PM',
      desde: tCorteQuemar,
      hasta: tCorteDos,
      atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'pushIn', zoom: [1.15, 1.24], orig: [360, 560] },
      construir({ capas }) {
        const lab = crearLaboratorioComidaCine(capas, { id: 'b5-p2', tituloMonitor: '', conMesa: true });
        const doc = crearPersonajeCine(lab.detrasMesa, {
          id: 'b5-doc2',
          rol: 'medico',
          x: 160,
          y: lab.sueloY,
          escala: 1.2,
          mirar: 1,
          expresionInicial: 'pensativo',
        });
        const comp = crearComparativaGrasaCine(capas.heroe, { id: 'b5-comp2' });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.54, id: 'b5-p2-lk' });
        return { lab, doc, comp };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.doc.hablar(t, {
          socketAsiento: { x: 160, y: o.lab.socketAsiento?.y ?? 747 },
          socketSuperficie: o.lab.socketSuperficie,
          sueloY: o.lab.sueloY,
          expresion: 'pensativo',
          semilla: 5,
        });
        o.comp.poner({ x: 446, y: 520, s: 0.68, progreso: ease.out(tramo(p, 0.15, 0.85)), revelarIgual: 0 });
      },
    },
    // PLANO 3 (tCorteDos -> tCorteSin) — PR tracking(desde/hasta) con bandejas 2×, 3×, 6× sincronizadas
    {
      id: 'b5_p3_opciones',
      tipo: 'PM',
      desde: tCorteDos,
      hasta: tCorteSin,
      atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', particulasLuz: 6 },
      camara: {
        modo: 'tracking',
        desde: [346, 560],
        hasta: [374, 560],
        zoom: [1.12, 1.18],
        orig: [360, 620],
      },
      construir({ capas }) {
        const lab = crearLaboratorioComidaCine(capas, { id: 'b5-p3', tituloMonitor: '', conMesa: true, mesaOpciones: { ancho: 660 } });
        const doc = crearPersonajeCine(lab.detrasMesa, { id: 'b5-doc3', rol: 'medico', x: 360, y: lab.sueloY, escala: 1.3, mirar: 1, expresionInicial: 'pensativo' });
        const d2 = crearBandejaMultiCine(capas.heroe, { id: 'b5-d2', cantidad: 2, etiqueta: '2× DÍA', color: '#48C4A0' });
        const d3 = crearBandejaMultiCine(capas.heroe, { id: 'b5-d3', cantidad: 3, etiqueta: '3× DÍA', color: '#F0B44C' });
        const d6 = crearBandejaMultiCine(capas.heroe, { id: 'b5-d6', cantidad: 6, etiqueta: '6× DÍA', color: '#E3725B' });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.56, id: 'b5-p3-lk' });
        return { lab, doc, d2, d3, d6 };
      },
      render(o, t) {
        o.lab.actualizar(t);
        o.doc.hablar(t, {
          socketAsiento: { x: 360, y: o.lab.socketAsiento?.y ?? 747 },
          sueloY: o.lab.sueloY,
          socketSuperficie: o.lab.socketSuperficie,
          expresion: 'pensativo',
          semilla: 9,
        });
        o.d2.poner({ x: 164, y: 742, s: mezcla(0.58, 0.7, ease.back(tramo(t, 0.0, 0.34))), op: tramo(t, 0, 0.12) });
        o.d3.poner({ x: 360, y: 742, s: mezcla(0.58, 0.7, ease.back(tramo(t, tTresLocal, tTresLocal + 0.34))), op: tramo(t, tTresLocal, tTresLocal + 0.12) });
        o.d6.poner({ x: 556, y: 742, s: mezcla(0.58, 0.7, ease.back(tramo(t, tSeisLocal, tSeisLocal + 0.34))), op: tramo(t, tSeisLocal, tSeisLocal + 0.12) });
      },
    },
    // PLANO 4 (tCorteSin -> duracion) — PD empate "= IGUAL" con onda, destello y flash (0 See-Say)
    {
      id: 'b5_p4_empate',
      tipo: 'PD',
      desde: tCorteSin,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'revelacion_editorial', dof: 'heroe', particulasLuz: 7 },
      camara: {
        modo: 'pushIn',
        zoom: [1.55, 1.66],
        orig: [360, 515],
        sacudidas: [{ t: tVentajaLocal, amp: 12, dur: 0.24 }],
      },
      construir({ capas, ctx }) {
        const lab = crearLaboratorioComidaCine(capas, { id: 'b5-p4', tituloMonitor: null, conMesa: false });
        const comp = crearComparativaGrasaCine(capas.heroe, { id: 'b5-comp' });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#48C4A0', radioMax: 220, grosorBase: 10, id: 'b5-onda' });
        const star = crearDestelloEstrella(capas.heroe, { color: '#FFE69C', tamano: 36, id: 'b5-st' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.58, id: 'b5-p4-lk' });
        return { lab, comp, onda, star, fx };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.comp.poner({ x: 360, y: 515, s: 0.72, progreso: ease.out(tramo(p, 0.04, 0.48)), revelarIgual: tramo(p, 0.36, 0.62) });
        o.onda.actualizar(t, tVentajaLocal, { x: 360, y: 515, duracion: 0.62 });
        o.star.actualizar(t, { x: 492, y: 455, tInicio: tVentajaLocal + 0.04, duracion: 0.72, escala: 0.95 });
        o.fx.flash(tramo(t, tVentajaLocal, tVentajaLocal + 0.14), { inicio: 0, duracion: 1, opacidadMax: 0.18 });
      },
    },
  ],
});
