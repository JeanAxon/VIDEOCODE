// Beat 13 — De día la saliva y la gravedad limpian el esófago; acostado pierdes esa ayuda.
import { componerBeatPapel2D, tramo, ease, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, crearEscenaSaliva, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETA_SALUD.crema,
  velos: false,
  transicion: secuenciaTransiciones(12, { semilla: 13 }),
  titular: {
    texto: 'DE DÍA TE SALVA LA GRAVEDAD',
    palabraAcento: 'GRAVEDAD',
    colorAcento: PALETA_SALUD.verdeOk,
    relleno: PALETA_SALUD.tinta,
    trazoColor: '#FFFFFF',
    fs: 46,
  },
  bomba: {
    texto: 'LA SALIVA LIMPIA TODO',
    fondo: PALETA_SALUD.verdeOk,
    color: '#FFFFFF',
    fs: 40,
  },
  construir({ capas }) {
    const bg = poblarFondoSalud(capas, { modo: 'crema', semilla: 13 });
    const saliva = crearEscenaSaliva(capas.heroe, { x: 360, y: 590, escala: 1.0 });
    return { bg, saliva };
  },
  render(o, t) {
    o.bg.actualizar(t);
    const esc = 0.94 + 0.08 * tramo(t, 0, 0.4, ease.back) + 0.015 * respirarSutil(t, 2.6, 1);
    o.saliva.actualizar({ tSeg: t, px: 360, py: 590, esc, opacidad: 1 });
  },
});
