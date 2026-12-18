// beat_06 — «NO SUBE SOLA» (Cisterna llena bajo el suelo, el agua no sube a la casa)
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
import { crearDetalleNivelSuelo } from '../utileria/detallesPorBeat.js';

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('NO SUBE SOLA', {
    palabraAcento: 'SOLA',
    colorAcento: PALETA.caliente,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 106,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'alerta', 106);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.caliente, alerta: true, semilla: 106 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 106 });
    const detalle = crearDetalleNivelSuelo(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'gotas',
      color: PALETA.agua,
      cantidad: 10,
      semilla: 106,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.caliente, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tGolpe = Math.min(duracion * 0.80, ANCLAS.beat_06?.sfx?.tachon_marcador?.[0] ?? 5.9);
    const cam = camaraHidraulica(6, t, duracion, { tBomba: tGolpe, punch: 0.045 });

    // Fase A: abre plano mostrando cisterna llena abajo y tubería de la casa vacía
    // Fase B (tGolpe): pulso sobre la llave seca y cota NIVEL DEL PISO
    // Fase C: agua atrapada abajo oscilando sin poder subir por gravedad
    void tramo;
    void mezcla;
    o.fondo.actualizar(t, { intensidad: 0.85, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: 0,
      presionCalle: 0.7,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.84 + Math.sin(t * 2.2) * 0.008,
      opFlotadorMec: 1,
    });

    o.detalle.actualizar(t, { tBomba: tGolpe, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.85 });

    const pLlave = cam.aPantalla(PIEZAS.llave[0], PIEZAS.llave[1]);
    o.anillo.poner(t, tGolpe, { x: pLlave.x, y: pLlave.y, r0: 22, r1: 135, dur: 0.36, col: PALETA.caliente });
  },
});
