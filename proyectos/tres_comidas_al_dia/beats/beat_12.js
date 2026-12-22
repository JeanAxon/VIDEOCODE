// Beat 12 — Quién no debe ayunar: diabetes e insulina (4 micro-planos con tiempoPalabra, 0 See-Say):
// P1 (PG dolly): Laboratorio (conMesa: false); médica advierte sobre bandeja 2× tachada.
// P2 (PM tracking en "segura"): Mesa clínica (conMesa: true); médica explica precaución al paciente.
// P3 (PD pushIn en "quien"): Pluma de insulina + glucómetro digital clínico entrando en detalle.
// P4 (PR holandes(rot) en "sufrir"): Glucómetro cae a 54 mg/dL en rojo alerta con onda y flash en "baja".
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  mezcla,
  aplicarLookEstudio2D,
  crearOndaChoque2D,
  crearPersonajeCine,
  crearPedestalCine,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearLaboratorioComidaCine, PROTA_COMIDA } from '../utileria/escenariosComidaCine.js';
import { crearBandejaMultiCine, crearGlucometroInsulinaCine } from '../utileria/propsComidaCine.js';

const tCorteSegura = Math.max(0.8, tiempoPalabra(ANCLAS, 12, 'segura').t0 - 0.14);
const tCorteQuien = Math.max(tCorteSegura + 0.9, tiempoPalabra(ANCLAS, 12, 'quien').t0 - 0.12);
const tCorteSufrir = Math.max(tCorteQuien + 1.0, tiempoPalabra(ANCLAS, 12, 'sufrir').t0 - 0.14);
const tGolpeBajaLocal = Math.max(0.25, tiempoPalabra(ANCLAS, 12, 'baja').t0 - tCorteSufrir - 0.12);

export const beat12 = componerEscenaCine({
  numero: 12,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#D45746', foco: [360, 480] },
    sale: { tipo: 'X8', color: '#3E5F73', colorSecundario: '#F7C96B', dir: 'der' },
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteSegura) — PG laboratorio + médica advirtiendo sobre ayuno tachado
    {
      id: 'b12_p1_alerta',
      tipo: 'PG',
      desde: 0,
      hasta: tCorteSegura,
      atmosfera: { emocion: 'tension_urbana', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'dolly', zoom: [0.96, 1.04], orig: [360, 520] },
      construir({ capas }) {
        const lab = crearLaboratorioComidaCine(capas, {
          id: 'b12-p1',
          tituloMonitor: 'PRECAUCIÓN',
          variante: 'consulta',
          conMesa: false,
        });
        const doc = crearPersonajeCine(capas.heroe, {
          id: 'b12-doc1',
          rol: 'medico',
          x: 508,
          y: lab.sueloY,
          escala: 1.22,
          mirar: -1,
          expresionInicial: 'incomodo',
        });
        crearPedestalCine(capas.medio, { id: 'b12-pd', x: 222, yTope: 672, yBase: 892, ancho: 296, estilo: 'laboratorio' });
        const ban = crearBandejaMultiCine(capas.heroe, {
          id: 'b12-b2',
          cantidad: 2,
          etiqueta: '2× DÍA',
          color: '#D4483B',
        });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.56, id: 'b12-p1-lk' });
        return { lab, doc, ban };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.doc.reaccionar(t, { expresion: 'incomodo', tInicio: 0.12 });
        o.ban.poner({
          x: 222,
          y: 642,
          s: mezcla(0.9, 1.08, ease.back(tramo(p, 0.05, 0.48))),
          tachado: tramo(p, 0.2, 0.58),
          op: 1,
        });
      },
    },
    // PLANO 2 (tCorteSegura -> tCorteQuien) — PM mesa clínica: médica orientando al paciente
    {
      id: 'b12_p2_consulta',
      tipo: 'PM',
      desde: tCorteSegura,
      hasta: tCorteQuien,
      atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', particulasLuz: 6 },
      camara: {
        modo: 'tracking',
        desde: [330, 575],
        hasta: [390, 565],
        zoom: [1.15, 1.24],
        orig: [360, 575],
      },
      construir({ capas }) {
        const lab = crearLaboratorioComidaCine(capas, {
          id: 'b12-p2',
          tituloMonitor: '',
          variante: 'consulta',
          conMesa: true,
        });
        const doc = crearPersonajeCine(lab.detrasMesa, {
          id: 'b12-doc2',
          rol: 'medico',
          x: 222,
          y: lab.sueloY,
          escala: 1.36,
          mirar: 1,
          expresionInicial: 'pensativo',
        });
        const pac = crearPersonajeCine(lab.detrasMesa, {
          id: 'b12-pac2',
          ...PROTA_COMIDA,
          x: 498,
          y: lab.sueloY,
          escala: 1.36,
          mirar: -1,
          expresionInicial: 'pensativo',
        });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.54, id: 'b12-p2-lk' });
        return { lab, doc, pac };
      },
      render(o, t) {
        o.lab.actualizar(t);
        o.doc.hablar(t, {
          socketAsiento: { x: 222, y: o.lab.socketAsiento?.y ?? 747 },
          socketSuperficie: o.lab.socketSuperficie,
          sueloY: o.lab.sueloY,
          expresion: 'pensativo',
          semilla: 12,
        });
        o.pac.sentado(t, {
          socketAsiento: { x: 498, y: o.lab.socketAsiento?.y ?? 747 },
          socketSuperficie: o.lab.socketSuperficie,
          sueloY: o.lab.sueloY,
          expresion: 'pensativo',
          semilla: 13,
        });
      },
    },
    // PLANO 3 (tCorteQuien -> tCorteSufrir) — PD detalle pluma de insulina + glucómetro digital
    {
      id: 'b12_p3_insulina',
      tipo: 'PD',
      desde: tCorteQuien,
      hasta: tCorteSufrir,
      atmosfera: { emocion: 'tension_urbana', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'pushIn', zoom: [1.46, 1.56], orig: [360, 760] },
      construir({ capas }) {
        const lab = crearLaboratorioComidaCine(capas, {
          id: 'b12-p3',
          tituloMonitor: null,
          variante: 'consulta',
          conMesa: true,
          monitorY: 258,
        });
        const glu = crearGlucometroInsulinaCine(capas.heroe, { id: 'b12-glu1' });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.56, id: 'b12-p3-lk' });
        return { lab, glu };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.glu.poner({
          x: 360,
          y: 636,
          s: mezcla(0.84, 0.96, ease.back(tramo(p, 0, 0.45))),
          progresoBaja: ease.out(tramo(p, 0.25, 0.95)) * 0.35,
          t,
        });
      },
    },
    // PLANO 4 (tCorteSufrir -> duracion) — PR holandés(rot): hipoglucemia 54 mg/dL en rojo + onda y flash
    {
      id: 'b12_p4_hipoglucemia',
      tipo: 'PR',
      desde: tCorteSufrir,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', particulasLuz: 7 },
      camara: {
        modo: 'holandes',
        rot: [-1.4, 2.2],
        zoom: [1.32, 1.42],
        orig: [360, 760],
        sacudidas: [{ t: tGolpeBajaLocal, amp: 12, dur: 0.24 }],
      },
      construir({ capas, ctx }) {
        const lab = crearLaboratorioComidaCine(capas, {
          id: 'b12-p4',
          tituloMonitor: null,
          variante: 'consulta',
          conMesa: true,
          monitorY: 258,
        });
        const glu = crearGlucometroInsulinaCine(capas.heroe, { id: 'b12-glu2' });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#FF6B5C', radioMax: 240, grosorBase: 10, id: 'b12-o4' });
        const fx = crearFXPantalla(null, { ctx });
        aplicarLookEstudio2D(capas, 'editorial_revista', { intensidad: 0.6, id: 'b12-p4-lk' });
        return { lab, glu, onda, fx };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.glu.poner({
          x: 360,
          y: 632,
          s: 1.0,
          progresoBaja: mezcla(0.38, 1.0, ease.inOut(tramo(p, 0.04, 0.56))),
          t,
        });
        o.onda.actualizar(t, tGolpeBajaLocal, { x: 438, y: 606, duracion: 0.62 });
        o.fx.flash(tramo(t, tGolpeBajaLocal, tGolpeBajaLocal + 0.14), { inicio: 0, duracion: 1, opacidadMax: 0.18 });
      },
    },
  ],
});
