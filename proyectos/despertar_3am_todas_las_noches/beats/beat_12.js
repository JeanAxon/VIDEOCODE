// Beat 12 — Qué cenar 3 horas antes: cocina con vapor caliente, reloj retrocediendo 3 h y sustitución del dulce.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  evaluarArcoOrganico,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearTrazoAnimado,
  crearDestelloEstrella,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearCocinaNocturna, crearPlatoCine, crearPlacaDiegetica } from '../utileria/escenarioSuenoCine.js';

export const beat12 = componerEscenaCine({
  numero: 12,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#FFE4A3', foco: [360, 520] },
    sale: { tipo: 'X8', color: '#4D2345', colorSecundario: '#D94E41', dir: 'der' },
  },
  planos: [
    {
      id: 'b12_pg_cocina',
      tipo: 'PG',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.52,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'revealVertical', y: [-24, 8], zoom: [1.0, 1.1], orig: [360, 580] },
      construir({ capas }) {
        const cocina = crearCocinaNocturna(capas, { id: 'b12-coc', conReloj: true });
        const plato = crearPlatoCine(capas.heroe, { id: 'b12-pl', tipo: 'sano' });
        const badge = crearPlacaDiegetica(capas.heroe, '3 H ANTES DE DORMIR', { id: 'b12-bd', fondo: '#14533D', color: '#F2FFE9', borde: '#4ADE80', ancho: 360, alto: 58, fs: 24 });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.52, id: 'b12-p1-lk' });
        return { cocina, plato, badge };
      },
      render(o, t, p) {
        o.cocina.fijarHoraReloj(mezcla(300, 210, ease.inOut(p)), t);
        const ar = evaluarArcoOrganico(tramo(p, 0, 0.4, ease.out), { x: 640, y: 650 }, { x: 360, y: 700 }, { alturaArco: 80, inclinacionMax: 9 });
        o.plato.poner({ x: ar.x, y: ar.y, s: mezcla(0.88, 1.14, ease.out(tramo(p, 0, 0.4))), r: ar.rot, vaporOn: tramo(p, 0.25, 0.9), t });
        const pw = evaluarAccionConPeso(tramo(p, 0.08, 0.42));
        o.badge.poner({ x: 360, y: mezcla(210, 265, pw.q), s: mezcla(0.85, 1, pw.q), op: 1 });
      },
    },
    {
      id: 'b12_pd_fuera_dulce',
      tipo: 'PD',
      desde: ({ duracion }) => duracion * 0.52,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe' },
      camara: { modo: 'pushIn', zoom: [1.0, 1.12], orig: [360, 620] },
      construir({ capas }) {
        const cocina = crearCocinaNocturna(capas, { id: 'b12-coc2', emocion: 'alivio_solucion', conReloj: false });
        const dulce = crearPlatoCine(capas.heroe, { id: 'b12-dl', tipo: 'dulce' });
        const tach = crearTrazoAnimado(capas.heroe, { tipo: 'tachon', x: 220, y: 690, ancho: 210, alto: 80, color: '#FF6B5B', grosor: 11, id: 'b12-tx' });
        const sano = crearPlatoCine(capas.heroe, { id: 'b12-sn', tipo: 'sano' });
        const est = crearDestelloEstrella(capas.heroe, { color: '#A5F0CE', tamano: 38, id: 'b12-es' });
        const badge = crearPlacaDiegetica(capas.heroe, 'PROTEÍNA LIGERA', { id: 'b12-bd2', fondo: '#14533D', color: '#F2FFE9', borde: '#4ADE80', ancho: 320, alto: 58, fs: 24 });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.48, id: 'b12-p2-lk' });
        return { cocina, dulce, tach, sano, est, badge };
      },
      render(o, t, p) {
        o.cocina.fijarHoraReloj(210, t);
        const arD = evaluarArcoOrganico(tramo(p, 0, 0.3, ease.out), { x: 80, y: 660 }, { x: 220, y: 695 }, { alturaArco: 50 });
        o.dulce.poner({ x: arD.x - tramo(p, 0.6, 1.0, ease.in) * 55, y: arD.y, s: 0.78 });
        o.tach.actualizar(tramo(p, 0.16, 0.48, ease.out));
        const arS = evaluarArcoOrganico(tramo(p, 0.24, 0.62, ease.out), { x: 680, y: 640 }, { x: 500, y: 695 }, { alturaArco: 65 });
        o.sano.poner({ x: arS.x, y: arS.y, s: mezcla(0.84, 1.06, tramo(p, 0.24, 0.62, ease.back)), vaporOn: tramo(p, 0.5, 1.0), t });
        o.est.actualizar(t, { x: 500, y: 600, tInicio: 1.85, duracion: 0.8, escala: 1.05 });
        o.badge.poner({ x: 360, y: 265, s: 1, op: tramo(p, 0.1, 0.32) });
      },
    },
  ],
});
