// Beat 12 — Cena pesada (grasa/picante) retrasa el vaciado gástrico.
import { componerBeatPapel2D, tramo, ease, respirarSutil, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { poblarFondoSalud, PALETA_SALUD } from '../utileria/anatomiaEstomago.js';
import { crearPlatoCena } from '../utileria/iconosSalud.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETA_SALUD.crema,
  velos: false,
  transicion: secuenciaTransiciones(11, { semilla: 12 }),
  titular: {
    texto: 'CENA PESADA TARDA HORAS',
    palabraAcento: 'HORAS',
    colorAcento: PALETA_SALUD.acido,
    relleno: PALETA_SALUD.tinta,
    trazoColor: '#FFFFFF',
    fs: 48,
  },
  bomba: {
    texto: 'EVITA GRASA Y PICANTE',
    fondo: PALETA_SALUD.rojoAlerta,
    color: '#FFFFFF',
    fs: 40,
  },
  construir({ capas }) {
    const bg = poblarFondoSalud(capas, { modo: 'crema', semilla: 12 });
    const plato = crearPlatoCena(capas.heroe, { x: 360, y: 585, escala: 1.5, tachado: false });
    return { bg, plato };
  },
  render(o, t, { tBomba }) {
    o.bg.actualizar(t);
    const tachar = t >= tBomba * 0.85;
    const esc = 1.46 + 0.1 * tramo(t, tBomba - 0.12, tBomba + 0.15, ease.back) + 0.07 * Math.sin(t * 2.8);
    const dy = Math.sin(t * 2.2) * 14;
    o.plato.actualizar({ tSeg: t, px: 360, py: 585 + dy, esc, opacidad: 1, mostrarTachon: tachar });
  },
});
