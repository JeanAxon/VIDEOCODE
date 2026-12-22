// Beat 11 — La prueba de cinco segundos: brazo voltea el reloj 3D contra la pared + celular vuela en arco al escritorio lejano.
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
  crearOndaChoque2D,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearHabitacionNocturna, crearPlacaDiegetica } from '../utileria/escenarioSuenoCine.js';

export const beat11 = componerEscenaCine({
  numero: 11,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#FFD27D', foco: [360, 520] },
    sale: { tipo: 'X7', color: '#FFE4A3', foco: [360, 520] },
  },
  planos: [
    {
      id: 'b11_pm_girar_reloj',
      tipo: 'PM',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.5,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'tracking', x: [-26, 12], zoom: [1.0, 1.1], orig: [215, 650] },
      construir({ capas }) {
        const hab = crearHabitacionNocturna(capas, {
          id: 'b11-h1', hora: 'noche', emocion: 'alivio_solucion',
          relojTexto: '03:00', relojColor: '#FF8C5A', lamparaEncendida: true, conEscritorioLejos: true,
        });
        const badge = crearPlacaDiegetica(capas.heroe, 'GIRA EL RELOJ', { id: 'b11-bd', fondo: '#14533D', color: '#F2FFE9', borde: '#4ADE80', ancho: 280, alto: 58, fs: 24 });
        const est = crearDestelloEstrella(capas.heroe, { color: '#FFE4A3', tamano: 38, id: 'b11-es' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.5, id: 'b11-p1-lk' });
        return { hab, badge, est };
      },
      render(o, t, p) {
        const alcanza = ease.back(tramo(p, 0.08, 0.42)) * (1 - ease.in(tramo(p, 0.58, 0.85)));
        const flip = ease.inOut(tramo(p, 0.34, 0.62));
        o.hab.actualizar(t, { flipReloj: flip, lampara: mezcla(0.95, 0.55, tramo(p, 0.6, 1.0)) });
        o.hab.cama.actualizar({
          despierto: mezcla(0.9, 0.08, tramo(p, 0.55, 0.92)),
          alcanceBrazo: alcanza,
          levantarCabeza: alcanza * 0.45,
          sonreir: tramo(p, 0.48, 0.9),
          dormirZ: tramo(p, 0.68, 1.0),
          t,
        });
        const pw = evaluarAccionConPeso(tramo(p, 0.08, 0.42));
        o.badge.poner({ x: 360, y: mezcla(210, 265, pw.q), s: mezcla(0.84, 1, pw.q), op: tramo(p, 0.06, 0.25) });
        o.est.actualizar(t, { x: 170, y: 642, tInicio: 1.45, duracion: 0.85, escala: 1.05 });
      },
    },
    {
      id: 'b11_pg_cel_lejos',
      tipo: 'PG',
      desde: ({ duracion }) => duracion * 0.5,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'dolly', zoom: [1.0, 1.1], x: [-12, 20], orig: [515, 675] },
      construir({ capas }) {
        const hab = crearHabitacionNocturna(capas, {
          id: 'b11-h2', hora: 'noche', emocion: 'alivio_solucion',
          relojGirado: true, lamparaEncendida: true, conEscritorioLejos: true,
        });
        const flecha = crearTrazoAnimado(capas.heroe, { tipo: 'flechaCurva', x: 430, y: 585, ancho: 250, alto: 85, color: '#4ADE80', grosor: 9, id: 'b11-fl' });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#4ADE80', radioMax: 150, grosorBase: 8, id: 'b11-on' });
        const badge = crearPlacaDiegetica(capas.heroe, 'CELULAR LEJOS', { id: 'b11-bd2', fondo: '#14533D', color: '#F2FFE9', borde: '#4ADE80', ancho: 290, alto: 58, fs: 24 });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.52, id: 'b11-p2-lk' });
        return { hab, flecha, onda, badge };
      },
      render(o, t, p) {
        // Vuelo real del smartphone desde el buró hasta el escritorio lejano!
        const ar = evaluarArcoOrganico(tramo(p, 0.08, 0.58, ease.out), { x: 240, y: 650 }, { x: 616, y: 646 }, { alturaArco: 160, inclinacionMax: 24 });
        o.hab.actualizar(t, {
          relojGirado: true, lampara: 0.65,
          celLejosPos: { x: ar.x, y: ar.y, rot: ar.rot, op: 1 },
        });
        o.hab.cama.actualizar({ despierto: 0.06, sonreir: 0.95, dormirZ: 0.95, t });
        o.flecha.actualizar(tramo(p, 0.14, 0.58, ease.out));
        o.onda.actualizar(t, 1.75, { x: 616, y: 646, duracion: 0.72 });
        const pw = evaluarAccionConPeso(tramo(p, 0.1, 0.42));
        o.badge.poner({ x: 360, y: mezcla(210, 265, pw.q), s: mezcla(0.86, 1, pw.q), op: 1 });
      },
    },
  ],
});
