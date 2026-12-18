// beat_11 — «LA REJILLA TRASERA» (Escorzo 2.5D de la rejilla condensadora trasera -> gas ardiente sube +65 °C 1.18s -> suelta oleadas al cuarto 24 °C 5.62s)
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

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('LA REJILLA TRASERA', {
    palabraAcento: 'REJILLA',
    colorAcento: PALETA_REFRI.caliente,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 111,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: true,
      acento: PALETA_REFRI.caliente,
      colorHalo: PALETA_REFRI.caliente,
      intensidadHalo: 0.78,
      ySuelo: 824,
      semilla: 111,
    });

    // Trazado del tubo de descarga + zigzag de rejilla condensadora en escorzo 2.5D (sin mostrar todo el refri)
    let trazado = 'M116 472 V102 H148';
    const pasoY = 44;
    for (let i = 0; i < 7; i++) {
      const yA = 102 + i * pasoY;
      const yB = yA + pasoY * 0.5;
      if (i % 2 === 0) {
        trazado += ` H312 C332 ${yA}, 332 ${yA + pasoY}, 312 ${yA + pasoY}`;
      } else {
        trazado += ` H152 C132 ${yA}, 132 ${yA + pasoY}, 152 ${yA + pasoY}`;
      }
      void yB;
    }

    const soporteAletas = Array.from({ length: 8 }, (_, i) => {
      const y = 92 + i * 44;
      return `<rect x="134" y="${y}" width="194" height="7" rx="3" fill="#232938" opacity="0.85"/>`;
    }).join('');

    const svgRejilla = `
      <svg viewBox="0 0 560 560" width="560" height="560">
        <defs>
          <pattern id="b11_ht_panel" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="1.5" fill="#171C28"/>
          </pattern>
          <linearGradient id="b11_chasis" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2D3548"/>
            <stop offset="100%" stop-color="#171C27"/>
          </linearGradient>
          <radialGradient id="b11_calor_rad" cx="44%" cy="48%" r="52%">
            <stop offset="0%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0.72"/>
            <stop offset="65%" stop-color="${PALETA_REFRI.tibio}" stop-opacity="0.24"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Panel trasero parcial en escorzo 2.5D (lado izq recortado intencionalmente para variar encuadre) -->
        <g transform="skewY(-4) translate(0 18)">
          <rect x="64" y="54" width="298" height="456" rx="18" fill="url(#b11_chasis)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
          <rect x="64" y="54" width="298" height="456" rx="18" fill="url(#b11_ht_panel)" opacity="0.6"/>
          <rect x="158" y="68" width="6" height="404" rx="2" fill="#46526E"/>
          <rect x="292" y="68" width="6" height="404" rx="2" fill="#46526E"/>
          ${soporteAletas}

          <ellipse class="halo-rejilla" cx="232" cy="248" rx="168" ry="190" fill="url(#b11_calor_rad)" opacity="0"/>

          <!-- Serpentín base negro -->
          <path d="${trazado}" fill="none" stroke="${PALETA_REFRI.tinta}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${trazado}" fill="none" stroke="#181D29" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>

          <!-- Gas ardiente +65 °C recorriendo el zigzag hacia arriba -->
          <path class="flujo-caliente" d="${trazado}"
            fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"
            stroke-dasharray="1950" stroke-dashoffset="1950"/>
          <path class="flujo-pulsos" d="${trazado}"
            fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"
            stroke-dasharray="22 26" opacity="0"/>
        </g>

        <!-- Cota integrada +65 °C en el tubo de subida (despejada arriba del karaoke) -->
        <g class="cota-subida" opacity="0">
          <text x="114" y="274" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="34"
            fill="${PALETA_REFRI.caliente}" stroke="${PALETA_REFRI.tinta}" stroke-width="6.5" paint-order="stroke fill">+65 °C</text>
        </g>

        <!-- Aire de cocina (24 °C) arriba de las oleadas convectivas en 5.62s (margen derecho seguro) -->
        <g class="zona-cocina-aire">
          <text class="cota-cuarto" x="430" y="136" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="34"
            fill="${PALETA_REFRI.hielo}" stroke="${PALETA_REFRI.tinta}" stroke-width="6.5" paint-order="stroke fill" opacity="0">24 °C</text>
          <g class="oleadas-calor" opacity="0">
            <g class="ola-c">
              <path d="M356 226 Q408 198 460 162" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="8.5" stroke-linecap="round"/>
              <path d="M442 156 L466 158 L458 182" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
            </g>
            <g class="ola-c">
              <path d="M360 302 Q414 274 468 236" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="8.5" stroke-linecap="round"/>
              <path d="M450 230 L474 232 L466 256" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
            </g>
            <g class="ola-c">
              <path d="M356 378 Q408 352 462 314" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="8" stroke-linecap="round"/>
              <path d="M444 308 L468 310 L460 334" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
            </g>
          </g>
        </g>
      </svg>`;
    const rejilla = objeto(capas.heroe, svgRejilla, 560, 560, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.tibio, grosor: 7.5 });
    const ondasFrente = crearParticulas(capas.frente, 16, 'cuadro', {
      colores: [PALETA_REFRI.caliente, PALETA_REFRI.tibio, PALETA_REFRI.tecnico],
    });

    return {
      capas,
      cocina,
      rejilla,
      haloRejilla: rejilla.el.querySelector('.halo-rejilla'),
      flujoCaliente: rejilla.el.querySelector('.flujo-caliente'),
      flujoPulsos: rejilla.el.querySelector('.flujo-pulsos'),
      cotaSubida: rejilla.el.querySelector('.cota-subida'),
      cotaCuarto: rejilla.el.querySelector('.cota-cuarto'),
      oleadas: rejilla.el.querySelector('.oleadas-calor'),
      olasLista: Array.from(rejilla.el.querySelectorAll('.ola-c')),
      anillo,
      ondasFrente,
    };
  },

  render(o, t, { duracion }) {
    const sfx = ANCLAS.beat_11?.sfx || {};
    const tZigzag = sfx.encaje_pvc?.[0] ?? 1.18;
    const tVapor = sfx.vapor_silbido?.[0] ?? 3.78;
    const tSuelta = sfx.aire_ventilacion?.[0] ?? 5.62;

    const qSube = tramo(t, 0.06, tVapor - 0.15, anticiparSalida);
    const qPaneoDer = tramo(t, tVapor - 0.1, duracion - 0.15, ease.inOut);
    const qSuelta = tramo(t, tSuelta - 0.15, tSuelta + 0.45, llegadaConPeso);
    const qSac =
      tramo(t, tSuelta - 0.02, tSuelta + 0.12, ease.out) *
      (1 - tramo(t, tSuelta + 0.12, tSuelta + 0.45, ease.out));

    // Tilt-up desde base (camY: 598) hacia rejilla (camY: 508) y giro suave hacia aire libre der (camX -> 368)
    const camX = mezcla(322, 344, qSube) + mezcla(0, 24, qPaneoDer);
    const camY = mezcla(598, 508, qSube) + mezcla(0, 12, qPaneoDer);
    const zoom = mezcla(1.16, 1.5, qSube) + mezcla(0, -0.06, qPaneoDer) + respirarSutil(t, 2.2, 0.025);
    const rotDeg = mezcla(-0.4, -1.5, qSube) + mezcla(0, 1.4, qPaneoDer);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 8,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: camX,
      haloY: camY,
      haloCalorOp: lim(0.35 + qSube * 0.72, 0.2, 1.1),
      haloFrioOp: lim(0.25 + qPaneoDer * 0.45, 0.12, 0.7),
    });

    o.rejilla.poner({ x: 356, y: 556, s: 1.0, op: 1 });

    const progTubo = lim(tramo(t, 0.1, tZigzag, ease.out) * 0.28 + tramo(t, tZigzag, tVapor, ease.inOut) * 0.72, 0, 1);
    if (o.flujoCaliente) {
      o.flujoCaliente.setAttribute('stroke-dashoffset', (1950 * (1 - progTubo)).toFixed(1));
    }
    if (o.flujoPulsos) {
      o.flujoPulsos.setAttribute('opacity', lim(progTubo, 0, 0.95).toFixed(2));
      o.flujoPulsos.setAttribute('stroke-dashoffset', (-(t * 145)).toFixed(1));
    }
    if (o.haloRejilla) o.haloRejilla.setAttribute('opacity', lim(progTubo * 0.95, 0, 1).toFixed(2));
    if (o.cotaSubida) o.cotaSubida.setAttribute('opacity', (1 - qPaneoDer * 0.65).toFixed(2));
    if (o.cotaCuarto) {
      o.cotaCuarto.setAttribute('opacity', tramo(t, tVapor - 0.35, tVapor + 0.3, ease.out).toFixed(2));
    }

    const opOlas = Math.max(
      tramo(t, tVapor - 0.1, tVapor + 0.35, ease.out) * 0.45,
      qSuelta
    );
    if (o.oleadas) o.oleadas.setAttribute('opacity', lim(opOlas, 0, 1).toFixed(2));
    o.olasLista.forEach((ol, i) => {
      const f = (t * (0.8 + qSuelta * 0.7) + i * 0.31) % 1;
      ol.setAttribute('transform', `translate(${(f * 24).toFixed(1)} ${(-f * 20).toFixed(1)})`);
      ol.setAttribute('opacity', (1 - Math.pow(f, 2) * 0.65).toFixed(2));
    });

    o.anillo.poner(t, tSuelta, { x: 428, y: 525, r0: 28, r1: 185, dur: 0.48 });
    o.ondasFrente.poner(t, tSuelta - 0.2, {
      origen: { x: 416, y: 540 },
      vel: [115, 250],
      vida: 2.3,
      g: -150,
      semilla: 111,
    });
  },
});
