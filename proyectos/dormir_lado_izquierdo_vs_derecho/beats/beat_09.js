// Beat 09 — La excepción del corazón: molestias cardíacas o falta de aire.
import { componerBeatPapel2D, tramo, ease, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';
import { crearCorazonPulso } from '../utileria/iconosSalud.js';

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETA_SALUD.crema,
  velos: false,
  transicion: secuenciaTransiciones(8, { semilla: 9 }),
  titular: {
    texto: 'LA EXCEPCIÓN DEL CORAZÓN',
    palabraAcento: 'CORAZÓN',
    colorAcento: PALETA_SALUD.rojoAlerta,
    relleno: PALETA_SALUD.tinta,
    trazoColor: '#FFFFFF',
    fs: 48,
  },
  bomba: {
    texto: 'CONSULTA A TU MÉDICO',
    fondo: PALETA_SALUD.azulNoche,
    color: '#FFFFFF',
    fs: 40,
  },
  construir({ capas }) {
    const bg = poblarFondoSalud(capas, { modo: 'crema', semilla: 9 });
    const corazon = crearCorazonPulso(capas.heroe, { x: 360, y: 585, escala: 1.55 });
    return { bg, corazon };
  },
  render(o, t) {
    o.bg.actualizar(t);
    const latidoGrande = 1 + 0.14 * Math.pow(Math.max(0, Math.sin(t * 3.8)), 3);
    const esc = 1.48 * latidoGrande + 0.04 * respirarSutil(t, 2.0, 1);
    const dy = Math.sin(t * 2.2) * 14;
    o.corazon.actualizar({ tSeg: t, px: 360, py: 585 + dy, esc, opacidad: 1 });
  },
});
