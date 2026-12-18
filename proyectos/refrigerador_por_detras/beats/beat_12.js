// beat_12 — «EL CONDENSADOR» (Corte macro vertical de condensación: gas rojo arriba cede calor -> gotas gruesas 5.56s -> líquido tibio acumulado 6.56s)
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
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA_REFRI,
  titularEditorial,
  aplicarCamaraEditorial,
  dibujarCocinaBase,
} from '../utileria/escenaRefri.js';

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('EL CONDENSADOR', {
    palabraAcento: 'CONDENSADOR',
    colorAcento: PALETA_REFRI.tibio,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 112,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.tibio,
      colorHalo: PALETA_REFRI.caliente,
      intensidadHalo: 0.74,
      semilla: 112,
    });

    // Corte macro vertical de un tramo descendente donde el gas se condensa en líquido tibio
    const svgCond = `
      <svg viewBox="0 0 540 600" width="540" height="600">
        <defs>
          <pattern id="b12_ht_tubo" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.4" fill="#182032"/>
          </pattern>
          <linearGradient id="b12_metal_v" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#586684"/>
            <stop offset="50%" stop-color="#323C52"/>
            <stop offset="100%" stop-color="#1E2534"/>
          </linearGradient>
          <linearGradient id="b12_gradiente_est" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${PALETA_REFRI.caliente}"/>
            <stop offset="52%" stop-color="${PALETA_REFRI.tibio}"/>
            <stop offset="100%" stop-color="#C9701B"/>
          </linearGradient>
          <clipPath id="b12_clip_camara">
            <rect x="204" y="68" width="132" height="464" rx="20"/>
          </clipPath>
        </defs>

        <!-- Cuerpo exterior del tubo vertical seccionado -->
        <rect x="176" y="48" width="188" height="504" rx="28" fill="url(#b12_metal_v)" stroke="${PALETA_REFRI.tinta}" stroke-width="6"/>
        <rect x="176" y="48" width="188" height="504" rx="28" fill="url(#b12_ht_tubo)" opacity="0.52"/>
        <!-- Aletas radiadoras externas cediendo calor a los lados -->
        <g stroke="${PALETA_REFRI.tinta}" stroke-width="3">
          <rect x="132" y="102" width="44" height="14" rx="4" fill="#3B465F"/>
          <rect x="132" y="182" width="44" height="14" rx="4" fill="#3B465F"/>
          <rect x="132" y="262" width="44" height="14" rx="4" fill="#3B465F"/>
          <rect x="364" y="102" width="44" height="14" rx="4" fill="#3B465F"/>
          <rect x="364" y="182" width="44" height="14" rx="4" fill="#3B465F"/>
          <rect x="364" y="262" width="44" height="14" rx="4" fill="#3B465F"/>
        </g>

        <!-- Cavidad interior transparente -->
        <rect x="204" y="68" width="132" height="464" rx="20" fill="#111623" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>

        <g clip-path="url(#b12_clip_camara)">
          <!-- Vapor rojo descendente en mitad superior -->
          <rect class="zona-vapor" x="204" y="68" width="132" height="320" fill="url(#b12_gradiente_est)" opacity="0.72"/>
          <path class="flujo-vapor" d="M236 68 V360" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="10" stroke-dasharray="20 14" opacity="0.85"/>
          <path class="flujo-vapor" d="M270 68 V360" fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="5" stroke-dasharray="16 14" opacity="0.55"/>
          <path class="flujo-vapor" d="M304 68 V360" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="10" stroke-dasharray="20 14" opacity="0.85"/>

          <!-- Gotas gruesas condensándose hacia el fondo con brillo marfil para máxima lectura (5.56s) -->
          <g class="grupo-gotas">
            <g class="gota-cond">
              <path d="M234 252 C245 272, 254 284, 254 297 C254 310, 245 318, 234 318 C223 318, 214 310, 214 297 C214 284, 223 272, 234 252 Z"
                fill="#FFAE42" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
              <ellipse cx="227" cy="296" rx="4.5" ry="9" fill="${PALETA_REFRI.marfil}" opacity="0.72"/>
            </g>
            <g class="gota-cond">
              <path d="M274 214 C287 238, 297 254, 297 269 C297 284, 287 294, 274 294 C261 294, 251 284, 251 269 C251 254, 261 238, 274 214 Z"
                fill="#FFA234" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
              <ellipse cx="266" cy="268" rx="5" ry="11" fill="${PALETA_REFRI.marfil}" opacity="0.75"/>
            </g>
            <g class="gota-cond">
              <path d="M306 262 C317 282, 326 294, 326 307 C326 320, 317 328, 306 328 C295 328, 286 320, 286 307 C286 294, 295 282, 306 262 Z"
                fill="#FFAE42" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
              <ellipse cx="299" cy="306" rx="4.5" ry="9" fill="${PALETA_REFRI.marfil}" opacity="0.72"/>
            </g>
          </g>

          <!-- Nivel creciente de líquido tibio acumulado abajo (6.56s) -->
          <rect class="nivel-liquido" x="204" y="456" width="132" height="80" fill="#E27A22" stroke="${PALETA_REFRI.tinta}" stroke-width="3"/>
          <ellipse class="menisco-liq" cx="270" cy="456" rx="64" ry="8" fill="#FFA94D" opacity="0.88"/>
        </g>

        <!-- Flechas laterales de calor botado hacia afuera (arriba rojo -> abajo decrece) -->
        <g class="calor-lateral">
          <path d="M126 110 H72 M86 96 L68 110 L86 124" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M414 110 H468 M454 96 L472 110 L454 124" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M126 190 H82 M96 178 L80 190 L96 202" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M414 190 H458 M444 178 L460 190 L444 202" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </svg>`;
    const cond = objeto(capas.heroe, svgCond, 540, 600, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.tibio, grosor: 7.5 });
    const gotasFrente = crearParticulas(capas.frente, 14, 'circulo', {
      colores: [PALETA_REFRI.tibio, PALETA_REFRI.cobre, PALETA_REFRI.caliente],
    });

    return {
      capas,
      cocina,
      cond,
      zonaVapor: cond.el.querySelector('.zona-vapor'),
      flujoVapor: Array.from(cond.el.querySelectorAll('.flujo-vapor')),
      gotasCond: Array.from(cond.el.querySelectorAll('.gota-cond')),
      nivelLiquido: cond.el.querySelector('.nivel-liquido'),
      menisco: cond.el.querySelector('.menisco-liq'),
      calorLat: cond.el.querySelector('.calor-lateral'),
      anillo,
      gotasFrente,
    };
  },

  render(o, t, { duracion }) {
    const sfx = ANCLAS.beat_12?.sfx || {};
    const tChorro = sfx.agua_chorro?.[0] ?? 3.2;
    const tGotas = sfx['banco_cc0/pop_gota_01']?.[0] ?? 5.56;
    const tLleno = sfx.sello_llenado?.[0] ?? 6.56;

    const qDesciende = tramo(t, 0.85, tGotas + 0.3, anticiparSalida);
    const qCondensa = tramo(t, tChorro - 0.35, tLleno + 0.15, ease.inOut);
    const qLleno = tramo(t, tLleno - 0.12, duracion - 0.12, ease.out);
    const qSac =
      tramo(t, tLleno - 0.02, tLleno + 0.1, ease.out) *
      (1 - tramo(t, tLleno + 0.1, tLleno + 0.42, ease.out));

    // Paneo descendente por el corte vertical (496 -> 628) con tubo desplazado abajo (y: 584) para despejar titular
    const camX = 360;
    const camY = mezcla(496, 632, qDesciende);
    const zoom = mezcla(1.12, 1.62, qDesciende) + respirarSutil(t, 2.2, 0.024);
    const rotDeg = mezcla(-0.8, 1.2, qDesciende);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 7.5,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: 360,
      haloY: camY,
      haloCalorOp: lim(0.95 - qCondensa * 0.45, 0.25, 1),
      haloFrioOp: lim(0.15 + qCondensa * 0.28, 0.1, 0.45),
    });

    o.cond.poner({ x: 360, y: 584, s: 1.0, op: 1 });

    if (o.zonaVapor) o.zonaVapor.setAttribute('opacity', lim(0.78 - qCondensa * 0.42, 0.28, 0.82).toFixed(2));
    o.flujoVapor.forEach((fv, i) => {
      fv.setAttribute('stroke-dashoffset', (-(t * (120 + i * 25))).toFixed(1));
    });

    // Gotas gruesas cayendo continuamente hacia el líquido acumulado
    o.gotasCond.forEach((g, i) => {
      const f = (t * 0.95 + i * 0.34) % 1;
      const dy = mezcla(-68, 138, f * f);
      g.setAttribute('transform', `translate(0 ${dy.toFixed(1)})`);
      g.setAttribute('opacity', lim((0.55 + qCondensa * 0.45) * (1 - f * 0.25), 0, 1).toFixed(2));
    });

    // Nivel de líquido sube y ondula suavemente hasta el final
    const topLiq = mezcla(478, 396, qCondensa) - qLleno * 16 + Math.sin(t * 5) * 3;
    const hLiq = 532 - topLiq;
    if (o.nivelLiquido) {
      o.nivelLiquido.setAttribute('y', topLiq.toFixed(1));
      o.nivelLiquido.setAttribute('height', Math.max(20, hLiq).toFixed(1));
      o.nivelLiquido.setAttribute('fill', mezclaColor(PALETA_REFRI.caliente, '#E8832A', qCondensa));
    }
    if (o.menisco) o.menisco.setAttribute('cy', topLiq.toFixed(1));

    if (o.calorLat) {
      const dxLat = Math.abs(Math.sin(t * 5.2)) * 14;
      o.calorLat.setAttribute('opacity', lim(1 - qLleno * 0.55, 0.35, 1).toFixed(2));
      o.calorLat.setAttribute('transform', `scale(${(1 + dxLat * 0.004).toFixed(3)} 1)`);
    }

    o.anillo.poner(t, tLleno, { x: 360, y: 660, r0: 26, r1: 180, dur: 0.48 });
    o.gotasFrente.poner(t, tGotas - 0.1, {
      origen: { x: 360, y: 650 },
      vel: [95, 225],
      vida: 2.3,
      g: 160,
      semilla: 112,
    });
  },
});
