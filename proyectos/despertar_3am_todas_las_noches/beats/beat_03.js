// Beat 03 — Ciclos de 90 min: esfera trazadora recorriendo la curva real + zoom a 2–4 AM con radar pulsante.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearTrazoAnimado,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearFondoLaboratorioSueno, crearGraficaCiclosCine } from '../utileria/infografiaSueno.js';
import { crearPlacaDiegetica } from '../utileria/escenarioSuenoCine.js';

export const beat03 = componerEscenaCine({
  numero: 3,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#142238', colorSecundario: '#56CCF2', dir: 'izq' },
    sale: { tipo: 'X7', color: '#2E4F7A', foco: [440, 480] },
  },
  planos: [
    {
      id: 'b3_pg_ciclos',
      tipo: 'PG',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.56,
      atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'tracking', x: [-26, 22], zoom: [1.0, 1.09], orig: [360, 500] },
      construir({ capas, paleta }) {
        const lab = crearFondoLaboratorioSueno(capas, { id: 'b3-lab1', emocion: 'tecnico_preciso', acento: '#56CCF2', paleta });
        const graf = crearGraficaCiclosCine(capas.heroe, { id: 'b3-graf', paleta });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.48, id: 'b3-p1-lk' });
        return { lab, graf };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        const pw = evaluarAccionConPeso(tramo(p, 0, 0.35));
        o.graf.actualizar({
          px: mezcla(315, 360, ease.out(tramo(p, 0, 0.28))),
          py: mezcla(545, 495, pw.q),
          esc: mezcla(0.86, 1.03, pw.q),
          avance: tramo(p, 0.08, 0.92, ease.inOut),
          alerta: tramo(p, 0.62, 1.0, ease.out),
          t,
        });
      },
    },
    {
      id: 'b3_pd_franja',
      tipo: 'PD',
      desde: ({ duracion }) => duracion * 0.56,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'pushIn', zoom: [1.02, 1.2], x: [0, -40], orig: [445, 455] },
      construir({ capas, paleta }) {
        const lab = crearFondoLaboratorioSueno(capas, { id: 'b3-lab2', emocion: 'nocturno_cine', acento: '#F2A93B', paleta });
        const graf = crearGraficaCiclosCine(capas.heroe, { id: 'b3-graf2', paleta });
        const circ = crearTrazoAnimado(capas.heroe, { tipo: 'circulo', x: 472, y: 420, ancho: 138, alto: 120, color: '#F2A93B', grosor: 7, id: 'b3-circ' });
        const flecha = crearTrazoAnimado(capas.heroe, { tipo: 'flechaCurva', x: 350, y: 690, ancho: 120, alto: 70, color: '#F2A93B', grosor: 6, id: 'b3-fl' });
        const nota = crearPlacaDiegetica(capas.heroe, 'SUEÑO MUY LIGERO', { id: 'b3-nota', fondo: '#F2A93B', color: '#141B26', borde: '#141B26', ancho: 310, alto: 56, fs: 23 });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.56, id: 'b3-p2-lk' });
        return { lab, graf, circ, flecha, nota };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        o.graf.actualizar({ px: 360, py: 495, esc: 1.03, avance: 1, alerta: 1, t });
        o.circ.actualizar(tramo(p, 0.08, 0.48, ease.out));
        o.flecha.actualizar(tramo(p, 0.25, 0.65, ease.out));
        const pw = evaluarAccionConPeso(tramo(p, 0.2, 0.58));
        o.nota.poner({ x: 360, y: mezcla(810, 748, pw.q), s: mezcla(0.8, 1.02, pw.q), op: tramo(p, 0.16, 0.36) });
      },
    },
  ],
});
