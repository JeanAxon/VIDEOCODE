// Beat 12 — "FEBRERO 2009" · Acto 3 Revelación WhatsApp.
// Secuencia multi-fase articulada:
// Fase A ("No buscaba fama ni ruido"): estrella gris FAMA y megáfono rojo RUIDO se encienden, luego una barra
//         de silencio/tachón animada los apaga y los expulsa parabólicamente fuera de cuadro.
// Fase B/C ("pero así nació WhatsApp para todos"): explosión concéntrica de 3 ondas verdes + logo_whatsapp.svg
//         nace con rebote elástico + 4 burbujas (HOLA, ¿LLEGASTE?, LISTO, GRATIS) con palomitas SVG hacia las 4 esquinas.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearStickerSVG, objeto, ease, tramo, mezcla, lim, FUENTE,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

function crearBurbujaCheck(padre, texto, ancho = 166) {
  const html = `<div style="width:${ancho}px;height:52px;box-sizing:border-box;border-radius:18px 18px 18px 4px;background:${C.blanco};border:4px solid ${C.tinta};padding:0 12px;display:flex;align-items:center;justify-content:space-between;gap:6px;font-family:${FUENTE}">
    <span style="font-weight:900;font-size:18px;color:${C.verdeOsc};white-space:nowrap">${texto}</span>
    <svg width="26" height="18" viewBox="0 0 26 18" style="display:block;flex-shrink:0">
      <path class="p1" d="M2 10 L7 15 L15 4" fill="none" stroke="${C.azulFb}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="26" stroke-dashoffset="26"/>
      <path class="p2" d="M9 10 L14 15 L23 4" fill="none" stroke="${C.azulFb}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="26" stroke-dashoffset="26"/>
    </svg>
  </div>`;
  const obj = objeto(padre, html, ancho, 52, { sombra: 6 });
  const p1 = obj.el.querySelector('.p1');
  const p2 = obj.el.querySelector('.p2');
  obj.check = (p) => {
    const q = lim(p);
    if (p1) p1.style.strokeDashoffset = String(26 * (1 - lim(q * 1.5)));
    if (p2) p2.style.strokeDashoffset = String(26 * (1 - lim((q - 0.25) * 1.5)));
  };
  return obj;
}

export const beat12 = crearBeat(12, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.verdeOsc });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.verde, n: 10 });

    // Estrella gris FAMA (izquierda) con brillo encendible
    const fama = objeto(capas.medio, `<div class="caja-fama" style="width:220px;height:158px;box-sizing:border-box;background:${C.blanco};border:5px solid ${C.tinta};border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-family:${FUENTE}">
      <svg width="82" height="82" viewBox="0 0 82 82" style="display:block;overflow:visible">
        <polygon class="estrella-poly" points="41,6 51,29 76,31 57,48 63,73 41,59 19,73 25,48 6,31 31,29" fill="#94A3B8" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
      </svg>
      <div style="font-weight:900;font-size:26px;color:${C.gris};letter-spacing:.06em;line-height:1">FAMA</div>
    </div>`, 220, 158, { sombra: 7 });
    const estPoly = fama.el.querySelector('.estrella-poly');
    fama.estado = (brillo, apagado) => {
      if (estPoly) estPoly.setAttribute('fill', apagado > 0.4 ? '#64748B' : (brillo > 0.3 ? C.amarillo : '#94A3B8'));
    };

    // Megáfono rojo RUIDO (derecha) con arcos de sonido
    const ruido = objeto(capas.medio, `<div style="width:220px;height:158px;box-sizing:border-box;background:${C.blanco};border:5px solid ${C.tinta};border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-family:${FUENTE}">
      <svg width="108" height="82" viewBox="0 0 108 82" style="display:block;overflow:visible">
        <path class="mega-cuerpo" d="M14 34 L34 34 L62 16 V66 L34 48 H14 Z" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
        <rect x="20" y="48" width="12" height="20" rx="4" fill="${C.tinta}"/>
        <path class="onda-r1" d="M72 30 Q80 41 72 52" fill="none" stroke="${C.rojo}" stroke-width="4.5" stroke-linecap="round" opacity="0"/>
        <path class="onda-r2" d="M82 22 Q94 41 82 60" fill="none" stroke="${C.rojo}" stroke-width="4.5" stroke-linecap="round" opacity="0"/>
        <path class="onda-r3" d="M92 14 Q108 41 92 68" fill="none" stroke="${C.rojo}" stroke-width="4" stroke-linecap="round" opacity="0"/>
      </svg>
      <div style="font-weight:900;font-size:26px;color:${C.rojo};letter-spacing:.06em;line-height:1">RUIDO</div>
    </div>`, 220, 158, { sombra: 7 });
    const megaCuerpo = ruido.el.querySelector('.mega-cuerpo');
    const ondasR = [ruido.el.querySelector('.onda-r1'), ruido.el.querySelector('.onda-r2'), ruido.el.querySelector('.onda-r3')];
    ruido.estado = (activo, apagado, t) => {
      if (megaCuerpo) megaCuerpo.setAttribute('fill', apagado > 0.4 ? '#64748B' : C.rojo);
      ondasR.forEach((oEl, i) => {
        if (!oEl) return;
        const pulso = activo * (1 - apagado) * (0.4 + 0.6 * Math.max(0, Math.sin(t * 16 - i * 1.1)));
        oEl.setAttribute('opacity', pulso.toFixed(2));
      });
    };

    // Barra diagonal de silencio / tachón que apaga FAMA y RUIDO
    const barraSilencio = objeto(capas.frente, `<svg width="560" height="190" viewBox="0 0 560 190" style="display:block;overflow:visible">
      <line class="trazo-sil" x1="22" y1="164" x2="538" y2="26" stroke="${C.tinta}" stroke-width="18" stroke-linecap="round" stroke-dasharray="560" stroke-dashoffset="560"/>
      <line class="trazo-sil-in" x1="22" y1="164" x2="538" y2="26" stroke="${C.rojo}" stroke-width="9" stroke-linecap="round" stroke-dasharray="560" stroke-dashoffset="560"/>
    </svg>`, 560, 190, { sombra: 0 });
    const trazoSil = barraSilencio.el.querySelector('.trazo-sil');
    const trazoSilIn = barraSilencio.el.querySelector('.trazo-sil-in');
    barraSilencio.trazar = (p) => {
      const off = String(560 * (1 - lim(p)));
      if (trazoSil) trazoSil.style.strokeDashoffset = off;
      if (trazoSilIn) trazoSilIn.style.strokeDashoffset = off;
    };

    // Halo radial verde concéntrico
    const halo = objeto(capas.medio, `<svg width="460" height="460" viewBox="0 0 460 460" style="display:block">
      <circle cx="230" cy="230" r="206" fill="rgba(37,211,102,0.18)" stroke="rgba(37,211,102,0.45)" stroke-width="4" stroke-dasharray="18 12"/>
      <circle cx="230" cy="230" r="144" fill="rgba(37,211,102,0.32)"/>
    </svg>`, 460, 460, { sombra: 0 });

    const logo = crearStickerSVG(capas.heroe, { archivo: 'logo_whatsapp.svg', w: 276, h: 276 });

    const burbujas = [
      crearBurbujaCheck(capas.frente, 'HOLA', 148),
      crearBurbujaCheck(capas.frente, '¿LLEGASTE?', 184),
      crearBurbujaCheck(capas.frente, 'LISTO', 148),
      crearBurbujaCheck(capas.frente, 'GRATIS', 162),
    ];

    const anillo1 = crearAnillo(capas.frente, { color: C.verde, grosor: 11 });
    const anillo2 = crearAnillo(capas.frente, { color: C.verdeOsc, grosor: 8 });
    const anillo3 = crearAnillo(capas.frente, { color: C.oro, grosor: 6 });
    return {
      particulas, fama, ruido, barraSilencio, halo, logo, burbujas, anillo1, anillo2, anillo3,
    };
  },
  render(o, t, { tBomba, palabra }) {
    animarParticulas(o.particulas, t);
    const tFama = palabra('fama', 0.92);
    const tRuido = palabra('ruido', 1.40);
    const tPero = palabra('pero', 2.16);

    // Fase A: Encendido secuencial de FAMA y RUIDO + barra de silencio + expulsión parabólica
    const qFamaIn = tramo(t, Math.max(0.08, tFama - 0.45), tFama + 0.05, ease.back);
    const qRuidoIn = tramo(t, Math.max(0.45, tRuido - 0.35), tRuido + 0.08, ease.back);
    const qTacha = tramo(t, tPero - 0.22, tPero + 0.12, ease.out);
    const qExpulsa = tramo(t, tPero + 0.14, tBomba - 0.02, ease.in);

    o.fama.estado(tramo(t, tFama - 0.1, tFama + 0.25, ease.out), qTacha);
    o.ruido.estado(tramo(t, tRuido - 0.1, tRuido + 0.2, ease.out), qTacha, t);

    const dropExp = qExpulsa * qExpulsa * 130;
    const opPre = 1 - tramo(t, tBomba - 0.22, tBomba + 0.02, ease.out);
    o.fama.poner({
      x: mezcla(210, -150, qExpulsa),
      y: 575 + dropExp - qExpulsa * 38,
      s: mezcla(0.45, 0.96, qFamaIn) * (1 - 0.18 * qTacha),
      r: mezcla(-3, -34, qExpulsa),
      op: qFamaIn * opPre,
    });
    o.ruido.poner({
      x: mezcla(510, 870, qExpulsa),
      y: 575 + dropExp - qExpulsa * 38,
      s: mezcla(0.45, 0.96, qRuidoIn) * (1 - 0.18 * qTacha),
      r: mezcla(3, 34, qExpulsa),
      op: qRuidoIn * opPre,
    });

    o.barraSilencio.trazar(qTacha);
    o.barraSilencio.poner({
      x: 360,
      y: 575,
      s: 1 + 0.08 * qExpulsa,
      op: qTacha * opPre,
    });

    // Fase B/C: Explosión de 3 ondas verdes + logo WhatsApp con rebote elástico real
    const qLogo = tramo(t, tBomba - 0.18, tBomba + 0.18, ease.back);
    const dt = Math.max(0, t - tBomba);
    const reboteElastico = dt > 0 ? 1 + Math.exp(-5.5 * dt) * Math.sin(dt * 22) * 0.18 : 1;
    const pulsoVivo = 1 + 0.025 * Math.sin(dt * 6.5);

    o.halo.poner({
      x: 360,
      y: 580,
      s: mezcla(0.2, 1.04, qLogo) * pulsoVivo,
      r: t * 28,
      op: qLogo,
    });
    o.logo.poner({
      x: 360,
      y: 580,
      s: mezcla(0.12, 1.02, qLogo) * reboteElastico,
      r: Math.exp(-4.5 * dt) * Math.sin(dt * 18) * 7,
      op: qLogo,
    });

    // 4 burbujas brotan desde el centro del logo hacia las 4 esquinas con palomitas SVG
    const dest = [
      [152, 434],
      [564, 434],
      [152, 728],
      [566, 728],
    ];
    o.burbujas.forEach((b, i) => {
      const tIni = tBomba + 0.04 + i * 0.08;
      const qB = tramo(t, tIni, tIni + 0.34, ease.back);
      const qChk = tramo(t, tIni + 0.22, tIni + 0.52, ease.out);
      const arco = -Math.sin(lim(qB) * Math.PI) * 28;
      b.check(qChk);
      b.poner({
        x: mezcla(360, dest[i][0], qB),
        y: mezcla(580, dest[i][1], qB) + arco,
        s: mezcla(0.25, 0.96, qB),
        r: (i % 2 ? 3.5 : -3.5) * qB,
        op: qB,
      });
    });

    // 3 ondas concéntricas escalonadas
    o.anillo1.poner(t, tBomba, { x: 360, y: 580, r0: 52, r1: 300, dur: 0.44, col: C.verde });
    o.anillo2.poner(t, tBomba + 0.1, { x: 360, y: 580, r0: 44, r1: 260, dur: 0.42, col: C.verdeOsc });
    o.anillo3.poner(t, tBomba + 0.2, { x: 360, y: 580, r0: 36, r1: 220, dur: 0.4, col: C.oro });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.09], rot: [-0.35, 0.35], punch: [{ t: tBomba, amp: 0.11 }], sacudidas: [[tBomba, 0.18, 12]] }),
});
