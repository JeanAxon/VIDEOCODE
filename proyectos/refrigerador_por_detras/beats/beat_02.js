// beat_02 — «NO FABRICA FRÍO» (Fábrica literal de hielo 2.5D -> tachón rojo 4.32s -> extractor robando calor hacia afuera 5.78s)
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
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA_REFRI,
  titularEditorial,
  aplicarCamaraEditorial,
  dibujarCocinaBase,
} from '../utileria/escenaRefri.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('NO FABRICA FRÍO', {
    palabraAcento: 'FRÍO',
    colorAcento: PALETA_REFRI.hielo,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 102,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.hielo,
      colorHalo: PALETA_REFRI.hielo,
      intensidadHalo: 0.78,
      semilla: 102,
    });

    // Nave industrial 2.5D literal fabricando cubos de hielo (sin refrigerador)
    const svgFabrica = `
      <svg viewBox="0 0 580 500" width="580" height="500">
        <defs>
          <pattern id="b02_ht_nave" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="1.6" fill="#182238"/>
          </pattern>
          <linearGradient id="b02_fachada" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#38445D"/>
            <stop offset="100%" stop-color="#1E2535"/>
          </linearGradient>
          <linearGradient id="b02_ventana" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#48C6FF" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="#1E4BFF" stop-opacity="0.32"/>
          </linearGradient>
        </defs>

        <!-- Sombra en suelo -->
        <ellipse cx="290" cy="436" rx="236" ry="24" fill="#05070B" opacity="0.82"/>

        <!-- Chimeneas y vapor frío animado -->
        <rect x="356" y="72" width="42" height="118" rx="6" fill="#2A3347" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
        <rect x="424" y="92" width="38" height="98" rx="6" fill="#232B3D" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
        <rect x="350" y="64" width="54" height="14" rx="5" fill="#465370" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
        <rect x="418" y="84" width="50" height="14" rx="5" fill="#3D4862" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
        <g class="humos-fab">
          <circle class="humo-c" cx="378" cy="44" r="16" fill="${PALETA_REFRI.hielo}" opacity="0.55"/>
          <circle class="humo-c" cx="404" cy="24" r="22" fill="${PALETA_REFRI.marfil}" opacity="0.38"/>
          <circle class="humo-c" cx="442" cy="58" r="14" fill="${PALETA_REFRI.hielo}" opacity="0.52"/>
        </g>

        <!-- Lateral 2.5D de la nave -->
        <polygon points="468,180 518,162 518,392 468,416" fill="#1C2232" stroke="${PALETA_REFRI.tinta}" stroke-width="5" stroke-linejoin="round"/>
        <polygon points="468,180 518,162 518,392 468,416" fill="url(#b02_ht_nave)" opacity="0.6"/>

        <!-- Techo en diente de sierra + fachada principal -->
        <path d="M62 180 L62 128 L168 180 L168 128 L274 180 L274 128 L380 180 L468 180 L468 416 L62 416 Z"
          fill="url(#b02_fachada)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5" stroke-linejoin="round"/>

        <!-- Ventanales iluminados con silueta de engranajes -->
        <rect x="100" y="206" width="144" height="82" rx="10" fill="url(#b02_ventana)" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
        <g class="engranaje-1" style="transform-origin: 152px 247px;">
          <circle cx="152" cy="247" r="22" fill="#182D57" stroke="${PALETA_REFRI.marfil}" stroke-width="4" stroke-dasharray="9 6"/>
          <circle cx="152" cy="247" r="8" fill="${PALETA_REFRI.hielo}"/>
        </g>
        <g class="engranaje-2" style="transform-origin: 204px 252px;">
          <circle cx="204" cy="252" r="16" fill="#182D57" stroke="${PALETA_REFRI.hielo}" stroke-width="3.5" stroke-dasharray="7 5"/>
          <circle cx="204" cy="252" r="6" fill="${PALETA_REFRI.marfil}"/>
        </g>

        <!-- Compuerta de salida y cinta transportadora con cubos de hielo azul -->
        <rect x="276" y="210" width="164" height="148" rx="14" fill="#111828" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
        <rect x="266" y="348" width="246" height="32" rx="14" fill="#2A3348" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
        <circle cx="288" cy="364" r="8" fill="${PALETA_REFRI.marfilSombra}"/>
        <circle cx="356" cy="364" r="8" fill="${PALETA_REFRI.marfilSombra}"/>
        <circle cx="424" cy="364" r="8" fill="${PALETA_REFRI.marfilSombra}"/>
        <circle cx="490" cy="364" r="8" fill="${PALETA_REFRI.marfilSombra}"/>

        <g class="cubos-cinta">
          <g class="cubo-hielo">
            <rect x="292" y="302" width="42" height="42" rx="7" fill="${PALETA_REFRI.hielo}" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
            <line x1="302" y1="312" x2="322" y2="312" stroke="${PALETA_REFRI.marfil}" stroke-width="3.5" stroke-linecap="round"/>
          </g>
          <g class="cubo-hielo">
            <rect x="358" y="302" width="42" height="42" rx="7" fill="${PALETA_REFRI.hielo}" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
            <line x1="368" y1="312" x2="388" y2="312" stroke="${PALETA_REFRI.marfil}" stroke-width="3.5" stroke-linecap="round"/>
          </g>
          <g class="cubo-hielo">
            <rect x="424" y="302" width="42" height="42" rx="7" fill="${PALETA_REFRI.hielo}" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
            <line x1="434" y1="312" x2="454" y2="312" stroke="${PALETA_REFRI.marfil}" stroke-width="3.5" stroke-linecap="round"/>
          </g>
        </g>
      </svg>`;
    const fabrica = objeto(capas.heroe, svgFabrica, 580, 500, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    // Tachón rojo monumental en X descartando el mito
    const svgTachon = `
      <svg viewBox="0 0 420 420" width="420" height="420">
        <path class="trazo-x1" d="M58 62 L362 358" fill="none" stroke="${PALETA_REFRI.tinta}" stroke-width="44" stroke-linecap="round"/>
        <path class="trazo-x1" d="M58 62 L362 358" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="30" stroke-linecap="round"/>
        <path class="trazo-x2" d="M362 62 L58 358" fill="none" stroke="${PALETA_REFRI.tinta}" stroke-width="44" stroke-linecap="round"/>
        <path class="trazo-x2" d="M362 62 L58 358" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="30" stroke-linecap="round"/>
      </svg>`;
    const tachon = objeto(capas.heroe, svgTachon, 420, 420, { sombra: 10, colorSombra: PALETA_REFRI.tinta });

    // Compuerta extractora limpia sacando calor naranja hacia afuera (5.78s -> 7.07s)
    const svgExtractor = `
      <svg viewBox="0 0 540 320" width="540" height="320">
        <defs>
          <linearGradient id="b02_flecha_cal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${PALETA_REFRI.tibio}"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.caliente}"/>
          </linearGradient>
        </defs>
        <!-- Caja fría oscurecida siendo vaciada de calor -->
        <rect x="34" y="64" width="184" height="196" rx="18" fill="#17284B" stroke="${PALETA_REFRI.hielo}" stroke-width="5"/>
        <rect x="58" y="88" width="136" height="148" rx="10" fill="#101B34"/>
        <!-- Compuerta abierta al exterior -->
        <rect x="206" y="106" width="28" height="112" rx="6" fill="#2A344B" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
        <!-- Flechón saliendo hacia la derecha sacando calor -->
        <g class="flecha-roba">
          <path d="M138 144 H352 V102 L476 162 L352 222 V180 H138 Z"
            fill="url(#b02_flecha_cal)" stroke="${PALETA_REFRI.tinta}" stroke-width="6" stroke-linejoin="round"/>
          <circle cx="152" cy="162" r="22" fill="${PALETA_REFRI.caliente}" stroke="${PALETA_REFRI.marfil}" stroke-width="4"/>
          <path class="onda-ext" d="M472 118 Q508 162 472 206" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="6" stroke-linecap="round"/>
          <path class="onda-ext" d="M498 100 Q536 162 498 224" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="5.5" stroke-linecap="round"/>
        </g>
      </svg>`;
    const extractor = objeto(capas.heroe, svgExtractor, 540, 320, { sombra: 12, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.caliente, grosor: 7.5 });
    const chispasFrente = crearParticulas(capas.frente, 14, 'cuadro', {
      colores: [PALETA_REFRI.caliente, PALETA_REFRI.tibio, PALETA_REFRI.hielo],
    });

    return {
      capas,
      cocina,
      fabrica,
      eng1: fabrica.el.querySelector('.engranaje-1'),
      eng2: fabrica.el.querySelector('.engranaje-2'),
      humos: Array.from(fabrica.el.querySelectorAll('.humo-c')),
      cubos: Array.from(fabrica.el.querySelectorAll('.cubo-hielo')),
      tachon,
      extractor,
      flechaRoba: extractor.el.querySelector('.flecha-roba'),
      anillo,
      chispasFrente,
    };
  },

  render(o, t, { duracion }) {
    const sfx = ANCLAS.beat_02?.sfx || {};
    const tTachon = sfx.tachon_marcador?.[0] ?? 4.32;
    const tExtractor = sfx.sello_goma?.[0] ?? 5.78;

    const qIntro = tramo(t, 0.04, 3.8, ease.out);
    const qTachon = tramo(t, tTachon - 0.06, tTachon + 0.34, llegadaConPeso);
    const qEmpuja = tramo(t, tTachon + 0.12, tTachon + 0.85, ease.inOut);
    const qExt = tramo(t, tExtractor - 0.14, duracion - 0.15, anticiparSalida);
    const qSac =
      tramo(t, tTachon - 0.02, tTachon + 0.12, ease.out) *
      (1 - tramo(t, tTachon + 0.12, tTachon + 0.45, ease.out));

    const zoom =
      mezcla(1.1, 1.32, qIntro) +
      mezcla(0, 0.16, qExt) +
      respirarSutil(t, 2.3, 0.024);
    const camX = mezcla(350, 370, qIntro) + mezcla(0, 18, qExt);
    const camY = mezcla(568, 550, qIntro) + mezcla(0, 8, qExt);
    const rotDeg = mezcla(-0.8, 0.4, qIntro) + mezcla(0, 1.6, qExt);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 10,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: 360,
      haloY: 545,
      haloFrioOp: lim(0.85 * (1 - qEmpuja * 0.8), 0.12, 1),
      haloCalorOp: lim(qEmpuja * 0.95, 0, 1.05),
    });

    // 1) Fábrica trabajando hasta ser tachada y empujada levemente al fondo (visible detrás de la X)
    const opFab = (1 - qEmpuja * 0.62) * (1 - tramo(t, tExtractor - 0.2, tExtractor + 0.3, ease.inOut));
    o.fabrica.poner({
      x: 360,
      y: 556 + mezcla(0, -28, qEmpuja),
      s: mezcla(1.0, 0.78, qEmpuja),
      op: opFab,
    });
    if (o.eng1) o.eng1.setAttribute('transform', `rotate(${(t * 70).toFixed(1)})`);
    if (o.eng2) o.eng2.setAttribute('transform', `rotate(${(-t * 95).toFixed(1)})`);
    o.humos.forEach((h, i) => {
      const f = (t * 0.65 + i * 0.33) % 1;
      h.setAttribute('transform', `translate(${(f * 26).toFixed(1)} ${(-f * 34).toFixed(1)})`);
      h.setAttribute('opacity', ((1 - f) * 0.65).toFixed(2));
    });
    o.cubos.forEach((c, i) => {
      const shift = ((t * 58 + i * 66) % 198) - 66;
      c.setAttribute('transform', `translate(${shift.toFixed(1)} 0)`);
    });

    // 2) Tachón rojo cae en 4.32s y se retira al entrar el extractor
    const opTachon =
      tramo(t, tTachon - 0.04, tTachon + 0.14, ease.out) *
      (1 - tramo(t, tExtractor - 0.25, tExtractor + 0.15, ease.inOut));
    o.tachon.poner({
      x: 360,
      y: 545,
      s: mezcla(1.45, 0.92, qTachon),
      r: mezcla(-10, 0, qTachon),
      op: opTachon,
    });

    // 3) Extractor limpio robando calor hacia afuera (5.78s..7.07s)
    const opExt = tramo(t, tExtractor - 0.12, tExtractor + 0.25, ease.out);
    const pulsoRoba = Math.sin((t - tExtractor) * 9) * 14 * opExt;
    o.extractor.poner({
      x: 360,
      y: 556,
      s: mezcla(0.84, 1.0, tramo(t, tExtractor - 0.1, tExtractor + 0.35, llegadaConPeso)),
      op: opExt,
    });
    if (o.flechaRoba) {
      o.flechaRoba.setAttribute('transform', `translate(${pulsoRoba.toFixed(1)} 0)`);
    }

    // Frente 1.4x paralaje
    o.anillo.poner(t, tTachon, { x: 360, y: 545, r0: 36, r1: 215, dur: 0.48 });
    o.chispasFrente.poner(t, tExtractor, {
      origen: { x: 455, y: 556 },
      vel: [130, 270],
      vida: 1.45,
      g: -40,
      semilla: 202,
    });
  },
});
