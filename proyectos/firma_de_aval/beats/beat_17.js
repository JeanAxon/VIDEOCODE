// beat_17 — «CANDADO 1 Y 2» (Candados 1 y 2 abriéndose físicamente con arco elevado)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearTresCandadosFisicos, posicionarGrupo,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[17];

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[17],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(16, { semilla: 17 }),
  construir({ capas }) {
    const amb = poblarFondoAval(capas, 'solucion', { semilla: 1717, particulaColor: C_AVAL.verde });
    const candados = crearTresCandadosFisicos(capas);
    candados.items[2].g.style.opacity = '0';
    return { amb, candados };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.68;
    o.amb.animar(t);
    posicionarGrupo(o.candados.items[0].g, { x: 235, y: 585, s: 1.15, op: 1 });
    posicionarGrupo(o.candados.items[1].g, { x: 485, y: 585, s: 1.15, op: 1 });
    o.candados.abrirCandado(0, tramo(t, 0.5, 1.8, ease.rebote));
    o.candados.abrirCandado(1, tramo(t, Math.max(1.8, tb - 0.5), tb + 0.3, ease.rebote));
  },
});
