// beat_08 — «PAGAR NO ES LO PEOR» (Cheque de sueldo + 5 barrotes metálicos rojos cayendo)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearRejaEmbargoSueldo,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[8];

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[8],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(7, { semilla: 17 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoAval(capas, 'alerta', { semilla: 808, particulaColor: C_AVAL.rojo });
    const reja = crearRejaEmbargoSueldo(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, reja, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.80;
    o.amb.animar(t);
    o.reja.mostrar(tramo(t, 0.05, 0.85, ease.rebote));
    const pReja = tramo(t, Math.max(1.2, tb - 0.5), tb + 0.25, ease.rebote);
    const vib = pReja > 0.85 ? Math.sin(t * 36) * 4 : 0;
    o.reja.bajarBarrotes(pReja, vib);
    o.fx.vigneta(tramo(t, tb, duracion, ease.suave) * 0.65);
  },
});
