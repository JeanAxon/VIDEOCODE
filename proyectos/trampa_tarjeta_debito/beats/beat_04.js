// Beat 04 — Dirección escénica en 4 fases:
// 1) 0.0–2.0s: Entra Bóveda del Banco girando y abre paso a la Tarjeta de Crédito
// 2) 2.0–4.3s: Billetes vuelan DESDE la Bóveda HACIA la Tarjeta de Crédito (el banco pone el dinero primero)
// 3) 4.3–6.2s: Tu billetera aparece a salvo con candado verde a la izquierda mientras la bóveda entra en alerta rápida
// 4) 6.2–8.5s: Cae sello PRIORIDAD + banner EL BANCO ACTÚA RÁPIDO + lluvia de monedas
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearParticulas, crearPegatina, crearBillete, crearCandado, crearSelloCircular, volarEnArco,
} from '@libreria/papel2d/index.js';
import { crearTarjetaCredito, crearBovedaBanco, crearBilletera, crearFlechaFlujo } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_04;
const SFX = sfxEn(ANCLAS, 4);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'BANCO',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'DEL BANCO',
    fondo: C.verde,
    color: C.tinta,
    y: 288,
    rotFinal: 2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.verde, fg: C.tinta } });

  const boveda = crearBovedaBanco(medio, { etiqueta: 'BANCO', color: C.azulMarca });
  const flecha = crearFlechaFlujo(medio, { color: C.verde, texto: 'PAGA EL BANCO', ancho: 230 });
  const credito = crearTarjetaCredito(heroe, { etiqueta: 'CRÉDITO', estado: 'DINERO DEL BANCO', color: C.violeta });
  const billetera = crearBilletera(medio, { etiqueta: 'TU PLATA A SALVO' });
  const candado = crearCandado(heroe, { color: C.verde });
  const billetes = Array.from({ length: 6 }, () => crearBillete(frente, { color: C.verde }));
  const sello = crearSelloCircular(frente, { texto: 'PRIORIDAD', color: C.verde, ancho: 310 });
  const badge = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 15 });
  const monedas = crearParticulas(frente, 12, 'moneda');

  return { titular, bomba, subtitulos, boveda, flecha, credito, billetera, candado, billetes, sello, badge, monedas };
}

export const beat04 = {
  id: 'beat_04',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(4, C.durazno, construir, progreso);
    const api = esc.api;

    const tBanco = tiempoPalabra(ANCLAS, 4, 'banco').t0;
    const tPierde = tiempoPalabra(ANCLAS, 4, 'pierde').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tBanco;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qEnt = tramo(tLocal, 0.06, 0.45, ease.back);
    const qFlujo = tramo(tLocal, 1.3, 1.75, ease.back);
    const qFase3 = tramo(tLocal, Math.max(3.8, tPierde - 0.35), Math.max(4.3, tPierde + 0.15), ease.inOut);
    const qFinal = tramo(tLocal, Math.max(5.2, tPierde + 0.9), Math.max(5.7, tPierde + 1.3), ease.back);

    // Bóveda gira rápido cuando entra el riesgo
    api.boveda.girarRueda(tLocal * 55 + qFase3 * 220);
    api.boveda.poner({
      x: mezcla(510, 520, qFase3),
      y: mezcla(575, 480, qFase3),
      s: mezcla(0.92, 0.78, qFase3) * qEnt,
      r: 3,
      op: qEnt,
    });

    api.flecha.poner({
      x: 345,
      y: 575,
      s: 0.78 * qFlujo * (1 - qFase3),
      r: 180,
      op: qFlujo * (1 - qFase3),
    });

    api.credito.poner({
      x: mezcla(235, 250, qFase3),
      y: mezcla(575, 485, qFase3),
      s: mezcla(0.76, 0.74, qFase3) * qEnt,
      r: -4,
      op: qEnt,
    });

    // Billetes vuelan desde la Bóveda hacia la Tarjeta de Crédito
    api.billetes.forEach((b, i) => {
      const qV = tramo(tLocal, 1.4 + i * 0.45, 1.4 + i * 0.45 + 0.8, ease.lineal);
      volarEnArco(b, qV, { x: 515, y: 540 }, { x: 240, y: 540 }, { arco: 110, giro: -180, s0: 0.46, s1: 0.3, fase: i * 28 });
    });

    // Fase 3: Tu billetera aparece abajo-izquierda protegida con candado verde
    api.billetera.poner({ x: mezcla(-180, 210, qFase3), y: 695, s: 0.76, r: -4, op: qFase3 });
    api.candado.poner({ x: mezcla(-180, 310, qFase3), y: 720, s: 0.48 * qFase3, r: 8, op: qFase3 });

    // Fase 4: Sello PRIORIDAD + banner
    api.sello.poner({ x: 515, y: 685, s: mezcla(1.8, 0.85, qFinal), r: -8, op: qFinal });
    api.badge.poner({
      texto: 'EL BANCO ACTÚA RÁPIDO',
      fondo: C.tinta,
      color: C.verde,
      x: 360,
      y: 810,
      s: mezcla(0.5, 0.96, qFinal),
      r: -1.5,
      op: qFinal,
    });

    api.monedas.poner(tLocal, Math.max(5.2, tPierde + 0.9), { origen: { x: 515, y: 660 }, vel: [160, 360], vida: 0.55, semilla: 44 });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      punch: [{ t: tBomba, amp: 0.06 }, { t: tPierde, amp: 0.06 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: C.naranja },
      sale: { tipo: 'X5' },
    });
  },
};
