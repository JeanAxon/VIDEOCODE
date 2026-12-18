// Cámara por capas con parallax real y catálogo K1–K9 (§5.7).
// 100% determinista: sin opacity de apertura en p = 0 (elimina el parpadeo H6).
import { lim, mezcla, ease, tramo } from './fx2d.js';

const PAR_PAN = { fondo: 0.35, medio: 0.7, heroe: 1.0, frente: 1.5 };
const PAR_ZOOM = { fondo: 0.4, medio: 0.7, heroe: 1.0, frente: 1.35 };

/**
 * Aplica cámara con parallax por capas (fondo, medio, heroe, frente).
 * Soporta K1 (empuje), K2 (punchs), K3 (whip-pan con blurH), K4 (rack-focus),
 * K5 (dutch angle), K6 (sacudidas), K7 (primerísimo plano), K8 (pull-back), K9 (roll).
 */
export function camaraCapas(
  esc,
  p,
  durSeg = 6.0,
  {
    zoom = [1.0, 1.05],
    rot = [0, 0],
    pan = [0, 0],
    orig = [360, 560],
    pullBack = false,
    punch = [], // [{ t, amp: 0.07 }]
    sacudidas = [], // [[tSeg, durSeg, ampPx], ...]
    whip = null, // { t, dir: 1|-1, amp: 240, dur: 0.20 }
    foco = null, // { tIni, tFin, blur: 5 }
    closeup = null, // { tIni, tFin, orig:[x,y], zoom: 1.32, vuelta: false }
    roll = null, // { tIni, tFin, deg: 3, panY: -20 }
  } = {}
) {
  const tSeg = p * durSeg;
  const capas = esc && esc.capas;
  if (!capas) return;

  // Asegurar raíz siempre opaca desde fotograma 0 (corrige H6)
  esc.raiz.style.opacity = '1';
  esc.raiz.style.transform = 'none';

  // K1 empuje base + K8 pull-back
  let z = mezcla(zoom[0], zoom[1], p);
  if (pullBack) {
    const qPb = tramo(tSeg, 0, 0.4, ease.out);
    z = mezcla(1.12, zoom[0], qPb) + (zoom[1] - zoom[0]) * p;
  }

  // K5 dutch angle
  let g = mezcla(rot[0], rot[1], p);

  // Pan base
  let panX = Array.isArray(pan[0]) ? mezcla(pan[0][0], pan[1][0], p) : pan[0] || 0;
  let panY = Array.isArray(pan[0]) ? mezcla(pan[0][1], pan[1][1], p) : pan[1] || 0;
  let origX = orig[0];
  let origY = orig[1];

  // K2 punch de impacto (+0.07 en 3f, vuelta en 0.32s)
  for (const pn of punch) {
    const t0 = pn.t;
    const amp = pn.amp ?? 0.07;
    if (tSeg >= t0 && tSeg <= t0 + 0.42) {
      const dt = tSeg - t0;
      const subida = 3 / 30;
      const k = dt < subida ? ease.out(dt / subida) : 1 - ease.out(lim((dt - subida) / 0.32));
      z += amp * k;
    }
  }

  // K7 primerísimo plano
  if (closeup) {
    const { tIni, tFin = durSeg, orig: cOrig = [360, 560], zoom: cZoom = 1.32, vuelta = false } = closeup;
    const qEnt = tramo(tSeg, tIni, tIni + 0.5, ease.inOut);
    const qSal = vuelta ? tramo(tSeg, tFin - 0.25, tFin, ease.inOut) : 0;
    const k = Math.max(0, qEnt - qSal);
    z = mezcla(z, cZoom, k);
    origX = mezcla(origX, cOrig[0], k);
    origY = mezcla(origY, cOrig[1], k);
  }

  // K9 inclinación / roll
  if (roll) {
    const qR = tramo(tSeg, roll.tIni ?? 0, roll.tFin ?? durSeg, ease.inOut);
    g += (roll.deg ?? 3) * qR;
    panY += (roll.panY ?? -20) * qR;
  }

  // K3 whip-pan (6 fotogramas = 0.20 s, con blur direccional SVG solo en esa ventana)
  let blurWhip = 0;
  if (whip) {
    const durW = whip.dur ?? 0.2;
    const dt = tSeg - whip.t;
    if (dt >= 0 && dt <= durW) {
      const u = dt / durW;
      const curva = Math.sin(u * Math.PI); // sube y vuelve o empuja
      const dir = whip.dir ?? 1;
      const amp = whip.amp ?? 240;
      panX += dir * amp * (u < 0.5 ? ease.inOut(u * 2) : mezcla(1, 0, ease.out((u - 0.5) * 2)));
      blurWhip = 16 * curva;
    }
  }
  const blurStdEl = document.getElementById('blurH-std');
  if (blurStdEl) {
    blurStdEl.setAttribute('stdDeviation', `${blurWhip.toFixed(1)} 0`);
  }

  // K4 rack-focus (fondo y medio blur 0→5px en 5f, vuelta en 0.30s)
  let blurFondo = 0;
  if (foco) {
    const { tIni, tFin = durSeg, blur = 5 } = foco;
    const qIn = tramo(tSeg, tIni, tIni + 5 / 30, ease.out);
    const qOut = tFin < durSeg ? tramo(tSeg, tFin - 0.3, tFin, ease.out) : 0;
    blurFondo = blur * Math.max(0, qIn - qOut);
  }

  // K6 sacudidas (en segundos)
  let sx = 0;
  let sy = 0;
  let sr = 0;
  for (const [t0, dur, amp] of sacudidas) {
    if (tSeg >= t0 && tSeg <= t0 + dur) {
      const k = (tSeg - t0) / Math.max(0.01, dur);
      const caida = 1 - k;
      sx += Math.sin(k * 46) * amp * caida;
      sy += Math.cos(k * 38) * amp * 0.7 * caida;
      sr += Math.sin(k * 40) * 0.6 * caida;
    }
  }

  // Aplicar transformación con parallax a cada una de las 4 capas
  for (const nombre of ['fondo', 'medio', 'heroe', 'frente']) {
    const el = capas[nombre];
    if (!el) continue;
    const pp = PAR_PAN[nombre];
    const pz = PAR_ZOOM[nombre];
    const tx = -panX * pp + sx;
    const ty = -panY * pp + sy;
    const sc = 1 + (z - 1) * pz;
    el.style.transformOrigin = `${origX.toFixed(1)}px ${origY.toFixed(1)}px`;
    el.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) rotate(${(g + sr).toFixed(3)}deg) scale(${sc.toFixed(4)})`;

    if (blurWhip > 0.4 && (nombre === 'medio' || nombre === 'heroe')) {
      el.style.filter = 'url(#blurH)';
    } else if (blurFondo > 0.15 && (nombre === 'fondo' || nombre === 'medio')) {
      el.style.filter = `blur(${blurFondo.toFixed(2)}px)`;
    } else {
      el.style.filter = 'none';
    }
  }
}
