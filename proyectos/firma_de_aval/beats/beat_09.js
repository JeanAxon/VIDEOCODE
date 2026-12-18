// beat_09 — «TU HISTORIAL SE MANCHA» (Velocímetro 480px + aguja en picada + mancha roja)
import { ease, tramo, componerBeatPapel2D, secuenciaTransiciones } from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  C_AVAL, FONDO_BEAT, METADATOS_BEAT, poblarFondoAval, crearVelocimetroBuro,
} from '../utileria/contrato.js';

const m = METADATOS_BEAT[9];

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: FONDO_BEAT[9],
  titular: { texto: m.titular, palabraAcento: m.acento, colorAcento: m.colorAcento },
  bomba: { texto: m.bomba, fondo: m.fondoBomba, color: m.colorBomba },
  transicion: secuenciaTransiciones(8, { semilla: 17 }),
  construir({ capas, ctx }) {
    const amb = poblarFondoAval(capas, 'banco', { semilla: 909, particulaColor: C_AVAL.rojo });
    const vel = crearVelocimetroBuro(capas);
    const fx = crearFXPantalla(null, { ctx });
    return { amb, vel, fx };
  },
  render(o, t, { tBomba, duracion }) {
    const tb = tBomba || duracion * 0.78;
    o.amb.animar(t);
    o.vel.mostrar(tramo(t, 0.05, 0.85, ease.rebote));
    const pCaida = tramo(t, Math.max(1.1, tb - 0.8), tb + 0.25, ease.suave);
    const temblor = pCaida > 0.9 ? Math.sin(t * 32) * 5 : 0;
    o.vel.moverAguja(62 - 126 * pCaida + temblor);
    o.vel.salpicarTinta(tramo(t, tb - 0.15, tb + 0.30, ease.rebote));
    o.fx.flash(t / duracion, { inicio: tb / duracion, duracion: 0.05 });
  },
});
