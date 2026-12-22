// Beat 07 — El pico de la madrugada: reloj girando rápido 3→5 AM con anillos → cortisol escalando con flecha viva.
import {
  componerEscenaCine,
  tramo,
  ease,
  mezcla,
  evaluarAccionConPeso,
  aplicarLookEstudio2D,
  crearRelojPared,
  crearOndaChoque2D,
  crearDestelloEstrella,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearFondoLaboratorioSueno, crearCurvaBiologicaCine } from '../utileria/infografiaSueno.js';

export const beat07 = componerEscenaCine({
  numero: 7,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X7', color: '#3F5C8A', foco: [360, 480] },
    sale: { tipo: 'X8', color: '#0E2440', colorSecundario: '#56CCF2', dir: 'der' },
  },
  planos: [
    {
      id: 'b7_pg_prealba',
      tipo: 'PG',
      desde: 0,
      hasta: ({ duracion }) => duracion * 0.45,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', rayosLuz: true },
      camara: { modo: 'dolly', zoom: [1.0, 1.15], y: [0, -14], orig: [360, 500] },
      construir({ capas, paleta }) {
        const lab = crearFondoLaboratorioSueno(capas, { id: 'b7-lab1', emocion: 'nocturno_cine', acento: '#F2A93B', paleta });
        const rel = crearRelojPared(capas.heroe, { color: '#F2A93B', paleta, id: 'b7-rel' });
        const on1 = crearOndaChoque2D(capas.heroe, { color: '#F2A93B', radioMax: 250, grosorBase: 9, id: 'b7-o1' });
        const on2 = crearOndaChoque2D(capas.heroe, { color: '#FFE4A3', radioMax: 330, grosorBase: 7, id: 'b7-o2' });
        aplicarLookEstudio2D(capas, 'noir_vibrante', { intensidad: 0.56, id: 'b7-p1-lk' });
        return { lab, rel, on1, on2 };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        const pw = evaluarAccionConPeso(tramo(p, 0, 0.35));
        o.rel.poner({ x: 360, y: 495, s: mezcla(0.75, 1.32, pw.q), r: pw.rotExtra });
        o.rel.fijarMinutos(mezcla(180, 420, ease.inOut(p)));
        o.on1.actualizar(t, 0.35, { x: 360, y: 495, duracion: 0.85 });
        o.on2.actualizar(t, 1.15, { x: 360, y: 495, duracion: 0.9 });
      },
    },
    {
      id: 'b7_pd_cortisol',
      tipo: 'PD',
      desde: ({ duracion }) => duracion * 0.45,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'nocturno_cine', dof: 'heroe', particulasLuz: 7 },
      camara: { modo: 'pushIn', zoom: [1.0, 1.14], orig: [360, 500] },
      construir({ capas, paleta }) {
        const lab = crearFondoLaboratorioSueno(capas, { id: 'b7-lab2', emocion: 'nocturno_cine', acento: '#F2A93B', paleta });
        const curva = crearCurvaBiologicaCine(capas.heroe, { id: 'b7-cor', titulo: 'CORTISOL SUBIENDO SOLO', modo: 'subida', paleta });
        const est = crearDestelloEstrella(capas.heroe, { color: '#FFE4A3', tamano: 44, id: 'b7-es' });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.48, id: 'b7-p2-lk' });
        return { lab, curva, est };
      },
      render(o, t, p) {
        o.lab.actualizar(t);
        const pw = evaluarAccionConPeso(tramo(p, 0, 0.3));
        o.curva.actualizar({
          px: 360, py: mezcla(545, 495, pw.q),
          esc: mezcla(0.86, 1.05, pw.q),
          avance: tramo(p, 0.06, 0.85, ease.inOut),
          alerta: tramo(p, 0.52, 0.98, ease.out),
          t,
        });
        o.est.actualizar(t, { x: 590, y: 382, tInicio: 2.0, duracion: 0.9, escala: 1.05 });
      },
    },
  ],
});
