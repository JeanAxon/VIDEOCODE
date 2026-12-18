// Beat 22 — «¿ERES DE MÉXICO?» · Acto 5 (rosa).
// Idea: mapa de puntos de México con pin en w1.23 (K3 whip), casilla BENEFICIARIOS marcada en a3.85, chips BBVA/Banorte/Banamex.
import { C, obtenerPapel, crearPegatina } from '../utileria/papel2d.js';
import { crearMapaRegion, crearPin, crearChipBanco } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_22;
const SFX = sfxEn(22);
const tW = SFX.whoosh_entrada?.[0] ?? 1.23;
const tC1 = SFX.click_ui?.[0] ?? 2.62;
const tA = SFX.anillo_tintineo?.[0] ?? 3.85;
const tI = SFX.impacto_suave?.[0] ?? 5.24;
const tC2 = SFX.click_ui?.[1] ?? 6.62;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const mapa = crearMapaRegion(medio, { region: 'mexico', colorPuntos: C.verde });
  const pin = crearPin(frente, { color: C.rojo });
  const casilla = crearPegatina(heroe, { fs: 34, relleno: '8px 24px 10px', radio: 16 });
  const bbva = crearChipBanco(frente, { banco: 'bbva', nombre: 'BBVA', ancho: 210 });
  const banorte = crearChipBanco(frente, { banco: 'banorte', nombre: 'BANORTE', ancho: 210 });
  const banamex = crearChipBanco(frente, { banco: 'banamex', nombre: 'BANAMEX', ancho: 220 });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || '¿ERES DE MÉXICO?',
    palabraAcento: 'MÉXICO?',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'BENEFICIARIOS',
    fondo: C.verde,
    color: C.tinta,
    fs: 54,
    x: 360,
    y: 292,
    rotFinal: -2.5,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_22', { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { mapa, pin, casilla, bbva, banorte, banamex, titular, bomba, subtitulos };
}

function render(o, t) {
  const qMap = tramo(t, 0.05, 0.65, ease.back);
  o.mapa.poner({ x: 360, y: 498, s: 1.04 * mezcla(0.84, 1, qMap), r: -1.5, op: 1 });

  // Pin cae en w1.23
  const qPin = tramo(t, tW - 0.04, tW + 0.28, ease.back);
  o.pin.poner({ x: 374, y: mezcla(240, 482, qPin), s: 1.08, r: 0, op: qPin });

  // Casilla "BENEFICIARIOS" aparece en c2.62 y se marca ✓ en a3.85
  const qCas = tramo(t, tC1 - 0.04, tC1 + 0.25, ease.back);
  const marcada = t >= tA - 0.04;
  o.casilla.poner({
    texto: marcada ? '☑ BENEFICIARIOS' : '☐ BENEFICIARIOS',
    fondo: marcada ? C.verde : C.blanco,
    color: C.tinta,
    x: 360,
    y: 678,
    s: qCas,
    r: -1.5,
    op: qCas,
  });

  // Chips BBVA (i5.24), Banorte (5.9), Banamex (c6.62)
  const qB1 = tramo(t, tI - 0.04, tI + 0.24, ease.back);
  const qB2 = tramo(t, 5.88, 6.16, ease.back);
  const qB3 = tramo(t, tC2 - 0.04, tC2 + 0.24, ease.back);
  o.bbva.marcar(t >= tI + 0.15);
  o.banorte.marcar(t >= 6.08);
  o.banamex.marcar(t >= tC2 + 0.15);
  o.bbva.poner({ x: 146, y: 786, s: 0.92 * qB1, r: -3, op: qB1 });
  o.banorte.poner({ x: 360, y: 786, s: 0.92 * qB2, r: 1, op: qB2 });
  o.banamex.poner({ x: 574, y: 786, s: 0.92 * qB3, r: 3, op: qB3 });

  o.titular.poner(t);
  o.bomba.poner(t, tA - 0.04, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat22 = {
  id: 'beat_22',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(22, C.rosa, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [-0.5, 0.5],
      whip: { t: tW - 0.04, dir: 1, amp: 200, dur: 0.20 },
      sacudidas: [[tI - 0.04, 0.12, 9]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: C.rosa },
      sale: { tipo: 'X1', color: C.verde, dir: 'arriba' },
    });
  },
};
