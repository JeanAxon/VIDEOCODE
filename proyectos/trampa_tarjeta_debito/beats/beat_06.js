// Beat 06 — Dirección escénica en 4 fases (Semanas sin tu plata):
// 1) 0.0–1.6s: Documento RECLAMO entra grande y se firman 2 líneas en vivo
// 2) 1.6–3.0s: Cae sello EN REVISIÓN y el documento se desplaza a la izquierda
// 3) 3.0–4.6s: Calendario gigante pasa al centro saltando días (01 -> 45) + reloj de arena al lado
// 4) 4.6–6.3s: Billetera vacía se voltea + golpe VACÍA + 45 DÍAS SIN TU PLATA
import {
  C, ease, tramo, mezcla, obtenerPapel, sfxEn, tiempoPalabra,
  crearTitular, crearBomba, crearSubtitulos, camaraCapas, transicionBeat,
  crearCalendario, crearRelojArena, crearDocumento, crearSelloCircular, crearPegatina,
} from '@libreria/papel2d/index.js';
import { crearBilletera } from '../utileria/componentesDebito.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_06;
const SFX = sfxEn(ANCLAS, 6);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular,
    palabraAcento: 'SEMANAS',
    colorAcento: C.rojo,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'VACÍA',
    fondo: C.rojo,
    color: '#FFFFFF',
    y: 288,
    rotFinal: 3,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, A, { colorBomba: { bg: C.rojo, fg: '#FFFFFF' } });

  const doc = crearDocumento(medio, { titulo: 'RECLAMO', sub: 'CASO #4821', acento: C.amarillo, conFirmas: 2 });
  const sello = crearSelloCircular(medio, { texto: 'EN REVISIÓN', color: C.violeta, ancho: 330 });
  const reloj = crearRelojArena(medio, { etiqueta: 'ESPERA', colorArena: C.rojo });
  const cal = crearCalendario(heroe, { mes: 'DÍAS', num: '01', colorCab: C.rojo });
  const billetera = crearBilletera(heroe, { etiqueta: 'SALDO $0' });
  const pill = crearPegatina(frente, { fs: 28, relleno: '8px 20px', radio: 14 });

  return { titular, bomba, subtitulos, doc, sello, reloj, cal, billetera, pill };
}

export const beat06 = {
  id: 'beat_06',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(6, C.lila, construir, progreso);
    const api = esc.api;

    const tInv = tiempoPalabra(ANCLAS, 6, 'investigacion').t0;
    const tVacia = tiempoPalabra(ANCLAS, 6, 'vacia').t0;
    const tBomba = (SFX.bomba_riser_hit && SFX.bomba_riser_hit[0]) ?? tVacia;

    api.titular.poner(tLocal);
    api.bomba.poner(tLocal, tBomba, { durBeat: A.duracion });
    api.subtitulos.poner(tLocal);

    const qDoc = tramo(tLocal, 0.05, 0.42, ease.back);
    const qSello = tramo(tLocal, Math.max(1.2, tInv - 0.1), Math.max(1.55, tInv + 0.25), ease.back);
    const qCambio = tramo(tLocal, Math.max(2.3, tInv + 0.7), Math.max(2.8, tInv + 1.2), ease.inOut);
    const qVacia = tramo(tLocal, tBomba - 0.1, tBomba + 0.3, ease.back);

    // Fase 1 & 2: Documento firmado en vivo -> sello -> se corre a la izquierda
    api.doc.ponerFirma(0, tramo(tLocal, 0.45, 0.9, ease.out));
    api.doc.ponerFirma(1, tramo(tLocal, 0.9, 1.35, ease.out));
    api.doc.poner({
      x: mezcla(360, 155, qCambio),
      y: mezcla(580, 560, qCambio),
      s: mezcla(1.06, 0.72, qCambio) * qDoc,
      r: mezcla(-2, -10, qCambio),
      op: qDoc * mezcla(1, 0.55, qVacia),
    });

    api.sello.poner({
      x: mezcla(360, 165, qCambio),
      y: mezcla(585, 650, qCambio),
      s: mezcla(1.8, 0.95, qSello) * mezcla(1, 0.68, qCambio),
      r: -9,
      op: qSello * mezcla(1, 0.5, qVacia),
    });

    // Fase 3: Calendario gigante + reloj de arena entran al centro-derecha
    const qDias = tramo(tLocal, Math.max(2.4, tInv + 0.8), tBomba + 0.5, ease.inOut);
    const dia = Math.max(1, Math.min(45, Math.round(mezcla(1, 45, qDias))));
    api.cal.ponerNumero(String(dia).padStart(2, '0'));
    api.cal.poner({
      x: mezcla(860, 385, qCambio),
      y: mezcla(565, 535, qVacia),
      s: mezcla(1.04, 0.92, qVacia),
      r: -2,
      op: qCambio,
    });

    api.reloj.poner({
      x: mezcla(920, 580, qCambio),
      y: 560,
      s: 0.78,
      r: 7 + Math.sin(tLocal * 4) * 4,
      op: qCambio,
    });

    // Fase 4: Billetera volteada vacía + banner
    api.billetera.poner({
      x: 360,
      y: mezcla(920, 740, qVacia),
      s: 0.76,
      r: mezcla(0, 168, qVacia),
      op: qVacia,
    });

    api.pill.poner({
      texto: 'SEMANAS SIN TU DINERO',
      fondo: C.tinta,
      color: C.amarillo,
      x: 360,
      y: 805,
      s: mezcla(0.5, 0.96, qVacia),
      r: 1.5,
      op: qVacia,
    });

    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.07],
      roll: { tIni: 1.8, tFin: A.duracion, deg: -2.0, panY: -10 },
      punch: [{ t: Math.max(1.2, tInv - 0.1), amp: 0.05 }, { t: tBomba, amp: 0.07 }],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.rojo, dir: 'izq' },
      sale: { tipo: 'X4', color: C.lila },
    });
  },
};
