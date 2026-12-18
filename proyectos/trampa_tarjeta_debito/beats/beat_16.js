// Beat 16 — Dirección escénica en 4 fases (Regla 2: Tarjeta virtual):
// 1) 0.0–1.8s: Flip 2/3 + chip COMPRA ONLINE entrando junto a la Tarjeta Virtual
// 2) 1.8–4.4s: Zoom al CVV dinámico rotando números + badge LÍMITE $50 haciendo pop
// 3) 4.4–6.0s: ¡CLONADA! Hacker aparece brevemente -> tarjeta vieja se marca ROJA y se borra deslizándose afuera
// 4) 6.0–8.0s: ¡NUEVA TARJETA VIRTUAL limpia entra al instante! + golpe BORRA EN 1s + chispas verdes
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearFlipSolari, crearPegatina, crearParticulas, crearSelloCircular,
} from '@libreria/papel2d/index.js';
import { crearTarjetaVirtual, crearChipGasto, crearHackerRadar } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_16;
const SFX = sfxEn(ANCLAS, 16);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'VIRTUAL',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'BORRA EN 1s',
    fondo: C.verde,
    color: C.tinta,
    y: 288,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });

  const flip = crearFlipSolari(frente, { texto: '2/3', fs: 42, fondo: C.tinta, color: C.verde });
  const cOnline = crearChipGasto(medio, { icono: '🌐', texto: 'ONLINE', color: '#FFFFFF' });
  const hacker = crearHackerRadar(medio, { etiqueta: 'CLONADA' });
  const tvVieja = crearTarjetaVirtual(heroe, { cvv: '482', limite: 'LÍMITE $50' });
  const selloBorr = crearSelloCircular(frente, { texto: 'BORRADA ✕', color: C.rojo, ancho: 310 });
  const tvNueva = crearTarjetaVirtual(heroe, { cvv: '901', limite: 'NUEVA ✓' });
  const pill1 = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14 });
  const chispas = crearParticulas(frente, 14, 'chispa', { colores: [C.verde, C.amarillo, '#FFFFFF'] });

  return { titular, bomba, subtitulos, flip, cOnline, hacker, tvVieja, selloBorr, tvNueva, pill1, chispas };
}

export const beat16 = {
  id: 'beat_16',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(16, C.cielo, construir, progreso);
    const api = esc.api;

    const tClon = tiempoPalabra(ANCLAS, 16, 'clonan').t0;
    const tBorra = tiempoPalabra(ANCLAS, 16, 'borras').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tBorra;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.42, ease.back);
    const qOnlineOut = tramo(tLocal, 2.0, 2.45, ease.in);
    const qHack = tramo(tLocal, Math.max(4.0, tClon - 0.3), Math.max(4.45, tClon + 0.15), ease.back);
    const qBorra = tramo(tLocal, Math.max(5.1, tBorra - 0.15), Math.max(5.65, tBorra + 0.4), ease.in);
    const qNueva = tramo(tLocal, Math.max(5.55, tBorra + 0.2), Math.max(6.05, tBorra + 0.7), ease.back);

    api.flip.poner(tLocal, { t0: 0.14, x: 118, y: 405, s: 0.84, op: qEnt });

    // Fase 1: Chip ONLINE acompaña la entrada y sale
    api.cOnline.poner({ x: 545 + qOnlineOut * 280, y: 425, s: 0.82 * qEnt, r: 8, op: qEnt * (1 - qOnlineOut) });

    // Fase 2: CVV rotando en vivo
    const cvvPaso = Math.floor(tLocal * 2.5) % 4;
    const cvvs = ['482', '917', '305', '764'];
    api.tvVieja.ponerCvv(cvvs[cvvPaso]);
    api.tvVieja.poner({
      x: 360 - qBorra * 860,
      y: 575,
      s: 0.98 * qEnt,
      r: -2 - qBorra * 18,
      op: qEnt * (1 - qBorra),
    });

    // Fase 3: Hacker aparece -> sello BORRADA sobre la tarjeta vieja
    api.hacker.ponerEscaneo(tLocal * 3);
    api.hacker.poner({ x: 555 + qBorra * 300, y: 445, s: 0.78 * qHack, r: 6, op: qHack * (1 - qBorra) });
    api.selloBorr.poner({ x: 360 - qBorra * 860, y: 575, s: mezcla(1.8, 0.95, qHack), r: -8, op: qHack * (1 - qBorra) });

    // Fase 4: Tarjeta NUEVA entra limpia desde la derecha al instante
    api.tvNueva.ponerCvv(cvvs[(cvvPaso + 2) % 4]);
    api.tvNueva.poner({
      x: mezcla(920, 360, qNueva),
      y: 575,
      s: 1.0,
      r: 2,
      op: qNueva,
    });

    api.pill1.poner({
      texto: qNueva > 0.3 ? 'NUEVA TARJETA EN SEGUNDOS' : 'CVV DINÁMICO + LÍMITE BAJO',
      fondo: qNueva > 0.3 ? C.verde : C.amarillo,
      color: C.tinta,
      x: 360,
      y: 780,
      s: mezcla(0.5, 0.96, tramo(tLocal, 1.4, 1.85, ease.back)),
      r: -1.5,
      op: tramo(tLocal, 1.4, 1.7, ease.out),
    });

    api.chispas.poner(tLocal, Math.max(5.55, tBorra + 0.2), { origen: { x: 360, y: 575 }, vel: [200, 440], vida: 0.5, semilla: 166 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      punch: [{ t: Math.max(4.0, tClon - 0.2), amp: 0.05 }, { t: tBomba, amp: 0.07 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: C.cielo },
      sale: { tipo: 'X1', color: C.verde, dir: 'izq' },
    });
  },
};
