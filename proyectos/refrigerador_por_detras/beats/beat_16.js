// beat_16 — «CICLO CERRADO» (2ª aparición refri completo en Rayos X + flujo 4 fases en armonía + termostato clic a OFF 6.10s + reposo vivo)
import {
  componerBeatPapel2D,
  objeto,
  crearAnillo,
  crearParticulas,
  mezclaColor,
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
  dibujarRefriRayosX,
} from '../utileria/escenaRefri.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('CICLO CERRADO', {
    palabraAcento: 'CERRADO',
    colorAcento: PALETA_REFRI.hielo,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 116,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: true,
      acento: PALETA_REFRI.hielo,
      colorHalo: PALETA_REFRI.hielo,
      intensidadHalo: 0.78,
      ySuelo: 816,
      semilla: 116,
    });

    // 2ª aparición del refrigerador completo (desplazado ligeramente a x=276 para dejar sitio al dial derecho)
    const rayosX = dibujarRefriRayosX(capas.heroe, { x: 276, y: 556, escala: 1.14, semilla: 116 });

    // Circuito animado superpuesto al refri en rayos X mostrando el flujo frío <-> caliente en bucle perfecto
    const svgFlujoCiclo = `
      <svg viewBox="0 0 440 560" width="440" height="560">
        <!-- Lado frío descendente (izquierda: evaporador -> succión -> compresor) -->
        <path class="flujo-frio-c" d="M130 132 V436 L224 456"
          fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="6.5" stroke-dasharray="14 14" stroke-linecap="round"/>
        <!-- Lado caliente ascendente (derecha: compresor -> descarga -> condensador) -->
        <path class="flujo-calor-c" d="M310 446 L316 80 H348 V398"
          fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="6.5" stroke-dasharray="14 14" stroke-linecap="round"/>
        <!-- Retorno estrangulado por capilar hacia evaporador -->
        <path class="flujo-cap-c" d="M316 398 C300 370, 304 330, 304 294 L278 152"
          fill="none" stroke="${PALETA_REFRI.cobre}" stroke-width="5.5" stroke-dasharray="10 12" stroke-linecap="round"/>
      </svg>`;
    const flujoCiclo = objeto(capas.heroe, svgFlujoCiclo, 440, 560, { sombra: 0 });

    // Dial/interruptor editorial de termostato grande al costado derecho (x: 544 -> borde der <= 645 a zoom 1.14)
    const svgTermostato = `
      <svg viewBox="0 0 180 280" width="180" height="280">
        <rect x="20" y="20" width="140" height="240" rx="26" fill="#182032" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <rect x="32" y="34" width="116" height="212" rx="18" fill="#121826" stroke="#2D3852" stroke-width="2.5"/>

        <!-- Dial rotatorio superior -->
        <circle cx="90" cy="108" r="46" fill="#1D273D" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
        <path d="M52 124 A40 40 0 1 1 128 124" fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="7" stroke-linecap="round" opacity="0.72"/>
        <!-- Zona objetivo verde en parte derecha del arco -->
        <path d="M114 78 A40 40 0 0 1 128 124" fill="none" stroke="${PALETA_REFRI.okVerde}" stroke-width="8" stroke-linecap="round"/>
        <g class="aguja-dial" style="transform-origin: 90px 108px;">
          <line x1="90" y1="108" x2="90" y2="70" stroke="${PALETA_REFRI.marfil}" stroke-width="6" stroke-linecap="round"/>
          <circle cx="90" cy="108" r="10" fill="${PALETA_REFRI.hielo}" stroke="${PALETA_REFRI.tinta}" stroke-width="3"/>
        </g>

        <!-- Interruptor deslizante ON / OFF inferior (hace clic verde en 6.10s) -->
        <rect class="pista-sw" x="48" y="182" width="84" height="42" rx="21" fill="#323C54" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
        <circle class="perilla-sw" cx="69" cy="203" r="15" fill="${PALETA_REFRI.caliente}" stroke="${PALETA_REFRI.tinta}" stroke-width="3.5"/>
        <text class="lbl-sw" x="90" y="174" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="20"
          fill="${PALETA_REFRI.marfil}">ON</text>
      </svg>`;
    const termostato = objeto(capas.heroe, svgTermostato, 180, 280, { sombra: 12, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.okVerde, grosor: 7.5 });
    const ahorroFrente = crearParticulas(capas.frente, 14, 'circulo', {
      colores: [PALETA_REFRI.okVerde, PALETA_REFRI.hielo, PALETA_REFRI.marfil],
    });

    return {
      capas,
      cocina,
      rayosX,
      flujoCiclo,
      flujoFrio: flujoCiclo.el.querySelector('.flujo-frio-c'),
      flujoCalor: flujoCiclo.el.querySelector('.flujo-calor-c'),
      flujoCap: flujoCiclo.el.querySelector('.flujo-cap-c'),
      termostato,
      agujaDial: termostato.el.querySelector('.aguja-dial'),
      pistaSw: termostato.el.querySelector('.pista-sw'),
      perillaSw: termostato.el.querySelector('.perilla-sw'),
      lblSw: termostato.el.querySelector('.lbl-sw'),
      anillo,
      ahorroFrente,
    };
  },

  render(o, t, { duracion }) {
    const sfx = ANCLAS.beat_16?.sfx || {};
    const tConfirma = sfx['banco_cc0/ui_confirmar_01']?.[0] ?? 4.14;
    const tApaga = sfx['banco_cc0/interruptor_01']?.[0] ?? 6.1;

    const qDial = tramo(t, 0.8, tConfirma, anticiparSalida);
    const qSwitch = tramo(t, tApaga - 0.06, tApaga + 0.16, llegadaConPeso);
    const qCalma = tramo(t, tApaga, duracion - 0.1, ease.out);
    const qPush = tramo(t, 0.25, tApaga - 0.4, ease.inOut);
    const qPullBack = tramo(t, tApaga, duracion - 0.05, ease.inOut);

    // Zoom suave 1.04 -> 1.14 durante ciclo activo, luego pull-back 1.14 -> 1.04 al apagar (mantiene movimiento en 50..92%)
    const zoom = mezcla(1.04, 1.14, qPush) - mezcla(0, 0.1, qPullBack) + respirarSutil(t, 2.6, 0.02);
    const camX = mezcla(360, 354, qPush) + mezcla(0, 6, qPullBack);
    const camY = 556;
    const rotDeg = mezcla(-0.4, 0.6, qPush) - mezcla(0, 0.8, qPullBack);

    aplicarCamaraEditorial(o.capas, { x: camX, y: camY, zoom, rotDeg, t });

    o.cocina.actualizar(t, {
      haloX: 280,
      haloY: 540,
      haloFrioOp: lim(0.75 + qCalma * 0.25, 0.3, 1.1),
      haloCalorOp: lim(0.45 * (1 - qCalma * 0.8), 0.05, 0.6),
    });

    o.rayosX.actualizar(t, {
      x: 276,
      y: 556,
      s: 1.14,
      op: 1,
      zona: 'ciclo',
      intensidadFoco: lim(1 - qCalma * 0.32, 0.65, 1),
      platoOp: 0,
      calorInterior: 0,
      evapLlenoOp: 1,
    });

    // Flujo en circuito cerrado desacelera suavemente a reposo tras el clic OFF en 6.10s
    const faseInt = t < tApaga ? t : tApaga + (t - tApaga) * Math.max(0.15, 1 - qCalma * 0.85);
    const opFlujo = lim(0.95 - qCalma * 0.62, 0.28, 0.95);
    o.flujoCiclo.poner({ x: 276, y: 556, s: 1.14, op: opFlujo });
    if (o.flujoFrio) o.flujoFrio.setAttribute('stroke-dashoffset', (-(faseInt * 120)).toFixed(1));
    if (o.flujoCalor) o.flujoCalor.setAttribute('stroke-dashoffset', (-(faseInt * 120)).toFixed(1));
    if (o.flujoCap) o.flujoCap.setAttribute('stroke-dashoffset', (-(faseInt * 110)).toFixed(1));

    // Termostato grande a la derecha (x=544) con aguja hasta zona verde y clic OFF en 6.10s
    o.termostato.poner({
      x: 544,
      y: 522,
      s: 1.0 + qSwitch * 0.03 * (1 - qCalma * 0.5),
      op: tramo(t, 0.15, 0.45, ease.out),
    });
    if (o.agujaDial) {
      const angDial = mezcla(-68, 84, qDial);
      o.agujaDial.setAttribute('transform', `rotate(${angDial.toFixed(1)})`);
    }
    if (o.perillaSw) {
      o.perillaSw.setAttribute('cx', mezcla(69, 111, qSwitch).toFixed(1));
      o.perillaSw.setAttribute('fill', mezclaColor(PALETA_REFRI.caliente, PALETA_REFRI.okVerde, qSwitch));
    }
    if (o.pistaSw) {
      o.pistaSw.setAttribute('fill', qSwitch > 0.5 ? '#1B3D2C' : '#323C54');
    }
    if (o.lblSw) {
      o.lblSw.textContent = qSwitch > 0.5 ? 'OFF' : 'ON';
      o.lblSw.setAttribute('fill', qSwitch > 0.5 ? PALETA_REFRI.okVerde : PALETA_REFRI.marfil);
    }

    o.anillo.poner(t, tApaga, { x: 544, y: 580, r0: 20, r1: 145, dur: 0.55 });
    o.ahorroFrente.poner(t, tApaga, {
      origen: { x: 544, y: 522 },
      vel: [85, 195],
      vida: 2.35,
      g: -75,
      semilla: 116,
    });
  },
});
