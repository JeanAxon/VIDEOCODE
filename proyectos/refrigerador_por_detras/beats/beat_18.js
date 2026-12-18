// beat_18 — «LIMPIA EL POLVO» (Primer plano espalda sólida cubierta de polvo gris 1.56s -> cepillo diagonal barre fila por fila 3.32s -> brillo limpio 5.36/6.32s)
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

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('LIMPIA EL POLVO', {
    palabraAcento: 'POLVO',
    colorAcento: PALETA_REFRI.polvo,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 118,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.okVerde,
      colorHalo: PALETA_REFRI.caliente,
      intensidadHalo: 0.72,
      semilla: 118,
    });

    // Serpentín trasero visto de frente cercano (sin cuerpo completo ni pared lateral)
    let trazado = 'M116 98 H388 C412 98, 412 146, 388 146 H116 C92 146, 92 194, 116 194 H388 C412 194, 412 242, 388 242 H116 C92 242, 92 290, 116 290 H388 C412 290, 412 338, 388 338 H116';

    const motasPolvoSvg = Array.from({ length: 24 }, (_, i) => {
      const px = 98 + ((i * 53) % 304);
      const py = 86 + ((i * 37) % 270);
      const r = 10 + (i % 4) * 6;
      return `<circle cx="${px}" cy="${py}" r="${r}" fill="#6F7482" stroke="#2D313C" stroke-width="2" opacity="0.88"/>`;
    }).join('');

    const svgEspaldaPolvo = `
      <svg viewBox="0 0 500 460" width="500" height="460">
        <defs>
          <pattern id="b18_ht_chasis" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="1.5" fill="#181C26"/>
          </pattern>
          <clipPath id="b18_clip_sucio">
            <rect class="ventana-sucia" x="50" y="64" width="400" height="320"/>
          </clipPath>
          <radialGradient id="b18_asfixia" cx="50%" cy="50%" r="52%">
            <stop offset="0%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Chasis metálico trasero cercano -->
        <rect x="44" y="40" width="412" height="380" rx="22" fill="#232937" stroke="${PALETA_REFRI.tinta}" stroke-width="6"/>
        <rect x="44" y="40" width="412" height="380" rx="22" fill="url(#b18_ht_chasis)" opacity="0.58"/>
        <rect x="160" y="60" width="8" height="330" rx="3" fill="#465068"/>
        <rect x="334" y="60" width="8" height="330" rx="3" fill="#465068"/>

        <!-- Calor asfixiado bajo polvo (se libera limpio al barrer) -->
        <ellipse class="halo-asfixia" cx="250" cy="222" rx="170" ry="140" fill="url(#b18_asfixia)" opacity="0.5"/>

        <!-- Rejilla limpia reluciente -->
        <path d="${trazado}" fill="none" stroke="${PALETA_REFRI.tinta}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="tubo-limpio" d="${trazado}" fill="none" stroke="#181D29" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="tubo-brillo" d="${trazado}" fill="none" stroke="${PALETA_REFRI.okVerde}" stroke-width="5" stroke-dasharray="22 26" stroke-linecap="round" opacity="0"/>

        <!-- Manto espeso de polvo/pelusa gris que va siendo barrido de arriba a abajo -->
        <g class="capa-polvo" clip-path="url(#b18_clip_sucio)" opacity="0.85">
          <rect x="64" y="74" width="372" height="296" rx="18" fill="#545863" opacity="0.55"/>
          ${motasPolvoSvg}
        </g>

        <!-- Destellos de brillo cristalino tras limpieza (6.32s) -->
        <g class="destellos-limpios" opacity="0" stroke="${PALETA_REFRI.marfil}" stroke-width="4" stroke-linecap="round">
          <path d="M132 108 v-24 m-12 12 h24"/>
          <path d="M358 194 v-26 m-13 13 h26"/>
          <path d="M196 290 v-24 m-12 12 h24"/>
        </g>
      </svg>`;
    const espalda = objeto(capas.heroe, svgEspaldaPolvo, 500, 460, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    // Gran cepillo/brocha editorial en diagonal barriendo la rejilla
    const svgCepillo = `
      <svg viewBox="0 0 240 200" width="240" height="200">
        <g transform="rotate(-24 120 100)">
          <!-- Mango de madera/goma -->
          <rect x="92" y="12" width="38" height="78" rx="14" fill="${PALETA_REFRI.cobre}" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
          <!-- Cuerpo del cepillo -->
          <rect x="34" y="76" width="172" height="36" rx="12" fill="${PALETA_REFRI.marfilSombra}" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
          <!-- Cerdas gruesas -->
          <path d="M40 112 H200 L212 162 H28 Z" fill="${PALETA_REFRI.tecnico}" stroke="${PALETA_REFRI.tinta}" stroke-width="5" stroke-linejoin="round"/>
          <g stroke="${PALETA_REFRI.tinta}" stroke-width="3" opacity="0.55">
            <line x1="68" y1="114" x2="62" y2="160"/>
            <line x1="102" y1="114" x2="98" y2="160"/>
            <line x1="138" y1="114" x2="142" y2="160"/>
            <line x1="172" y1="114" x2="178" y2="160"/>
          </g>
        </g>
      </svg>`;
    const cepillo = objeto(capas.heroe, svgCepillo, 240, 200, { sombra: 12, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.okVerde, grosor: 7.5 });
    const pelusasFrente = crearParticulas(capas.frente, 16, 'circulo', {
      colores: [PALETA_REFRI.polvo, PALETA_REFRI.marfilSombra, PALETA_REFRI.okVerde],
    });

    return {
      capas,
      cocina,
      espalda,
      ventanaSucia: espalda.el.querySelector('.ventana-sucia'),
      capaPolvo: espalda.el.querySelector('.capa-polvo'),
      haloAsfixia: espalda.el.querySelector('.halo-asfixia'),
      tuboBrillo: espalda.el.querySelector('.tubo-brillo'),
      destellos: espalda.el.querySelector('.destellos-limpios'),
      cepillo,
      anillo,
      pelusasFrente,
    };
  },

  render(o, t, { duracion }) {
    const sfx = ANCLAS.beat_18?.sfx || {};
    const tPolvo = sfx.babilonia_viento_arena?.[0] ?? 1.56;
    const tBarre = sfx.escoba_barrido?.[0] ?? 3.32;
    const tSuccion = sfx.succion_boveda?.[0] ?? 4.02;
    const tLimpio = sfx['banco_cc0/ui_activar_01']?.[0] ?? 5.36;
    const tBrillo = sfx['banco_cc0/brillo_cristal_01']?.[0] ?? 6.32;

    const qPolvo = tramo(t, tPolvo - 0.4, tPolvo + 0.4, ease.out);
    const qBarrido = tramo(t, tBarre - 0.15, tLimpio - 0.1, anticiparSalida);
    const qLimpio = tramo(t, tLimpio - 0.2, tBrillo + 0.25, ease.out);
    const qPush = tramo(t, 0.3, tLimpio, ease.inOut);

    const zoom = mezcla(1.18, 1.54, qPush) - mezcla(0, 0.08, qLimpio) + respirarSutil(t, 2.3, 0.025);
    const camX = 360 + Math.sin(qBarrido * Math.PI * 3) * 10 * (1 - qLimpio);
    const camY = mezcla(556, 540, qPush);
    const rotDeg = mezcla(0.4, -1.4, qPush);

    aplicarCamaraEditorial(o.capas, { x: camX, y: camY, zoom, rotDeg, t });

    o.cocina.actualizar(t, {
      haloX: 360,
      haloY: 540,
      haloCalorOp: lim(0.65 * (1 - qLimpio * 0.7), 0.15, 0.8),
      haloFrioOp: lim(0.15 + qLimpio * 0.75, 0.1, 0.95),
    });

    o.espalda.poner({ x: 360, y: 556, s: 1.0, op: 1 });
    if (o.capaPolvo) {
      o.capaPolvo.setAttribute('opacity', lim(0.4 + qPolvo * 0.56, 0.35, 0.96).toFixed(2));
    }
    // Ventana sucia va encogiéndose de arriba hacia abajo conforme barre el cepillo
    if (o.ventanaSucia) {
      const yCorte = mezcla(64, 388, qBarrido);
      const hRest = Math.max(0, 388 - yCorte);
      o.ventanaSucia.setAttribute('y', yCorte.toFixed(1));
      o.ventanaSucia.setAttribute('height', hRest.toFixed(1));
    }
    if (o.haloAsfixia) {
      o.haloAsfixia.setAttribute('opacity', lim(0.55 * (1 - qLimpio), 0.05, 0.65).toFixed(2));
    }
    if (o.tuboBrillo) {
      o.tuboBrillo.setAttribute('opacity', qLimpio.toFixed(2));
      o.tuboBrillo.setAttribute('stroke-dashoffset', (-(t * 120)).toFixed(1));
    }
    if (o.destellos) {
      const sDes = 0.85 + Math.abs(Math.sin(t * 6)) * 0.28;
      o.destellos.setAttribute('opacity', (tramo(t, tLimpio, tBrillo + 0.1, ease.out) * (0.7 + 0.3 * Math.sin(t * 7))).toFixed(2));
      o.destellos.setAttribute('transform', `translate(250 190) scale(${sDes.toFixed(3)}) translate(-250 -190)`);
    }

    // Cepillo barre en zigzag sobre la rejilla y sale limpio al terminar
    const opCep =
      tramo(t, tBarre - 0.3, tBarre + 0.08, ease.out) *
      (1 - tramo(t, tLimpio - 0.25, tLimpio + 0.18, ease.inOut));
    const xCep = 360 + Math.sin(qBarrido * Math.PI * 5) * 115;
    const yCep = mezcla(410, 675, qBarrido);
    o.cepillo.poner({
      x: xCep,
      y: yCep,
      r: Math.cos(qBarrido * Math.PI * 5) * 12,
      s: 1.0,
      op: opCep,
    });

    o.anillo.poner(t, tLimpio, { x: 360, y: 556, r0: 28, r1: 195, dur: 0.48 });
    o.pelusasFrente.poner(t, tSuccion - 0.3, {
      origen: { x: 360, y: 560 },
      vel: [110, 250],
      vida: 2.55,
      g: 130,
      semilla: 118,
    });
  },
});
