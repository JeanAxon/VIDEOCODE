// Beat 18 — "CERRAR EL CÍRCULO" · Acto 4 Clímax Emocional.
// Acción narrativa multi-fase:
// Fase A: Mini-contrato blanco cae apoyándose físicamente sobre la puerta metálica; Jan CEO entra a la derecha
//         y la pluma estilográfica articulada traza la firma final con chispas doradas.
// Fase B/C ("cerrar el círculo exactamente donde todo empezó"): Aparece línea de tiempo "1992 ──▶ 2014"
//           y el aro dorado se traza 360° cerrándose con un destello final que conecta el pasado con el presente.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearRecorteImagen, crearStickerSVG, crearPlumaArticulada, objeto, ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo, crearParticulas, crearRayas } from '@libreria/papel2d/index.js';

function crearMiniContrato(padre) {
  const html = `<div style="width:176px;height:212px;box-sizing:border-box;background:${C.papel};border:5px solid ${C.tinta};border-radius:14px;padding:12px 14px;position:relative;font-family:${FUENTE}">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid ${C.tinta};padding-bottom:6px">
      <div style="font-weight:900;font-size:12px;letter-spacing:.06em;color:${C.tinta}">CONTRATO</div>
      <div style="background:${C.oro};color:${C.tinta};font-family:${FUENTE_MONO};font-weight:900;font-size:11px;padding:2px 6px;border-radius:5px;border:2px solid ${C.tinta}">2014</div>
    </div>
    <div style="margin-top:8px;font-family:${FUENTE_MONO};font-weight:900;font-size:20px;color:${C.verdeOsc};text-align:center;background:#E8F8EE;border:3px solid ${C.tinta};border-radius:8px;padding:4px 0">$19,000M</div>
    <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px">
      <div style="height:6px;width:92%;background:#D6CFC0;border-radius:4px"></div>
      <div style="height:6px;width:78%;background:#D6CFC0;border-radius:4px"></div>
      <div style="height:6px;width:86%;background:#D6CFC0;border-radius:4px"></div>
    </div>
    <svg width="140" height="44" viewBox="0 0 140 44" style="display:block;margin-top:10px;overflow:visible">
      <line x1="2" y1="36" x2="138" y2="36" stroke="${C.tinta}" stroke-width="3"/>
      <path class="trazo-mini" d="M10 31 C24 8 34 8 42 29 C50 12 64 10 74 28 C86 10 100 32 126 18" fill="none" stroke="${C.azulFb}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="210" stroke-dashoffset="210"/>
    </svg>
  </div>`;
  const obj = objeto(padre, html, 176, 212, { sombra: 8 });
  const trazo = obj.el.querySelector('.trazo-mini');
  obj.firmar = (p) => {
    if (trazo) trazo.style.strokeDashoffset = String((210 * (1 - lim(p))).toFixed(1));
  };
  return obj;
}

function crearLineaTiempo(padre) {
  const html = `<div style="width:420px;height:62px;box-sizing:border-box;background:${C.blanco};border:5px solid ${C.tinta};border-radius:18px;padding:0 18px;display:flex;align-items:center;justify-content:space-between;font-family:${FUENTE_MONO}">
    <div style="background:${C.grisPizarra};color:${C.tinta};font-weight:900;font-size:24px;padding:4px 12px;border-radius:10px;border:3px solid ${C.tinta}">1992</div>
    <svg width="184" height="28" viewBox="0 0 184 28" style="display:block;overflow:visible">
      <line class="flecha-linea" x1="8" y1="14" x2="162" y2="14" stroke="${C.oro}" stroke-width="6" stroke-linecap="round" stroke-dasharray="154" stroke-dashoffset="154"/>
      <polygon class="flecha-punta" points="158,4 178,14 158,24" fill="${C.oro}" stroke="${C.tinta}" stroke-width="2.5" stroke-linejoin="round" opacity="0"/>
    </svg>
    <div class="badge-2014" style="background:${C.oro};color:${C.tinta};font-weight:900;font-size:24px;padding:4px 12px;border-radius:10px;border:3px solid ${C.tinta};opacity:0.25">2014</div>
  </div>`;
  const obj = objeto(padre, html, 420, 62, { sombra: 6 });
  const linea = obj.el.querySelector('.flecha-linea');
  const punta = obj.el.querySelector('.flecha-punta');
  const b2014 = obj.el.querySelector('.badge-2014');
  obj.progresar = (p) => {
    const q = lim(p);
    if (linea) linea.style.strokeDashoffset = String((154 * (1 - q)).toFixed(1));
    if (punta) punta.setAttribute('opacity', q > 0.78 ? '1' : '0');
    if (b2014) b2014.style.opacity = String(mezcla(0.25, 1, tramo(q, 0.72, 1, ease.out)).toFixed(2));
  };
  return obj;
}

function crearAroDorado360(padre) {
  const r = 178;
  const perim = 2 * Math.PI * r;
  const html = `<svg width="396" height="396" viewBox="0 0 396 396" style="display:block;overflow:visible">
    <circle cx="198" cy="198" r="${r}" fill="none" stroke="rgba(212,155,26,0.18)" stroke-width="10"/>
    <circle class="aro-oro" cx="198" cy="198" r="${r}" fill="none" stroke="${C.oro}" stroke-width="13" stroke-linecap="round" stroke-dasharray="${perim.toFixed(1)}" stroke-dashoffset="${perim.toFixed(1)}"/>
    <circle class="cometa-oro" cx="376" cy="198" r="11" fill="${C.amarillo}" stroke="${C.tinta}" stroke-width="3.5" opacity="0"/>
  </svg>`;
  const obj = objeto(padre, html, 396, 396, { sombra: 0 });
  const aro = obj.el.querySelector('.aro-oro');
  const cometa = obj.el.querySelector('.cometa-oro');
  obj.cerrar = (p) => {
    const q = lim(p);
    if (aro) aro.style.strokeDashoffset = String((perim * (1 - q)).toFixed(1));
    if (cometa) {
      const ang = q * Math.PI * 2;
      cometa.setAttribute('cx', (198 + Math.cos(ang) * r).toFixed(1));
      cometa.setAttribute('cy', (198 + Math.sin(ang) * r).toFixed(1));
      cometa.setAttribute('opacity', q > 0.02 && q < 0.99 ? '1' : '0');
    }
  };
  return obj;
}

export const beat18 = crearBeat(18, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.oro });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.oro, n: 9 });

    const haloCierre = objeto(capas.medio, `<svg width="420" height="420" viewBox="0 0 420 420" style="display:block">
      <circle cx="210" cy="210" r="196" fill="rgba(255,225,77,0.28)"/>
      <circle cx="210" cy="210" r="130" fill="rgba(212,155,26,0.22)"/>
    </svg>`, 420, 420, { sombra: 0 });

    const puerta = crearRecorteImagen(capas.medio, {
      archivo: 'puerta_servicios_sociales.jpg',
      w: 230,
      h: 292,
      cinta: false,
      filtro: 'sepia(0.24) brightness(1.06)',
    });

    const miniContrato = crearMiniContrato(capas.heroe);
    const janCeo = crearStickerSVG(capas.heroe, { archivo: 'jan_koum_ceo.svg', w: 238, h: 288 });

    const pluma = crearPlumaArticulada(capas.frente);
    const circulo = crearAroDorado360(capas.frente);
    const lineaTiempo = crearLineaTiempo(capas.frente);
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 8 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: C.oro, grosor: 6 });
    const chispasFirma = crearParticulas(capas.frente, 10, 'chispa', { colores: [C.oro, C.amarillo, C.blanco] });
    const chispasCierre = crearParticulas(capas.frente, 16, 'chispa', { colores: [C.oro, C.amarillo, C.blanco] });

    return {
      particulas, haloCierre, puerta, miniContrato, janCeo,
      pluma, circulo, lineaTiempo, anillo, rayas, chispasFirma, chispasCierre,
    };
  },
  render(o, t, { tBomba, palabra, duracion }) {
    animarParticulas(o.particulas, t);
    const tApoyo = palabra('apoyo', 0.7);
    const tCerrar = palabra('cerrar', 3.06);
    const tCierre = Math.min(duracion - 0.35, tBomba + 0.78);

    // Fase A: Puerta metálica y Jan CEO entran; mini-contrato cae apoyándose sobre el metal
    const qEscIn = tramo(t, 0.06, 0.44, ease.out);
    const qJanIn = tramo(t, 0.2, 0.68, ease.back);
    const qContCae = tramo(t, tApoyo - 0.15, tApoyo + 0.38, ease.rebote);
    const qFirmando = tramo(t, tApoyo + 0.42, tCerrar - 0.25, ease.inOut);
    const qPlumaIn = tramo(t, tApoyo + 0.3, tApoyo + 0.5, ease.out);
    const qPlumaOut = tramo(t, tCerrar - 0.3, tCerrar, ease.in);

    o.puerta.poner({ x: 242, y: 558, s: 0.96, r: -2.4, op: qEscIn });

    const leanJan = tramo(t, tApoyo + 0.35, tApoyo + 0.7, ease.out) * (1 - qPlumaOut);
    o.janCeo.poner({
      x: mezcla(680, 486, qJanIn) - leanJan * 10,
      y: 562,
      s: 0.96,
      r: mezcla(8, 2.0, qJanIn) - leanJan * 3.5,
      op: qJanIn,
    });

    // Mini-contrato cae y se apoya físicamente sobre la puerta
    o.miniContrato.firmar(qFirmando);
    o.miniContrato.poner({
      x: 248,
      y: mezcla(380, 574, qContCae),
      s: mezcla(1.12, 0.96, qContCae),
      r: mezcla(-14, -2.5, qContCae),
      op: tramo(t, tApoyo - 0.15, tApoyo + 0.05, ease.out),
    });

    // Pluma estilográfica recorre la firma con chispas doradas
    const xPluma = mezcla(206, 304, qFirmando);
    const yPluma = 616 - Math.sin(qFirmando * Math.PI * 5) * 11;
    o.pluma.poner({
      x: xPluma,
      y: yPluma - qPlumaOut * 48,
      s: 0.76,
      r: -12 + Math.sin(qFirmando * Math.PI * 6) * 9,
      op: qPlumaIn * (1 - qPlumaOut),
    });
    o.chispasFirma.poner(t, tApoyo + 0.95, { origen: { x: 262, y: 632 }, vel: [90, 210], g: 380, vida: 0.55, semilla: 18 });

    // Fase B/C: Línea de tiempo 1992 ──▶ 2014 + aro dorado cerrándose 360° + destello final
    const qTiempoIn = tramo(t, tCerrar - 0.2, tCerrar + 0.2, ease.back);
    const pTiempo = tramo(t, tCerrar, tCierre - 0.1, ease.inOut);
    o.lineaTiempo.progresar(pTiempo);
    o.lineaTiempo.poner({
      x: 360,
      y: mezcla(812, 762, qTiempoIn),
      s: 0.96,
      op: qTiempoIn,
    });

    const pAro = tramo(t, tCerrar - 0.1, tCierre, ease.inOut);
    const pDestello = tramo(t, tCierre - 0.08, duracion, ease.out);
    o.circulo.cerrar(pAro);
    o.circulo.poner({
      x: 360,
      y: 558,
      s: 0.95 + pDestello * 0.04,
      r: -90,
      op: tramo(t, tCerrar - 0.15, tCerrar + 0.08, ease.out),
    });

    o.haloCierre.poner({
      x: 360,
      y: 558,
      s: mezcla(0.55, 1.02, pDestello),
      op: pDestello * 0.85,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 558, r0: 60, r1: 235, dur: 0.4, col: C.oro });
    o.rayas.poner(t, tCierre, { x: 360, y: 558, r0: 120, r1: 250, largo: 40, dur: 0.42, col: C.oro });
    o.chispasCierre.poner(t, tCierre, { origen: { x: 360, y: 388 }, vel: [160, 340], g: 460, vida: 0.72, semilla: 180 });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.04, 1.0], rot: [0.25, -0.25], punch: [{ t: tBomba, amp: 0.065 }] }),
});
