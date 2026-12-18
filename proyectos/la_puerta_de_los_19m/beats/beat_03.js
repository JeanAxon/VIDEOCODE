// Beat 03 — "UCRANIA, 1992" · Acto 2 Origen.
// Secuencia cinematográfica multi-fase:
// Fase A: Retrato de Jan Koum joven entra con sello de inmigración "1992" estampándose en vivo.
// Fase B: Mapa con ruta punteada dibujándose (strokeDashoffset) detrás de un avión SVG con estela
//         y contador de millas/año avanzando en tiempo real.
// Fase C ("prácticamente sin nada"): Maleta articulada cae, su tapa gira abriéndose hacia arriba
//         y salen volando 2 polillas/pelusas más un bolsillo volteado con "$0".
import {
  crearBeat, C, crearDecorCollage, crearParticulasEditorial, animarParticulas,
  crearRecorteImagen, objeto, ease, tramo, mezcla, lim, FUENTE, FUENTE_MONO,
} from '../utileria/puerta.js';
import { crearAnillo } from '@libreria/papel2d/index.js';

export const beat03 = crearBeat(3, {
  fxImpacto: true,
  construir(esc) {
    const { capas } = esc;
    crearDecorCollage(capas.fondo, { acento: C.oro });
    const particulas = crearParticulasEditorial(capas.fondo, { color: C.oro, n: 7 });

    // Capa medio: Mapa migratorio con ruta dibujable (strokeDashoffset) y contador de millas
    const mapa = objeto(capas.medio, `<svg width="576" height="174" viewBox="0 0 576 174" style="display:block">
      <rect x="6" y="6" width="564" height="162" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6"/>
      <path d="M36 62 Q74 44 114 68 Q138 96 106 116 Q60 118 34 94 Z" fill="#E3D7BF" stroke="rgba(26,26,26,0.16)" stroke-width="2"/>
      <path d="M432 54 Q492 38 542 64 Q550 102 504 116 Q448 112 426 86 Z" fill="#D5E8D8" stroke="rgba(26,26,26,0.16)" stroke-width="2"/>
      <defs>
        <mask id="b3MascRuta">
          <path class="ruta-masc" d="M96 96 Q288 10 480 96" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" stroke-dasharray="430" stroke-dashoffset="430"/>
        </mask>
      </defs>
      <path d="M96 96 Q288 10 480 96" fill="none" stroke="${C.rojo}" stroke-width="6.5" stroke-dasharray="12 10" stroke-linecap="round" mask="url(#b3MascRuta)"/>
      <circle cx="96" cy="96" r="12" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
      <circle cx="480" cy="96" r="12" fill="${C.verdeOsc}" stroke="${C.tinta}" stroke-width="4"/>
      <text x="96" y="138" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.tinta}">UCRANIA</text>
      <text x="480" y="138" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="18" fill="${C.tinta}">EE. UU.</text>
      <rect x="196" y="120" width="184" height="34" rx="10" fill="${C.tinta}"/>
      <text class="millas-txt" x="288" y="143" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="16" fill="${C.amarillo}">0 MI · 1992</text>
    </svg>`, 576, 174, { sombra: 8 });
    const rutaMasc = mapa.el.querySelector('.ruta-masc');
    const millasTxt = mapa.el.querySelector('.millas-txt');
    mapa.progresarRuta = (p) => {
      const q = lim(p);
      if (rutaMasc) rutaMasc.style.strokeDashoffset = String(430 * (1 - q));
      if (millasTxt) {
        const mi = Math.round(q * 5800);
        millasTxt.textContent = `${mi.toLocaleString('en-US')} MI · 1992`;
      }
    };

    // Capa héroe: Retrato Jan + Sello de pasaporte + Maleta articulada con tapa giratoria
    const jan = crearRecorteImagen(capas.heroe, {
      archivo: 'jan_koum_joven.jpg',
      w: 226,
      h: 244,
      etiqueta: 'JAN KOUM · 16',
    });

    const selloPasaporte = objeto(capas.heroe, `<svg width="150" height="86" viewBox="0 0 150 86" style="display:block">
      <rect x="5" y="5" width="140" height="76" rx="14" fill="rgba(255,255,255,0.92)" stroke="${C.azulFb}" stroke-width="5"/>
      <rect x="12" y="12" width="126" height="62" rx="9" fill="none" stroke="${C.azulFb}" stroke-width="2.5" stroke-dasharray="6 4"/>
      <text x="75" y="34" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="13" letter-spacing="1.5" fill="${C.azulFb}">INMIGRACIÓN</text>
      <text x="75" y="61" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="28" fill="${C.rojo}">1992</text>
    </svg>`, 150, 86, { sombra: 4 });

    const maleta = objeto(capas.heroe, `<svg width="240" height="230" viewBox="0 0 240 230" style="display:block;overflow:visible">
      <!-- Interior oscuro visible al abrirse la tapa -->
      <rect x="28" y="96" width="184" height="106" rx="14" fill="#3B2A1E" stroke="${C.tinta}" stroke-width="5"/>
      <!-- Cuerpo frontal inferior -->
      <rect x="22" y="106" width="196" height="104" rx="16" fill="#8C6239" stroke="${C.tinta}" stroke-width="6"/>
      <line x1="66" y1="108" x2="66" y2="208" stroke="#5B3B1E" stroke-width="7"/>
      <line x1="174" y1="108" x2="174" y2="208" stroke="#5B3B1E" stroke-width="7"/>
      <rect x="58" y="140" width="16" height="22" rx="4" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
      <rect x="166" y="140" width="16" height="22" rx="4" fill="${C.oro}" stroke="${C.tinta}" stroke-width="3"/>
      <!-- Tapa articulada con pivote en esquina izquierda (22, 108) -->
      <g class="tapa-maleta">
        <path d="M84 64 V44 C84 36 92 32 102 32 H138 C148 32 156 36 156 44 V64" fill="none" stroke="${C.tinta}" stroke-width="7"/>
        <rect x="22" y="64" width="196" height="46" rx="14" fill="#A07246" stroke="${C.tinta}" stroke-width="6"/>
        <line x1="66" y1="66" x2="66" y2="108" stroke="#5B3B1E" stroke-width="7"/>
        <line x1="174" y1="66" x2="174" y2="108" stroke="#5B3B1E" stroke-width="7"/>
      </g>
    </svg>`, 240, 230, { sombra: 8 });
    const gTapa = maleta.el.querySelector('.tapa-maleta');
    maleta.abrir = (p) => {
      if (gTapa) gTapa.setAttribute('transform', `rotate(${(-lim(p) * 64).toFixed(1)} 22 108)`);
    };

    // Capa frente: Avión + estela + 2 polillas + bolsillo volteado "$0"
    const estela = Array.from({ length: 5 }, (_, i) => {
      const r = 4 + (4 - i) * 1.1;
      return objeto(capas.frente, `<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="${r}" fill="${C.blanco}" stroke="${C.gris}" stroke-width="2"/></svg>`, 16, 16, { sombra: 0 });
    });

    const avion = objeto(capas.frente, `<svg width="56" height="56" viewBox="0 0 56 56" style="display:block">
      <path d="M6 28 L50 14 L36 29 L50 42 L26 33 L18 44 L18 31 Z" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="3.2" stroke-linejoin="round"/>
    </svg>`, 56, 56, { sombra: 4 });

    const polillas = [0, 1].map(() => {
      const obj = objeto(capas.frente, `<svg width="48" height="36" viewBox="0 0 48 36" style="display:block;overflow:visible">
        <ellipse class="ala-izq" cx="15" cy="18" rx="11" ry="7" fill="#D8CFC0" stroke="${C.tinta}" stroke-width="2.5"/>
        <ellipse class="ala-der" cx="33" cy="18" rx="11" ry="7" fill="#D8CFC0" stroke="${C.tinta}" stroke-width="2.5"/>
        <ellipse cx="24" cy="18" rx="4" ry="8" fill="${C.tinta}"/>
      </svg>`, 48, 36, { sombra: 2 });
      const ai = obj.el.querySelector('.ala-izq');
      const ad = obj.el.querySelector('.ala-der');
      obj.aletear = (ang) => {
        if (ai) ai.setAttribute('transform', `rotate(${ang.toFixed(1)} 24 18)`);
        if (ad) ad.setAttribute('transform', `rotate(${(-ang).toFixed(1)} 24 18)`);
      };
      return obj;
    });

    const bolsillo = objeto(capas.frente, `<svg width="150" height="118" viewBox="0 0 150 118" style="display:block">
      <path d="M22 18 H128 L116 96 C112 108 38 108 34 96 Z" fill="#F4EFE6" stroke="${C.tinta}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M28 28 H122" stroke="${C.gris}" stroke-width="3" stroke-dasharray="7 5"/>
      <text x="75" y="76" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="42" fill="${C.rojo}">$0</text>
    </svg>`, 150, 118, { sombra: 6 });

    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 7 });
    return { particulas, mapa, jan, selloPasaporte, maleta, estela, avion, polillas, bolsillo, anillo };
  },
  render(o, t, { tBomba, palabra, duracion }) {
    animarParticulas(o.particulas, t);
    const t1992 = palabra('1992', 1.15);
    const tEmigro = palabra('emigro', 2.35);
    const tNada = palabra('nada', tBomba);

    // Fase A: Retrato Jan + Sello de inmigración 1992 estampándose en vivo
    const qJan = tramo(t, 0.06, 0.46, ease.back);
    o.jan.poner({ x: mezcla(110, 212, qJan), y: 668, s: 0.96, r: -2.4, op: qJan });

    const qSello = tramo(t, t1992 - 0.12, t1992 + 0.18, ease.out);
    const golpeSello = qSello > 0 ? Math.max(0, 1 - qSello) : 0;
    o.selloPasaporte.poner({
      x: 286,
      y: 562,
      s: mezcla(2.1, 0.92, qSello) + golpeSello * 0.08,
      r: -12,
      op: tramo(t, t1992 - 0.12, t1992, ease.out),
    });

    // Fase B: Mapa con ruta punteada dibujándose detrás del avión + estela + millas
    const qMapa = tramo(t, 0.35, 0.78, ease.out);
    o.mapa.poner({ x: 360, y: 452, s: 0.98, r: -0.6, op: qMapa });

    const tVueloIni = Math.min(tEmigro - 0.25, tNada - 2.2);
    const tVueloFin = Math.max(tVueloIni + 1.8, tNada - 0.45);
    const u = lim(tramo(t, tVueloIni, tVueloFin, ease.inOut));
    o.mapa.progresarRuta(u);

    const puntoCurva = (uu) => {
      const x = (1 - uu) * (1 - uu) * 168 + 2 * (1 - uu) * uu * 360 + uu * uu * 552;
      const y = (1 - uu) * (1 - uu) * 462 + 2 * (1 - uu) * uu * 376 + uu * uu * 462;
      const dx = 2 * (1 - uu) * (360 - 168) + 2 * uu * (552 - 360);
      const dy = 2 * (1 - uu) * (376 - 462) + 2 * uu * (462 - 376);
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      return { x, y, ang };
    };

    const posAv = puntoCurva(u);
    o.avion.poner({ x: posAv.x, y: posAv.y, s: 0.95, r: posAv.ang, op: qMapa * (u > 0.01 ? 1 : 0) });

    o.estela.forEach((pt, i) => {
      const uu = u - (i + 1) * 0.045;
      if (uu <= 0.01 || u <= 0.02) {
        pt.poner({ x: -100, y: -100, op: 0 });
        return;
      }
      const p = puntoCurva(uu);
      pt.poner({ x: p.x, y: p.y, s: 1 - i * 0.14, op: qMapa * (0.75 - i * 0.13) });
    });

    // Fase C: Maleta cae, se abre la tapa y salen 2 polillas + bolsillo volteado "$0"
    const tMalIni = tNada - 0.85;
    const qMal = tramo(t, tMalIni, tMalIni + 0.36, ease.back);
    const pAbrir = tramo(t, tNada - 0.38, tNada + 0.08, ease.back);
    o.maleta.abrir(pAbrir);
    o.maleta.poner({
      x: 500,
      y: mezcla(835, 678, qMal),
      s: mezcla(0.65, 0.96, qMal),
      r: mezcla(10, 2, qMal),
      op: qMal,
    });

    // Bolsillo volteado "$0" salta desde dentro de la maleta abierta
    const qBol = tramo(t, tNada - 0.14, tNada + 0.24, ease.back);
    o.bolsillo.poner({
      x: 508,
      y: mezcla(688, 594, qBol),
      s: mezcla(0.25, 0.94, qBol),
      r: mezcla(-14, 5, qBol),
      op: qBol,
    });

    // 2 polillas salen volando en arcos curvos al abrirse la maleta
    o.polillas.forEach((pol, i) => {
      const pPol = tramo(t, tNada - 0.2 + i * 0.14, duracion - 0.04, ease.out);
      if (pPol <= 0.01) {
        pol.poner({ x: -100, y: -100, op: 0 });
        return;
      }
      const dir = i === 0 ? -1 : 1;
      const x = 496 + dir * pPol * (95 + i * 25) + Math.sin(pPol * Math.PI * 3) * 18;
      const y = 656 - pPol * (115 + i * 28) - Math.sin(pPol * Math.PI) * 24;
      pol.aletear(Math.sin(t * 28 + i * 2) * 32);
      pol.poner({ x, y, s: mezcla(0.3, 0.92, lim(pPol * 3)), r: dir * 14, op: lim(pPol * 4) });
    });

    o.anillo.poner(t, tBomba, { x: 505, y: 630, r0: 45, r1: 195, dur: 0.38, col: C.rojo });
  },
  camara: (t, { tBomba }) => ({
    zoom: [1.0, 1.05],
    rot: [0.25, -0.3],
    punch: [{ t: tBomba, amp: 0.07 }],
  }),
});
