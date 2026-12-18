// beat_10 — «PRESIÓN ES CALOR» (Macro interior de cilindro + termómetro gigante izquierdo -> compresión a rojo vivo +65 °C 5.20s + fx.flash + bomba ARDE A +65 °C)
import {
  componerBeatPapel2D,
  objeto,
  crearAnillo,
  crearParticulas,
  mezclaColor,
  anticiparSalida,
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

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('PRESIÓN ES CALOR', {
    palabraAcento: 'CALOR',
    colorAcento: PALETA_REFRI.caliente,
  }),
  bomba: {
    texto: 'ARDE A +65 °C',
    fondo: PALETA_REFRI.caliente,
    color: PALETA_REFRI.marfil,
    fs: 50,
    y: 274,
    t: 5.2,
    rotFinal: -2,
  },
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 110,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.caliente,
      colorHalo: PALETA_REFRI.caliente,
      intensidadHalo: 0.82,
      semilla: 110,
    });

    // 18 moléculas deterministas dentro de la cámara cilíndrica
    const moleculas = Array.from({ length: 18 }, (_, i) => ({
      fx: ((i * 37) % 100) / 100,
      fy: ((i * 53 + 17) % 100) / 100,
      r: 7.5 + (i % 3) * 2.2,
      vel: 5.5 + (i % 5) * 1.6,
      fase: i * 1.13,
    }));
    const moleculasSvg = moleculas
      .map(
        (m) =>
          `<circle class="mol-p" cx="300" cy="280" r="${m.r}" fill="${PALETA_REFRI.hielo}" stroke="${PALETA_REFRI.tinta}" stroke-width="2.5"/>`
      )
      .join('');

    // Escena compacta (y: 100..405 en SVG 520x500) para mantenerse 100% dentro de y: 315..850 incluso a zoom 1.92x
    const svgCamara = `
      <svg viewBox="0 0 520 500" width="520" height="500">
        <defs>
          <pattern id="b10_ht_cil" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.4" fill="#182032"/>
          </pattern>
          <linearGradient id="b10_pared_cil" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#4A5875"/>
            <stop offset="50%" stop-color="#293246"/>
            <stop offset="100%" stop-color="#19202E"/>
          </linearGradient>
          <radialGradient id="b10_arde_glow" cx="50%" cy="62%" r="54%">
            <stop offset="0%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0.95"/>
            <stop offset="60%" stop-color="${PALETA_REFRI.tibio}" stop-opacity="0.38"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- TERMÓMETRO GIGANTE EDITORIAL A LA IZQUIERDA (despejado debajo de bomba ARDE A +65 °C) -->
        <g>
          <rect x="108" y="156" width="44" height="196" rx="22" fill="#141A29" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
          <circle cx="130" cy="358" r="30" fill="#141A29" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
          <rect x="122" y="172" width="16" height="168" rx="8" fill="#0B0F1A"/>
          <rect class="col-termo" x="122" y="294" width="16" height="46" rx="8" fill="${PALETA_REFRI.hielo}"/>
          <circle class="bulbo-termo" cx="130" cy="358" r="19" fill="${PALETA_REFRI.hielo}" stroke="${PALETA_REFRI.tinta}" stroke-width="3"/>
          <!-- Escala lateral -->
          <g stroke="${PALETA_REFRI.marfil}" stroke-width="3" opacity="0.55">
            <line x1="94" y1="184" x2="106" y2="184"/>
            <line x1="94" y1="224" x2="106" y2="224"/>
            <line x1="94" y1="264" x2="106" y2="264"/>
            <line x1="94" y1="304" x2="106" y2="304"/>
          </g>
          <text class="txt-termo" x="130" y="140" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="28"
            fill="${PALETA_REFRI.tibio}" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5" paint-order="stroke fill">+18 °C</text>
        </g>

        <!-- CILINDRO VERTICAL DEL PISTÓN (derecho) -->
        <rect x="198" y="144" width="218" height="248" rx="22" fill="url(#b10_pared_cil)" stroke="${PALETA_REFRI.tinta}" stroke-width="6"/>
        <rect x="198" y="144" width="218" height="248" rx="22" fill="url(#b10_ht_cil)" opacity="0.5"/>
        <!-- Cámara interior del cilindro -->
        <rect x="220" y="164" width="174" height="208" rx="14" fill="#0E1424" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>

        <!-- Luz de rebote roja interna al comprimir -->
        <rect class="luz-interna" x="220" y="256" width="174" height="116" rx="12" fill="url(#b10_arde_glow)" opacity="0"/>
        <rect class="pared-rebote" x="218" y="162" width="178" height="212" rx="14" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="5" opacity="0"/>

        <!-- Ráfagas calientes de descarga superior en 6.54s -->
        <g class="rafaga-descarga" opacity="0">
          <path d="M362 142 V112 M348 124 L362 108 L376 124" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        </g>

        <!-- Moléculas comprimidas -->
        <g class="grupo-moleculas">${moleculasSvg}</g>

        <!-- Corona del pistón móvil -->
        <g class="piston-movil">
          <rect x="292" y="106" width="30" height="72" rx="6" fill="#5D6B8A" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
          <rect x="222" y="162" width="170" height="34" rx="8" fill="#7D8CAE" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
          <line x1="230" y1="173" x2="384" y2="173" stroke="${PALETA_REFRI.marfil}" stroke-width="3.5" opacity="0.55"/>
        </g>
      </svg>`;
    const camaraCil = objeto(capas.heroe, svgCamara, 520, 500, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.caliente, grosor: 8 });
    const chispasFrente = crearParticulas(capas.frente, 18, 'chispa', {
      colores: [PALETA_REFRI.caliente, PALETA_REFRI.tibio, PALETA_REFRI.tecnico],
    });

    return {
      capas,
      cocina,
      camaraCil,
      moleculas,
      molEls: Array.from(camaraCil.el.querySelectorAll('.mol-p')),
      piston: camaraCil.el.querySelector('.piston-movil'),
      colTermo: camaraCil.el.querySelector('.col-termo'),
      bulboTermo: camaraCil.el.querySelector('.bulbo-termo'),
      txtTermo: camaraCil.el.querySelector('.txt-termo'),
      luzInterna: camaraCil.el.querySelector('.luz-interna'),
      paredRebote: camaraCil.el.querySelector('.pared-rebote'),
      rafaga: camaraCil.el.querySelector('.rafaga-descarga'),
      anillo,
      chispasFrente,
      fx: null,
    };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const sfx = ANCLAS.beat_10?.sfx || {};
    const tSuccion = sfx.succion_boveda?.[0] ?? 0.48;
    const tSube = sfx.odometro_rodar?.[0] ?? 2.92;
    const tArde = Math.min(duracion * 0.85, sfx.bomba_riser_hit?.[0] ?? 5.2);
    const tAlerta = sfx.alerta_ping?.[0] ?? 6.54;
    const pArde = lim(tArde / Math.max(0.1, duracion));

    const qComp = tramo(t, tSuccion, tArde, anticiparSalida);
    const qCalor = tramo(t, tSube - 0.5, tArde + 0.12, ease.inOut);
    const qPush = tramo(t, tSube - 0.35, tArde + 0.15, ease.inOut);
    const qAlerta = tramo(t, tAlerta - 0.1, tAlerta + 0.3, ease.out);
    const qSac =
      tramo(t, tArde - 0.02, tArde + 0.12, ease.out) *
      (1 - tramo(t, tArde + 0.12, tArde + 0.5, ease.out));

    // Enfoque desplazado arriba (camY: 538) + zoom 1.72 para dejar ~90px libres debajo de bomba ARDE A +65 °C
    const zoom = mezcla(1.2, 1.72, qPush) + respirarSutil(t, 2.0, 0.025);
    const camX = mezcla(360, 348, qPush);
    const camY = mezcla(564, 538, qPush);
    const rotDeg = mezcla(0.5, -1.5, qPush);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 11 + qAlerta * Math.abs(Math.sin(t * 28)) * 2.2,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: 356,
      haloY: 575,
      haloFrioOp: lim(0.75 * (1 - qCalor), 0.06, 0.8),
      haloCalorOp: lim(0.2 + qCalor * 0.95, 0, 1.18),
    });

    o.camaraCil.poner({ x: 360, y: 568, s: 1.0, op: 1 });

    // Carrera del pistón desde arriba (dy=0) aplastando hasta dy=110
    const dyPiston = mezcla(0, 110, qComp);
    if (o.piston) o.piston.setAttribute('transform', `translate(0 ${dyPiston.toFixed(1)})`);

    // Techo de cámara comprimida baja con el pistón
    const yTecho = 204 + dyPiston;
    const ySuelo = 362;
    const colorMol =
      qCalor < 0.5
        ? mezclaColor(PALETA_REFRI.hielo, PALETA_REFRI.tibio, qCalor * 2)
        : mezclaColor(PALETA_REFRI.tibio, PALETA_REFRI.caliente, (qCalor - 0.5) * 2);

    o.moleculas.forEach((m, i) => {
      const el = o.molEls[i];
      if (!el) return;
      const agita = 1 + qCalor * 2.1;
      const cx = 238 + m.fx * 138 + Math.sin(t * m.vel * agita + m.fase) * 14;
      const cy =
        yTecho +
        m.fy * Math.max(22, ySuelo - yTecho) +
        Math.cos(t * (m.vel + 1.4) * agita + m.fase) * Math.min(10, (ySuelo - yTecho) * 0.3);
      el.setAttribute('cx', lim(cx, 232, 382).toFixed(1));
      el.setAttribute('cy', lim(cy, yTecho, ySuelo).toFixed(1));
      el.setAttribute('fill', colorMol);
    });

    // Termómetro gigante sube de +12 °C a +65 °C
    const temp = Math.round(mezcla(12, 65, qCalor));
    const hTermo = mezcla(34, 168, qCalor);
    if (o.colTermo) {
      o.colTermo.setAttribute('y', (340 - hTermo).toFixed(1));
      o.colTermo.setAttribute('height', hTermo.toFixed(1));
      o.colTermo.setAttribute('fill', colorMol);
    }
    if (o.bulboTermo) o.bulboTermo.setAttribute('fill', colorMol);
    if (o.txtTermo) {
      o.txtTermo.textContent = `+${temp} °C`;
      o.txtTermo.setAttribute('fill', qCalor > 0.65 ? PALETA_REFRI.caliente : PALETA_REFRI.tibio);
    }

    if (o.luzInterna) {
      o.luzInterna.setAttribute('opacity', lim(qCalor * (0.85 + 0.15 * Math.sin(t * 10)), 0, 1).toFixed(2));
    }
    if (o.paredRebote) o.paredRebote.setAttribute('opacity', lim(qCalor * 0.85, 0, 0.9).toFixed(2));
    if (o.rafaga) {
      o.rafaga.setAttribute('opacity', lim(qAlerta * (0.75 + 0.25 * Math.sin(t * 14)), 0, 1).toFixed(2));
      o.rafaga.setAttribute('transform', `translate(0 ${(-Math.abs(Math.sin(t * 9)) * 10).toFixed(1)})`);
    }

    o.anillo.poner(t, tArde, { x: 374, y: 612, r0: 28, r1: 195, dur: 0.5 });
    o.chispasFrente.poner(t, tArde, {
      origen: { x: 374, y: 612 },
      vel: [145, 295],
      vida: 2.55,
      g: -95,
      semilla: 110,
    });

    fx.ocultarTodo();
    fx.vigneta(0.14);
    if (tArde <= duracion * 0.85) {
      fx.flash(progreso, { inicio: Math.max(0, pArde - 0.01), duracion: 0.09, intensidad: 0.32, color: PALETA_REFRI.tibio });
    }
  },
});
