// Beat 15 — Tu alarma natural: sol subiendo + 3 tarjetas volando con checks dibujados → cama al amanecer 06:30.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  aplicarLookEstudio2D,
  crearDestelloEstrella,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearHabitacionNocturna } from '../utileria/escenarioSuenoCine.js';
import { crearChecklistAmanecer } from '../utileria/infografiaSueno.js';

export const beat15 = componerEscenaCine({
  numero: 15,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#FFE4A3', foco: [360, 420] },
    sale: { tipo: 'X7', color: '#FFD27D', foco: [520, 420] },
  },
  planos: [
    {
      id: 'b15_pg_resumen',
      tipo: 'PG',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.65,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true, particulasLuz: 8 },
      camara: { modo: 'dolly', zoom: [1.0, 1.09], orig: [360, 500] },
      construir({ capas }) {
        const hab = crearHabitacionNocturna(capas, { id: 'b15-h1', hora: 'amanecer', emocion: 'alivio_solucion', relojGirado: true, conCama: false, conSiluetaMarco: false });
        const chk = crearChecklistAmanecer(capas.heroe, { id: 'b15-chk' });
        const e1 = crearDestelloEstrella(capas.heroe, { color: '#A5F0CE', tamano: 32, id: 'b15-e1' });
        const e2 = crearDestelloEstrella(capas.heroe, { color: '#B8E5FF', tamano: 32, id: 'b15-e2' });
        const e3 = crearDestelloEstrella(capas.heroe, { color: '#FFE4A3', tamano: 36, id: 'b15-e3' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.54, id: 'b15-p1-lk' });
        return { hab, chk, e1, e2, e3 };
      },
      render(o, t, p) {
        o.hab.actualizar(t, { subidaSol: p });
        o.chk.actualizar({
          px: 360, py: 495, esc: 1.0,
          progresos: [
            tramo(p, 0.04, 0.34, ease.out),
            tramo(p, 0.28, 0.58, ease.out),
            tramo(p, 0.52, 0.84, ease.out),
          ],
        });
        o.e1.actualizar(t, { x: 566, y: 375, tInicio: 1.1, duracion: 0.65, escala: 0.9 });
        o.e2.actualizar(t, { x: 566, y: 495, tInicio: 2.0, duracion: 0.65, escala: 0.9 });
        o.e3.actualizar(t, { x: 566, y: 615, tInicio: 2.9, duracion: 0.75, escala: 1.0 });
      },
    },
    {
      id: 'b15_pm_amanecer',
      tipo: 'PM',
      desde: ({ duracion }) => duracion * 0.65,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'pushIn', zoom: [1.0, 1.13], orig: [380, 650] },
      construir({ capas }) {
        const hab = crearHabitacionNocturna(capas, { id: 'b15-h2', hora: 'amanecer', emocion: 'alivio_solucion', relojTexto: '06:30', relojColor: '#1B9E62' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.6, id: 'b15-p2-lk' });
        return { hab };
      },
      render(o, t, p) {
        o.hab.actualizar(t, { relojTexto: '06:30', relojColor: '#1B9E62', subidaSol: 0.55 + p * 0.4 });
        o.hab.cama.actualizar({ despierto: 0.2, sonreir: 1.0, dormirZ: mezcla(0.95, 0.25, p), t });
      },
    },
  ],
});
