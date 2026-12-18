// Beat 13 — "LA REGLA DE JAN" · Acto 3 WhatsApp.
// Secuencia multi-fase articulada:
// Fase A: Chincheta roja cae clavando `crearPostItArticulado` con rebote de papel; cada línea
//         (SIN ANUNCIOS, SIN JUEGOS, SIN TRUCOS) se revela y recibe un tachón/marca animado al segundo exacto de la voz.
// Fase B ("Cero dólares en marketing"): Contador de presupuesto cae de $99,999 → $0 en PUBLICIDAD.
// Fase C ("tu mensaje llegara rápido y sin fallos"): Pista inferior de envío con sobre verde cruzando a toda
//         velocidad de A a B dejando estela y encendiendo doble check SVG ✓✓ 0.1s.
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearPostItArticulado, crearPlacaCifra, crearStickerSVG, objeto, ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

export const beat13 = crearBeat(13, {
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.oro });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.amarillo, n: 8 });

    const logo = crearStickerSVG(capas.medio, { archivo: 'logo_whatsapp.svg', w: 108, h: 108 });
    const postit = crearPostItArticulado(capas.heroe, { lineas: ['SIN ANUNCIOS.', 'SIN JUEGOS.', 'SIN TRUCOS.'] });

    // Chincheta roja articulada que cae y clava el post-it
    const chincheta = objeto(capas.frente, `<svg width="48" height="58" viewBox="0 0 48 58" style="display:block;overflow:visible">
      <polygon points="24,56 19,32 29,32" fill="#94A3B8" stroke="${C.tinta}" stroke-width="2.5"/>
      <ellipse cx="24" cy="24" rx="18" ry="11" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
      <ellipse cx="24" cy="14" rx="13" ry="8" fill="#EF4444" stroke="${C.tinta}" stroke-width="3.5"/>
      <circle cx="20" cy="12" r="3" fill="rgba(255,255,255,0.65)"/>
    </svg>`, 48, 58, { sombra: 6 });

    // 3 trazos rojos animados sobre las 3 reglas del post-it (en capas.frente sincronizados)
    const marcas = objeto(capas.frente, `<svg width="370" height="232" viewBox="0 0 370 232" style="display:block;overflow:visible">
      <line class="m0" x1="24" y1="48" x2="312" y2="45" stroke="${C.rojo}" stroke-width="6" stroke-linecap="round" stroke-dasharray="296" stroke-dashoffset="296" opacity="0.88"/>
      <line class="m1" x1="24" y1="112" x2="296" y2="109" stroke="${C.rojo}" stroke-width="6" stroke-linecap="round" stroke-dasharray="280" stroke-dashoffset="280" opacity="0.88"/>
      <line class="m2" x1="24" y1="176" x2="302" y2="173" stroke="${C.rojo}" stroke-width="6" stroke-linecap="round" stroke-dasharray="286" stroke-dashoffset="286" opacity="0.88"/>
    </svg>`, 370, 232, { sombra: 0 });
    const mLineas = [0, 1, 2].map((i) => marcas.el.querySelector(`.m${i}`));
    const mLargos = [296, 280, 286];
    marcas.tachar = (i, p) => {
      if (mLineas[i]) mLineas[i].style.strokeDashoffset = String(mLargos[i] * (1 - lim(p)));
    };

    // Placa de presupuesto PUBLICIDAD que cae de $99,999 → $0
    const placa0 = crearPlacaCifra(capas.heroe, {
      etiqueta: 'PUBLICIDAD', cifra: '$99,999', colorCifra: C.rojo, fondo: C.blanco, w: 300, h: 102,
    });
    const elCifraPlaca = placa0.el.querySelector('.cifra');
    placa0.ponerColor = (col) => { if (elCifraPlaca) elCifraPlaca.style.color = col; };

    // Pista de envío A -> B con estela y sobre verde veloz
    const pista = objeto(capas.medio, `<svg width="560" height="64" viewBox="0 0 560 64" style="display:block;overflow:visible">
      <rect x="0" y="18" width="560" height="28" rx="14" fill="${C.blanco}" stroke="${C.tinta}" stroke-width="4"/>
      <line x1="48" y1="32" x2="512" y2="32" stroke="#CBD5E1" stroke-width="5" stroke-dasharray="10 10" stroke-linecap="round"/>
      <line class="estela-env" x1="48" y1="32" x2="512" y2="32" stroke="${C.verde}" stroke-width="7" stroke-linecap="round" stroke-dasharray="468" stroke-dashoffset="468"/>
      <circle cx="32" cy="32" r="22" fill="${C.tinta}" stroke="${C.blanco}" stroke-width="3"/>
      <text x="32" y="39" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.blanco}">A</text>
      <circle class="nodo-b" cx="528" cy="32" r="22" fill="${C.gris}" stroke="${C.blanco}" stroke-width="3"/>
      <text x="528" y="39" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="22" fill="${C.blanco}">B</text>
    </svg>`, 560, 64, { sombra: 5 });
    const estelaEnv = pista.el.querySelector('.estela-env');
    const nodoB = pista.el.querySelector('.nodo-b');
    pista.progresar = (p) => {
      const q = lim(p);
      if (estelaEnv) estelaEnv.style.strokeDashoffset = String(468 * (1 - q));
      if (nodoB) nodoB.setAttribute('fill', q > 0.94 ? C.verde : C.gris);
    };

    // Sobre/mensaje verde con líneas de estela cinética
    const sobre = objeto(capas.frente, `<svg width="86" height="48" viewBox="0 0 86 48" style="display:block;overflow:visible">
      <line x1="-18" y1="14" x2="6" y2="14" stroke="${C.verdeOsc}" stroke-width="4" stroke-linecap="round"/>
      <line x1="-26" y1="24" x2="4" y2="24" stroke="${C.verde}" stroke-width="5" stroke-linecap="round"/>
      <line x1="-14" y1="34" x2="6" y2="34" stroke="${C.verdeOsc}" stroke-width="4" stroke-linecap="round"/>
      <rect x="10" y="4" width="68" height="40" rx="8" fill="${C.verde}" stroke="${C.tinta}" stroke-width="4"/>
      <polyline points="14,8 44,28 74,8" fill="none" stroke="${C.tinta}" stroke-width="4" stroke-linejoin="round"/>
    </svg>`, 86, 48, { sombra: 6 });

    // Insignia doble check SVG ✓✓ 0.1s
    const badgeCheck = objeto(capas.frente, `<div style="width:230px;height:66px;box-sizing:border-box;background:${C.verde};border:5px solid ${C.tinta};border-radius:18px;padding:0 14px;display:flex;align-items:center;justify-content:center;gap:10px;font-family:${FUENTE_MONO}">
      <svg width="34" height="24" viewBox="0 0 34 24" style="display:block;flex-shrink:0">
        <path class="bc1" d="M2 13 L9 20 L20 5" fill="none" stroke="${C.azulFb}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="34" stroke-dashoffset="34"/>
        <path class="bc2" d="M11 13 L18 20 L31 5" fill="none" stroke="${C.azulFb}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="34" stroke-dashoffset="34"/>
      </svg>
      <span style="font-weight:900;font-size:28px;color:${C.tinta}">0.1s</span>
    </div>`, 230, 66, { sombra: 6 });
    const bc1 = badgeCheck.el.querySelector('.bc1');
    const bc2 = badgeCheck.el.querySelector('.bc2');
    badgeCheck.marcar = (p) => {
      const q = lim(p);
      if (bc1) bc1.style.strokeDashoffset = String(34 * (1 - lim(q * 1.6)));
      if (bc2) bc2.style.strokeDashoffset = String(34 * (1 - lim((q - 0.25) * 1.6)));
    };

    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 7 });
    const anilloEnv = crearAnillo(capas.frente, { color: C.verde, grosor: 7 });
    return {
      particulas, logo, postit, chincheta, marcas, placa0, pista, sobre, badgeCheck, anillo, anilloEnv,
    };
  },
  render(o, t, { tBomba, palabra }) {
    animarParticulas(o.particulas, t);
    const tPego = palabra('pego', 0.58);
    const tAnuncios = palabra('anuncios', 3.0);
    const tJuegos = palabra('juegos', 4.02);
    const tTrucos = palabra('trucos', 5.04);
    const tMarketing = palabra('marketing', 6.76);
    const tMensaje = palabra('mensaje', 8.5);
    const tRapido = palabra('rapido', 9.24);

    // Fase A: Post-it entra y chincheta cae clavándolo con rebote de papel
    const qPostIn = tramo(t, 0.08, 0.52, ease.back);
    const qPin = tramo(t, tPego - 0.14, tPego + 0.16, ease.in);
    const dtClava = Math.max(0, t - (tPego + 0.14));
    const rebotePapel = dtClava > 0 ? Math.exp(-7 * dtClava) * Math.sin(dtClava * 24) : 0;

    // Micro-impulso al revelarse cada regla
    const pulsoLinea = (tPal) => {
      const d = t - tPal;
      return d > 0 && d < 0.28 ? Math.sin((d / 0.28) * Math.PI) * 0.035 : 0;
    };
    const pImp = pulsoLinea(tAnuncios) + pulsoLinea(tJuegos) + pulsoLinea(tTrucos);

    const postX = 342;
    const postY = 488 + rebotePapel * 12;
    const postRot = -2.2 + rebotePapel * 4.5;
    const postEsc = 0.86 + pImp;

    o.postit.revelar(0, tramo(t, tAnuncios - 0.12, tAnuncios + 0.22, ease.out));
    o.postit.revelar(1, tramo(t, tJuegos - 0.12, tJuegos + 0.22, ease.out));
    o.postit.revelar(2, tramo(t, tTrucos - 0.12, tTrucos + 0.22, ease.out));
    o.postit.poner({ x: postX, y: postY, s: postEsc, r: postRot, op: qPostIn });

    // Tachones rojos animados sobre cada línea al decirla
    o.marcas.tachar(0, tramo(t, tAnuncios + 0.08, tAnuncios + 0.38, ease.out));
    o.marcas.tachar(1, tramo(t, tJuegos + 0.08, tJuegos + 0.38, ease.out));
    o.marcas.tachar(2, tramo(t, tTrucos + 0.08, tTrucos + 0.38, ease.out));
    o.marcas.poner({ x: postX, y: postY, s: postEsc / 0.86 * 0.86, r: postRot, op: qPostIn });

    // Chincheta cayendo desde arriba y clavando en el borde superior del post-it
    o.chincheta.poner({
      x: postX,
      y: mezcla(320, postY - 118, qPin) + rebotePapel * 5,
      s: mezcla(1.25, 0.92, qPin),
      r: mezcla(-18, 0, qPin),
      op: tramo(t, tPego - 0.18, tPego - 0.02, ease.out),
    });

    o.logo.poner({ x: 590, y: 418 + rebotePapel * 6, s: 0.92, r: 9, op: qPostIn });

    // Fase B: Placa PUBLICIDAD cae de $99,999 → $0
    const qPlaca = tramo(t, tBomba - 0.22, tBomba + 0.18, ease.back);
    const qCero = tramo(t, tBomba - 0.05, Math.min(tMarketing + 0.22, tBomba + 1.15), ease.out);
    const valor = Math.round(99999 * Math.pow(1 - qCero, 2.2));
    o.placa0.ponerCifra(valor === 0 ? '$0' : `$${valor.toLocaleString('en-US')}`);
    o.placa0.ponerColor(valor === 0 ? C.verdeOsc : C.rojo);
    const dtCero = Math.max(0, t - (tBomba + 1.15));
    const popCero = valor === 0 ? 1 + Math.exp(-8 * dtCero) * Math.sin(dtCero * 24) * 0.08 : 1;
    o.placa0.poner({
      x: 224,
      y: mezcla(830, 666, qPlaca),
      s: 0.94 * popCero,
      r: -1.8,
      op: qPlaca,
    });

    // Fase C: Pista de envío rápida A -> B + sobre verde veloz + ✓✓ 0.1s
    const qPista = tramo(t, tMensaje - 0.28, tMensaje + 0.12, ease.back);
    const qViaje = tramo(t, tRapido - 0.18, tRapido + 0.42, ease.inOut);
    const qLlego = tramo(t, tRapido + 0.36, tRapido + 0.72, ease.back);

    o.pista.progresar(qViaje);
    o.pista.poner({ x: 360, y: mezcla(830, 758, qPista), s: 0.98, op: qPista });

    // Sobre cruzando de A (x:112) a B (x:608) y desapareciendo al entregarse
    const opSobre = qPista * (1 - tramo(t, tRapido + 0.38, tRapido + 0.52, ease.out));
    o.sobre.poner({
      x: mezcla(124, 598, qViaje),
      y: 758 - Math.sin(qViaje * Math.PI) * 14,
      s: mezcla(0.85, 1.04, Math.sin(qViaje * Math.PI)),
      r: -4 * Math.sin(qViaje * Math.PI),
      op: opSobre,
    });

    o.badgeCheck.marcar(tramo(t, tRapido + 0.44, tRapido + 0.88, ease.out));
    o.badgeCheck.poner({
      x: 516,
      y: mezcla(710, 666, qLlego),
      s: mezcla(0.4, 0.98, qLlego),
      r: 2,
      op: qLlego,
    });

    o.anillo.poner(t, tBomba + 0.95, { x: 224, y: 666, r0: 42, r1: 180, dur: 0.38, col: C.oro });
    o.anilloEnv.poner(t, tRapido + 0.4, { x: 608, y: 758, r0: 26, r1: 110, dur: 0.36, col: C.verde });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.25, 0.25], punch: [{ t: tBomba, amp: 0.07 }] }),
});
