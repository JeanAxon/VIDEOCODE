// beat_14 — «EL TUBO CAPILAR» (Contraste extremo de diámetro + espiral de cobre 1.72s -> caída barra presión 5.30s -> desplome + fx.flash 5.90s -> chorro baja presión 6.52s)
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

export const beat14 = componerBeatPapel2D({
  numero: 14,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('EL TUBO CAPILAR', {
    palabraAcento: 'CAPILAR',
    colorAcento: PALETA_REFRI.cobre,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 114,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.cobre,
      colorHalo: PALETA_REFRI.tibio,
      intensidadHalo: 0.75,
      semilla: 114,
    });

    // Espiral finísima helicoidal de cobre (5 vueltas apretadas) frenando desde tubo grueso
    let trazadoEspiral = 'M256 368 C256 346, 206 344, 206 328';
    for (let i = 0; i < 5; i++) {
      const y0 = 328 - i * 38;
      trazadoEspiral += ` C206 ${y0 - 12}, 306 ${y0 - 8}, 306 ${y0 - 20} C306 ${y0 - 32}, 206 ${y0 - 28}, 206 ${y0 - 38}`;
    }
    trazadoEspiral += ' C206 122, 248 112, 248 64';

    const particulasCapilar = Array.from({ length: 12 }, (_, i) => {
      return `<circle class="part-cap" cx="256" cy="${(100 + i * 24).toFixed(0)}" r="5" fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.tinta}" stroke-width="2"/>`;
    }).join('');

    const svgCapilar = `
      <svg viewBox="0 0 540 540" width="540" height="540">
        <defs>
          <linearGradient id="b14_tubo_gr" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#606E8C"/>
            <stop offset="55%" stop-color="#39445B"/>
            <stop offset="100%" stop-color="#202736"/>
          </linearGradient>
          <linearGradient id="b14_barra_pres" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${PALETA_REFRI.caliente}"/>
            <stop offset="50%" stop-color="${PALETA_REFRI.tibio}"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.hielo}"/>
          </linearGradient>
        </defs>

        <!-- Tubería gruesa inferior entrando por la derecha con líquido a alta presión -->
        <path d="M448 424 H284 C264 424, 256 410, 256 388 V364"
          fill="none" stroke="${PALETA_REFRI.tinta}" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M448 424 H284 C264 424, 256 410, 256 388 V364"
          fill="none" stroke="url(#b14_tubo_gr)" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M442 424 H284 C266 424, 256 412, 256 392 V368"
          fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>

        <!-- Reductor cónico de latón donde se estrangula el diámetro -->
        <polygon points="222,380 290,380 272,346 240,346" fill="${PALETA_REFRI.cobre}" stroke="${PALETA_REFRI.tinta}" stroke-width="5" stroke-linejoin="round"/>

        <!-- Espiral del tubo capilar de cobre finísimo -->
        <path d="${trazadoEspiral}" fill="none" stroke="${PALETA_REFRI.tinta}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${trazadoEspiral}" fill="none" stroke="${PALETA_REFRI.cobre}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="flujo-capilar" d="${trazadoEspiral}"
          fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="4" stroke-dasharray="14 22" stroke-linecap="round" opacity="0.82"/>

        <!-- Chorro fino saliendo arriba a baja presión en 6.52s -->
        <g class="chorro-baja" opacity="0">
          <path d="M248 64 L248 22" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="8" stroke-linecap="round"/>
          <path d="M234 40 L248 18 L262 40" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>

        <!-- Partículas en fila india dentro del capilar -->
        <g class="fila-particulas">${particulasCapilar}</g>

        <!-- Indicador integrado vertical de presión (columna + gran flecha de desplome) -->
        <g>
          <rect x="382" y="132" width="44" height="222" rx="14" fill="#141A29" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
          <rect x="392" y="144" width="24" height="198" rx="8" fill="#0B0F1A"/>
          <rect class="col-presion" x="392" y="150" width="24" height="192" rx="8" fill="url(#b14_barra_pres)"/>
          <!-- Flecha gigante descendente animada en el desplome (5.90s) -->
          <g class="flecha-desplome" opacity="0">
            <path d="M448 156 V294 M430 274 L448 302 L466 274" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </g>
      </svg>`;
    const capilar = objeto(capas.heroe, svgCapilar, 540, 540, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.hielo, grosor: 8 });
    const chispasFrente = crearParticulas(capas.frente, 16, 'chispa', {
      colores: [PALETA_REFRI.cobre, PALETA_REFRI.hielo, PALETA_REFRI.tibio],
    });

    return {
      capas,
      cocina,
      capilar,
      flujo: capilar.el.querySelector('.flujo-capilar'),
      partEls: Array.from(capilar.el.querySelectorAll('.part-cap')),
      colPresion: capilar.el.querySelector('.col-presion'),
      flechaDesplome: capilar.el.querySelector('.flecha-desplome'),
      chorroBaja: capilar.el.querySelector('.chorro-baja'),
      anillo,
      chispasFrente,
      fx: null,
    };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const sfx = ANCLAS.beat_14?.sfx || {};
    const tApriete = sfx.apriete_tuerca?.[0] ?? 1.72;
    const tSolari = sfx.solari_flip?.[0] ?? 5.3;
    const tDesploma = Math.min(duracion * 0.85, sfx.disco_drop?.[0] ?? 5.9);
    const tSuccion = sfx.succion_vacio?.[0] ?? 6.52;
    const pDesploma = lim(tDesploma / Math.max(0.1, duracion));

    const qZoom = tramo(t, tApriete - 0.35, tSolari - 0.25, anticiparSalida);
    const qCaeIni = tramo(t, tSolari - 0.15, tDesploma, ease.in);
    const qDesploma = tramo(t, tDesploma - 0.06, tDesploma + 0.38, llegadaConPeso);
    const qSuccion = tramo(t, tSuccion - 0.2, duracion - 0.12, ease.out);
    const qSac =
      tramo(t, tDesploma - 0.02, tDesploma + 0.12, ease.out) *
      (1 - tramo(t, tDesploma + 0.12, tDesploma + 0.45, ease.out));

    // Zoom extremo 1.18x -> 1.88x centrado sobre espiral y columna de presión (375, 534)
    const camX = mezcla(356, 376, qZoom);
    const camY = mezcla(580, 526, qZoom) + mezcla(0, -28, qSuccion);
    const zoom = mezcla(1.18, 1.88, qZoom) + respirarSutil(t, 2.1, 0.025);
    const rotDeg = mezcla(0.4, -1.8, qZoom);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 11.5,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: camX,
      haloY: camY,
      haloCalorOp: lim(0.72 * (1 - qDesploma * 0.75), 0.15, 0.9),
      haloFrioOp: lim(0.18 + qDesploma * 0.85, 0.12, 1.1),
    });

    o.capilar.poner({ x: 356, y: 540, s: 1.0, op: 1 });

    if (o.flujo) {
      o.flujo.setAttribute('stroke-dashoffset', (-(t * 145)).toFixed(1));
      o.flujo.setAttribute('stroke', qDesploma > 0.35 ? PALETA_REFRI.hielo : PALETA_REFRI.marfil);
    }

    // Partículas en fila india recorriendo los giros hacia arriba
    o.partEls.forEach((p, i) => {
      const f = (t * 0.58 + i / 12) % 1;
      const py = mezcla(338, 134, f);
      const px = 256 + Math.sin(f * Math.PI * 10) * 44;
      p.setAttribute('cx', px.toFixed(1));
      p.setAttribute('cy', py.toFixed(1));
      p.setAttribute('fill', py < 190 || qDesploma > 0.5 ? PALETA_REFRI.hielo : PALETA_REFRI.tibio);
    });

    // Barra de presión cae en seco en 5.90s
    const pctPresion = lim(1 - qCaeIni * 0.25 - qDesploma * 0.65, 0.1, 1);
    const hPres = 192 * pctPresion;
    if (o.colPresion) {
      o.colPresion.setAttribute('y', (342 - hPres).toFixed(1));
      o.colPresion.setAttribute('height', hPres.toFixed(1));
    }
    if (o.flechaDesplome) {
      const fOp = tramo(t, tSolari - 0.1, tDesploma + 0.35, ease.out);
      const dyF = Math.sin(t * 10) * 6 + qDesploma * 16;
      o.flechaDesplome.setAttribute('opacity', fOp.toFixed(2));
      o.flechaDesplome.setAttribute('transform', `translate(0 ${dyF.toFixed(1)})`);
    }
    if (o.chorroBaja) {
      o.chorroBaja.setAttribute('opacity', qSuccion.toFixed(2));
      o.chorroBaja.setAttribute('transform', `translate(0 ${(-Math.abs(Math.sin(t * 9)) * 8).toFixed(1)})`);
    }

    o.anillo.poner(t, tDesploma, { x: 422, y: 556, r0: 26, r1: 185, dur: 0.48 });
    o.chispasFrente.poner(t, tDesploma, {
      origen: { x: 356, y: 526 },
      vel: [130, 275],
      vida: 1.5,
      g: -130,
      semilla: 114,
    });

    fx.ocultarTodo();
    fx.vigneta(0.14);
    if (tDesploma <= duracion * 0.85) {
      fx.flash(progreso, { inicio: Math.max(0, pDesploma - 0.01), duracion: 0.08, intensidad: 0.3, color: PALETA_REFRI.hielo });
    }
  },
});
