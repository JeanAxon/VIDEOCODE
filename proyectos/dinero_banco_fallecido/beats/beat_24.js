// Beat 24 — «¿EN ESTADOS UNIDOS? POD» · Acto 5 (rosa · 9.30 s, >= 6 eventos visuales por H9).
// Idea: mapa EE.UU. + pin (w1.49), bomba POD (c3.16), llave TÚ->BENEFICIARIO (llave4.65), certificado + ID (i6.32), billetes (c8.00) + K7.
import { C, obtenerPapel, crearBillete, crearPegatina, volarBillete } from '../utileria/papel2d.js';
import { crearMapaRegion, crearPin, crearLlave, crearSilueta, crearDocumento } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_24;
const SFX = sfxEn(24);
const tW = SFX.whoosh_entrada?.[0] ?? 1.49;
const tC1 = SFX.click_ui?.[0] ?? 3.16;
const tLlave = SFX.llave_abrir?.[0] ?? 4.65;
const tI = SFX.impacto_suave?.[0] ?? 6.32;
const tC2 = SFX.click_ui?.[1] ?? 8.00;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const mapa = crearMapaRegion(medio, { region: 'eeuu', colorPuntos: C.pAzul });
  const pin = crearPin(frente, { color: C.rojo });
  const chipPod = crearPegatina(heroe, { fs: 32, relleno: '8px 22px 10px', radio: 18 });
  const llave = crearLlave(frente);
  const ben = crearSilueta(heroe, { color: C.verde });
  const docCert = crearDocumento(frente, { titulo: 'DEFUNCIÓN', sub: 'CERTIFICADO', acento: C.cielo });
  const cardId = crearPegatina(frente, { fs: 42, relleno: '12px 26px 14px', radio: 18 });
  const billetes = Array.from({ length: 4 }, () => crearBillete(frente));
  const check = crearPegatina(frente, { fs: 40, relleno: '4px 18px 6px', radio: 20 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || '¿EN ESTADOS UNIDOS? POD',
    palabraAcento: 'POD',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'POD',
    fondo: C.verde,
    color: C.tinta,
    fs: 78,
    x: 360,
    y: 292,
    rotFinal: -3,
    extrusion: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_24', { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { mapa, pin, chipPod, llave, ben, docCert, cardId, billetes, check, titular, bomba, subtitulos };
}

function render(o, t) {
  // Evento 1: mapa EE.UU. (0.1) y baja de escala cuando entra el flujo POD
  const qMap = tramo(t, 0.05, 0.6, ease.back);
  const qFase2 = tramo(t, tLlave - 0.2, tLlave + 0.35, ease.inOut);
  o.mapa.poner({
    x: 360,
    y: mezcla(520, 444, qFase2),
    s: mezcla(1.06, 0.78, qFase2) * mezcla(0.84, 1, qMap),
    r: -1,
    op: 1,
  });

  // Evento 2: pin cae en w1.49
  const qPin = tramo(t, tW - 0.04, tW + 0.28, ease.back);
  o.pin.poner({ x: 374, y: mezcla(240, 466, qPin) - qFase2 * 48, s: mezcla(1.06, 0.76, qFase2), r: 0, op: qPin });

  // Evento 3: chip CUENTA POD (2.4 s)
  const qChip = tramo(t, 2.35, 2.75, ease.back);
  o.chipPod.poner({ texto: 'PAYABLE ON DEATH', fondo: C.blanco, color: C.tinta, x: 360, y: 716, s: qChip, r: -1.5, op: qChip * (1 - qFase2) });

  // Evento 4: llave viaja hacia beneficiario en llave4.65
  const qLl = tramo(t, tLlave - 0.06, tLlave + 0.65, ease.back);
  const qBen = tramo(t, 5.2, 5.7, ease.back);
  o.llave.poner({
    x: mezcla(140, 480, qLl),
    y: 660,
    s: 0.92,
    r: mezcla(-14, 4, qLl),
    op: qLl * (1 - tramo(t, tI, tI + 0.25, ease.lineal)),
  });
  o.ben.poner({ x: 560, y: 696, s: 0.66 * qBen, r: 2, op: qBen });

  // Evento 5 y 6: Certificado de defunción (i6.32) + ID (7.1)
  const qCert = tramo(t, tI - 0.04, tI + 0.28, ease.back);
  o.docCert.poner({ x: 204, y: mezcla(920, 696, qCert), s: 0.84, r: -4, op: qCert });
  const qId = tramo(t, 7.05, 7.45, ease.back);
  o.cardId.poner({ texto: '🪪 ID VÁLIDA', fondo: C.pAmarillo, color: C.tinta, x: 386, y: 744, s: qId, r: 3, op: qId });

  // Evento 7: billetes fluyen al beneficiario en c8.00 + ✓
  o.billetes.forEach((b, i) => {
    volarBillete(b, (t - (tC2 - 0.04 + i * 0.14)) / 0.55, { x: 240, y: 680 }, { x: 560, y: 680 }, { arco: 80 + i * 16, giro: 180, s0: 0.44, s1: 0.26, fase: i * 35 });
  });
  const qOk = tramo(t, tC2 + 0.35, tC2 + 0.6, ease.back);
  o.check.poner({ texto: '✓ COBRA', fondo: C.verde, color: C.tinta, x: 462, y: 800, s: qOk, r: -2, op: qOk });

  o.titular.poner(t);
  o.bomba.poner(t, tC1 - 0.04, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat24 = {
  id: 'beat_24',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(24, C.rosa, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      rot: [-0.4, 0.4],
      closeup: { tIni: 7.4, tFin: A.duracion, orig: [360, 710], zoom: 1.12, vuelta: false },
      sacudidas: [[tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: C.blanco },
      sale: { tipo: 'X6', foco: [360, 560] },
    });
  },
};
