// Beat 13 — Dirección escénica en 4 fases (Paga el total cada mes = 0% interés):
// 1) 0.0–2.0s: Entra Tarjeta de Crédito pagando $500
// 2) 2.0–4.2s: Entra Tu Billetera con $500 reales + símbolo "=" gigante en medio (gastas SOLO lo que ya tienes)
// 3) 4.2–6.0s: Entra Calendario FIN DE MES + billetes vuelan desde Billetera hacia Crédito liquidando el saldo
// 4) 6.0–7.8s: Golpe 0% INTERÉS + sello 100% PAGADO + confeti celebratorio
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearCalendario, crearParticulas, crearPegatina, crearBillete, volarEnArco,
} from '@libreria/papel2d/index.js';
import { crearTarjetaCredito, crearBilletera } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_13;
const SFX = sfxEn(ANCLAS, 13);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'TOTAL',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '0% INTERÉS',
    fondo: C.verde,
    color: C.tinta,
    y: 288,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });

  const credito = crearTarjetaCredito(medio, { etiqueta: 'CRÉDITO', estado: 'GASTO $500', color: C.violeta });
  const billetera = crearBilletera(medio, { etiqueta: 'TIENES $500' });
  const igual = crearPegatina(heroe, { fs: 56, relleno: '4px 24px', radio: 18 });
  const cal = crearCalendario(heroe, { mes: 'FIN MES', num: '100%', colorCab: C.verde });
  const billetes = Array.from({ length: 5 }, () => crearBillete(frente, { color: C.verde }));
  const pill = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 15 });
  const confeti = crearParticulas(frente, 18, 'papel', { colores: [C.verde, C.amarillo, C.violeta, C.naranja] });

  return { titular, bomba, subtitulos, credito, billetera, igual, cal, billetes, pill, confeti };
}

export const beat13 = {
  id: 'beat_13',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(13, C.menta, construir, progreso);
    const api = esc.api;

    const tTienes = tiempoPalabra(ANCLAS, 13, 'tienes').t0;
    const tTotal = tiempoPalabra(ANCLAS, 13, 'total').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tTotal;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.05, 0.42, ease.back);
    const qIgual = tramo(tLocal, 1.45, 1.95, ease.back);
    const qTot = tramo(tLocal, tBomba - 0.2, tBomba + 0.25, ease.back);

    api.credito.ponerEstado(qTot > 0.5 ? 'SALDO $0 ✓' : 'GASTO $500', qTot > 0.5 ? C.verde : C.tinta);
    api.credito.poner({
      x: 360,
      y: mezcla(540, 455, qIgual),
      s: mezcla(0.96, 0.84, qIgual) * qEnt,
      r: -2,
      op: qEnt,
    });

    // Fase 2: Billetera + "=" aparecen abajo-izquierda
    api.billetera.poner({
      x: mezcla(-180, 195, qIgual),
      y: 680,
      s: 0.82,
      r: -5,
      op: qIgual,
    });
    api.igual.poner({
      texto: '=',
      fondo: C.amarillo,
      color: C.tinta,
      x: 360,
      y: 675,
      s: mezcla(0.3, 0.92, qIgual) * (1 - qTot * 0.2),
      r: 0,
      op: qIgual * (1 - qTot),
    });

    // Fase 3: Calendario entra desde la derecha y billetes vuelan de Billetera -> Crédito
    api.cal.ponerNumero('✓');
    api.cal.poner({
      x: mezcla(880, 515, qTot),
      y: 675,
      s: 0.88,
      r: 4,
      op: qTot,
    });

    api.billetes.forEach((b, i) => {
      const qV = tramo(tLocal, tBomba - 0.45 + i * 0.18, tBomba + 0.35 + i * 0.18, ease.lineal);
      volarEnArco(b, qV, { x: 195, y: 660 }, { x: 360, y: 465 }, { arco: 90, giro: 160, s0: 0.46, s1: 0.28, fase: i * 24 });
    });

    api.pill.poner({
      texto: 'PAGA EL 100% = $0 EN INTERESES',
      fondo: C.tinta,
      color: C.verde,
      x: 360,
      y: 808,
      s: mezcla(0.5, 0.94, qTot),
      r: -1,
      op: qTot,
    });

    api.confeti.poner(tLocal, tBomba, { origen: { x: 360, y: 455 }, vel: [200, 460], vida: 0.72, semilla: 133 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      punch: [{ t: Math.max(2.0, tTienes - 0.2), amp: 0.05 }, { t: tBomba, amp: 0.08 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X3', color: C.verde },
      sale: { tipo: 'X6', foco: [360, 560] },
    });
  },
};
