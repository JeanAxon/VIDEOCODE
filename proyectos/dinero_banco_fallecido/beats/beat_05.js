// Beat 05 — «CUENTA BLOQUEADA» · Acto 1 (durazno).
// Idea: tarjeta ya en escena, "!" en ping0.10, candado cae exacto en k0.34 (corrige H5), escarcha en 1.00 y titular congelado T8.
import { C, obtenerPapel, crearTarjeta, crearCandado, crearPegatina } from '../utileria/papel2d.js';
import { crearDocumento } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_05;
const SFX = sfxEn(5);
const tPing = SFX.alerta_ping?.[0] ?? 0.10;
const tK = SFX.clank_metal?.[0] ?? 0.34;
const tBomba = Math.max(0.42, A.tBomba - 0.05);

function construir(esc) {
  const { medio, heroe, frente } = esc.capas;
  const tarjeta = crearTarjeta(heroe, { saldo: '$12.000' });
  const candado = crearCandado(frente);
  const alerta = crearPegatina(frente, { fs: 54, relleno: '2px 22px 6px', radio: 16 });
  const doc1 = crearDocumento(medio, { titulo: 'PAPELES', sub: 'DEFUNCIÓN', acento: C.cielo });
  const doc2 = crearDocumento(medio, { titulo: 'HEREDEROS', sub: 'CARTA', acento: C.naranja });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'CUENTA BLOQUEADA',
    palabraAcento: 'BLOQUEADA',
    colorAcento: C.rojo,
    efecto: 'T8',
  });
  // Cartel físico BLOQUEADA sobre el candado (no pegatina flotante repetida)
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'BLOQUEADA',
    fondo: C.rojo,
    color: C.blanco,
    fs: 58,
    x: 360,
    y: 416,
    rotFinal: -4,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_05', { colorBomba: { bg: C.rojo, fg: C.blanco } });
  return { tarjeta, candado, alerta, doc1, doc2, titular, bomba, subtitulos };
}

function render(o, t) {
  // Tarjeta presente desde t=0; se congela desde 1.00 s (hielo_crujir)
  const qHielo = tramo(t, 1.0, 2.0, ease.out);
  o.tarjeta.congelar(qHielo);
  o.tarjeta.poner({ x: 360, y: 576, s: 0.94, r: -1.5, op: 1 });

  // Sello "!" salta en ping0.10
  const qPing = tramo(t, tPing - 0.02, tPing + 0.14, ease.back);
  o.alerta.poner({
    texto: '!',
    fondo: C.rojo,
    color: C.blanco,
    x: 616,
    y: 382,
    s: qPing,
    r: 8,
    op: qPing * (1 - tramo(t, 1.5, 1.8, ease.lineal)),
  });

  // Candado: anticipación 0.20..0.28 y golpe exacto en k0.34 (corrige H5!)
  const qAnt = tramo(t, 0.14, 0.24, ease.out);
  const qCae = tramo(t, 0.24, tK, ease.in);
  const qReb = tramo(t, tK, tK + 0.18, ease.back);
  const yCan = t < 0.24 ? mezcla(260, 244, qAnt) : mezcla(244, 578, qCae);
  const sxCan = t >= tK && t < tK + 0.08 ? 1.14 : 1.0;
  const syCan = t >= tK && t < tK + 0.08 ? 0.88 : 1.0;
  o.candado.poner({
    x: 360,
    y: yCan,
    sx: 1.02 * sxCan,
    sy: 1.02 * syCan,
    r: mezcla(-6, 0, qReb),
    op: tramo(t, 0.12, 0.2, ease.lineal),
  });

  // Documentos "papeles" entran fantasma en 3.4..5.5 s (dentro de y <= 820)
  const qDoc = tramo(t, 3.4, 4.1, ease.back);
  const flota = Math.sin(t * 2.4) * 6;
  o.doc1.poner({ x: 162, y: 742 + flota, s: 0.62, r: -7, op: qDoc * 0.82 });
  o.doc2.poner({ x: 558, y: 746 - flota, s: 0.62, r: 6, op: qDoc * 0.82 });

  o.titular.poner(t, { tCongelar: 1.0 });
  o.bomba.poner(t, tBomba, { durBeat: A.duracion });
  o.subtitulos.poner(t);
}

export const beat05 = {
  id: 'beat_05',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(5, C.durazno, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      rot: [-0.5, 0.5],
      punch: [{ t: tK, amp: 0.07 }],
      sacudidas: [[tK, 0.14, 14]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X1', color: C.rojo, dir: 'izq' },
      sale: { tipo: 'X2', color: C.blanco },
    });
  },
};
