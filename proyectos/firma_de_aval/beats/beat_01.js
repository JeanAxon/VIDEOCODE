// beat_01 — «SI FIRMAS DE AVAL» ★ ESTRELLA (Frame 0 descubierto · 4 capas · 3 fases en segundos)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearContratoYCadena,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[1];

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[1],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento, color: m.colorTitular },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(0, { semilla: 17 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoAval(capas, 'oscuro', { semilla: 101, particulaColor: C_AVAL.rojo });
    const prop = crearContratoYCadena(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, prop, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.72;
    o.amb.animar(t);
    // Fase A (0 -> tb): bolígrafo traza firma real
    o.prop.trazarFirma(tramo(t, 0.05, Math.max(0.8, tb - 0.35), ease.suave));
    // Fase B (tb): eslabones de cadena roja salen disparados + sello PAGAS TÚ #1 + flash
    o.prop.extenderCadena(tramo(t, tb - 0.55, tb + 0.25, ease.rebote));
    o.prop.sellar(tramo(t, tb - 0.12, tb + 0.30, ease.rebote), 'PAGAS TÚ #1');
    o.fx.flash(t / duracion, { inicio: (tb - 0.05) / duracion, duracion: 0.06 });
    // Fase C (tb -> dur): cadena tensa vibrando hasta el último frame
    o.prop.tensar(t);
  },
});
