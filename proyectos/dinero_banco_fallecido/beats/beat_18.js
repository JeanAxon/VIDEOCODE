// Beat 18 — «PASO 2: CERTIFICADO DE SALDOS» · Acto 4 (cielo).
// Idea: flip 2/5, lupa recorre los 5 chips de bancos reales, certificado de saldos + subrayado NO ADIVINES, PREGUNTA.
import { C, obtenerPapel } from '../utileria/papel2d.js';
import { crearChipBanco, crearLupa, crearDocumento, crearSelloCircular } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearFlipSolari, crearTexto, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_18;
const SFX = sfxEn(18);
const tW = SFX.whoosh_entrada?.[0] ?? 1.07;
const tC1 = SFX.click_ui?.[0] ?? 2.27;
const tT = SFX.apriete_tuerca?.[0] ?? 3.33;
const tI = SFX.impacto_suave?.[0] ?? 4.53;
const tC2 = SFX.click_ui?.[1] ?? 5.73;

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const solari = crearFlipSolari(frente, { texto: '2/5', fs: 42 });
  const chips = [
    crearChipBanco(medio, { banco: 'pichincha', nombre: 'PICHINCHA', ancho: 260 }),
    crearChipBanco(medio, { banco: 'guayaquil', nombre: 'GUAYAQUIL', ancho: 260 }),
    crearChipBanco(medio, { banco: 'bbva', nombre: 'BBVA', ancho: 240 }),
    crearChipBanco(medio, { banco: 'banorte', nombre: 'BANORTE', ancho: 240 }),
    crearChipBanco(medio, { banco: 'banamex', nombre: 'BANAMEX', ancho: 240 }),
  ];
  const lupa = crearLupa(frente);
  const doc = crearDocumento(heroe, { titulo: 'SALDOS', sub: 'CERTIFICADO', acento: C.verde });
  const sello = crearSelloCircular(frente, { texto: 'CERTIFICADO', color: C.verde, ancho: 350 });
  const frase = crearTexto(frente, {
    texto: 'NO ADIVINES, PREGUNTA',
    fs: 36,
    relleno: C.tinta,
    trazo: 6,
    trazoColor: '#FFFFFF',
    ancho: 560,
    maxLineas: 1,
  });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'PASO 2: CERTIFICADO DE SALDOS',
    palabraAcento: 'PASO 2:',
    colorAcento: C.verde,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: '2',
    fondo: C.verde,
    color: C.tinta,
    fs: 78,
    x: 150,
    y: 316,
    rotFinal: -3,
    extrusion: true,
    contornoRelleno: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_18', { colorBomba: { bg: C.verde, fg: C.tinta } });
  return { solari, chips, lupa, doc, sello, frase, titular, bomba, subtitulos };
}

function render(o, t) {
  o.solari.poner(t, { t0: 0.14, x: 540, y: 316, s: 0.96, op: 1 });

  const qDoc = tramo(t, tT - 0.05, tT + 0.35, ease.back);
  const posChips = [
    [206, 446], [514, 446], [206, 558], [514, 558], [360, 670],
  ];
  o.chips.forEach((ch, i) => {
    const q = tramo(t, 0.2 + i * 0.14, 0.55 + i * 0.14, ease.back);
    ch.marcar(t >= tC1 + i * 0.18);
    ch.poner({
      x: posChips[i][0],
      y: posChips[i][1],
      s: 0.92 * q * mezcla(1, 0.78, qDoc),
      r: i % 2 ? 2 : -2,
      op: q * mezcla(1, 0.35, qDoc),
    });
  });

  // Lupa entra tras whip w1.07 y recorre los bancos
  const qLupa = tramo(t, tW - 0.04, tW + 0.3, ease.back);
  const qRec = tramo(t, tW + 0.25, tT, ease.inOut);
  const lx = mezcla(180, 530, Math.sin(qRec * Math.PI * 1.5) * 0.5 + 0.5);
  const ly = mezcla(430, 660, qRec);
  o.lupa.poner({ x: lx, y: ly, s: 0.94, r: -10, op: qLupa * (1 - qDoc * 0.9) });

  // Certificado de saldos entra en t3.33 y se sella en i4.53
  o.doc.poner({ x: 360, y: mezcla(920, 560, qDoc), s: 1.2, r: 2, op: qDoc });
  const qSel = tramo(t, tI - 0.04, tI + 0.22, ease.back);
  o.sello.poner({ x: 374, y: 580, s: mezcla(1.6, 0.94, qSel), r: -6, op: qSel });

  const qFr = tramo(t, tC2 - 0.04, tC2 + 0.15, ease.out);
  o.frase.poner({ x: 360, y: 794, op: qFr, efecto: { tipo: 'T11', color: C.verde, t: Math.max(0, t - tC2) } });

  o.titular.poner(t);
  o.bomba.poner(t, 0.36, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat18 = {
  id: 'beat_18',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(18, C.cielo, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.05],
      rot: [0.5, -0.5],
      whip: { t: tW - 0.04, dir: 1, amp: 220, dur: 0.20 },
      sacudidas: [[tI - 0.04, 0.12, 10]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X2', color: C.blanco },
      sale: { tipo: 'X1', color: C.cielo, dir: 'der' },
    });
  },
};
