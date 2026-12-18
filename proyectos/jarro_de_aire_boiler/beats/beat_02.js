// beat_02 — «LLEGA SIN FUERZA» (Manómetro en rojo y goteo débil intermitente)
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
import { crearDetallePresionBaja } from '../utileria/detallesPorBeat.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('LLEGA SIN FUERZA', {
    palabraAcento: 'FUERZA',
    colorAcento: PALETA.caliente,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 102,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'alerta', 102);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.caliente, alerta: true, semilla: 102 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 102 });
    const detalle = crearDetallePresionBaja(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'gotas',
      color: PALETA.agua,
      cantidad: 10,
      semilla: 102,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.caliente, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tGolpe = Math.min(duracion * 0.75, ANCLAS.beat_02?.sfx?.pop_gota_01?.[0] ?? 2.15);
    const cam = camaraHidraulica(2, t, duracion, { tBomba: tGolpe, punch: 0.045 });

    // Fase A: la presión cae rápido de normal (0.9) a zona roja (0.16)
    const qCaida = tramo(t, 0.25, tGolpe, ease.inOut);
    const presionCalle = mezcla(0.90, 0.16, qCaida);
    const caudalLlave = mezcla(0.92, 0.24, qCaida);

    o.fondo.actualizar(t, { intensidad: 0.85, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave,
      presionCalle,
      tuboDirectoActivo: 1,
    });

    o.detalle.actualizar(t, { tBomba: tGolpe, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.72 + Math.sin(t * 2.5) * 0.12 });

    const pLlave = cam.aPantalla(PIEZAS.llave[0], PIEZAS.llave[1]);
    o.anillo.poner(t, tGolpe, { x: pLlave.x, y: pLlave.y, r0: 18, r1: 120, dur: 0.36, col: PALETA.caliente });
  },
});
