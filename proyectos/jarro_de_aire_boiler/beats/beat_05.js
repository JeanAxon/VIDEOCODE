// beat_05 — «EL FLOTADOR» (Flotador mecánico cerrando el paso de entrada a 0°)
import {
  componerBeatPapel2D,
  crearAnillo,
  ease,
  tramo,
  mezcla,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  montarMundoHidraulico,
  montarFrenteHidraulico,
} from '../utileria/casaHidraulica.js';
import { camaraHidraulica, ponerMundo, PIEZAS } from '../utileria/camaraContinua.js';
import { crearDetalleFlotadorMecanico } from '../utileria/detallesPorBeat.js';

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('EL FLOTADOR', {
    palabraAcento: 'FLOTADOR',
    colorAcento: PALETA.tecnico,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 105,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'pizarra', 105);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.laton, alerta: false, semilla: 105 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 105 });
    const detalle = crearDetalleFlotadorMecanico(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'burbujas',
      color: PALETA.agua,
      cantidad: 11,
      semilla: 105,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.tecnico, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tGolpe = Math.min(duracion * 0.80, ANCLAS.beat_05?.sfx?.sello_goma?.[0] ?? 5.95);
    const cam = camaraHidraulica(5, t, duracion, { tBomba: tGolpe, punch: 0.05 });

    // Fase A: limpia rebalse, baja nivel a 0.56 e instala el flotador mecánico
    // Fase B (tGolpe): el agua sube hasta 0.84, el brazo nivela a 0° y cierra la válvula
    // Fase C: oscilación suave estable
    const qLimpia = 1 - tramo(t, 0.05, 0.75, ease.out);
    const qFlot = tramo(t, 0.25, 1.15, ease.back);
    const qSube = tramo(t, 1.2, tGolpe, ease.inOut);
    const nivelCisterna = mezcla(0.56, 0.84, qSube) + Math.sin(t * 2.4) * 0.006;

    o.fondo.actualizar(t, { intensidad: 0.9, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: 0,
      presionCalle: 0.82,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna,
      desbordeCisterna: qLimpia,
      opFlotadorMec: qFlot,
    });

    o.detalle.actualizar(t, { tBomba: tGolpe, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.85 });

    const pFlot = cam.aPantalla(PIEZAS.flotadorMecanico[0], PIEZAS.flotadorMecanico[1]);
    o.anillo.poner(t, tGolpe, { x: pFlot.x, y: pFlot.y, r0: 22, r1: 145, dur: 0.36, col: PALETA.tecnico });
  },
});
