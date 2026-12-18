// Beat 10 — "LA APP STORE" · Acto 3 Rechazo → Idea.
// Secuencia multi-fase articulada:
// - Fase A ("Con el rechazo todavía fresco, Jan se compró un iPhone"): Sello roto RECHAZO se desliza y desvanece a la izquierda mientras entra iphone_2009.svg girando desde la derecha y enciende su pantalla con barrido de brillo.
// - Fase B/C ("Al ver la nueva App Store, entonces vio el futuro"): Portal luminoso expansivo con rayos giratorios brota de la pantalla del iPhone, logo_appstore.svg salta hacia el frente y 6 burbujas de apps con íconos SVG (chat, mapa, música, cámara, reloj, correo) se despliegan en órbita radial viva.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearStickerSVG, objeto, ease, tramo, mezcla, lim, FUENTE,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

function crearBurbujaApp(padre, { bg, svgIcono }) {
  const html = `<div style="width:60px;height:60px;box-sizing:border-box;border-radius:16px;background:${bg};border:4px solid ${C.tinta};display:flex;align-items:center;justify-content:center;box-shadow:0 5px 0 rgba(26,26,26,0.22)">
    <svg width="34" height="34" viewBox="0 0 34 34" style="display:block">${svgIcono}</svg>
  </div>`;
  return objeto(padre, html, 60, 60, { sombra: 0 });
}

export const beat10 = crearBeat(10, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.verdeOsc });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.verde, n: 8 });

    // Sello roto RECHAZO dividido en dos mitades que se fracturan y deslizan a la izquierda
    const selloRotoIzq = objeto(capas.medio, `<svg width="160" height="92" viewBox="0 0 160 92" style="display:block">
      <path d="M12 10 L146 10 L132 38 L148 64 L130 82 L12 82 Q6 82 6 76 L6 16 Q6 10 12 10 Z" fill="rgba(255,255,255,0.92)" stroke="${C.rojo}" stroke-width="6" stroke-linejoin="round"/>
      <text x="74" y="56" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${C.rojo}">RECH</text>
    </svg>`, 160, 92, { sombra: 4 });

    const selloRotoDer = objeto(capas.medio, `<svg width="150" height="92" viewBox="0 0 150 92" style="display:block">
      <path d="M18 10 L138 10 Q144 10 144 16 L144 76 Q144 82 138 82 L4 82 L22 64 L6 38 Z" fill="rgba(255,255,255,0.92)" stroke="${C.rojo}" stroke-width="6" stroke-linejoin="round"/>
      <text x="80" y="56" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="30" fill="${C.rojo}">AZO</text>
    </svg>`, 150, 92, { sombra: 4 });

    // Portal luminoso con 12 rayos giratorios que se expande desde la pantalla del iPhone
    const rayosSvg = Array.from({ length: 12 }, (_, i) => {
      const ang = i * 30;
      return `<polygon points="210,210 198,18 222,18" fill="${i % 2 === 0 ? 'rgba(37,211,102,0.28)' : 'rgba(255,225,77,0.34)'}" transform="rotate(${ang} 210 210)"/>`;
    }).join('');
    const portalRayos = objeto(capas.medio, `<svg width="420" height="420" viewBox="0 0 420 420" style="display:block">
      ${rayosSvg}
      <circle cx="210" cy="210" r="144" fill="rgba(37,211,102,0.18)" stroke="rgba(255,255,255,0.6)" stroke-width="3" stroke-dasharray="10 8"/>
      <circle cx="210" cy="210" r="96" fill="rgba(255,255,255,0.55)"/>
    </svg>`, 420, 420, { sombra: 0 });

    // iPhone 2009 + barrido de brillo sobre la pantalla al encenderse
    const iphone = crearStickerSVG(capas.heroe, { archivo: 'iphone_2009.svg', w: 204, h: 338 });

    const pantallaBrillo = objeto(capas.heroe, `<div style="width:152px;height:224px;border-radius:6px;overflow:hidden;position:relative;background:linear-gradient(160deg, rgba(56,189,248,0.42), rgba(37,211,102,0.28))">
      <div class="barrido-luz" style="position:absolute;top:-40px;left:-140px;width:90px;height:310px;background:linear-gradient(90deg, transparent, rgba(255,255,255,0.88), transparent);transform:rotate(24deg)"></div>
    </div>`, 152, 224, { sombra: 0 });
    const elBarrido = pantallaBrillo.el.querySelector('.barrido-luz');
    pantallaBrillo.barrer = (p) => {
      if (elBarrido) elBarrido.style.left = `${mezcla(-140, 210, lim(p)).toFixed(1)}px`;
    };

    // Logo oficial App Store saltando hacia el frente
    const appstore = crearStickerSVG(capas.frente, { archivo: 'logo_appstore.svg', w: 152, h: 152 });

    // 6 burbujas de apps con íconos SVG reales: chat, mapa, música, cámara, reloj, correo
    const definicionApps = [
      {
        bg: C.verde,
        svgIcono: `<path d="M5 16 C5 9 11 5 17 5 C24 5 29 9 29 16 C29 22 24 26 17 26 L12 26 L6 30 L8 24 C6 22 5 19 5 16 Z" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2.5" stroke-linejoin="round"/>`,
      },
      {
        bg: C.azulTw,
        svgIcono: `<path d="M17 5 C11 5 7 9 7 15 C7 22 17 30 17 30 C17 30 27 22 27 15 C27 9 23 5 17 5 Z" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2.5"/><circle cx="17" cy="14" r="4" fill="${C.rojo}"/>`,
      },
      {
        bg: '#EC4899',
        svgIcono: `<path d="M13 24 L13 9 L26 6 L26 21" fill="none" stroke="${C.blanco}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="24" r="4" fill="${C.blanco}"/><circle cx="23" cy="21" r="4" fill="${C.blanco}"/>`,
      },
      {
        bg: C.oro,
        svgIcono: `<rect x="5" y="10" width="24" height="17" rx="4" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2.4"/><path d="M12 10 L14 6 L20 6 L22 10" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2.2"/><circle cx="17" cy="18.5" r="5" fill="${C.tinta}"/>`,
      },
      {
        bg: '#8B5CF6',
        svgIcono: `<circle cx="17" cy="17" r="11" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2.5"/><line x1="17" y1="17" x2="17" y2="10" stroke="${C.tinta}" stroke-width="2.8" stroke-linecap="round"/><line x1="17" y1="17" x2="23" y2="19" stroke="${C.rojo}" stroke-width="2.6" stroke-linecap="round"/>`,
      },
      {
        bg: C.azulFb,
        svgIcono: `<rect x="5" y="9" width="24" height="16" rx="3" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="2.4"/><polyline points="6,10 17,19 28,10" fill="none" stroke="${C.tinta}" stroke-width="2.4" stroke-linejoin="round"/>`,
      },
    ];
    const apps = definicionApps.map((cfg) => crearBurbujaApp(capas.frente, cfg));

    const anilloTel = crearAnillo(capas.frente, { color: C.azulTw, grosor: 7 });
    const anilloFut = crearAnillo(capas.frente, { color: C.verde, grosor: 9 });

    return {
      particulas, selloRotoIzq, selloRotoDer, portalRayos,
      iphone, pantallaBrillo, appstore, apps, anilloTel, anilloFut,
    };
  },
  render(o, t, { tBomba, palabra }) {
    animarParticulas(o.particulas, t);

    const tIphone = palabra('iphone', 2.62);
    const tApp = palabra('app', 4.14);

    // Fase A1: Sello roto RECHAZO entra fresco, se parte ligeramente y se desliza a la izquierda al llegar el iPhone
    const qSelloIn = tramo(t, 0.12, 0.48, ease.back);
    const pFractura = tramo(t, 0.95, 1.55, ease.out);
    const pSaleSello = tramo(t, 1.75, 2.55, ease.inOut);
    const opSello = qSelloIn * (1 - pSaleSello);
    const xBaseSello = mezcla(360, 120, pSaleSello);

    o.selloRotoIzq.poner({
      x: xBaseSello - 74 - pFractura * 12,
      y: 575 + pFractura * 6,
      s: 0.96,
      r: -5 - pFractura * 8,
      op: opSello,
    });
    o.selloRotoDer.poner({
      x: xBaseSello + 74 + pFractura * 12,
      y: 575 - pFractura * 6,
      s: 0.96,
      r: -5 + pFractura * 11,
      op: opSello,
    });

    // Fase A2: iPhone 2009 entra girando desde la derecha y luego se desplaza a la izquierda para abrir el portal
    const pEntraTel = tramo(t, 1.88, tIphone + 0.12, ease.back);
    const pPortal = tramo(t, tApp - 0.18, tApp + 0.36, ease.back);
    const xTel = mezcla(mezcla(600, 360, lim(pEntraTel)), 192, lim(pPortal));
    const yTel = 584 - Math.sin(lim(pEntraTel) * Math.PI) * 32;
    const rTel = mezcla(mezcla(24, -2, lim(pEntraTel)), -5, lim(pPortal));
    const opTel = tramo(t, 1.82, 2.08, ease.out);

    o.iphone.poner({ x: xTel, y: yTel, s: 0.96, r: rTel, op: opTel });

    // Encendido de pantalla con barrido de brillo al aterrizar el iPhone
    const pEnc = tramo(t, tIphone - 0.05, tIphone + 0.32, ease.out);
    const pBarrido = tramo(t, tIphone + 0.04, tIphone + 0.68, ease.inOut);
    o.pantallaBrillo.barrer(pBarrido);
    o.pantallaBrillo.poner({
      x: xTel,
      y: yTel - 2,
      s: 0.96,
      r: rTel,
      op: opTel * pEnc * 0.85,
    });

    // Fase B/C: Portal luminoso con rayos giratorios se expande desde la pantalla del iPhone
    const cxPortal = 462;
    const cyPortal = 580;
    const pulsoFuturo = 1 + tramo(t, tBomba, tBomba + 0.38, (u) => Math.sin(u * Math.PI)) * 0.12;
    o.portalRayos.poner({
      x: mezcla(xTel + 20, cxPortal, lim(pPortal)),
      y: cyPortal,
      s: mezcla(0.12, 0.96, lim(pPortal)) * pulsoFuturo,
      r: (t - tApp) * 34,
      op: lim(pPortal),
    });

    // Logo App Store salta hacia el frente desde la pantalla del iPhone
    const xApp = mezcla(xTel + 18, cxPortal, lim(pPortal));
    const yApp = cyPortal - Math.sin(lim(pPortal) * Math.PI) * 56;
    o.appstore.poner({
      x: xApp,
      y: yApp,
      s: mezcla(0.22, 1.0, lim(pPortal)) * pulsoFuturo,
      r: mezcla(-18, 4, lim(pPortal)),
      op: lim(pPortal),
    });

    // 6 burbujas de apps con íconos SVG se despliegan en abanico radial y orbitan suavemente
    const dtOrb = Math.max(0, t - (tApp + 0.2));
    o.apps.forEach((ap, i) => {
      const qA = tramo(t, tApp + 0.04 + i * 0.06, tApp + 0.44 + i * 0.06, ease.back);
      const angBase = -Math.PI / 2 + (i / 6) * Math.PI * 2 + dtOrb * 0.55;
      const rx = 144;
      const ry = 138;
      const xDest = cxPortal + Math.cos(angBase) * rx;
      const yDest = cyPortal + Math.sin(angBase) * ry;
      ap.poner({
        x: mezcla(cxPortal, xDest, lim(qA)),
        y: mezcla(cyPortal, yDest, lim(qA)),
        s: mezcla(0.2, 0.96, lim(qA)) * (t >= tBomba ? 1 + 0.05 * Math.sin((t - tBomba) * 8 + i) : 1),
        r: Math.sin(angBase) * 4,
        op: lim(qA),
      });
    });

    o.anilloTel.poner(t, tIphone, { x: xTel, y: yTel, r0: 42, r1: 185, dur: 0.34, col: C.azulTw });
    o.anilloFut.poner(t, tBomba, { x: cxPortal, y: cyPortal, r0: 52, r1: 240, dur: 0.38, col: C.verde });
  },
  camara: (t, { tBomba, palabra }) => {
    const tApp = palabra('app', 4.14);
    return {
      zoom: [1.0, 1.06],
      rot: [-0.25, 0.3],
      punch: [{ t: tApp, amp: 0.065 }, { t: tBomba, amp: 0.09 }],
    };
  },
});
