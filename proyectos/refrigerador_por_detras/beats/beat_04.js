// beat_04 — «EL LÍQUIDO MENSAJERO» (Brazo en perspectiva diagonal 3/4 con halftone -> punch-in macro 1.95x en 2.16 s + flash -> match cut 2.35x)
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

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('EL LÍQUIDO MENSAJERO', {
    palabraAcento: 'MENSAJERO',
    colorAcento: PALETA_REFRI.hielo,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 104,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.hielo,
      colorHalo: PALETA_REFRI.hielo,
      intensidadHalo: 0.95,
      semilla: 104,
    });

    // Brazo y antebrazo en perspectiva diagonal 3/4 ascendente (-16°) con sombreado halftone editorial
    const svgBrazoDiag = `
      <svg viewBox="0 0 660 320" width="660" height="320">
        <defs>
          <pattern id="b04_ht_piel" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.5" fill="#4B281E" fill-opacity="0.48"/>
          </pattern>
          <linearGradient id="b04_piel_34" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E2AC92"/>
            <stop offset="55%" stop-color="#BC7F67"/>
            <stop offset="100%" stop-color="#875341"/>
          </linearGradient>
          <radialGradient id="b04_frio_spot" cx="52%" cy="44%" r="44%">
            <stop offset="0%" stop-color="${PALETA_REFRI.hielo}" stop-opacity="0.92"/>
            <stop offset="58%" stop-color="${PALETA_REFRI.frio}" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.frio}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <g transform="rotate(-15 330 165)">
          <ellipse cx="326" cy="240" rx="260" ry="24" fill="#05070B" opacity="0.72"/>
          <!-- Antebrazo y mano en perspectiva 3/4 -->
          <path d="M24 148 C120 132, 232 128, 356 128 C428 128, 476 126, 526 120
                   C554 117, 590 124, 588 140 C586 151, 560 156, 540 158
                   C564 162, 568 176, 550 184 C520 198, 444 208, 304 210 L24 212 Z"
            fill="url(#b04_piel_34)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
          <!-- Sombreado halftone inferior del brazo -->
          <path d="M36 184 C160 184, 340 182, 542 164 C528 186, 442 204, 304 206 L36 208 Z"
            fill="url(#b04_ht_piel)"/>
          <!-- Puño camisa 3/4 -->
          <path d="M18 144 L76 140 L78 214 L18 214 Z" fill="#2A3347" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
          <line x1="66" y1="142" x2="68" y2="212" stroke="${PALETA_REFRI.marfil}" stroke-width="3.5" opacity="0.6"/>
          <!-- Tinte frío azul en la piel exactamente bajo la gota -->
          <ellipse class="zona-fria-piel" cx="338" cy="144" rx="108" ry="38" fill="url(#b04_frio_spot)" opacity="0"/>
          <!-- Flechas grandes de calor robado hacia arriba por ambos costados -->
          <g class="flechas-piel" opacity="0">
            <path d="M254 134 C234 98, 224 62, 226 24" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="8" stroke-linecap="round"/>
            <path d="M214 38 L226 18 L238 38" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M292 128 C274 98, 266 70, 268 40" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="6.5" stroke-linecap="round"/>
            <path d="M258 52 L268 35 L278 52" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M388 128 C406 98, 414 70, 412 40" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="6.5" stroke-linecap="round"/>
            <path d="M402 52 L412 35 L422 52" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M424 134 C444 98, 454 62, 452 24" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="8" stroke-linecap="round"/>
            <path d="M440 38 L452 18 L464 38" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </g>
      </svg>`;
    const piel = objeto(capas.heroe, svgBrazoDiag, 660, 320, { sombra: 12, colorSombra: PALETA_REFRI.tinta });

    // Gota azul protagonista que aplasta al caer y se transforma en vapor refrigerante en match cut
    const svgGota = `
      <svg viewBox="0 0 260 280" width="260" height="280">
        <defs>
          <radialGradient id="b04_gota_grad" cx="38%" cy="40%" r="58%">
            <stop offset="0%" stop-color="#A6EBFF"/>
            <stop offset="52%" stop-color="${PALETA_REFRI.hielo}"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.frio}"/>
          </radialGradient>
          <radialGradient id="b04_halo_gota" cx="50%" cy="54%" r="50%">
            <stop offset="0%" stop-color="${PALETA_REFRI.hielo}" stop-opacity="0.65"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.frio}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle class="gota-halo" cx="130" cy="148" r="118" fill="url(#b04_halo_gota)" opacity="0.5"/>
        <g class="estelas-succion" opacity="0">
          <path d="M74 218 C72 154, 86 96, 86 34" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="5.5" stroke-dasharray="14 10" stroke-linecap="round"/>
          <path d="M130 232 L130 18" fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="4.5" stroke-dasharray="12 10" stroke-linecap="round" opacity="0.8"/>
          <path d="M186 218 C188 154, 174 96, 174 34" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="5.5" stroke-dasharray="14 10" stroke-linecap="round"/>
        </g>
        <path class="cuerpo-gota"
          d="M130 48 C158 102, 194 140, 194 176 C194 212, 166 236, 130 236 C94 236, 66 212, 66 176 C66 140, 102 102, 130 48 Z"
          fill="url(#b04_gota_grad)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
        <ellipse cx="106" cy="166" rx="12" ry="26" transform="rotate(-16 106 166)" fill="${PALETA_REFRI.marfil}" opacity="0.65"/>
        <g class="burbujas-int" opacity="0">
          <circle class="burb-g" cx="106" cy="194" r="9.5" fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.frio}" stroke-width="2.5"/>
          <circle class="burb-g" cx="144" cy="186" r="12.5" fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.frio}" stroke-width="2.5"/>
          <circle class="burb-g" cx="126" cy="156" r="8.5" fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.frio}" stroke-width="2.5"/>
          <circle class="burb-g" cx="152" cy="144" r="7.5" fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.frio}" stroke-width="2.5"/>
        </g>
      </svg>`;
    const gota = objeto(capas.heroe, svgGota, 260, 280, { sombra: 10, colorSombra: PALETA_REFRI.tinta });

    // Boca metálica de tubo frío entrando arriba-derecha para el match cut de succión hacia beat_05
    const svgTuboFrio = `
      <svg viewBox="0 0 320 260" width="320" height="260">
        <defs>
          <linearGradient id="b04_tubo_ext" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6A7C9E"/>
            <stop offset="45%" stop-color="#3E4C66"/>
            <stop offset="100%" stop-color="#222938"/>
          </linearGradient>
          <radialGradient id="b04_boca_frio" cx="45%" cy="50%" r="52%">
            <stop offset="0%" stop-color="#7EE2FF"/>
            <stop offset="55%" stop-color="${PALETA_REFRI.frio}"/>
            <stop offset="100%" stop-color="#0C1730"/>
          </radialGradient>
        </defs>
        <g transform="rotate(-38 140 130)">
          <!-- Cuerpo del conducto metálico frío -->
          <rect x="92" y="64" width="236" height="132" rx="18" fill="url(#b04_tubo_ext)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
          <rect x="108" y="80" width="212" height="22" rx="8" fill="${PALETA_REFRI.hielo}" opacity="0.22"/>
          <!-- Bridas / anillos de refuerzo -->
          <rect x="144" y="58" width="18" height="144" rx="6" fill="#52607D" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
          <rect x="208" y="58" width="18" height="144" rx="6" fill="#52607D" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
          <!-- Boca biselada abierta recibiendo la gota -->
          <ellipse cx="94" cy="130" rx="40" ry="74" fill="#465470" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
          <ellipse cx="98" cy="130" rx="28" ry="58" fill="url(#b04_boca_frio)" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
          <!-- Anillos dinámicos de succión dentro de la boca -->
          <path class="succion-linea" d="M18 110 H88" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="5" stroke-dasharray="14 9" stroke-linecap="round"/>
          <path class="succion-linea" d="M8 130 H96" fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="5" stroke-dasharray="12 8" stroke-linecap="round"/>
          <path class="succion-linea" d="M18 150 H88" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="5" stroke-dasharray="14 9" stroke-linecap="round"/>
        </g>
      </svg>`;
    const tuboFrio = objeto(capas.heroe, svgTuboFrio, 320, 260, { sombra: 12, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.hielo, grosor: 7 });
    const vaporFrente = crearParticulas(capas.frente, 14, 'circulo', {
      colores: [PALETA_REFRI.hielo, PALETA_REFRI.marfil, PALETA_REFRI.tibio],
    });

    return {
      capas,
      cocina,
      piel,
      zonaFria: piel.el.querySelector('.zona-fria-piel'),
      flechasPiel: piel.el.querySelector('.flechas-piel'),
      gota,
      gotaHalo: gota.el.querySelector('.gota-halo'),
      estelas: gota.el.querySelector('.estelas-succion'),
      burbujasInt: gota.el.querySelector('.burbujas-int'),
      burbujasLista: Array.from(gota.el.querySelectorAll('.burb-g')),
      tuboFrio,
      succionLineas: Array.from(tuboFrio.el.querySelectorAll('.succion-linea')),
      anillo,
      vaporFrente,
      fx: null,
    };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const sfx = ANCLAS.beat_04?.sfx || {};
    const tHierve = Math.min(duracion * 0.85, sfx.burbujas_gas?.[0] ?? 2.16);
    const tMatch = sfx.succion_vacio?.[0] ?? 4.66;
    const pHierve = lim(tHierve / Math.max(0.1, duracion));

    // Tramos de cámara:
    //  0.00-2.16: Plano medio zoom 1.15x -> punch-in macro a zoom 1.95x en 2.16 s (hierve + flash)
    //  4.66-7.27: Tubo frío entra por esquina superior derecha -> succiona la gota (match cut zoom 2.35x)
    const qCae = tramo(t, 0.06, 0.96, llegadaConPeso);
    const qAplasta =
      tramo(t, 0.72, 0.94, ease.out) * (1 - tramo(t, 0.96, 1.34, ease.inOut));
    const qPunch = tramo(t, tHierve - 0.14, tHierve + 0.35, ease.out);
    const qHierve = tramo(t, tHierve - 0.06, tHierve + 0.4, ease.out);
    const qMatch = tramo(t, tMatch - 0.12, tMatch + 0.85, llegadaConPeso);
    const qSuccion = tramo(t, tMatch + 0.08, duracion - 0.12, anticiparSalida);
    const qSac =
      tramo(t, tHierve - 0.02, tHierve + 0.08, ease.out) *
      (1 - tramo(t, tHierve + 0.08, tHierve + 0.42, ease.out));

    const zoom =
      mezcla(1.15, 1.95, qPunch) +
      mezcla(0, 0.4, qMatch) +
      respirarSutil(t, 2.2, 0.03);
    const camX = mezcla(356, 358, qPunch) + mezcla(0, 34, qSuccion);
    const camY = mezcla(580, 548, qPunch) + mezcla(0, -56, qSuccion);
    const rotDeg = mezcla(-1.2, 2.0, qPunch) + mezcla(0, -3.5, qMatch);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 9,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: 356 + mezcla(0, 42, qSuccion),
      haloY: 545 - mezcla(0, 45, qSuccion),
      haloFrioOp: 0.78 + qHierve * 0.35,
      haloCalorOp: qHierve * (1 - qMatch) * 0.48,
    });

    // Brazo 3/4 diagonal en hero, sale limpiamente al entrar el tubo de succión
    const yPiel = 626 + mezcla(0, 145, qMatch);
    const xPiel = 352 + mezcla(0, -64, qMatch);
    const opPiel = tramo(t, 0.04, 0.28, ease.out) * (1 - tramo(t, tMatch - 0.05, tMatch + 0.75, ease.inOut));
    o.piel.poner({ x: xPiel, y: yPiel, s: 1.0, op: opPiel });
    if (o.zonaFria) o.zonaFria.setAttribute('opacity', (qHierve * 0.95).toFixed(2));
    if (o.flechasPiel) {
      o.flechasPiel.setAttribute('opacity', (qHierve * (1 - qMatch)).toFixed(2));
      o.flechasPiel.setAttribute('transform', `translate(0 ${(-Math.abs(Math.sin(t * 5.2)) * 12).toFixed(1)})`);
    }

    // Tubo frío entra desde arriba/derecha y succiona la gota dentro de su boca metálica
    const opTubo = tramo(t, tMatch - 0.1, tMatch + 0.38, ease.out);
    const xTubo = mezcla(610, 454, qMatch);
    const yTubo = mezcla(300, 412, qMatch) + respirarSutil(t, 1.9, 2.5);
    o.tuboFrio.poner({ x: xTubo, y: yTubo, s: 0.98, op: opTubo });
    o.succionLineas.forEach((ln) => {
      ln.setAttribute('stroke-dashoffset', (-(t * 145)).toFixed(1));
    });

    // Gota azul aplasta sobre la piel -> hierve -> se estira y es succionada al tubo frío
    const xGota = mezcla(358, 434, qSuccion);
    const yGota =
      mezcla(404, 542, qCae) +
      mezcla(0, -108, qSuccion) +
      respirarSutil(t, 2.2, 4.5) * qHierve * (1 - qSuccion);
    const rotGota = mezcla(0, 38, qSuccion);
    const escSuccion = mezcla(1.0, 0.42, qSuccion);
    const sxGota =
      (1 + qAplasta * 0.26 + Math.sin(t * 14) * 0.03 * qHierve * (1 - qMatch) - qSuccion * 0.24) * escSuccion;
    const syGota =
      (1 - qAplasta * 0.2 + Math.cos(t * 14) * 0.03 * qHierve * (1 - qMatch) + qSuccion * 0.34) * escSuccion;
    const opGota =
      tramo(t, 0.04, 0.22, ease.out) * (1 - tramo(t, duracion - 0.55, duracion - 0.08, ease.in));

    o.gota.poner({
      x: xGota,
      y: yGota,
      r: rotGota,
      sx: sxGota,
      sy: syGota,
      op: opGota,
    });
    if (o.gotaHalo) o.gotaHalo.setAttribute('opacity', (0.45 + qHierve * 0.45 + Math.sin(t * 4) * 0.1).toFixed(2));
    if (o.burbujasInt) {
      o.burbujasInt.setAttribute('opacity', lim(qHierve * (0.8 + 0.2 * Math.sin(t * 7)), 0, 1).toFixed(2));
      o.burbujasLista.forEach((bEl, i) => {
        const dy = -(((t * (40 + i * 11) + i * 15) % 44));
        const dx = Math.sin(t * 6 + i * 1.9) * 5;
        bEl.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
      });
    }
    if (o.estelas) {
      o.estelas.setAttribute('opacity', lim(qMatch, 0, 0.98).toFixed(2));
      o.estelas.setAttribute('stroke-dashoffset', (-(t * 115)).toFixed(1));
    }

    // Partículas y anillo en primer plano (1.4x paralaje)
    o.anillo.poner(t, tHierve, { x: 358, y: 542, r0: 24, r1: 185, dur: 0.5 });
    o.vaporFrente.poner(t, tHierve, {
      origen: { x: 358, y: 540 },
      vel: [130, 290],
      vida: 1.55,
      g: -210,
      semilla: 404,
    });
    if (t > tMatch) {
      o.vaporFrente.poner(t, tMatch + 0.12, {
        origen: { x: 402, y: 465 },
        vel: [110, 230],
        vida: 1.85,
        g: -150,
        semilla: 405,
      });
    }

    fx.ocultarTodo();
    fx.vigneta(0.14);
    if (tHierve <= duracion * 0.85) {
      fx.flash(progreso, { inicio: Math.max(0, pHierve - 0.01), duracion: 0.08, intensidad: 0.28, color: '#48C6FF' });
    }
  },
});
