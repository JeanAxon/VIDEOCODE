// beat_13 — «AÚN VIENE TIBIO» (Manómetro analógico 2.5D sobre tubería tibio-caliente -> aguja trepa a zona roja 4.60s -> pico de presión 5.46s -> alerta 6.24s)
import {
  componerBeatPapel2D,
  objeto,
  crearAnillo,
  crearParticulas,
  anticiparSalida,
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

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('AÚN VIENE TIBIO', {
    palabraAcento: 'TIBIO',
    colorAcento: PALETA_REFRI.tibio,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 113,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.caliente,
      colorHalo: PALETA_REFRI.tibio,
      intensidadHalo: 0.76,
      semilla: 113,
    });

    // Manómetro industrial analógico 2.5D gigante conectado a tubería presurizada tibio-caliente (35 °C)
    const svgManometro = `
      <svg viewBox="0 0 540 520" width="540" height="520">
        <defs>
          <pattern id="b13_ht_dial" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.4" fill="#171E2E"/>
          </pattern>
          <radialGradient id="b13_esfera_fondo" cx="42%" cy="38%" r="60%">
            <stop offset="0%" stop-color="#222B40"/>
            <stop offset="100%" stop-color="#111622"/>
          </radialGradient>
          <linearGradient id="b13_metal_aro" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#6B7896"/>
            <stop offset="55%" stop-color="#3A445C"/>
            <stop offset="100%" stop-color="#1E2434"/>
          </linearGradient>
          <radialGradient id="b13_roja_glow" cx="68%" cy="44%" r="48%">
            <stop offset="0%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0.88"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Sombra en suelo -->
        <ellipse cx="270" cy="462" rx="220" ry="22" fill="#05070B" opacity="0.78"/>

        <!-- Tubería inferior horizontal bajo alta presión con líquido 35 °C -->
        <rect x="26" y="388" width="488" height="68" rx="18" fill="url(#b13_metal_aro)" stroke="${PALETA_REFRI.tinta}" stroke-width="6"/>
        <rect x="34" y="402" width="472" height="40" rx="12" fill="#E28226" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
        <path class="flujo-tubo" d="M52 422 H488" fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="5.5" stroke-dasharray="24 20" opacity="0.65"/>

        <!-- Bridas y vástago conector -->
        <rect x="242" y="328" width="56" height="64" rx="8" fill="url(#b13_metal_aro)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <rect x="228" y="372" width="84" height="20" rx="6" fill="#5A6785" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>

        <!-- Cuerpo 2.5D del manómetro gigante -->
        <g class="cuerpo-manometro">
          <circle cx="278" cy="206" r="154" fill="#1C2334" stroke="${PALETA_REFRI.tinta}" stroke-width="6"/>
          <circle cx="270" cy="202" r="154" fill="url(#b13_metal_aro)" stroke="${PALETA_REFRI.tinta}" stroke-width="6"/>
          <circle cx="270" cy="202" r="132" fill="url(#b13_esfera_fondo)" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
          <circle cx="270" cy="202" r="132" fill="url(#b13_ht_dial)" opacity="0.5"/>

          <!-- Arco verde-ámbar-rojo de presión -->
          <path d="M166 254 A116 116 0 0 1 226 98" fill="none" stroke="${PALETA_REFRI.okVerde}" stroke-width="14" stroke-linecap="round" opacity="0.65"/>
          <path d="M234 94 A116 116 0 0 1 322 98" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="14" stroke-linecap="round" opacity="0.82"/>
          <path class="arco-rojo" d="M330 102 A116 116 0 0 1 374 254" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="16" stroke-linecap="round" opacity="0.88"/>

          <!-- Brillo de sobrepresión en zona roja -->
          <circle class="glow-rojo" cx="270" cy="202" r="126" fill="url(#b13_roja_glow)" opacity="0"/>

          <!-- Marcas radiales de escala -->
          <g stroke="${PALETA_REFRI.marfil}" stroke-width="4" stroke-linecap="round" opacity="0.72">
            <line x1="168" y1="246" x2="184" y2="238"/>
            <line x1="162" y1="176" x2="178" y2="180"/>
            <line x1="196" y1="116" x2="208" y2="128"/>
            <line x1="270" y1="88" x2="270" y2="104"/>
            <line x1="344" y1="116" x2="332" y2="128"/>
            <line x1="378" y1="176" x2="362" y2="180"/>
            <line x1="372" y1="246" x2="356" y2="238"/>
          </g>

          <!-- Cota térmica integrada en esfera -->
          <text x="270" y="294" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="34"
            fill="${PALETA_REFRI.tibio}" stroke="${PALETA_REFRI.tinta}" stroke-width="6" paint-order="stroke fill">35 °C</text>

          <!-- Aguja pivotante desde centro (270, 202) -->
          <g class="aguja-manometro" style="transform-origin: 270px 202px;">
            <polygon points="262,216 278,216 273,94 267,94" fill="${PALETA_REFRI.caliente}" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5" stroke-linejoin="round"/>
            <circle cx="270" cy="202" r="18" fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
          </g>

          <!-- Reflejo de vidrio sutil -->
          <path d="M174 148 Q226 98 308 106" fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="6" stroke-linecap="round" opacity="0.16"/>
        </g>

        <!-- Signo de advertencia integrado al costado de la tubería en 6.24s -->
        <g class="alerta-bloqueo" opacity="0">
          <circle cx="434" cy="252" r="34" fill="${PALETA_REFRI.caliente}" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
          <rect x="429" y="232" width="10" height="22" rx="4" fill="${PALETA_REFRI.marfil}"/>
          <circle cx="434" cy="266" r="5.5" fill="${PALETA_REFRI.marfil}"/>
        </g>
      </svg>`;
    const manometro = objeto(capas.heroe, svgManometro, 540, 520, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.caliente, grosor: 8 });
    const chispasFrente = crearParticulas(capas.frente, 16, 'chispa', {
      colores: [PALETA_REFRI.caliente, PALETA_REFRI.tibio, PALETA_REFRI.tecnico],
    });

    return {
      capas,
      cocina,
      manometro,
      cuerpo: manometro.el.querySelector('.cuerpo-manometro'),
      aguja: manometro.el.querySelector('.aguja-manometro'),
      glowRojo: manometro.el.querySelector('.glow-rojo'),
      flujoTubo: manometro.el.querySelector('.flujo-tubo'),
      alerta: manometro.el.querySelector('.alerta-bloqueo'),
      anillo,
      chispasFrente,
    };
  },

  render(o, t) {
    const sfx = ANCLAS.beat_13?.sfx || {};
    const tAlerta = sfx.alerta_ping?.[0] ?? 2.92;
    const tTicks = sfx['banco_cc0/tick_cuenta_01']?.[0] ?? 4.6;
    const tPico = sfx.latido_grave?.[0] ?? 5.46;
    const tGlitch = sfx.glitch_error?.[0] ?? 6.24;

    const qSube = tramo(t, tAlerta - 0.3, tPico, anticiparSalida);
    const qPush = tramo(t, tAlerta - 0.15, tPico + 0.15, ease.inOut);
    const qGlitch = tramo(t, tGlitch - 0.08, tGlitch + 0.3, ease.out);
    const qSac =
      tramo(t, tPico - 0.02, tPico + 0.12, ease.out) *
      (1 - tramo(t, tPico + 0.12, tPico + 0.48, ease.out));

    const camX = 360;
    const camY = mezcla(510, 524, qPush);
    const zoom = mezcla(1.08, 1.48, qPush) + respirarSutil(t, 2.0, 0.024);
    const rotDeg = mezcla(-0.5, 1.4, qPush);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 10 + (t > tTicks ? Math.abs(Math.sin(t * 28)) * 2.2 : 0),
      t,
    });

    o.cocina.actualizar(t, {
      haloX: 360,
      haloY: 472,
      haloCalorOp: lim(0.45 + qSube * 0.65, 0.25, 1.1),
      haloFrioOp: 0.12,
    });

    o.manometro.poner({ x: 360, y: 498, s: 1.0, op: 1 });

    // Aguja sube de -85° (zona ámbar baja) hasta +112° (tope rojo de presión con temblor vivo)
    const temblorAguja =
      (t > tTicks ? Math.sin(t * 34) * 5.5 : Math.sin(t * 7) * 2.2) +
      (t > tPico ? Math.sin(t * 14) * 3.5 : 0);
    const angAguja = mezcla(-78, 114, qSube) + temblorAguja;
    if (o.aguja) o.aguja.setAttribute('transform', `rotate(${angAguja.toFixed(1)})`);
    if (o.cuerpo) {
      const vib = t > tPico ? Math.sin(t * 38) * 2.4 : 0;
      o.cuerpo.setAttribute('transform', `translate(${vib.toFixed(1)} ${(-vib * 0.6).toFixed(1)})`);
    }
    if (o.glowRojo) {
      o.glowRojo.setAttribute('opacity', lim(qSube * (0.75 + 0.25 * Math.sin(t * 9)), 0, 1).toFixed(2));
    }
    if (o.flujoTubo) {
      o.flujoTubo.setAttribute('stroke-dashoffset', (-(t * 110)).toFixed(1));
    }
    if (o.alerta) {
      const sAl = 0.92 + Math.abs(Math.sin(t * 7)) * 0.14;
      o.alerta.setAttribute('opacity', qGlitch.toFixed(2));
      o.alerta.setAttribute('transform', `translate(434 252) scale(${sAl.toFixed(3)}) translate(-434 -252)`);
    }

    o.anillo.poner(t, tPico, { x: 360, y: 444, r0: 36, r1: 215, dur: 0.52 });
    o.chispasFrente.poner(t, tPico, {
      origen: { x: 360, y: 444 },
      vel: [130, 275],
      vida: 2.75,
      g: 60,
      semilla: 113,
    });
  },
});
