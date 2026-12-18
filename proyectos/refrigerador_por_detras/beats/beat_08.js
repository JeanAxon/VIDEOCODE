// beat_08 — «NO SALE SI ESTÁ FRÍO» (Duelo térmico simétrico: gas 10 °C vs cocina 24 °C + barrera central -> rebote 4.58s -> bloqueo 5.58s)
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

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('NO SALE SI ESTÁ FRÍO', {
    palabraAcento: 'FRÍO',
    colorAcento: PALETA_REFRI.hielo,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 108,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.caliente,
      colorHalo: PALETA_REFRI.hielo,
      intensidadHalo: 0.76,
      semilla: 108,
    });

    // Duelo simétrico: columna gas fría (izq) vs columna cocina caliente (der) + barrera central (compacto x:100..500 para zoom 1.55x limpio)
    const svgDuelo = `
      <svg viewBox="0 0 600 520" width="600" height="520">
        <defs>
          <linearGradient id="b08_col_fria" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${PALETA_REFRI.hielo}"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.frio}"/>
          </linearGradient>
          <linearGradient id="b08_col_cocina" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${PALETA_REFRI.caliente}"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.tibio}"/>
          </linearGradient>
        </defs>

        <!-- Suelo de contraste -->
        <ellipse cx="300" cy="462" rx="220" ry="20" fill="#05070B" opacity="0.78"/>
        <line x1="94" y1="444" x2="506" y2="444" stroke="#313B54" stroke-width="4" stroke-linecap="round"/>

        <!-- BLOQUE IZQUIERDO: GAS TIBIO-FRÍO (10 °C) -->
        <rect x="108" y="138" width="114" height="306" rx="18" fill="#17223B" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <rect x="124" y="302" width="82" height="126" rx="10" fill="url(#b08_col_fria)" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
        <text x="165" y="198" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="34"
          fill="${PALETA_REFRI.hielo}" stroke="${PALETA_REFRI.tinta}" stroke-width="5" paint-order="stroke fill">10 °C</text>

        <!-- BLOQUE DERECHO: AIRE DE COCINA (sube hasta 24 °C) -->
        <rect x="378" y="102" width="114" height="342" rx="18" fill="#2A1B1A" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <rect class="barra-cocina" x="394" y="194" width="82" height="234" rx="10" fill="url(#b08_col_cocina)" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
        <text class="txt-cocina" x="435" y="162" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="34"
          fill="${PALETA_REFRI.tibio}" stroke="${PALETA_REFRI.tinta}" stroke-width="5" paint-order="stroke fill">24 °C</text>

        <!-- BARRERA / ESCUDO TÉRMICO CENTRAL -->
        <g class="escudo-central">
          <rect x="286" y="128" width="28" height="308" rx="10" fill="#293247" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
          <line x1="300" y1="146" x2="300" y2="418" stroke="${PALETA_REFRI.caliente}" stroke-width="5" stroke-dasharray="18 12" stroke-linecap="round"/>
          <path class="sello-bloqueo" d="M276 254 L324 302 M324 254 L276 302"
            fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="11" stroke-linecap="round" opacity="0"/>
        </g>

        <!-- FLECHA DE CALOR QUE INTENTA CRUZAR Y REBOTA EN 4.58s -->
        <g class="flecha-choque">
          <path d="M188 266 H252 V244 L294 280 L252 316 V294 H188 Z"
            fill="${PALETA_REFRI.tibio}" stroke="${PALETA_REFRI.tinta}" stroke-width="5" stroke-linejoin="round"/>
        </g>
      </svg>`;
    const duelo = objeto(capas.heroe, svgDuelo, 600, 520, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.caliente, grosor: 7.5 });
    const chispasFrente = crearParticulas(capas.frente, 14, 'chispa', {
      colores: [PALETA_REFRI.caliente, PALETA_REFRI.tibio, PALETA_REFRI.tecnico],
    });

    return {
      capas,
      cocina,
      duelo,
      barraCocina: duelo.el.querySelector('.barra-cocina'),
      txtCocina: duelo.el.querySelector('.txt-cocina'),
      escudo: duelo.el.querySelector('.escudo-central'),
      selloBloqueo: duelo.el.querySelector('.sello-bloqueo'),
      flechaChoque: duelo.el.querySelector('.flecha-choque'),
      anillo,
      chispasFrente,
    };
  },

  render(o, t, { duracion }) {
    const sfx = ANCLAS.beat_08?.sfx || {};
    const tPop = sfx['banco_cc0/pop_01']?.[0] ?? 1.7;
    const tOdo = sfx.odometro_rodar?.[0] ?? 2.42;
    const tChoque = sfx.impacto_suave?.[0] ?? 4.58;
    const tGlitch = sfx.glitch_error?.[0] ?? 5.58;

    const qSube = tramo(t, tPop - 0.1, tOdo + 0.9, ease.out);
    const qPush = tramo(t, tOdo, tChoque + 0.25, anticiparSalida);
    const qImpacto =
      tramo(t, tChoque - 0.12, tChoque + 0.06, ease.in) *
      (1 - tramo(t, tChoque + 0.06, tChoque + 0.55, ease.out));
    const qRebote = tramo(t, tChoque + 0.04, tChoque + 0.68, llegadaConPeso);
    const qBloqueo = tramo(t, tGlitch - 0.06, tGlitch + 0.24, ease.out);
    const qSac =
      (tramo(t, tChoque - 0.02, tChoque + 0.1, ease.out) *
        (1 - tramo(t, tChoque + 0.1, tChoque + 0.42, ease.out))) +
      (tramo(t, tGlitch - 0.02, tGlitch + 0.08, ease.out) *
        (1 - tramo(t, tGlitch + 0.08, tGlitch + 0.35, ease.out))) *
        0.7;

    const camX = 360 + mezcla(0, 6, qPush);
    const camY = mezcla(568, 548, qPush);
    const zoom = mezcla(1.08, 1.55, qPush) + respirarSutil(t, 2.1, 0.026);
    const rotDeg = mezcla(-0.4, 1.4, qPush);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 9.5,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: 360,
      haloY: 545,
      haloFrioOp: lim(0.75 * (1 - qBloqueo * 0.4), 0.2, 0.95),
      haloCalorOp: lim(0.35 + qSube * 0.65, 0, 1.1),
    });

    o.duelo.poner({ x: 360, y: 556, s: 1.0, op: 1 });

    // Termómetro cocina sube hasta 24 °C
    const tempCoc = Math.round(mezcla(14, 24, qSube));
    const altBarra = mezcla(118, 234, qSube);
    if (o.barraCocina) {
      o.barraCocina.setAttribute('y', (428 - altBarra).toFixed(1));
      o.barraCocina.setAttribute('height', altBarra.toFixed(1));
    }
    if (o.txtCocina) o.txtCocina.textContent = `${tempCoc} °C`;

    // Flecha empuja -> choca -> rebota comprimida y vibra en el bloqueo
    const dxEmpuje =
      mezcla(-14, 12, tramo(t, tOdo, tChoque - 0.1, anticiparSalida)) -
      mezcla(0, 56, qRebote) +
      Math.sin(t * 9) * 4 * (1 - qImpacto);
    const sxFlecha = 1 - qImpacto * 0.32;
    if (o.flechaChoque) {
      o.flechaChoque.setAttribute(
        'transform',
        `translate(${dxEmpuje.toFixed(1)} 0) translate(250 280) scale(${sxFlecha.toFixed(3)} 1) translate(-250 -280)`
      );
    }

    // Escudo y X de bloqueo eléctrico en 5.58s
    if (o.escudo) {
      const vibEsc = qBloqueo * Math.sin(t * 36) * 3.5;
      o.escudo.setAttribute('transform', `translate(${vibEsc.toFixed(1)} 0)`);
    }
    if (o.selloBloqueo) {
      const opX = qBloqueo * (0.72 + 0.28 * Math.sin(t * 14));
      o.selloBloqueo.setAttribute('opacity', lim(opX, 0, 1).toFixed(2));
    }

    o.anillo.poner(t, tChoque, { x: 360, y: 556, r0: 26, r1: 185, dur: 0.48 });
    o.chispasFrente.poner(t, tChoque, {
      origen: { x: 360, y: 556 },
      vel: [140, 290],
      vida: 2.0,
      g: 120,
      semilla: 808,
    });
  },
});
