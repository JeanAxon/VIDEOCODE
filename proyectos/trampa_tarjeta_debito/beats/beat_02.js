// Beat 02 — Dirección escénica en 4 fases:
// 1) 0.0–1.8s: Silueta tranquila + Escudo verde abrazando la tarjeta ("cree que es más segura")
// 2) 1.8–3.8s: Barra de límite verde sube al 100% ("porque solo gasta lo que tiene")
// 3) 3.8–5.2s: Hacker con láser rojo irrumpe desde la derecha y escanea; el escudo cae roto
// 4) 5.2–7.4s: Golpe FRAUDE + sello MITO + barra se desploma en rojo + "ANTE UN FRAUDE CAMBIA TODO"
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearParticulas, crearPegatina, crearSelloCircular, crearBarraLimite, crearSilueta,
} from '@libreria/papel2d/index.js';
import { crearTarjetaDebito, crearEscudo, crearHackerRadar } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_02;
const SFX = sfxEn(ANCLAS, 2);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'FALSA',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'FRAUDE',
    fondo: C.rojo,
    color: '#FFFFFF',
    y: 288,
    rotFinal: 3,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.rojo, fg: '#FFFFFF' } });

  const silueta = crearSilueta(medio, { color: C.cielo });
  const barra = crearBarraLimite(medio, { etiqueta: 'TU SALDO', color: C.verde, ancho: 170, alto: 280 });
  const escudo = crearEscudo(heroe, { texto: '¿SEGURA?', color: C.verde });
  const tarjeta = crearTarjetaDebito(heroe, { etiqueta: 'DÉBITO', saldo: '$950', color: C.naranja });
  const hacker = crearHackerRadar(heroe, { etiqueta: 'FRAUDE' });
  const sello = crearSelloCircular(frente, { texto: 'MITO', color: C.rojo, ancho: 300 });
  const nota = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14 });
  const chispas = crearParticulas(frente, 12, 'triangulo', { colores: [C.rojo, C.tinta, C.amarillo] });

  return { titular, bomba, subtitulos, silueta, barra, escudo, tarjeta, hacker, sello, nota, chispas };
}

export const beat02 = {
  id: 'beat_02',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(2, C.durazno, construir, progreso);
    const api = esc.api;

    const tGasta = tiempoPalabra(ANCLAS, 2, 'gasta').t0;
    const tFraude = tiempoPalabra(ANCLAS, 2, 'fraude').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tFraude;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.42, ease.back);
    const qBarra = tramo(tLocal, Math.max(1.2, tGasta - 0.35), Math.max(1.7, tGasta + 0.15), ease.back);
    const qHacker = tramo(tLocal, tBomba - 0.75, tBomba - 0.2, ease.back);
    const qGolpe = tramo(tLocal, tBomba, tBomba + 0.25, ease.back);

    // Fase 1: Silueta a la izquierda sale cuando entra la barra de saldo
    const qSilOut = tramo(tLocal, Math.max(1.1, tGasta - 0.4), Math.max(1.5, tGasta), ease.in);
    api.silueta.poner({ x: mezcla(150, -140, qSilOut), y: 585, s: 0.95 * qEnt, r: -4, op: qEnt * (1 - qSilOut) });

    // Fase 2: Barra de saldo sube a 92% en verde, luego colapsa a 5% rojo en el fraude
    const nivelVal = qGolpe > 0.05 ? mezcla(0.92, 0.06, qGolpe) : mezcla(0.1, 0.92, tramo(tLocal, Math.max(1.3, tGasta - 0.2), Math.max(2.4, tGasta + 0.9), ease.out));
    api.barra.nivel(nivelVal, qGolpe > 0.2 ? C.rojo : C.verde);
    api.barra.poner({ x: mezcla(-140, 145, qBarra), y: 575, s: 0.94, r: -3, op: qBarra });

    // Escudo verde protege inicialmente y luego cae girando derrotado al llegar el hacker
    api.escudo.ponerCheck(tramo(tLocal, 0.25, 0.75, ease.out));
    api.escudo.poner({
      x: mezcla(270, 165, qBarra) - qHacker * 120,
      y: mezcla(510, 560, qBarra) + qGolpe * 340,
      s: 0.78 * qEnt,
      r: -6 - qGolpe * 48,
      op: qEnt * (1 - qGolpe * 0.85),
    });

    // Tarjeta de débito se desplaza según la escena
    api.tarjeta.ponerGrieta(qGolpe);
    api.tarjeta.ponerSaldo(qGolpe > 0.4 ? '$0' : '$950', qGolpe > 0.4 ? C.rojo : C.tinta);
    api.tarjeta.poner({
      x: mezcla(430, 445, qBarra) - qHacker * 95,
      y: 575,
      s: 0.86 * qEnt,
      r: mezcla(3, -3, qHacker),
      op: qEnt,
    });

    // Fase 3: Hacker entra por la derecha con escáner activo
    api.hacker.ponerEscaneo(tLocal * 2.2);
    api.hacker.poner({
      x: mezcla(860, 555, qHacker),
      y: 545,
      s: 0.92,
      r: 4,
      op: qHacker,
    });

    // Fase 4: Sello MITO + nota
    api.sello.poner({ x: 345, y: 565, s: mezcla(2.1, 0.96, qGolpe), r: -11, op: qGolpe });
    api.nota.poner({
      texto: 'ANTE UN FRAUDE CAMBIA TODO',
      fondo: C.tinta,
      color: C.amarillo,
      x: 360,
      y: 775,
      s: mezcla(0.4, 0.95, tramo(tLocal, tBomba + 0.18, tBomba + 0.45, ease.back)),
      r: 1.5,
      op: tramo(tLocal, tBomba + 0.18, tBomba + 0.4, ease.out),
    });

    api.chispas.poner(tLocal, tBomba, { origen: { x: 360, y: 560 }, vel: [200, 440], vida: 0.45, semilla: 22 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      pan: [[-10, 0], [14, -6]],
      punch: [{ t: tGasta, amp: 0.05 }, { t: tBomba, amp: 0.08 }],
      sacudidas: [[tBomba, 0.24, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.rojo, dir: 'der' },
      sale: { tipo: 'X4', color: C.crema },
    });
  },
};
