// beat_03 — «CALOR ATRAPADO» (Interior directo en primer plano 1.28x + puerta aislante cerrando -> Rayos X al plato 1.85x + rebote 3.06s -> paneo vertical 2.15x a boca evaporador)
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

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('CALOR ATRAPADO', {
    palabraAcento: 'ATRAPADO',
    colorAcento: PALETA_REFRI.caliente,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 103,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.tibio,
      colorHalo: PALETA_REFRI.hielo,
      intensidadHalo: 0.72,
      semilla: 103,
    });

    // Cámara interior en primer plano con paredes aislantes gruesas y conducto superior al evaporador (SIN refri exterior gris)
    const svgCamara = `
      <svg viewBox="0 0 540 780" width="540" height="780">
        <defs>
          <pattern id="b03_ht_ais" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="1.7" fill="#2A334A"/>
          </pattern>
          <linearGradient id="b03_cavidad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#17284A"/>
            <stop offset="50%" stop-color="#121E38"/>
            <stop offset="100%" stop-color="#0E1526"/>
          </linearGradient>
          <radialGradient id="b03_halo_plato" cx="50%" cy="55%" r="48%">
            <stop offset="0%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0.72"/>
            <stop offset="65%" stop-color="${PALETA_REFRI.tibio}" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Aislamiento grueso perimetral -->
        <rect x="34" y="42" width="472" height="696" rx="28" fill="#1E2536" stroke="${PALETA_REFRI.tinta}" stroke-width="6"/>
        <rect x="34" y="42" width="472" height="696" rx="28" fill="url(#b03_ht_ais)" opacity="0.65"/>

        <!-- Cavidad cerrada interior -->
        <rect x="74" y="84" width="392" height="612" rx="18" fill="url(#b03_cavidad)" stroke="#334873" stroke-width="4"/>

        <!-- Ducto superior oculto hacia el evaporador (en rayos X, se enciende al final) -->
        <g class="zona-ducto" opacity="0.32">
          <rect x="96" y="102" width="348" height="144" rx="14" fill="#10203E" stroke="${PALETA_REFRI.hielo}" stroke-width="3.5" stroke-dasharray="10 7"/>
          <path class="boca-evap" d="M128 144 H412 Q426 144 426 158 V164 Q426 178 412 178 H148 Q134 178 134 192 V198 Q134 212 148 212 H428"
            fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- Flecha guía hacia salida trasera derecha -->
          <path class="flecha-salida" d="M404 212 H452 M438 198 L454 212 L438 226"
            fill="none" stroke="${PALETA_REFRI.tecnico}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
        </g>

        <!-- Separador aislante entre congelador y cámara -->
        <rect x="74" y="264" width="392" height="18" fill="#29344E" stroke="${PALETA_REFRI.tinta}" stroke-width="3"/>

        <!-- Repisa metálica inferior + resplandor del plato -->
        <rect x="104" y="544" width="332" height="11" rx="5" fill="${PALETA_REFRI.hielo}" opacity="0.72"/>
        <ellipse class="halo-calor-int" cx="270" cy="482" rx="158" ry="120" fill="url(#b03_halo_plato)" opacity="0"/>

        <!-- Rayos X: marco térmico exterior luminoso -->
        <g class="capa-rx" opacity="0">
          <rect x="44" y="52" width="452" height="676" rx="24" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="4" stroke-dasharray="14 8" opacity="0.85"/>
          <rect x="64" y="74" width="412" height="632" rx="20" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="2.5" opacity="0.55"/>
        </g>

        <!-- Flechas de calor rebotando contra el techo aislante -->
        <g class="grupo-rebote" opacity="0">
          <path d="M210 472 L164 316" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="9" stroke-linecap="round"/>
          <path d="M144 334 L164 310 L184 330" fill="none" stroke="${PALETA_REFRI.tecnico}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M270 468 V312" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="9" stroke-linecap="round"/>
          <path d="M250 330 L270 306 L290 330" fill="none" stroke="${PALETA_REFRI.tecnico}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M330 472 L376 316" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="9" stroke-linecap="round"/>
          <path d="M356 330 L376 310 L396 334" fill="none" stroke="${PALETA_REFRI.tecnico}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </svg>`;
    const camaraInt = objeto(capas.heroe, svgCamara, 540, 780, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    // Plato humeante grande en primer plano interior
    const svgPlato = `
      <svg viewBox="0 0 230 145" width="230" height="145">
        <ellipse cx="115" cy="108" rx="76" ry="21" fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
        <path d="M48 106 Q115 138 182 106 L168 126 L62 126 Z" fill="${PALETA_REFRI.marfilSombra}" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
        <ellipse cx="115" cy="96" rx="58" ry="15" fill="${PALETA_REFRI.tibio}" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
        <path class="vapor-p" d="M84 74 Q74 52 88 30" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="5.5" stroke-linecap="round"/>
        <path class="vapor-p" d="M115 68 Q105 44 119 20" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="5.5" stroke-linecap="round"/>
        <path class="vapor-p" d="M146 74 Q136 52 150 30" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="5.5" stroke-linecap="round"/>
      </svg>`;
    const plato = objeto(capas.heroe, svgPlato, 230, 145, { sombra: 8, colorSombra: PALETA_REFRI.tinta });

    // Hoja de puerta aislante gruesa en perfil cerrando la cámara desde el borde izquierdo (sin vista frontal gris)
    const svgPuertaAislante = `
      <svg viewBox="0 0 180 780" width="180" height="780">
        <rect x="18" y="38" width="96" height="704" rx="14" fill="#2A3244" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <rect x="30" y="54" width="44" height="672" rx="8" fill="#1C2230"/>
        <!-- Burlete de goma y acero sellando -->
        <rect x="108" y="48" width="22" height="684" rx="6" fill="#10131A" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
        <line x1="126" y1="68" x2="126" y2="712" stroke="${PALETA_REFRI.hielo}" stroke-width="3" opacity="0.45"/>
        <path d="M140 365 L170 390 L140 415" fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/>
      </svg>`;
    const puertaCierre = objeto(capas.heroe, svgPuertaAislante, 180, 780, { sombra: 16, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.caliente, grosor: 7 });
    const particulasFrente = crearParticulas(capas.frente, 14, 'circulo', {
      colores: [PALETA_REFRI.caliente, PALETA_REFRI.tibio, PALETA_REFRI.hielo],
    });

    return {
      capas,
      cocina,
      camaraInt,
      plato,
      puertaCierre,
      haloCalor: camaraInt.el.querySelector('.halo-calor-int'),
      capaRx: camaraInt.el.querySelector('.capa-rx'),
      zonaDucto: camaraInt.el.querySelector('.zona-ducto'),
      flechaSalida: camaraInt.el.querySelector('.flecha-salida'),
      rebote: camaraInt.el.querySelector('.grupo-rebote'),
      vapores: Array.from(plato.el.querySelectorAll('.vapor-p')),
      anillo,
      particulasFrente,
    };
  },

  render(o, t) {
    const sfx = ANCLAS.beat_03?.sfx || {};
    const tRebote = sfx.impacto_suave?.[0] ?? 3.06;
    const tSubida = sfx['banco_cc0/ui_abrir_01']?.[0] ?? 5.36;

    // 0.00-1.90: Dentro de cámara abierta (zoom 1.28), plato entra y puerta aislante en perfil sella desde izquierda
    // 1.90-4.30: Transición Rayos X + push-in a 1.85x al plato -> ondas rebotan contra techo aislante (3.06s)
    // 4.30-7.13: Paneo vertical + zoom 2.15x al conducto del evaporador iluminado arriba
    const qPlato = tramo(t, 0.06, 1.15, llegadaConPeso);
    const qPuerta = tramo(t, 0.45, 1.8, anticiparSalida);
    const qRayosX = tramo(t, 1.65, 2.35, ease.inOut);
    const qPushPlato = tramo(t, 1.75, 3.05, ease.inOut);
    const qPaneoEvap = tramo(t, 4.3, 6.15, anticiparSalida);

    const qRebote =
      tramo(t, tRebote - 0.04, tRebote + 0.14, ease.out) *
      (1 - tramo(t, tRebote + 0.14, tRebote + 0.72, ease.out));

    const camX = mezcla(360, 360, qPushPlato) + mezcla(0, 6, qPaneoEvap);
    const camY = mezcla(610, 560, qPushPlato) + mezcla(0, -242, qPaneoEvap);
    const zoom =
      mezcla(1.28, 1.85, qPushPlato) +
      mezcla(0, 0.3, qPaneoEvap) +
      respirarSutil(t, 2.4, 0.025);
    const rotDeg = mezcla(0.6, 0, qPushPlato) + mezcla(0, -1.6, qPaneoEvap);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qRebote * 9.5,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: 360,
      haloY: camY,
      haloFrioOp: lim(0.75 * (1 - qPushPlato) + qPaneoEvap * 0.95, 0.12, 1.1),
      haloCalorOp: lim(qPushPlato * (1 - qPaneoEvap * 0.85) * 0.95, 0, 1.0),
    });

    o.camaraInt.poner({ x: 360, y: 560, s: 1.0, op: 1 });
    const calorInt = tramo(t, 1.2, 2.8, ease.out) * (1 - qPaneoEvap * 0.85);
    if (o.haloCalor) o.haloCalor.setAttribute('opacity', calorInt.toFixed(2));
    if (o.capaRx) o.capaRx.setAttribute('opacity', qRayosX.toFixed(2));

    // Plato entra desde borde derecho y queda sobre la repisa inferior dentro de la cavidad
    const xPlato = mezcla(520, 360, qPlato);
    o.plato.poner({
      x: xPlato,
      y: 660,
      s: 1.0,
      op: 1 - qPaneoEvap * 0.55,
    });
    o.vapores.forEach((vp, i) => {
      vp.setAttribute('transform', `translate(0 ${(Math.sin(t * 5.2 + i * 1.3) * 4.5).toFixed(1)})`);
    });

    // Rebote térmico contra la pared aislante superior
    const reboteOp =
      tramo(t, tRebote - 0.08, tRebote + 0.25, ease.out) *
      (0.72 + 0.28 * Math.sin(t * 8)) *
      (1 - qPaneoEvap * 0.9);
    if (o.rebote) {
      o.rebote.setAttribute('opacity', lim(reboteOp, 0, 1).toFixed(2));
      const scY = 1 + Math.sin(t * 9) * 0.04 * reboteOp;
      o.rebote.setAttribute('transform', `translate(0 ${(-qRebote * 10).toFixed(1)}) scale(1 ${scY.toFixed(3)})`);
    }

    // Iluminación del conducto vacío arriba al llegar el paneo
    if (o.zonaDucto) {
      o.zonaDucto.setAttribute('opacity', lim(0.28 + qPaneoEvap * 0.72, 0.25, 1).toFixed(2));
    }
    if (o.flechaSalida) {
      const fOp = tramo(t, tSubida - 0.5, tSubida + 0.15, ease.out) * (0.7 + 0.3 * Math.sin(t * 7));
      o.flechaSalida.setAttribute('opacity', lim(fOp, 0, 1).toFixed(2));
    }

    // Puerta aislante en perfil entrando desde izquierda para sellar la caja (y luego pasa a Rayos X)
    const opPuerta = (1 - qRayosX) * tramo(t, 0.15, 0.55, ease.out);
    o.puertaCierre.poner({
      x: mezcla(-10, 134, qPuerta),
      y: 560,
      s: 1.0,
      op: opPuerta,
    });

    // Partículas y anillo en capas.frente (1.4x paralaje) vivos hasta duracion
    o.anillo.poner(t, tRebote, { x: 360, y: 495, r0: 28, r1: 185, dur: 0.48 });
    o.particulasFrente.poner(t, tSubida - 0.45, {
      origen: { x: 360, y: 345 },
      vel: [85, 195],
      vida: 2.3,
      g: -110,
      semilla: 303,
    });
  },
});
