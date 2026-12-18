// Beat 17 — "SERVICIOS SOCIALES" · Acto 4 Clímax Emocional.
// Acción narrativa multi-fase:
// Fase A: La puerta metálica se corre hacia la izquierda como hoja que se abre revelando detrás
//         una fila animada de 4 siluetas avanzando paso a paso hacia una ventanilla + Jan joven.
// Fase B/C ("para recibir cupones de comida"): Un talón ASISTENCIA ALIMENTARIA se desliza saliendo
//           de la ventanilla, se rasga su borde perforado y se estampa un sello de fecha "1992" en vivo.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearRecorteImagen, crearBoletoCupon, objeto, ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo, crearParticulas } from '@libreria/papel2d/index.js';

function crearFilaVentanilla(padre) {
  const siluetas = [0, 1, 2, 3].map((i) => {
    const esJan = i === 2;
    const esMadre = i === 3;
    const col = esJan ? C.oro : esMadre ? '#8D6E63' : '#334155';
    const altoCuerpo = esJan ? 52 : 60;
    const yCabeza = 148 - altoCuerpo;
    return `<g class="sil-${i}">
      <circle cx="0" cy="${yCabeza}" r="${esJan ? 12 : 13}" fill="${col}" stroke="${C.tinta}" stroke-width="3.5"/>
      <path d="M-15 ${yCabeza + 16} Q0 ${yCabeza + 10} 15 ${yCabeza + 16} L18 192 L-18 192 Z" fill="${col}" stroke="${C.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
    </g>`;
  }).join('');

  const html = `<div style="width:360px;height:236px;box-sizing:border-box;background:#FBF7EE;border:6px solid ${C.tinta};border-radius:18px;overflow:hidden;position:relative;font-family:${FUENTE}">
    <svg width="348" height="224" viewBox="0 0 348 224" style="display:block">
      <rect x="0" y="0" width="348" height="192" fill="#EFE6D2"/>
      <rect x="0" y="192" width="348" height="32" fill="#D4C5A9"/>
      <line x1="0" y1="192" x2="348" y2="192" stroke="${C.tinta}" stroke-width="4"/>

      <!-- Ventanilla de atención a la derecha -->
      <rect x="242" y="28" width="92" height="164" rx="8" fill="#CBD5E1" stroke="${C.tinta}" stroke-width="4.5"/>
      <rect x="254" y="54" width="68" height="72" rx="6" fill="#E0F2FE" stroke="${C.tinta}" stroke-width="3.5"/>
      <line x1="254" y1="90" x2="322" y2="90" stroke="${C.tinta}" stroke-width="2.5" stroke-dasharray="6 4"/>
      <rect x="256" y="34" width="64" height="16" rx="4" fill="${C.tinta}"/>
      <text x="288" y="46" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="10" fill="${C.blanco}">VENTANILLA</text>
      <!-- Ranura de entrega -->
      <rect x="260" y="136" width="56" height="12" rx="4" fill="${C.tinta}"/>
      <rect class="brillo-ranura" x="264" y="139" width="48" height="6" rx="2" fill="${C.oro}" opacity="0"/>

      <!-- 4 siluetas avanzando paso a paso -->
      ${siluetas}
    </svg>
  </div>`;
  const obj = objeto(padre, html, 360, 236, { sombra: 8 });
  const nodos = [0, 1, 2, 3].map((i) => obj.el.querySelector(`.sil-${i}`));
  const brillo = obj.el.querySelector('.brillo-ranura');

  obj.avanzarFila = (pAvance, pEntrega) => {
    const q = lim(pAvance);
    // 4 pasos discretos con curva suave por paso (sin Math.sin infinito)
    const pasoContinuo = q * 4;
    const pasoIdx = Math.floor(pasoContinuo);
    const fPaso = pasoContinuo - pasoIdx;
    const avanceSuave = (pasoIdx + ease.out(fPaso)) / 4;
    const saltoY = Math.sin(fPaso * Math.PI) * 7 * (q > 0.01 && q < 0.99 ? 1 : 0);

    nodos.forEach((g, i) => {
      if (!g) return;
      const xBase = 36 + i * 44;
      const x = xBase + avanceSuave * 56;
      const yPaso = -saltoY * (i % 2 === pasoIdx % 2 ? 1 : 0.45);
      g.setAttribute('transform', `translate(${x.toFixed(1)} ${yPaso.toFixed(1)})`);
    });
    if (brillo) brillo.setAttribute('opacity', lim(pEntrega).toFixed(2));
  };
  return obj;
}

function crearTalonPerforado(padre) {
  const dientes = Array.from({ length: 9 }, (_, i) =>
    `<circle cx="0" cy="${10 + i * 14}" r="4.5" fill="${C.ambar}" stroke="${C.tinta}" stroke-width="2.5"/>`
  ).join('');
  const html = `<svg width="74" height="134" viewBox="0 0 74 134" style="display:block;overflow:visible">
    <rect x="2" y="3" width="68" height="128" rx="12" fill="#EBD8AE" stroke="${C.tinta}" stroke-width="5.5"/>
    <line x1="6" y1="10" x2="6" y2="124" stroke="${C.tinta}" stroke-width="3" stroke-dasharray="6 6"/>
    ${dientes}
    <text x="40" y="68" text-anchor="middle" transform="rotate(-90 40 68)" font-family="${FUENTE_MONO}" font-weight="900" font-size="14" fill="${C.rojo}">#001992</text>
  </svg>`;
  return objeto(padre, html, 74, 134, { sombra: 6 });
}

function crearSelloFecha(padre) {
  const html = `<div style="width:154px;height:68px;box-sizing:border-box;border:6px solid ${C.rojo};border-radius:12px;background:rgba(255,255,255,0.94);display:flex;align-items:center;justify-content:center;font-family:${FUENTE_MONO}">
    <div style="border:2.5px dashed ${C.rojo};border-radius:7px;padding:4px 16px;font-weight:900;font-size:32px;letter-spacing:.08em;color:${C.rojo};line-height:1">1992</div>
  </div>`;
  return objeto(padre, html, 154, 68, { sombra: 4 });
}

export const beat17 = crearBeat(17, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.oro });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.oro, n: 8 });

    const filaEscena = crearFilaVentanilla(capas.medio);
    const puerta = crearRecorteImagen(capas.heroe, {
      archivo: 'puerta_servicios_sociales.jpg',
      w: 220,
      h: 252,
      etiqueta: 'MOUNTAIN VIEW',
      filtro: 'sepia(0.24) brightness(1.05)',
    });
    const jan = crearRecorteImagen(capas.heroe, {
      archivo: 'jan_koum_joven.jpg',
      w: 196,
      h: 236,
      etiqueta: '16 AÑOS · 1992',
    });

    const cupon = crearBoletoCupon(capas.heroe, {
      titulo: 'ASISTENCIA ALIMENTARIA',
      sub: 'CONDADO DE SANTA CLARA',
    });
    const talon = crearTalonPerforado(capas.frente);
    const sello1992 = crearSelloFecha(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 8 });
    const chispas = crearParticulas(capas.frente, 12, 'papel', { colores: [C.oro, '#F6E7C1', C.rojo] });
    return { particulas, filaEscena, puerta, jan, cupon, talon, sello1992, anillo, chispas };
  },
  render(o, t, { tBomba, palabra, duracion }) {
    animarParticulas(o.particulas, t);
    const tCentro = palabra('centro', 0.92);
    const tAdol = palabra('adolescente', 3.04);
    const tRecibir = palabra('recibir', 6.22);
    const tCupones = palabra('cupones', 6.52);

    // Fase A1: Puerta metálica entra al centro y se corre a la izquierda como hoja que se abre
    const qPuertaIn = tramo(t, 0.06, 0.45, ease.out);
    const qAbrir = tramo(t, tCentro, tCentro + 1.05, ease.inOut);
    const qPuertaFuera = tramo(t, tAdol - 0.45, tAdol + 0.1, ease.in);

    o.puerta.poner({
      x: mezcla(360, 152, qAbrir) + mezcla(0, -290, qPuertaFuera),
      y: 492,
      sx: mezcla(1.0, 0.72, qAbrir),
      sy: 0.96,
      r: mezcla(0, -4, qAbrir),
      op: qPuertaIn * (1 - qPuertaFuera),
    });

    // Detrás se revela la fila animada de 4 siluetas avanzando paso a paso hacia la ventanilla
    const qFilaVis = tramo(t, tCentro + 0.1, tCentro + 0.55, ease.out);
    const qShiftFila = tramo(t, tAdol - 0.35, tAdol + 0.2, ease.inOut);
    const pPasos = tramo(t, tCentro + 0.4, tRecibir - 0.1, ease.lineal);
    const pRanura = tramo(t, tRecibir - 0.5, tRecibir + 0.1, ease.out);
    o.filaEscena.avanzarFila(pPasos, pRanura);
    o.filaEscena.poner({
      x: mezcla(430, 260, qShiftFila),
      y: 492,
      s: 0.96,
      r: -1.0,
      op: qFilaVis,
    });

    // Jan joven entra a la derecha en "adolescente"
    const qJan = tramo(t, tAdol - 0.25, tAdol + 0.3, ease.back);
    o.jan.poner({
      x: mezcla(760, 546, qJan),
      y: 492,
      s: 0.96,
      r: mezcla(10, 2.2, qJan),
      op: qJan,
    });

    // Fase B/C: Talón ASISTENCIA ALIMENTARIA sale deslizado de la ventanilla
    const qCupIn = tramo(t, tRecibir - 0.55, tRecibir + 0.05, ease.back);
    const xCup = mezcla(395, 326, qCupIn);
    const yCup = mezcla(575, 720, qCupIn);
    const sCup = mezcla(0.32, 0.88, qCupIn);
    const rCup = mezcla(8, -1.2, qCupIn);
    o.cupon.poner({ x: xCup, y: yCup, s: sCup, r: rCup, op: qCupIn });

    // Borde perforado se rasga en "cupones" con caída parabólica
    const qRasga = tramo(t, tCupones - 0.05, Math.min(duracion - 0.15, tCupones + 0.55), ease.in);
    const xTalonBase = xCup + 216 * sCup;
    const yTalonBase = yCup + 2;
    o.talon.poner({
      x: xTalonBase + qRasga * 42,
      y: yTalonBase - Math.sin(qRasga * Math.PI) * 14 + qRasga * qRasga * 64,
      s: sCup * 0.96,
      r: rCup + qRasga * 32,
      op: qCupIn * (1 - tramo(qRasga, 0.65, 1, ease.out)),
    });

    // Sello de fecha "1992" se estampa en vivo sobre el talón en tBomba
    const qSello = tramo(t, tBomba - 0.18, tBomba + 0.06, ease.in);
    const qRebote = tramo(t, tBomba + 0.06, tBomba + 0.24, ease.out);
    const sSello = mezcla(2.15, 0.92, qSello) + (qSello >= 1 ? Math.sin(qRebote * Math.PI) * 0.08 : 0);
    o.sello1992.poner({
      x: 454,
      y: 704,
      s: sSello,
      r: -11,
      op: qSello > 0.02 ? 1 : 0,
    });

    o.anillo.poner(t, tBomba, { x: 454, y: 704, r0: 40, r1: 210, dur: 0.4, col: C.oro });
    o.chispas.poner(t, tCupones, { origen: { x: xTalonBase, y: yTalonBase }, vel: [120, 260], g: 520, vida: 0.55, semilla: 17 });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.045], rot: [0.25, -0.25], punch: [{ t: tBomba, amp: 0.065 }] }),
});
