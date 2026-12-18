// beat_19 — «SIN OLLAS CALIENTES» (Interior puerta abierta -> olla humeante 0.86s -> vibración sobrecarga 4.44s -> bloque de hielo taponando ductos + fx.lineasImpacto 6.12s)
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

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('SIN OLLAS CALIENTES', {
    palabraAcento: 'CALIENTES',
    colorAcento: PALETA_REFRI.caliente,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 119,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.hielo,
      colorHalo: PALETA_REFRI.hielo,
      intensidadHalo: 0.78,
      semilla: 119,
    });

    // Compartimento interior con ductos superiores de aire frío + puerta lateral abierta
    const svgCabina = `
      <svg viewBox="0 0 540 620" width="540" height="620">
        <defs>
          <linearGradient id="b19_cav" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#172A50"/>
            <stop offset="100%" stop-color="#0E172E"/>
          </linearGradient>
        </defs>
        <!-- Carcasa interior -->
        <rect x="64" y="42" width="388" height="536" rx="22" fill="#232B3D" stroke="${PALETA_REFRI.tinta}" stroke-width="6"/>
        <rect x="90" y="68" width="336" height="484" rx="16" fill="url(#b19_cav)" stroke="#334B7A" stroke-width="4"/>

        <!-- Ductos superiores del evaporador que quedarán bloqueados por hielo -->
        <g>
          <rect x="114" y="88" width="288" height="106" rx="12" fill="#0F1C3A" stroke="${PALETA_REFRI.hielo}" stroke-width="3.5"/>
          <line x1="138" y1="118" x2="378" y2="118" stroke="#1E3A6E" stroke-width="12" stroke-linecap="round"/>
          <line x1="138" y1="146" x2="378" y2="146" stroke="#1E3A6E" stroke-width="12" stroke-linecap="round"/>
          <line x1="138" y1="174" x2="378" y2="174" stroke="#1E3A6E" stroke-width="12" stroke-linecap="round"/>
          <!-- Bloque dentado de hielo obstruyendo ductos en 6.12s -->
          <g class="bloque-hielo" opacity="0">
            <path d="M108 88 H408 V186 L372 204 L334 184 L288 212 L242 186 L196 208 L152 184 L108 196 Z"
              fill="${PALETA_REFRI.hielo}" stroke="${PALETA_REFRI.tinta}" stroke-width="5" stroke-linejoin="round" opacity="0.92"/>
            <path d="M126 106 L176 156 M246 104 L284 168 M332 108 L382 152" stroke="${PALETA_REFRI.marfil}" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M226 116 L286 176 M286 116 L226 176" stroke="${PALETA_REFRI.caliente}" stroke-width="10" stroke-linecap="round"/>
          </g>
        </g>

        <!-- Parrilla intermedia + inferior -->
        <rect x="106" y="256" width="304" height="10" rx="5" fill="${PALETA_REFRI.hielo}" opacity="0.55"/>
        <rect x="106" y="458" width="304" height="12" rx="5" fill="${PALETA_REFRI.hielo}" opacity="0.72"/>

        <!-- Puerta entreabierta a la derecha dando profundidad 2.5D -->
        <polygon points="432,46 514,18 514,598 432,574" fill="#323C52" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
      </svg>`;
    const cabina = objeto(capas.heroe, svgCabina, 540, 620, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    // Olla metálica caliente grande con vapor denso ascendente
    const svgOlla = `
      <svg viewBox="0 0 280 280" width="280" height="280">
        <defs>
          <linearGradient id="b19_acero_olla" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#8B96AD"/>
            <stop offset="50%" stop-color="#5B657B"/>
            <stop offset="100%" stop-color="#353D4D"/>
          </linearGradient>
        </defs>
        <!-- Columnas densas de vapor subiendo hacia los ductos -->
        <g class="vapor-olla">
          <path class="v-col" d="M96 142 Q76 92 104 38" fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="9" stroke-linecap="round" opacity="0.65"/>
          <path class="v-col" d="M140 138 Q122 80 148 16" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="10" stroke-linecap="round" opacity="0.72"/>
          <path class="v-col" d="M184 142 Q204 92 178 38" fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="9" stroke-linecap="round" opacity="0.65"/>
        </g>
        <!-- Asas y cuerpo de olla -->
        <rect x="44" y="168" width="24" height="16" rx="6" fill="#2A3244" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
        <rect x="212" y="168" width="24" height="16" rx="6" fill="#2A3244" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
        <path d="M62 156 H218 L212 246 C212 256, 200 262, 186 262 H94 C80 262, 68 256, 68 246 Z"
          fill="url(#b19_acero_olla)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
        <ellipse cx="140" cy="156" rx="78" ry="16" fill="${PALETA_REFRI.caliente}" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
        <!-- Tapa ladeada soltando vapor -->
        <path d="M68 148 Q140 120 214 142" fill="none" stroke="#8591AA" stroke-width="12" stroke-linecap="round"/>
        <circle cx="140" cy="128" r="10" fill="${PALETA_REFRI.tinta}"/>
      </svg>`;
    const olla = objeto(capas.heroe, svgOlla, 280, 280, { sombra: 10, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.hielo, grosor: 8 });
    const cristalesFrente = crearParticulas(capas.frente, 16, 'cuadro', {
      colores: [PALETA_REFRI.hielo, PALETA_REFRI.marfil, PALETA_REFRI.caliente],
    });

    return {
      capas,
      cocina,
      cabina,
      bloqueHielo: cabina.el.querySelector('.bloque-hielo'),
      olla,
      vaporCols: Array.from(olla.el.querySelectorAll('.v-col')),
      anillo,
      cristalesFrente,
      fx: null,
    };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const sfx = ANCLAS.beat_19?.sfx || {};
    const tOlla = sfx.clank_metal?.[0] ?? 0.86;
    const tVibra = sfx.telefono_vibra?.[0] ?? 4.44;
    const tHielo = Math.min(duracion * 0.85, sfx.hielo_crujir?.[0] ?? 6.12);
    const pHielo = lim(tHielo / Math.max(0.1, duracion));

    const qOlla = tramo(t, 0.25, tOlla + 0.15, llegadaConPeso);
    const qPaneoSup = tramo(t, tVibra - 0.15, tHielo - 0.08, anticiparSalida);
    const qHielo = tramo(t, tHielo - 0.06, tHielo + 0.34, llegadaConPeso);
    const qSacOlla =
      tramo(t, tOlla - 0.02, tOlla + 0.1, ease.out) *
      (1 - tramo(t, tOlla + 0.1, tOlla + 0.35, ease.out));
    const qSacHielo =
      tramo(t, tHielo - 0.02, tHielo + 0.12, ease.out) *
      (1 - tramo(t, tHielo + 0.12, tHielo + 0.45, ease.out));

    // De vista interior media (camY: 600, zoom: 1.16) sube a ductos congelados arriba (camY: 458, zoom: 1.66)
    const camX = mezcla(360, 344, qPaneoSup);
    const camY = mezcla(596, 444, qPaneoSup);
    const zoom = mezcla(1.16, 1.66, qPaneoSup) + respirarSutil(t, 2.1, 0.024);
    const rotDeg = mezcla(-0.5, 1.2, qPaneoSup);
    const vibForzado = t > tVibra && qHielo < 0.7 ? Math.abs(Math.sin(t * 32)) * 2.5 : 0;

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSacOlla * 6 + qSacHielo * 11 + vibForzado,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: 360,
      haloY: camY,
      haloFrioOp: lim(0.55 + qHielo * 0.45, 0.2, 1.1),
      haloCalorOp: lim(0.6 * (1 - qHielo * 0.65), 0.1, 0.75),
    });

    o.cabina.poner({ x: 360, y: 556, s: 1.0, op: 1 });
    o.olla.poner({
      x: mezcla(580, 342, qOlla),
      y: mezcla(620, 624, qOlla),
      s: 1.0,
      op: tramo(t, 0.18, 0.42, ease.out) * (1 - qPaneoSup * 0.45),
    });
    o.vaporCols.forEach((vc, i) => {
      const f = (t * 0.9 + i * 0.3) % 1;
      vc.setAttribute('transform', `translate(0 ${(-f * 36).toFixed(1)}) scale(1 ${(1 + qPaneoSup * 0.5).toFixed(2)})`);
      vc.setAttribute('opacity', ((1 - f * 0.45) * 0.85 * (1 - qHielo * 0.7)).toFixed(2));
    });

    if (o.bloqueHielo) {
      const sIce = mezcla(0.84, 1.0, qHielo);
      o.bloqueHielo.setAttribute('opacity', qHielo.toFixed(2));
      o.bloqueHielo.setAttribute('transform', `translate(258 140) scale(${sIce.toFixed(3)}) translate(-258 -140)`);
    }

    o.anillo.poner(t, tHielo, { x: 344, y: 400, r0: 28, r1: 190, dur: 0.48 });
    o.cristalesFrente.poner(t, tHielo - 0.05, {
      origen: { x: 344, y: 400 },
      vel: [130, 275],
      vida: 1.9,
      g: 120,
      semilla: 119,
    });

    fx.ocultarTodo();
    fx.vigneta(0.14);
    if (tHielo <= duracion * 0.85) {
      fx.lineasImpacto(progreso, {
        inicio: Math.max(0, pHielo - 0.01),
        duracion: 0.14,
        color: PALETA_REFRI.hielo,
      });
    }
  },
});
