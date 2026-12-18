// Beat 20 — "PARA ALGUIEN HOY" · Acto 5 Cierre Ritual.
// Acción narrativa multi-fase:
// Fase A: Tarjeta roja "¿ACABA DE RECIBIR UN NO?" entra con impacto y hace un giro 3D horizontal
//         (scaleX pasando por 0) para voltearse en la tarjeta luminosa "SU MEJOR CAPÍTULO APENAS EMPIEZA".
// Fase B/C: El botón "ENVIAR AHORA" pulsa como clic real y un avión de papel verde despega desde el botón
//           trazando una curva punteada dorada (strokeDashoffset) hacia la esquina superior derecha junto al logo de WhatsApp.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearStickerSVG, objeto, ease, tramo, mezcla, lim, FUENTE,
} from '../utileria/puerta.js';
import { crearAnillo, crearParticulas, crearRayas } from '@libreria/papel2d/index.js';

function crearTarjetaFinal(padre) {
  const html = `<div style="width:500px;height:278px;box-sizing:border-box;background:${C.blanco};border:7px solid ${C.tinta};border-radius:26px;padding:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:${FUENTE}">
    <div style="font-size:17px;font-weight:800;letter-spacing:.12em;color:${C.gris}">COMPÁRTELO CON ESA PERSONA</div>
    <div style="font-size:36px;font-weight:900;color:${C.tinta};text-align:center;line-height:1.12">SU MEJOR CAPÍTULO<br/><span style="color:${C.verdeOsc}">APENAS EMPIEZA</span></div>
    <div class="btn-enviar" style="display:flex;align-items:center;gap:12px;background:${C.oro};border:4.5px solid ${C.tinta};border-radius:14px;padding:9px 24px;box-shadow:0 6px 0 ${C.tinta};transform-origin:50% 50%">
      <svg width="24" height="24" viewBox="0 0 28 28"><path d="M18 4 L26 12 L18 20 M25 12 L11 12 C6 12 4 15 4 22" fill="none" stroke="${C.tinta}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <div style="font-weight:900;font-size:21px;color:${C.tinta}">ENVIAR AHORA</div>
    </div>
  </div>`;
  const obj = objeto(padre, html, 500, 278, { sombra: 10 });
  const btn = obj.el.querySelector('.btn-enviar');
  obj.presionarBoton = (pClic) => {
    if (!btn) return;
    // pClic [0..1]: presiona hacia abajo en 0..0.45 y suelta con rebote en 0.45..1
    const hundido = pClic <= 0 || pClic >= 1 ? 0 : Math.sin(pClic * Math.PI);
    const dy = (hundido * 6).toFixed(1);
    const sc = (1 - hundido * 0.08).toFixed(3);
    const somb = Math.max(0, 6 - hundido * 6).toFixed(1);
    btn.style.transform = `translateY(${dy}px) scale(${sc})`;
    btn.style.boxShadow = `0 ${somb}px 0 ${C.tinta}`;
    btn.style.background = hundido > 0.35 ? C.amarillo : C.oro;
  };
  return obj;
}

function crearRutaPunteadaReal(padre) {
  // Máscara exacta para que los puntos dorados se revelen progresivamente sin deslizar el patrón punteado
  const html = `<svg width="580" height="400" viewBox="0 0 580 400" style="display:block;overflow:visible">
    <defs>
      <mask id="mask-ruta-b20">
        <path class="mask-trazo" d="M290 296 Q445 240 490 64" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round" stroke-dasharray="360" stroke-dashoffset="360"/>
      </mask>
    </defs>
    <path d="M290 296 Q445 240 490 64" fill="none" stroke="${C.oro}" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 12" mask="url(#mask-ruta-b20)"/>
  </svg>`;
  const obj = objeto(padre, html, 580, 400, { sombra: 0 });
  const m = obj.el.querySelector('.mask-trazo');
  obj.trazar = (p) => {
    if (m) m.style.strokeDashoffset = String((360 * (1 - lim(p))).toFixed(1));
  };
  return obj;
}

// Punto y ángulo tangente en la curva cuadrática del avión (en coordenadas del mundo)
function puntoCurvaAvion(q) {
  const u = lim(q);
  const inv = 1 - u;
  const p0 = { x: 360, y: 676 };
  const p1 = { x: 515, y: 620 };
  const p2 = { x: 560, y: 444 };
  const x = inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x;
  const y = inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y;
  const dx = 2 * inv * (p1.x - p0.x) + 2 * u * (p2.x - p1.x);
  const dy = 2 * inv * (p1.y - p0.y) + 2 * u * (p2.y - p1.y);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x, y, ang };
}

export const beat20 = crearBeat(20, {
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.oro });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.oro, n: 8 });

    const haloFinal = objeto(capas.medio, `<svg width="460" height="360" viewBox="0 0 460 360" style="display:block">
      <ellipse cx="230" cy="180" rx="220" ry="150" fill="rgba(255,225,77,0.26)"/>
    </svg>`, 460, 360, { sombra: 0 });
    const rutaAvion = crearRutaPunteadaReal(capas.medio);
    const logoWa = crearStickerSVG(capas.medio, { archivo: 'logo_whatsapp.svg', w: 104, h: 104 });

    const cardNo = objeto(capas.heroe, `<div style="width:460px;height:216px;box-sizing:border-box;background:#FEE2E2;border:7px solid ${C.rojo};border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-family:${FUENTE}">
      <div style="font-size:20px;font-weight:800;letter-spacing:.12em;color:${C.gris}">¿ACABA DE RECIBIR UN</div>
      <div style="font-size:66px;font-weight:900;color:${C.rojo};line-height:1">NO?</div>
    </div>`, 460, 216, { sombra: 10 });

    const tarjeta = crearTarjetaFinal(capas.heroe);

    // Avión de papel orientado hacia la derecha (0° = +X) para rotar tangencialmente con atan2
    const avionComparte = objeto(capas.frente, `<svg width="68" height="68" viewBox="0 0 68 68" style="display:block">
      <polygon points="8,14 62,34 8,54 22,34" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
      <line x1="62" y1="34" x2="22" y2="34" stroke="${C.tinta}" stroke-width="3.5"/>
    </svg>`, 68, 68, { sombra: 6 });

    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 8 });
    const anilloClic = crearAnillo(capas.frente, { color: C.verde, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: C.verde, grosor: 5 });
    const chispasFinal = crearParticulas(capas.frente, 16, 'chispa', { colores: [C.verde, C.oro, C.amarillo, C.blanco] });

    return {
      particulas, haloFinal, rutaAvion, logoWa, cardNo, tarjeta,
      avionComparte, anillo, anilloClic, rayas, chispasFinal,
    };
  },
  render(o, t, { tBomba, palabra, duracion }) {
    animarParticulas(o.particulas, t);
    const tRecordar = palabra('recordar', 5.76);
    const tCapitulo = palabra('capitulo', 6.86);
    const tFlipIni = tRecordar - 0.35;
    const tFlipFin = tRecordar + 0.45;
    const tClic = tCapitulo + 0.08;
    const tLlegada = Math.min(duracion - 0.35, tClic + 1.15);

    // Fase A: Tarjeta roja entra con impacto, recibe pulso en tBomba ("un no") y hace giro 3D horizontal
    const qNoIn = tramo(t, 0.08, 0.44, ease.back);
    const qBombaHit = tramo(t, tBomba, tBomba + 0.14, ease.out) * (1 - tramo(t, tBomba + 0.14, tBomba + 0.36, ease.out));
    const qFlip = tramo(t, tFlipIni, tFlipFin, ease.inOut);
    const cosFlip = Math.cos(qFlip * Math.PI);
    const liftFlip = 1 + 0.06 * Math.sin(qFlip * Math.PI);

    const sxNo = Math.max(0.01, cosFlip);
    o.cardNo.poner({
      x: 360,
      y: mezcla(460, 590, qNoIn),
      sx: sxNo * (1 + qBombaHit * 0.08),
      sy: liftFlip * (1 + qBombaHit * 0.08),
      r: mezcla(-6, -1.5, qNoIn) * (1 - qFlip),
      op: qFlip < 0.5 ? qNoIn : 0,
    });

    // Segunda mitad del giro 3D horizontal: se voltea a la tarjeta luminosa final
    const sxTarj = Math.max(0.01, -cosFlip);
    const qClic = tramo(t, tClic, tClic + 0.28, ease.lineal);
    const empujeC = tramo(t, tFlipFin, duracion, ease.out);
    o.tarjeta.presionarBoton(qClic);
    o.tarjeta.poner({
      x: 360,
      y: 594,
      sx: sxTarj * (0.96 + empujeC * 0.025),
      sy: liftFlip * (0.96 + empujeC * 0.025),
      op: qFlip >= 0.5 ? 1 : 0,
    });

    o.haloFinal.poner({
      x: 360,
      y: 594,
      s: mezcla(0.65, 1.04, empujeC),
      op: qFlip >= 0.5 ? tramo(qFlip, 0.5, 1, ease.out) : 0,
    });

    // Fase B/C: Clic real en ENVIAR AHORA -> avión verde despega trazando curva punteada dorada hasta logo WhatsApp
    const qAv = tramo(t, tClic + 0.12, tLlegada, ease.inOut);
    const pt = puntoCurvaAvion(qAv);

    o.rutaAvion.trazar(qAv);
    o.rutaAvion.poner({ x: 360, y: 580, op: qAv > 0.01 ? 1 : 0 });

    const qAvIn = tramo(t, tClic + 0.1, tClic + 0.24, ease.back);
    o.avionComparte.poner({
      x: pt.x,
      y: pt.y,
      s: mezcla(0.45, 0.94, qAvIn) * mezcla(1, 0.86, qAv),
      r: pt.ang,
      op: qAvIn,
    });

    // Logo de WhatsApp en esquina superior derecha de la zona segura, con rebote al llegar el avión
    const qWaIn = tramo(t, tFlipFin - 0.1, tFlipFin + 0.35, ease.back);
    const qWaPop = tramo(t, tLlegada - 0.15, tLlegada + 0.25, ease.elastico);
    o.logoWa.poner({
      x: 594,
      y: 420,
      s: mezcla(0.5, 0.92, qWaIn) + (t >= tLlegada - 0.15 ? 0.1 * qWaPop : 0),
      r: mezcla(18, 6, qWaIn),
      op: qWaIn,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 590, r0: 60, r1: 235, dur: 0.4, col: C.oro });
    o.anilloClic.poner(t, tClic + 0.04, { x: 360, y: 676, r0: 24, r1: 150, dur: 0.36, col: C.verde });
    o.rayas.poner(t, tLlegada - 0.08, { x: 594, y: 420, r0: 42, r1: 120, largo: 26, dur: 0.38, col: C.verde });
    o.chispasFinal.poner(t, tLlegada - 0.08, { origen: { x: 594, y: 420 }, vel: [120, 260], g: 360, vida: 0.65, semilla: 20 });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.045], rot: [-0.2, 0.2], punch: [{ t: tBomba, amp: 0.06 }] }),
});
