// beat_14 — «METE AIRE AL TUBO» (Agua regresa al parar la bomba y llena de aire la voluta)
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
import { crearDetalleRetornoAire } from '../utileria/detallesPorBeat.js';

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('METE AIRE AL TUBO', {
    palabraAcento: 'AIRE',
    colorAcento: PALETA.caliente,
  }),
  bomba: false,
  subtitulos: true,
  camara: false,
  transicion: false,
  semilla: 114,

  construir({ capas }) {
    const fondo = poblarFondoTecnico(capas.fondo, 'alerta', 114);
    const medio = poblarMedioTecnico(capas.medio, { color: PALETA.caliente, alerta: true, semilla: 114 });
    const mundo = montarMundoHidraulico(capas.heroe, { semilla: 114 });
    const detalle = crearDetalleRetornoAire(capas.heroe);
    const frente = montarFrenteHidraulico(capas.frente, {
      tipo: 'burbujas',
      color: PALETA.agua,
      cantidad: 11,
      semilla: 114,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.caliente, grosor: 6 });
    return { fondo, medio, mundo, detalle, frente, anillo };
  },

  render(o, t, { duracion }) {
    const tParo = Math.min(duracion * 0.56, ANCLAS.beat_14?.sfx?.succion_vacio?.[0] ?? 4.04);
    const tRegresa = Math.min(duracion * 0.80, ANCLAS.beat_14?.sfx?.burbujas_gas?.[0] ?? 5.60);
    const cam = camaraHidraulica(14, t, duracion, { tBomba: tRegresa, punch: 0.05 });

    // Fase A: cisterna llena y bomba funcionando normal hasta que se detiene en tParo
    // Fase B (tRegresa): la columna del tubo cae de vuelta a la cisterna y entra aire a la bomba
    // Fase C: burbujas blancas suben por la succión e invaden la voluta
    const qParo = tramo(t, Math.max(0.5, tParo - 0.4), tParo + 0.25, ease.out);
    const qRetorno = tramo(t, tParo + 0.1, tRegresa + 0.4, ease.inOut);

    o.fondo.actualizar(t, { intensidad: 0.9 + qRetorno * 0.3, cam });
    o.medio.actualizar(t, { op: 1 });

    ponerMundo(o.mundo, cam);
    o.mundo.actualizar(t, {
      caudalLlave: 0.25,
      presionCalle: 0.65,
      tuboDirectoActivo: 0,
      opDerivCisterna: 1,
      opCisterna: 1,
      nivelCisterna: 0.78,
      opFlotadorMec: 1,
      opFlotadorCis: 1,
      opBomba: 1,
      velImpulsor: mezcla(5.8, 0, qParo),
      aireEnBomba: qRetorno,
      opSuccion: 1,
      sentidoSuccion: qRetorno > 0.1 ? -1 : 1 - qParo,
      nivelColumnaSuccion: mezcla(1.0, 0.56, qRetorno),
      opSubida: 1,
      flujoSubida: 1 - qParo,
      opTinaco: 1,
      nivelTinaco: 0.72,
      opBajante: 1,
      flujoBajante: 0.35,
    });

    o.detalle.actualizar(t, { tBomba: tRegresa, duracion, cam });
    o.frente.actualizar(t, { intensidad: 0.9 + qRetorno * 0.35 });

    const pBomba = cam.aPantalla(PIEZAS.bomba[0], PIEZAS.bomba[1]);
    o.anillo.poner(t, tRegresa, { x: pBomba.x, y: pBomba.y, r0: 22, r1: 145, dur: 0.36, col: PALETA.caliente });
  },
});
