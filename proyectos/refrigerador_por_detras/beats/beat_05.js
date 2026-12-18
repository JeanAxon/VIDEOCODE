// beat_05 — «EL EVAPORADOR» (Primer plano oblicuo 2.5D de placa evaporadora con aletas -> chorro cian 2.14s -> escarcha + flechas calor 4.98s -> paneo a salida 5.66s)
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

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('EL EVAPORADOR', {
    palabraAcento: 'EVAPORADOR',
    colorAcento: PALETA_REFRI.hielo,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 105,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.hielo,
      colorHalo: PALETA_REFRI.hielo,
      intensidadHalo: 0.85,
      semilla: 105,
    });

    // Placa evaporadora metálica 2.5D oblicua con aletas verticales y serpentín (SIN refri completo)
    const aletasSvg = Array.from({ length: 11 }, (_, i) => {
      const ax = 126 + i * 28;
      return `<rect x="${ax}" y="116" width="8" height="318" rx="3" fill="#313E56" stroke="${PALETA_REFRI.tinta}" stroke-width="2"/>
              <line x1="${ax + 2}" y1="122" x2="${ax + 2}" y2="428" stroke="#62759A" stroke-width="1.5" opacity="0.55"/>`;
    }).join('');

    const trazadoSerpentin =
      'M452 72 H132 C102 72, 102 152, 132 152 H396 C426 152, 426 232, 396 232 H132 C102 232, 102 312, 132 312 H396 C426 312, 426 392, 396 392 H132 C106 392, 106 456, 136 456 H430';

    const svgEvap = `
      <svg viewBox="0 0 560 560" width="560" height="560">
        <defs>
          <pattern id="b05_ht_placa" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.4" fill="#17243D"/>
          </pattern>
          <linearGradient id="b05_placa_grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#4A5975"/>
            <stop offset="55%" stop-color="#2F3B52"/>
            <stop offset="100%" stop-color="#1E2636"/>
          </linearGradient>
          <radialGradient id="b05_escarcha_glow" cx="50%" cy="50%" r="52%">
            <stop offset="0%" stop-color="${PALETA_REFRI.hielo}" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.frio}" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Sombra oblicua -->
        <ellipse cx="288" cy="500" rx="205" ry="22" fill="#05070B" opacity="0.8"/>

        <!-- Bloque oblicuo 2.5D del evaporador -->
        <g transform="skewY(-5) translate(0 28)">
          <!-- Flanco lateral 3/4 de la placa -->
          <polygon points="444,96 484,116 484,462 444,442" fill="#1C2333" stroke="${PALETA_REFRI.tinta}" stroke-width="5" stroke-linejoin="round"/>
          <!-- Placa base frontal -->
          <rect x="92" y="96" width="352" height="346" rx="18" fill="url(#b05_placa_grad)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
          <rect x="92" y="96" width="352" height="346" rx="18" fill="url(#b05_ht_placa)" opacity="0.55"/>

          <!-- Resplandor helado al encender el evaporador -->
          <ellipse class="halo-escarcha" cx="268" cy="268" rx="190" ry="180" fill="url(#b05_escarcha_glow)" opacity="0"/>

          <!-- Aletas disipadoras metálicas -->
          ${aletasSvg}

          <!-- Soportes laterales -->
          <rect x="98" y="106" width="16" height="326" rx="5" fill="#5A6B8C" stroke="${PALETA_REFRI.tinta}" stroke-width="3"/>
          <rect x="422" y="106" width="16" height="326" rx="5" fill="#5A6B8C" stroke="${PALETA_REFRI.tinta}" stroke-width="3"/>

          <!-- Carcasa exterior del tubo serpentín (empalma con entrada sup-der del beat 04) -->
          <path d="${trazadoSerpentin}" fill="none" stroke="${PALETA_REFRI.tinta}" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${trazadoSerpentin}" fill="none" stroke="#263147" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>

          <!-- Chorro cian helado recorriendo los canales -->
          <path class="flujo-helado" d="${trazadoSerpentin}"
            fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"
            stroke-dasharray="1850" stroke-dashoffset="1850"/>
          <path class="flujo-centro" d="${trazadoSerpentin}"
            fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"
            stroke-dasharray="28 32" opacity="0"/>

          <!-- Boca superior de entrada (match cut con tubo de beat 04) -->
          <ellipse cx="454" cy="72" rx="16" ry="22" fill="#465470" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
          <ellipse cx="454" cy="72" rx="9" ry="14" fill="${PALETA_REFRI.hielo}"/>

          <!-- Cristales de escarcha encendidos en 4.98s -->
          <g class="escarcha-cristales" opacity="0" stroke="${PALETA_REFRI.marfil}" stroke-width="3.2" stroke-linecap="round">
            <path d="M168 152 m-14 0 h28 m-14 -14 v28 m-10 -20 l20 20 m-20 0 l20 -20"/>
            <path d="M342 232 m-16 0 h32 m-16 -16 v32 m-11 -22 l22 22 m-22 0 l22 -22"/>
            <path d="M210 312 m-14 0 h28 m-14 -14 v28 m-10 -20 l20 20 m-20 0 l20 -20"/>
            <path d="M358 392 m-13 0 h26 m-13 -13 v26"/>
          </g>
        </g>

        <!-- Flechas naranjas de calor llegando desde la izquierda y siendo absorbidas -->
        <g class="flechas-calor-int" opacity="0">
          <g class="fc-item">
            <path d="M12 186 H96 M82 172 L100 186 L82 200" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <g class="fc-item">
            <path d="M4 268 H108 M92 252 L112 268 L92 284" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <g class="fc-item">
            <path d="M16 352 H96 M82 338 L100 352 L82 366" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </g>
      </svg>`;
    const evaporador = objeto(capas.heroe, svgEvap, 560, 560, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.hielo, grosor: 7 });
    const particulasFrente = crearParticulas(capas.frente, 16, 'cuadro', {
      colores: [PALETA_REFRI.hielo, PALETA_REFRI.marfil, PALETA_REFRI.tibio],
    });

    return {
      capas,
      cocina,
      evaporador,
      flujoHelado: evaporador.el.querySelector('.flujo-helado'),
      flujoCentro: evaporador.el.querySelector('.flujo-centro'),
      haloEscarcha: evaporador.el.querySelector('.halo-escarcha'),
      cristales: evaporador.el.querySelector('.escarcha-cristales'),
      flechasGrupo: evaporador.el.querySelector('.flechas-calor-int'),
      flechasLista: Array.from(evaporador.el.querySelectorAll('.fc-item')),
      anillo,
      particulasFrente,
    };
  },

  render(o, t, { duracion }) {
    const sfx = ANCLAS.beat_05?.sfx || {};
    const tChorro = sfx.agua_chorro?.[0] ?? 2.14;
    const tEncaje = sfx.encaje_pvc?.[0] ?? 4.98;
    const tSalida = sfx.succion_boveda?.[0] ?? 5.66;

    // 0.04-2.14: Plano cercano arriba-der (zoom 1.25) enfocando boca de entrada
    // 2.14-4.98: Push-in a zoom 1.62 siguiendo chorro azul recorrer las aletas -> escarcha en 4.98s
    // 5.66-7.47: Paneo descendente (zoom 1.80, rot -1.8°) siguiendo el flujo hacia salida inferior
    const qEntra = tramo(t, 0.04, tChorro, ease.out);
    const qChorro = tramo(t, tChorro - 0.15, tEncaje - 0.25, ease.inOut);
    const qEscarcha = tramo(t, tEncaje - 0.1, tEncaje + 0.35, llegadaConPeso);
    const qPaneo = tramo(t, tSalida - 0.25, duracion - 0.15, anticiparSalida);
    const qSac =
      tramo(t, tEncaje - 0.02, tEncaje + 0.1, ease.out) *
      (1 - tramo(t, tEncaje + 0.1, tEncaje + 0.4, ease.out));

    const camX = mezcla(396, 304, qChorro) + mezcla(0, 12, qPaneo);
    const camY = mezcla(435, 520, qChorro) + mezcla(0, 56, qPaneo);
    const zoom =
      mezcla(1.22, 1.52, qChorro) +
      mezcla(0, 0.14, qPaneo) +
      respirarSutil(t, 2.4, 0.024);
    const rotDeg = mezcla(-0.6, -1.8, qChorro) + mezcla(0, 1.0, qPaneo);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 7.5,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: camX,
      haloY: camY,
      haloFrioOp: lim(0.75 + qEscarcha * 0.45, 0.2, 1.2),
      haloCalorOp: lim(qEscarcha * 0.4, 0, 0.5),
    });

    o.evaporador.poner({
      x: 374,
      y: 576,
      s: mezcla(0.95, 1.0, qEntra),
      op: 1,
    });

    // Chorro helado llenando el serpentín
    const progLleno = lim(tramo(t, 0.2, tChorro - 0.1, ease.out) * 0.22 + qChorro * 0.78, 0, 1);
    if (o.flujoHelado) {
      o.flujoHelado.setAttribute('stroke-dashoffset', (1850 * (1 - progLleno)).toFixed(1));
    }
    if (o.flujoCentro) {
      o.flujoCentro.setAttribute('opacity', lim(qChorro * 0.92, 0, 0.95).toFixed(2));
      o.flujoCentro.setAttribute('stroke-dashoffset', (-(t * 140)).toFixed(1));
    }
    if (o.haloEscarcha) o.haloEscarcha.setAttribute('opacity', qEscarcha.toFixed(2));
    if (o.cristales) o.cristales.setAttribute('opacity', (qEscarcha * (0.78 + 0.22 * Math.sin(t * 6))).toFixed(2));

    // Flechas naranjas de calor succionadas hacia el evaporador desde el borde izquierdo
    const opFlechas = tramo(t, tEncaje - 0.65, tEncaje + 0.2, ease.out);
    if (o.flechasGrupo) o.flechasGrupo.setAttribute('opacity', opFlechas.toFixed(2));
    o.flechasLista.forEach((fEl, i) => {
      const f = (t * 1.15 + i * 0.28) % 1;
      const dx = mezcla(-14, 34, f);
      fEl.setAttribute('transform', `translate(${dx.toFixed(1)} 0)`);
      fEl.setAttribute('opacity', (1 - Math.pow(f, 2.2) * 0.6).toFixed(2));
    });

    o.anillo.poner(t, tEncaje, { x: 350, y: 550, r0: 30, r1: 190, dur: 0.48 });
    o.particulasFrente.poner(t, tEncaje - 0.1, {
      origen: { x: 345, y: 595 },
      vel: [100, 220],
      vida: 2.35,
      g: -70,
      semilla: 505,
    });
  },
});
