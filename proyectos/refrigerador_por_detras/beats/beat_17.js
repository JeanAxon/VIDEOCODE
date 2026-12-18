// beat_17 — «NO LO PEGUES» (3ª aparición refri entero en perfil sólido frente a pared + medidor kWh -> pega a 0 cm + fx.lineasImpacto + bomba CALOR ATRAPADO 1.72s -> separa a 10 cm 7.30s)
import {
  componerBeatPapel2D,
  objeto,
  crearBomba,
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

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('NO LO PEGUES', {
    palabraAcento: 'PEGUES',
    colorAcento: PALETA_REFRI.caliente,
  }),
  bomba(padre) {
    const inst = crearBomba(padre, {
      texto: 'CALOR ATRAPADO',
      fondo: PALETA_REFRI.caliente,
      color: PALETA_REFRI.marfil,
      fs: 46,
      y: 274,
      rotFinal: -2,
    });
    return {
      el: inst.el,
      poner(tLocal, _tDisparo, { durBeat = 8.067 } = {}) {
        const opSalida = 1 - tramo(tLocal, 6.72, 7.18, ease.out);
        inst.poner(tLocal, 1.72, { py: 274, durBeat, opExtra: opSalida });
      },
    };
  },
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 117,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: true,
      acento: PALETA_REFRI.caliente,
      colorHalo: PALETA_REFRI.caliente,
      intensidadHalo: 0.72,
      ySuelo: 816,
      semilla: 117,
    });

    // Pared derecha sólida + medidor eléctrico kWh con disco rotatorio y lectura 2x
    const svgPared = `
      <svg viewBox="0 0 280 560" width="280" height="560">
        <defs>
          <pattern id="b17_ht_muro" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="1.5" fill="#171C28"/>
          </pattern>
          <linearGradient id="b17_muro_grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#313A50"/>
            <stop offset="100%" stop-color="#191F2E"/>
          </linearGradient>
        </defs>
        <!-- Bloque de pared sólida de cocina -->
        <rect x="34" y="42" width="220" height="456" rx="10" fill="url(#b17_muro_grad)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <rect x="34" y="42" width="220" height="456" rx="10" fill="url(#b17_ht_muro)" opacity="0.58"/>
        <rect x="26" y="486" width="234" height="22" rx="4" fill="#232B3D" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>

        <!-- Medidor de luz kWh en pared derecha (siempre dentro de x <= 665 px) -->
        <g transform="translate(86 146)">
          <rect x="0" y="0" width="124" height="156" rx="16" fill="#161C2B" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
          <rect x="14" y="14" width="96" height="44" rx="8" fill="#0B111C" stroke="#36425C" stroke-width="3"/>
          <text class="txt-kwh" x="62" y="46" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="26"
            fill="${PALETA_REFRI.tibio}">1x kWh</text>
          <!-- Disco giratorio del medidor -->
          <circle cx="62" cy="104" r="34" fill="#1F273B" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
          <g class="disco-kwh" style="transform-origin: 62px 104px;">
            <line x1="34" y1="104" x2="90" y2="104" stroke="${PALETA_REFRI.caliente}" stroke-width="8" stroke-linecap="round"/>
            <circle cx="62" cy="104" r="9" fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.tinta}" stroke-width="3"/>
          </g>
        </g>
      </svg>`;
    const pared = objeto(capas.heroe, svgPared, 280, 560, { sombra: 12, colorSombra: PALETA_REFRI.tinta });

    // Refrigerador entero visto de perfil sólido 2.5D con rejilla trasera visible al lado derecho
    const tubosEspalda = Array.from({ length: 8 }, (_, i) => {
      const ty = 92 + i * 38;
      return `<ellipse cx="268" cy="${ty}" rx="12" ry="8" fill="#252C3B" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
              <ellipse class="tubo-cal-p" cx="268" cy="${ty}" rx="8" ry="5" fill="${PALETA_REFRI.caliente}" opacity="0.45"/>`;
    }).join('');

    const svgPerfil = `
      <svg viewBox="0 0 320 560" width="320" height="560">
        <defs>
          <pattern id="b17_ht_lat" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.4" fill="#1A202E"/>
          </pattern>
          <linearGradient id="b17_cuerpo_lat" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#58647D"/>
            <stop offset="55%" stop-color="#3A4357"/>
            <stop offset="100%" stop-color="#222836"/>
          </linearGradient>
        </defs>
        <ellipse cx="164" cy="508" rx="116" ry="15" fill="#05070B" opacity="0.82"/>
        <!-- Rejilla trasera completa en perfil + compresor inferior -->
        <rect x="250" y="76" width="12" height="310" rx="4" fill="#3B455E" stroke="${PALETA_REFRI.tinta}" stroke-width="3"/>
        ${tubosEspalda}
        <ellipse cx="222" cy="456" rx="34" ry="26" fill="#181D2B" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>

        <!-- Puertas frontales asomando por el borde izquierdo (perfil 3/4 sólido completo) -->
        <rect x="64" y="48" width="24" height="156" rx="7" fill="#5D6984" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
        <rect x="64" y="212" width="24" height="266" rx="7" fill="#4C566E" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
        <rect x="52" y="96" width="14" height="68" rx="6" fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
        <rect x="52" y="242" width="14" height="132" rx="6" fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>

        <!-- Costado lateral sólido entero del refri + patas -->
        <rect x="84" y="46" width="168" height="436" rx="14" fill="url(#b17_cuerpo_lat)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <rect x="84" y="46" width="168" height="436" rx="14" fill="url(#b17_ht_lat)" opacity="0.5"/>
        <rect x="100" y="482" width="24" height="18" rx="4" fill="#161A24" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
        <rect x="218" y="482" width="24" height="18" rx="4" fill="#161A24" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
      </svg>`;
    const refriPerfil = objeto(capas.heroe, svgPerfil, 320, 560, { sombra: 12, colorSombra: PALETA_REFRI.tinta });

    // Nube roja de calor atrapado en la brecha trasera + cota limpia `10 cm` al separar
    const svgBrecha = `
      <svg viewBox="0 0 180 420" width="180" height="420">
        <defs>
          <radialGradient id="b17_nube_roja" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0.95"/>
            <stop offset="65%" stop-color="${PALETA_REFRI.calienteOscuro}" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.caliente}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <ellipse class="nube-calor" cx="90" cy="210" rx="64" ry="165" fill="url(#b17_nube_roja)" opacity="0"/>
        <g class="flechas-aire" opacity="0">
          <path d="M90 300 V110 M72 132 L90 102 L108 132" fill="none" stroke="${PALETA_REFRI.okVerde}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="40" y="328" width="100" height="44" rx="10" fill="#10291D" stroke="${PALETA_REFRI.okVerde}" stroke-width="3.5"/>
          <text x="90" y="360" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="30"
            fill="${PALETA_REFRI.okVerde}">10 cm</text>
        </g>
      </svg>`;
    const brecha = objeto(capas.heroe, svgBrecha, 180, 420, { sombra: 0 });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.caliente, grosor: 8 });
    const chispasFrente = crearParticulas(capas.frente, 16, 'chispa', {
      colores: [PALETA_REFRI.caliente, PALETA_REFRI.tibio, PALETA_REFRI.okVerde],
    });

    return {
      capas,
      cocina,
      pared,
      discoKwh: pared.el.querySelector('.disco-kwh'),
      txtKwh: pared.el.querySelector('.txt-kwh'),
      refriPerfil,
      tubosCalP: Array.from(refriPerfil.el.querySelectorAll('.tubo-cal-p')),
      brecha,
      nubeCalor: brecha.el.querySelector('.nube-calor'),
      flechasAire: brecha.el.querySelector('.flechas-aire'),
      anillo,
      chispasFrente,
      fx: null,
    };
  },

  render(o, t, { ctx, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const sfx = ANCLAS.beat_17?.sfx || {};
    const tPega = Math.min(duracion * 0.85, sfx.puerta_golpe_cara?.[0] ?? 1.72);
    const tLatido = sfx.latido_grave?.[0] ?? 3.18;
    const tOdo = sfx.odometro_rodar?.[0] ?? 5.52;
    const tSepara = sfx.cimientos_subir?.[0] ?? 7.3;
    const pPega = lim(tPega / Math.max(0.1, duracion));

    const qPega = tramo(t, tPega - 0.35, tPega + 0.04, ease.in);
    const qSepara = tramo(t, tSepara - 0.55, tSepara + 0.28, anticiparSalida);
    const qPush = tramo(t, tPega - 0.1, tOdo, ease.inOut);
    const qSac =
      tramo(t, tPega - 0.02, tPega + 0.12, ease.out) *
      (1 - tramo(t, tPega + 0.12, tPega + 0.45, ease.out));

    // Zoom acotado 1.04 -> 1.24 y camY: 546 para dejar holgura limpia debajo de bomba CALOR ATRAPADO (y: 274)
    const zoom = mezcla(1.04, 1.24, qPush) - mezcla(0, 0.1, qSepara) + respirarSutil(t, 2.3, 0.02);
    const camX = mezcla(360, 380, qPush) - mezcla(0, 20, qSepara);
    const camY = mezcla(556, 546, qPush);
    const rotDeg = mezcla(0.4, -0.9, qPush) + mezcla(0, 0.9, qSepara);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 11,
      t,
    });

    const atrapado = lim(qPega * (1 - qSepara), 0, 1);
    o.cocina.actualizar(t, {
      haloX: 400,
      haloY: 540,
      haloCalorOp: lim(0.25 + atrapado * 0.9, 0.12, 1.15),
      haloFrioOp: lim(0.25 + qSepara * 0.65, 0.1, 0.9),
    });

    // Refri de perfil desliza hasta pegarse a 0 cm (x: 244 -> 298) y se separa en 7.30s abriendo clara brecha de 10 cm (x -> 212)
    const xRefri = mezcla(244, 298, qPega) - mezcla(0, 86, qSepara);
    const vibMotor = t > tLatido && qSepara < 0.5 ? Math.sin(t * 34) * 2.2 * (1 - qSepara) : 0;
    o.refriPerfil.poner({ x: xRefri + vibMotor, y: 598, s: 0.94, op: 1 });
    o.tubosCalP.forEach((tb) => {
      tb.setAttribute('opacity', lim(0.35 + atrapado * 0.65, 0.25, 1).toFixed(2));
    });

    // Pared fija a la derecha + medidor kWh acelerando al doble
    o.pared.poner({ x: 516, y: 598, s: 0.94, op: 1 });
    if (o.discoKwh) {
      const velKwh = t > tPega && qSepara < 0.6 ? 480 : 140;
      o.discoKwh.setAttribute('transform', `rotate(${(t * velKwh).toFixed(1)})`);
    }
    if (o.txtKwh) {
      const doble = t > tOdo - 0.6 && qSepara < 0.7;
      o.txtKwh.textContent = doble ? '2x kWh' : '1x kWh';
      o.txtKwh.setAttribute('fill', doble ? PALETA_REFRI.caliente : PALETA_REFRI.okVerde);
    }

    // Calor atrapado detrás vs aire limpio 10 cm al separar
    o.brecha.poner({ x: (xRefri + 120 + 382) * 0.5 - 8, y: 592, s: 0.96, op: 1 });
    if (o.nubeCalor) {
      o.nubeCalor.setAttribute('opacity', (atrapado * (0.78 + 0.22 * Math.sin(t * 9))).toFixed(2));
    }
    if (o.flechasAire) {
      o.flechasAire.setAttribute('opacity', qSepara.toFixed(2));
      o.flechasAire.setAttribute('transform', `translate(0 ${(-Math.abs(Math.sin(t * 6)) * 10).toFixed(1)})`);
    }

    o.anillo.poner(t, tPega, { x: 416, y: 570, r0: 28, r1: 185, dur: 0.48 });
    o.chispasFrente.poner(t, tPega, {
      origen: { x: 416, y: 570 },
      vel: [130, 275],
      vida: 2.6,
      g: -90,
      semilla: 117,
    });

    fx.ocultarTodo();
    fx.vigneta(0.14);
    if (tPega <= duracion * 0.85) {
      fx.lineasImpacto(progreso, {
        inicio: Math.max(0, pPega - 0.01),
        duracion: 0.14,
        color: PALETA_REFRI.caliente,
      });
    }
  },
});
