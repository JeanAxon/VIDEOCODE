// Beat 10 — La trampa de quedarse quieto: mirada inquieta techo ↔ reloj avanzando → tensión en mano.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearGloboDialogo2D,
  crearOndaChoque2D,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearHabitacionNocturna } from '../utileria/escenarioSuenoCine.js';

export const beat10 = componerEscenaCine({
  numero: 10,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#1B2845', colorSecundario: '#D95D39', dir: 'izq' },
    sale: { tipo: 'X7', color: '#FFD27D', foco: [360, 520] },
  },
  planos: [
    {
      id: 'b10_pg_techo',
      tipo: 'PG',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.52,
      atmosfera: { emocion: 'tension_urbana', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'holandes', angulo: [-2.4, 2.2], zoom: [1.0, 1.12], orig: [360, 610] },
      construir({ capas }) {
        const hab = crearHabitacionNocturna(capas, { id: 'b10-h1', hora: 'noche', emocion: 'tension_urbana', relojTexto: '03:20', relojColor: '#FF6B5B' });
        const globo = crearGloboDialogo2D(capas.heroe, {
          texto: 'OTRA VEZ...', ladoCola: 'izq', tipo: 'pensamiento',
          fondo: '#1D283E', colorTexto: '#F5EFE8', borde: '#D95D39', ancho: 250, alto: 80, fs: 27, id: 'b10-glo',
        });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.6, id: 'b10-p1-lk' });
        return { hab, globo };
      },
      render(o, t, p) {
        const mins = p < 0.25 ? '03:20' : p < 0.5 ? '03:35' : p < 0.78 ? '03:48' : '03:58';
        o.hab.actualizar(t, { relojTexto: mins, relojColor: '#FF6B5B' });
        o.hab.cama.actualizar({
          despierto: 1,
          levantarCabeza: ease.inOut(tramo(p, 0.35, 0.75)) * 0.45,
          mirarX: mezcla(0, -1, ease.inOut(tramo(p, 0.25, 0.6))),
          mirarY: mezcla(-6, -1, ease.inOut(tramo(p, 0.25, 0.6))),
          inquietud: 0.9, t,
        });
        const pw = evaluarAccionConPeso(tramo(p, 0.1, 0.45));
        o.globo.actualizar(pw.q, { x: 380, y: mezcla(525, 465, pw.q), escala: 1.0 });
      },
    },
    {
      id: 'b10_cam_angustia',
      tipo: 'PM',
      desde: ({ duracion }) => duracion * 0.52,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe' },
      camara: { modo: 'camaraEnMano', intensidad: 3.6, zoom: [1.04, 1.18], orig: [320, 680] },
      construir({ capas }) {
        const hab = crearHabitacionNocturna(capas, { id: 'b10-h2', hora: 'noche', emocion: 'alerta_critica', relojTexto: '04:02', relojColor: '#FF6B5B' });
        const eq = crearGloboDialogo2D(capas.heroe, {
          texto: 'NO PUEDO...', ladoCola: 'izq', tipo: 'dialogo',
          fondo: '#7A1F2B', colorTexto: '#FFF8F0', borde: '#FF8A8A', ancho: 260, alto: 82, fs: 25, id: 'b10-eq',
        });
        const onda = crearOndaChoque2D(capas.heroe, { color: '#FF6B5B', radioMax: 230, grosorBase: 10, id: 'b10-on' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.66, id: 'b10-p2-lk' });
        return { hab, eq, onda };
      },
      render(o, t, p) {
        o.hab.actualizar(t, { relojTexto: p > 0.65 ? '04:12' : '04:02', relojColor: '#FF6B5B' });
        o.hab.cama.actualizar({
          despierto: 1, levantarCabeza: 0.5 + 0.35 * ease.out(tramo(p, 0, 0.45)),
          mirarX: 0.6, inquietud: 1.0, t,
        });
        const pw = evaluarAccionConPeso(tramo(p, 0.08, 0.42));
        o.eq.actualizar(pw.q, { x: 382, y: mezcla(510, 448, pw.q), escala: 1.04 });
        o.onda.actualizar(t, 0.35, { x: 170, y: 642, duracion: 0.72 });
      },
    },
  ],
});
