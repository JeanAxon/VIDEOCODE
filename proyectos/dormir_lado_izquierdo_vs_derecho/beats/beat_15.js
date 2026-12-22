// Beat 15 — El detalle que casi nadie nota: tos seca o ardor al amanecer.
import { componerBeatPapel2D, tramo, ease, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';
import { crearTarjetaComparativa } from '../utileria/iconosSalud.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETA_SALUD.crema,
  velos: false,
  transicion: secuenciaTransiciones(14, { semilla: 15 }),
  titular: {
    texto: 'CAMBIAR NO CUESTA NADA',
    palabraAcento: 'NADA',
    colorAcento: PALETA_SALUD.verdeOk,
    relleno: PALETA_SALUD.tinta,
    trazoColor: '#FFFFFF',
    fs: 48,
  },
  bomba: {
    texto: 'MENOS TOS Y ARDOR',
    fondo: PALETA_SALUD.verdeOk,
    color: '#FFFFFF',
    fs: 42,
  },
  construir({ capas }) {
    const bg = poblarFondoSalud(capas, { modo: 'crema', semilla: 15 });
    const comp = crearTarjetaComparativa(capas.heroe, {
      x: 360,
      y: 590,
      tituloIzq: 'DERECHO',
      subIzq: 'Ardor nocturno',
      tituloDer: 'IZQUIERDO',
      subDer: 'Mejor descanso',
    });
    return { bg, comp };
  },
  render(o, t) {
    o.bg.actualizar(t);
    const esc = 0.96 + 0.06 * tramo(t, 0, 0.4, ease.back) + 0.015 * respirarSutil(t, 2.8, 1);
    o.comp.actualizar({ px: 360, py: 590, esc, opacidad: 1, foco: 2 });
  },
});
