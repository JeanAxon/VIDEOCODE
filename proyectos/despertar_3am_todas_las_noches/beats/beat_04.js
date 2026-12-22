// Beat 04 — La caída de glucosa: plato y copa entran en arco con oleaje + glucosa se desploma con esfera trazadora.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  evaluarArcoOrganico,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearCocinaNocturna, crearPlatoCine, crearCopaVinoCine } from '../utileria/escenarioSuenoCine.js';
import { crearCurvaBiologicaCine } from '../utileria/infografiaSueno.js';

export const beat04 = componerEscenaCine({
  numero: 4,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#2E4F7A', foco: [440, 480] },
    sale: { tipo: 'X8', color: '#8F1D2C', colorSecundario: '#F29F3D', dir: 'der' },
  },
  planos: [
    {
      id: 'b4_pm_cocina',
      tipo: 'PM',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.48,
      atmosfera: { emocion: 'cotidiano_calido', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'revealVertical', y: [-30, 8], zoom: [1.0, 1.1], orig: [360, 620] },
      construir({ capas }) {
        const cocina = crearCocinaNocturna(capas, { id: 'b4-coc', conReloj: true });
        const plato = crearPlatoCine(capas.heroe, { id: 'b4-plato', tipo: 'dulce' });
        const copa = crearCopaVinoCine(capas.heroe, { id: 'b4-copa' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.48, id: 'b4-p1-lk' });
        return { cocina, plato, copa };
      },
      render(o, t, p) {
        o.cocina.fijarHoraReloj(mezcla(250, 345, ease.inOut(p)), t);
        const arP = evaluarArcoOrganico(tramo(p, 0, 0.36, ease.out), { x: 80, y: 650 }, { x: 268, y: 694 }, { alturaArco: 70, inclinacionMax: 8 });
        const arC = evaluarArcoOrganico(tramo(p, 0.14, 0.52, ease.out), { x: 650, y: 540 }, { x: 525, y: 598 }, { alturaArco: 60, inclinacionMax: 10 });
        o.plato.poner({ x: arP.x, y: arP.y, s: mezcla(0.86, 1.08, tramo(p, 0, 0.36, ease.back)), r: arP.rot });
        const tiltC = p > 0.52 ? mezcla(0, -14, ease.inOut(tramo(p, 0.52, 0.78))) + mezcla(0, 10, ease.out(tramo(p, 0.78, 1.0))) : arC.rot;
        o.copa.poner({ x: arC.x, y: arC.y, s: mezcla(0.86, 1.04, tramo(p, 0.14, 0.52, ease.back)), r: tiltC, oleaje: Math.sin(t * 4.5) * tramo(p, 0.38, 1.0) });
      },
    },
    {
      id: 'b4_hol_glucosa',
      tipo: 'PD',
      desde: ({ duracion }) => duracion * 0.48,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alerta_critica', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'holandes', angulo: [0.5, -3.2], zoom: [1.0, 1.15], orig: [360, 500], sacudidas: [{ t: 1.9, amp: 12, dur: 0.25 }] },
      construir({ capas, paleta }) {
        const cocina = crearCocinaNocturna(capas, { id: 'b4-coc2', emocion: 'alerta_critica', conReloj: false });
        const curva = crearCurvaBiologicaCine(capas.heroe, { id: 'b4-glu', titulo: 'AZÚCAR EN SANGRE', modo: 'bajada', paleta });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.6, id: 'b4-p2-lk' });
        return { cocina, curva };
      },
      render(o, t, p) {
        o.cocina.fijarHoraReloj(330, t);
        const pw = evaluarAccionConPeso(tramo(p, 0, 0.3));
        o.curva.actualizar({
          px: 360, py: mezcla(555, 492, pw.q),
          esc: mezcla(0.86, 1.05, pw.q),
          avance: tramo(p, 0.08, 0.85, ease.inOut),
          alerta: tramo(p, 0.52, 0.96, ease.out),
          t,
        });
      },
    },
  ],
});
