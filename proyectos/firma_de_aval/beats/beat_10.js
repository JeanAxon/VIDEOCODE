// beat_10 — «CUANDO TÚ LO NECESITAS» (Ventanilla de banco + cortina metálica roja bajando)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearVentanillaRechazo,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[10];

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[10],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(9, { semilla: 17 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoAval(capas, 'banco', { semilla: 1010, particulaColor: C_AVAL.rojo });
    const vent = crearVentanillaRechazo(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, vent, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.80;
    o.amb.animar(t);
    o.vent.mostrar(tramo(t, 0.05, 0.85, ease.rebote));
    const pCort = tramo(t, Math.max(1.5, tb - 0.35), tb + 0.25, ease.rebote);
    o.vent.bajarCortina(pCort);
    o.vent.girarAlarma(t, pCort > 0.3);
    o.fx.flash(t / duracion, { inicio: tb / duracion, duracion: 0.06 });
  },
});
