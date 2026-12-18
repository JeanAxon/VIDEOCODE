// Beat 09 — Regla 2: tarjeta virtual con límite bajo y borrado instantáneo.
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, crearParticulas, camaraCapas, transicionBeat,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import { PALETA_V2, crearTarjetaVirtualV2 } from '../utileria/componentesV2.js';

const A = ANCLAS.beat_09;
const SFX = sfxEn(ANCLAS, 9);
const T_BORRAS = (SFX.rasgado_ticket && SFX.rasgado_ticket[0]) || tiempoPalabra(ANCLAS, 9, 'borras').t0;

function construir(esc) {
  const { heroe, frente } = esc.capas;
  const virtual = crearTarjetaVirtualV2(heroe);
  const confeti = crearParticulas(frente, 16, 'cuadro', {
    colores: [PALETA_V2.azulFintech, PALETA_V2.verdeEscudo, PALETA_V2.amarillo, PALETA_V2.rojoAlerta],
  });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || '2. VIRTUAL',
    palabraAcento: 'VIRTUAL',
    colorAcento: PALETA_V2.azulFintech,
    relleno: C.tinta,
    trazoColor: C.blanco,
    t0: 0.04,
    y: 126,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'BORRA EN SEGUNDOS',
    fondo: PALETA_V2.verdeEscudo,
    color: C.tinta,
    fs: 46,
    y: 274,
    rotFinal: 2,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A);
  return { virtual, confeti, titular, bomba, subtitulos };
}

export const beat09 = {
  id: 'beat_09',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(9, PALETA_V2.acto3[1], construir, progreso);
    const { virtual, confeti, titular, bomba, subtitulos } = esc.api;

    const qEnt = tramo(tLocal, 0.0, 0.35, ease.back);
    const cvv = 410 + Math.floor(tLocal * 7) * 37;
    const qBorrar = tramo(tLocal, Math.max(1.5, T_BORRAS - 0.06), Math.max(1.9, T_BORRAS + 0.35), ease.out);

    virtual.actualizar({
      cvv,
      qBorrar,
      x: 360,
      y: 565,
      s: mezcla(0.88, 1.0, qEnt),
      r: 0,
      op: 1,
    });

    confeti.poner(tLocal, Math.max(1.5, T_BORRAS), {
      origen: { x: 360, y: 520 },
      vel: [180, 460],
      vida: 0.75,
      g: 520,
      semilla: 909,
    });

    titular.poner(tLocal);
    bomba.poner(tLocal, Math.max(1.5, T_BORRAS - 0.04), { durBeat: A.duracion });
    subtitulos.poner(tLocal);

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.06],
      punch: [{ t: Math.max(1.5, T_BORRAS - 0.02), amp: 0.06 }],
    });

    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: PALETA_V2.acto3[1] },
      sale: { tipo: 'X3', color: PALETA_V2.acto3[2] },
    });
  },
};
