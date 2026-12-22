// Beat 11 — La clave es la luz (3 micro-planos sincronizados con tiempoPalabra, conMesa: false, 0 See-Say):
// P1 (PG revealVertical): Comedor soleado sin mesa; arco solar recorriendo la ventana luminosa.
// P2 (PD pushIn en "cortar"): Curva de glucosa estable verde sin cena nocturna (cero patas de mesa asomando, cero colisión en lblDia).
// P3 (PR dolly en "descansa"): Protagonista en calma con o.pj.descansar(t, { expresion: 'alivio' }) bajo la luz solar.
import {
  componerEscenaCine,
  tiempoPalabra,
  tramo,
  ease,
  aplicarLookEstudio2D,
  crearDestelloEstrella,
  crearPersonajeCine,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { crearComedorSolCine, PROTA_COMIDA } from '../utileria/escenariosComidaCine.js';
import { crearArcoSolarCine, crearCurvaGlucosaCine } from '../utileria/propsComidaCine.js';

const tCorteCortar = Math.max(0.4, tiempoPalabra(ANCLAS, 11, 'cortar').t0 - 0.14);
const tCorteDescansa = Math.max(tCorteCortar + 0.6, tiempoPalabra(ANCLAS, 11, 'descansa').t0 - 0.14);
const tBrilloInsulina = Math.max(0.25, tiempoPalabra(ANCLAS, 11, 'insulina').t0 - tCorteCortar - 0.12);

export const beat11 = componerEscenaCine({
  numero: 11,
  anclas: ANCLAS,
  subtitulos: true,
  titular: false,
  bomba: false,
  velos: false,
  transicion: {
    entra: { tipo: 'X8', color: '#2E5B78', colorSecundario: '#FFE29A', dir: 'izq' },
    sale: { tipo: 'X7', color: '#D45746', foco: [360, 480] },
  },
  planos: [
    // PLANO 1 (0.00 -> tCorteCortar) — PG sol sin mesa y sin medallón See-Say
    {
      id: 'b11_p1_sol',
      tipo: 'PG',
      desde: 0,
      hasta: tCorteCortar,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true, particulasLuz: 8 },
      camara: { modo: 'revealVertical', y: [-18, 12], zoom: [0.96, 1.04], orig: [360, 500] },
      construir({ capas }) {
        const coc = crearComedorSolCine(capas, { id: 'b11-p1', conMesa: false });
        const arco = crearArcoSolarCine(capas.heroe, { id: 'b11-arco' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.56, id: 'b11-p1-lk' });
        return { coc, arco };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.arco.poner({ x: 360, y: 525, s: 1.02, progresoSol: ease.inOut(tramo(p, 0.04, 0.92)) });
      },
    },
    // PLANO 2 (tCorteCortar -> tCorteDescansa) — PD curva estable sin mesa y sin medallón See-Say
    {
      id: 'b11_p2_insulina',
      tipo: 'PD',
      desde: tCorteCortar,
      hasta: tCorteDescansa,
      atmosfera: { emocion: 'tecnico_preciso', dof: 'heroe', particulasLuz: 6 },
      camara: { modo: 'pushIn', zoom: [1.55, 1.66], orig: [360, 505] },
      construir({ capas }) {
        const coc = crearComedorSolCine(capas, { id: 'b11-p2', conMesa: false });
        const cg = crearCurvaGlucosaCine(capas.heroe, { id: 'b11-cg', titulo: 'SIN CENA NOCTURNA', modo: 'bajada' });
        const star = crearDestelloEstrella(capas.heroe, { color: '#FFE69C', tamano: 36, id: 'b11-st' });
        aplicarLookEstudio2D(capas, 'kurzgesagt_vivo', { intensidad: 0.52, id: 'b11-p2-lk' });
        return { coc, cg, star };
      },
      render(o, t, p) {
        o.coc.actualizar(t);
        o.cg.poner({ x: 360, y: 505, s: 0.72, avanceDia: ease.out(tramo(p, 0.04, 0.72)), avanceNoche: 0 });
        o.star.actualizar(t, { x: 486, y: 428, tInicio: tBrilloInsulina, duracion: 0.85, escala: 0.95 });
      },
    },
    // PLANO 3 (tCorteDescansa -> duracion) — PR descanso real con descansar(t, { expresion: 'alivio' })
    {
      id: 'b11_p3_descanso',
      tipo: 'PR',
      desde: tCorteDescansa,
      hasta: ({ duracion }) => duracion,
      atmosfera: { emocion: 'alivio_solucion', dof: 'heroe', rayosLuz: true, particulasLuz: 8 },
      camara: { modo: 'dolly', zoom: [1.32, 1.42], orig: [360, 650] },
      construir({ capas }) {
        const coc = crearComedorSolCine(capas, { id: 'b11-p3', conMesa: false });
        const pj = crearPersonajeCine(capas.heroe, {
          id: 'b11-pj',
          ...PROTA_COMIDA,
          x: 360,
          y: coc.sueloY,
          escala: 1.24,
          mirar: 1,
          expresionInicial: 'alivio',
        });
        const star = crearDestelloEstrella(capas.heroe, { color: '#FFE8A6', tamano: 34, id: 'b11-st3' });
        aplicarLookEstudio2D(capas, 'cine_dorado', { intensidad: 0.54, id: 'b11-p3-lk' });
        return { coc, pj, star };
      },
      render(o, t) {
        o.coc.actualizar(t);
        o.pj.descansar(t, { expresion: 'alivio', modo: 'respirar', semilla: 11 });
        o.star.actualizar(t, { x: 438, y: 540, tInicio: 0.25, duracion: 0.9, escala: 0.9 });
      },
    },
  ],
});
