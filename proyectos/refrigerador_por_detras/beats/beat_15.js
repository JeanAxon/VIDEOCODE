// beat_15 — «FRÍO DE GOLPE» (Boquilla estrecha expandiéndose a cámara ancha -> rocío cian 3.00s -> congelación súbita -25 °C + fx.lineasImpacto + bomba HIELA A -25 °C 5.00s)
import {
  componerBeatPapel2D,
  objeto,
  crearAnillo,
  crearParticulas,
  anticiparSalida,
  llegadaConPeso,
  respirarSutil,
  ease,
  tramo,
  mezcla,
  lim,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA_REFRI,
  titularEditorial,
  aplicarCamaraEditorial,
  dibujarCocinaBase,
} from '../utileria/escenaRefri.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('FRÍO DE GOLPE', {
    palabraAcento: 'GOLPE',
    colorAcento: PALETA_REFRI.hielo,
  }),
  bomba: {
    texto: 'HIELA A -25 °C',
    fondo: PALETA_REFRI.hielo,
    color: PALETA_REFRI.tinta,
    fs: 50,
    y: 274,
    t: 5.0,
    rotFinal: 2,
  },
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 115,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.hielo,
      colorHalo: PALETA_REFRI.hielo,
      intensidadHalo: 0.85,
      semilla: 115,
    });

    // Boquilla capilar horizontal desembocando de golpe en cámara ancha (y_svg: 135..345 para quedar 100% limpia debajo de bomba)
    const svgExpansion = `
      <svg viewBox="0 0 560 440" width="560" height="440">
        <defs>
          <pattern id="b15_ht_cam" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.4" fill="#172A4E"/>
          </pattern>
          <linearGradient id="b15_cobre" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F0A54E"/>
            <stop offset="50%" stop-color="${PALETA_REFRI.cobre}"/>
            <stop offset="100%" stop-color="#8A4B14"/>
          </linearGradient>
          <linearGradient id="b15_spray" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${PALETA_REFRI.marfil}" stop-opacity="0.92"/>
            <stop offset="45%" stop-color="${PALETA_REFRI.hielo}" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.frio}" stop-opacity="0.1"/>
          </linearGradient>
          <radialGradient id="b15_hielo_glow" cx="56%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${PALETA_REFRI.hielo}" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.frio}" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Cámara ancha del evaporador entrando por la derecha -->
        <path d="M188 186 L216 146 H468 V334 H216 L188 294 Z"
          fill="#26334D" stroke="${PALETA_REFRI.tinta}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M214 162 H458 V318 H214 L196 286 V194 Z"
          fill="#0F1C3A" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
        <rect x="216" y="164" width="240" height="152" fill="url(#b15_ht_cam)" opacity="0.55"/>

        <!-- Halo interno helado -->
        <ellipse class="halo-hielo" cx="342" cy="240" rx="145" ry="96" fill="url(#b15_hielo_glow)" opacity="0"/>

        <!-- Abanico explosivo de rocío cian saliendo de la punta capilar (x=186, y=240) -->
        <g class="abanico-rocio" opacity="0">
          <polygon points="186,232 454,168 454,312 186,248" fill="url(#b15_spray)"/>
          <line class="linea-spray" x1="192" y1="234" x2="438" y2="188" stroke="${PALETA_REFRI.marfil}" stroke-width="4.5" stroke-dasharray="18 14" stroke-linecap="round"/>
          <line class="linea-spray" x1="192" y1="240" x2="446" y2="240" stroke="${PALETA_REFRI.hielo}" stroke-width="6" stroke-dasharray="22 14" stroke-linecap="round"/>
          <line class="linea-spray" x1="192" y1="246" x2="438" y2="292" stroke="${PALETA_REFRI.marfil}" stroke-width="4.5" stroke-dasharray="18 14" stroke-linecap="round"/>
        </g>

        <!-- Capa de congelación súbita + cristales radiales + escarcha (5.00s) -->
        <g class="capa-hielo" opacity="0">
          <path d="M222 164 L274 202 L248 240 L282 284 L222 316" fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="4" opacity="0.82"/>
          <path d="M310 164 L348 214 L318 258 L358 316" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="4.5" opacity="0.85"/>
          <path d="M388 164 L416 218 L392 270 L424 316" fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="3.5" opacity="0.72"/>
          <!-- Cristales de hielo claros -->
          <g stroke="${PALETA_REFRI.marfil}" stroke-width="4" stroke-linecap="round">
            <path d="M276 206 m-18 0 h36 m-18 -18 v36 m-12 -24 l24 24 m-24 0 l24 -24"/>
            <path d="M362 246 m-22 0 h44 m-22 -22 v44 m-15 -29 l30 30 m-30 0 l30 -30"/>
            <path d="M286 286 m-14 0 h28 m-14 -14 v28 m-10 -20 l20 20 m-20 0 l20 -20"/>
          </g>
        </g>

        <!-- Capilar finísimo de cobre entrando por la izquierda + brida -->
        <rect x="88" y="226" width="100" height="28" rx="6" fill="url(#b15_cobre)" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
        <rect x="174" y="210" width="22" height="60" rx="6" fill="#5A6988" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>

        <!-- Cota editorial -25 °C integrada en zona inferior derecha limpia -->
        <text class="cota-helada" x="408" y="372" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="34"
          fill="${PALETA_REFRI.hielo}" stroke="${PALETA_REFRI.tinta}" stroke-width="6.5" paint-order="stroke fill" opacity="0">-25 °C</text>
      </svg>`;
    const expansion = objeto(capas.heroe, svgExpansion, 560, 440, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.hielo, grosor: 8 });
    const cristalesFrente = crearParticulas(capas.frente, 16, 'cuadro', {
      colores: [PALETA_REFRI.hielo, PALETA_REFRI.marfil, PALETA_REFRI.frio],
    });

    return {
      capas,
      cocina,
      expansion,
      haloHielo: expansion.el.querySelector('.halo-hielo'),
      abanico: expansion.el.querySelector('.abanico-rocio'),
      lineasSpray: Array.from(expansion.el.querySelectorAll('.linea-spray')),
      capaHielo: expansion.el.querySelector('.capa-hielo'),
      cotaHelada: expansion.el.querySelector('.cota-helada'),
      anillo,
      cristalesFrente,
      fx: null,
    };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const sfx = ANCLAS.beat_15?.sfx || {};
    const tBoom = sfx['banco_cc0/boom_profundo_01']?.[0] ?? 2.66;
    const tVapor = sfx.vapor_silbido?.[0] ?? 3.0;
    const tHiela = Math.min(duracion * 0.85, sfx.hielo_crujir?.[0] ?? 5.0);
    const tBrillo = sfx['banco_cc0/brillo_cristal_01']?.[0] ?? 5.48;
    const pHiela = lim(tHiela / Math.max(0.1, duracion));

    const qRocio = tramo(t, tBoom - 0.12, tVapor + 0.45, anticiparSalida);
    const qPush = tramo(t, tBoom, tHiela + 0.15, ease.inOut);
    const qHiela = tramo(t, tHiela - 0.06, tHiela + 0.34, llegadaConPeso);
    const qArrastre = tramo(t, tBrillo, duracion - 0.1, ease.out);
    const qSac =
      tramo(t, tHiela - 0.02, tHiela + 0.12, ease.out) *
      (1 - tramo(t, tHiela + 0.12, tHiela + 0.46, ease.out));

    // Enfoque desplazado a camY: 538, zoom 1.72 para dejar ~105px libres bajo bomba HIELA A -25 °C
    const camX = mezcla(342, 372, qPush) + mezcla(0, 14, qArrastre);
    const camY = mezcla(572, 540, qPush);
    const zoom = mezcla(1.16, 1.72, qPush) + respirarSutil(t, 2.0, 0.025);
    const rotDeg = mezcla(0.5, -1.2, qPush);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 11,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: camX,
      haloY: camY,
      haloFrioOp: lim(0.4 + qRocio * 0.45 + qHiela * 0.4, 0.25, 1.2),
      haloCalorOp: lim(0.35 * (1 - qRocio), 0, 0.4),
    });

    o.expansion.poner({ x: 360, y: 566, s: 1.0, op: 1 });

    if (o.haloHielo) o.haloHielo.setAttribute('opacity', lim(qRocio * 0.55 + qHiela * 0.45, 0, 1).toFixed(2));
    if (o.abanico) o.abanico.setAttribute('opacity', lim(qRocio, 0, 1).toFixed(2));
    o.lineasSpray.forEach((ln) => {
      ln.setAttribute('stroke-dashoffset', (-(t * 170)).toFixed(1));
    });
    if (o.capaHielo) {
      const sIce = mezcla(0.86, 1.0, qHiela);
      o.capaHielo.setAttribute('opacity', qHiela.toFixed(2));
      o.capaHielo.setAttribute('transform', `translate(320 240) scale(${sIce.toFixed(3)}) translate(-320 -240)`);
    }
    if (o.cotaHelada) {
      o.cotaHelada.setAttribute('opacity', qHiela.toFixed(2));
    }

    o.anillo.poner(t, tHiela, { x: 382, y: 566, r0: 28, r1: 195, dur: 0.48 });
    o.cristalesFrente.poner(t, tHiela - 0.05, {
      origen: { x: 374, y: 566 },
      vel: [135, 290],
      vida: 2.35,
      g: -60,
      semilla: 115,
    });

    fx.ocultarTodo();
    fx.vigneta(0.14);
    if (tHiela <= duracion * 0.85) {
      fx.lineasImpacto(progreso, {
        inicio: Math.max(0, pHiela - 0.01),
        duracion: 0.14,
        color: PALETA_REFRI.hielo,
      });
    }
  },
});
