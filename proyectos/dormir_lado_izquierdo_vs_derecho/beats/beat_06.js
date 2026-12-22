// Beat 06 — Debate de cada cama (disparador de comentarios sutil A vs B).
import { componerBeatPapel2D, tramo, ease, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';
import { crearTarjetaComparativa } from '../utileria/iconosSalud.js';

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETA_SALUD.crema,
  velos: false,
  transicion: secuenciaTransiciones(5, { semilla: 6 }),
  titular: {
    texto: 'DOS BANDOS EN CADA CAMA',
    palabraAcento: 'DOS BANDOS',
    colorAcento: PALETA_SALUD.azulSuave,
    relleno: PALETA_SALUD.tinta,
    trazoColor: '#FFFFFF',
    fs: 48,
  },
  bomba: {
    texto: '¿DERECHA O IZQUIERDA?',
    fondo: PALETA_SALUD.azulNoche,
    color: '#FFFFFF',
    fs: 42,
  },
  construir({ capas }) {
    const bg = poblarFondoSalud(capas, { modo: 'crema', semilla: 6 });
    const comp = crearTarjetaComparativa(capas.heroe, {
      x: 360,
      y: 590,
      tituloIzq: 'LADO DERECHO',
      subIzq: 'Más reflujo',
      tituloDer: 'LADO IZQUIERDO',
      subDer: 'Ácido abajo',
    });
    return { bg, comp };
  },
  render(o, t, { duracion }) {
    o.bg.actualizar(t);
    const foco = t < duracion * 0.42 ? 1 : t < duracion * 0.72 ? 2 : 0;
    const esc = 0.94 + 0.08 * tramo(t, 0, 0.45, ease.back) + 0.015 * respirarSutil(t, 3.0, 1);
    o.comp.actualizar({ px: 360, py: 590, esc, opacidad: 1, foco });
  },
});
