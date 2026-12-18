// beat_07 — «NO PUEDES TIRARLO» (Válvula industrial soltando gas -> billetes verdes volando 4.40s + monedas 1.4x 4.88s -> gran tachón 6.18s)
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

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('NO PUEDES TIRARLO', {
    palabraAcento: 'TIRARLO',
    colorAcento: PALETA_REFRI.caliente,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 107,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.okVerde,
      colorHalo: PALETA_REFRI.tibio,
      intensidadHalo: 0.72,
      semilla: 107,
    });

    // Válvula industrial roja con volante giratorio y chorro diagonal de fuga
    const svgValvula = `
      <svg viewBox="0 0 360 440" width="360" height="440">
        <defs>
          <linearGradient id="b07_cuerpo_v" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#6E7B98"/>
            <stop offset="55%" stop-color="#3E4960"/>
            <stop offset="100%" stop-color="#222938"/>
          </linearGradient>
          <linearGradient id="b07_chorro" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${PALETA_REFRI.tibio}" stop-opacity="0.85"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.okVerde}" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <ellipse cx="152" cy="404" rx="112" ry="18" fill="#05070B" opacity="0.78"/>
        <!-- Tubería vertical de alimentación -->
        <rect x="118" y="256" width="68" height="142" rx="10" fill="url(#b07_cuerpo_v)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <rect x="104" y="376" width="96" height="24" rx="8" fill="#46536E" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
        <!-- Cuerpo central de la válvula y boquilla derecha -->
        <rect x="94" y="182" width="116" height="84" rx="18" fill="url(#b07_cuerpo_v)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <path d="M206 196 L286 178 L286 270 L206 252 Z" fill="#4E5B78" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5" stroke-linejoin="round"/>
        <ellipse cx="288" cy="224" rx="14" ry="46" fill="#171D2B" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>

        <!-- Chorro de vapor escapando -->
        <g class="chorro-fuga" opacity="0">
          <path d="M288 206 Q326 184 354 156 L354 278 Q320 250 288 240 Z" fill="url(#b07_chorro)"/>
          <path class="raya-gas" d="M294 214 Q324 198 352 178" fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="4" stroke-dasharray="14 10" opacity="0.7"/>
          <path class="raya-gas" d="M294 232 Q324 236 352 252" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="4" stroke-dasharray="12 9" opacity="0.8"/>
        </g>

        <!-- Vástago + Volante rojo arriba -->
        <rect x="140" y="128" width="24" height="58" rx="6" fill="#5A6885" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
        <g class="volante-v" style="transform-origin: 152px 118px;">
          <ellipse cx="152" cy="118" rx="76" ry="22" fill="none" stroke="${PALETA_REFRI.tinta}" stroke-width="20"/>
          <ellipse cx="152" cy="118" rx="76" ry="22" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="11"/>
          <line x1="82" y1="118" x2="222" y2="118" stroke="${PALETA_REFRI.calienteOscuro}" stroke-width="8" stroke-linecap="round"/>
          <circle cx="152" cy="118" r="14" fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
        </g>
      </svg>`;
    const valvula = objeto(capas.heroe, svgValvula, 360, 440, { sombra: 12, colorSombra: PALETA_REFRI.tinta });

    // Billetes verdes grandes volando desde la fuga (5 billetes dinámicos independientes)
    const svgBillete = `
      <svg viewBox="0 0 180 100" width="180" height="100">
        <rect x="8" y="8" width="164" height="84" rx="12" fill="#2A9D5C" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
        <rect x="18" y="18" width="144" height="64" rx="8" fill="#35B86E" stroke="#1E6B40" stroke-width="3"/>
        <circle cx="90" cy="50" r="22" fill="#237E4B" stroke="${PALETA_REFRI.marfil}" stroke-width="3"/>
        <text x="90" y="61" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="32"
          fill="${PALETA_REFRI.marfil}">$</text>
      </svg>`;
    const billetes = Array.from({ length: 5 }, (_, i) => ({
      obj: objeto(capas.heroe, svgBillete, 180, 100, { sombra: 8, colorSombra: PALETA_REFRI.tinta }),
      idx: i,
    }));

    // Gran tachón rojo cerrando el desperdicio (6.18s)
    const svgTachon = `
      <svg viewBox="0 0 320 320" width="320" height="320">
        <path d="M52 52 L268 268 M268 52 L52 268" fill="none" stroke="${PALETA_REFRI.tinta}" stroke-width="42" stroke-linecap="round"/>
        <path d="M52 52 L268 268 M268 52 L52 268" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="28" stroke-linecap="round"/>
      </svg>`;
    const tachon = objeto(capas.heroe, svgTachon, 320, 320, { sombra: 10, colorSombra: PALETA_REFRI.tinta });

    // Monedas grandes en capas.frente (1.4x paralaje) cayendo en 4.88s
    const svgMoneda = `
      <svg viewBox="0 0 76 76" width="76" height="76">
        <circle cx="38" cy="38" r="31" fill="${PALETA_REFRI.tibio}" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
        <circle cx="38" cy="38" r="22" fill="${PALETA_REFRI.tecnico}" stroke="#9C6014" stroke-width="3"/>
        <text x="38" y="48" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="30" fill="${PALETA_REFRI.tinta}">$</text>
      </svg>`;
    const monedasFrente = Array.from({ length: 4 }, () =>
      objeto(capas.frente, svgMoneda, 76, 76, { sombra: 8, colorSombra: PALETA_REFRI.tinta })
    );

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.caliente, grosor: 7.5 });
    const chispasFrente = crearParticulas(capas.frente, 14, 'cuadro', {
      colores: [PALETA_REFRI.okVerde, PALETA_REFRI.tibio, PALETA_REFRI.caliente],
    });

    return {
      capas,
      cocina,
      valvula,
      volante: valvula.el.querySelector('.volante-v'),
      chorro: valvula.el.querySelector('.chorro-fuga'),
      rayasGas: Array.from(valvula.el.querySelectorAll('.raya-gas')),
      billetes,
      tachon,
      monedasFrente,
      anillo,
      chispasFrente,
    };
  },

  render(o, t, { duracion }) {
    const sfx = ANCLAS.beat_07?.sfx || {};
    const tVapor = sfx.aire_ventilacion?.[0] ?? 1.0;
    const tBilletes = sfx.barrido_papel?.[0] ?? 4.4;
    const tMoneda = sfx.moneda_cae?.[0] ?? 4.88;
    const tCierre = sfx.tachon_marcador?.[0] ?? 6.18;

    const qAbre = tramo(t, 0.04, 1.2, ease.out);
    const qPush = tramo(t, tBilletes - 0.35, tBilletes + 0.55, anticiparSalida);
    const qTachon = tramo(t, tCierre - 0.06, tCierre + 0.32, llegadaConPeso);
    const qCierre = tramo(t, tCierre, tCierre + 0.35, ease.inOut);
    const qSac =
      tramo(t, tCierre - 0.02, tCierre + 0.12, ease.out) *
      (1 - tramo(t, tCierre + 0.12, tCierre + 0.45, ease.out));

    const camX = mezcla(340, 392, qPush);
    const camY = mezcla(568, 542, qPush);
    const zoom = mezcla(1.12, 1.54, qPush) + respirarSutil(t, 2.3, 0.026);
    const rotDeg = mezcla(-0.8, 1.4, qPush);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 9.5,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: 375,
      haloY: 545,
      haloFrioOp: lim(0.65 * (1 - qTachon * 0.6), 0.15, 0.9),
      haloCalorOp: lim(0.25 + qPush * 0.55 + qTachon * 0.35, 0, 1),
    });

    o.valvula.poner({ x: 244, y: 560, s: 1.0, op: 1 });
    if (o.volante) {
      const angVolante = mezcla(0, 340, qAbre) - mezcla(0, 340, qCierre);
      const sxVol = 0.7 + 0.3 * Math.cos((angVolante * Math.PI) / 180);
      o.volante.setAttribute('transform', `translate(152 118) scale(${sxVol.toFixed(3)} 1) translate(-152 -118)`);
    }

    const opChorro = tramo(t, tVapor - 0.12, tVapor + 0.3, ease.out) * (1 - qCierre);
    if (o.chorro) o.chorro.setAttribute('opacity', opChorro.toFixed(2));
    o.rayasGas.forEach((rg) => {
      rg.setAttribute('stroke-dashoffset', (-(t * 140)).toFixed(1));
    });

    // Billetes grandes saliendo de la válvula en abanico desde 1.4s y disparándose en 4.40s
    const tInicioBil = tBilletes - 1.1;
    o.billetes.forEach(({ obj, idx }) => {
      const fase = lim((t - (tInicioBil + idx * 0.28)) / 2.25, 0, 1);
      const qBurst = tramo(t, tBilletes - 0.05 + idx * 0.07, tBilletes + 0.75 + idx * 0.07, ease.out);
      const xB = 342 + idx * 24 + qBurst * (88 + idx * 14) + Math.sin(t * 3.4 + idx) * 14;
      const yB = 548 - idx * 34 - qBurst * (24 + idx * 6) + Math.sin(t * 2.8 + idx * 1.4) * 18;
      const rB = -18 + idx * 11 + Math.sin(t * 4.2 + idx) * 9;
      const opB =
        tramo(t, tBilletes - 1.15 + idx * 0.22, tBilletes - 0.7 + idx * 0.22, ease.out) *
        (1 - tramo(t, tCierre + 0.45 + idx * 0.06, duracion - 0.05, ease.in));
      obj.poner({ x: xB, y: yB, r: rB, s: 0.78 + (fase > 0 ? 0.08 : 0), op: opB });
    });

    // Monedas doradas en capas.frente cayendo en 4.88s
    o.monedasFrente.forEach((m, i) => {
      const t0m = tMoneda + i * 0.22;
      const dt = Math.max(0, t - t0m);
      const opM = t >= t0m ? 1 - tramo(t, duracion - 0.45, duracion - 0.05, ease.in) : 0;
      const xm = 408 + i * 38 + Math.sin(dt * 4 + i) * 12;
      const ym = 450 + dt * dt * 115 + dt * 65;
      m.poner({ x: xm, y: ym, r: dt * 180 * (i % 2 ? 1 : -1), s: 0.85, op: opM });
    });

    // Gran tachón rojo cerrando la fuga en 6.18s
    o.tachon.poner({
      x: 344,
      y: 545,
      s: mezcla(1.45, 0.94, qTachon),
      r: mezcla(12, 0, qTachon),
      op: tramo(t, tCierre - 0.04, tCierre + 0.14, ease.out),
    });

    o.anillo.poner(t, tCierre, { x: 344, y: 545, r0: 32, r1: 195, dur: 0.48 });
    o.chispasFrente.poner(t, tBilletes, {
      origen: { x: 370, y: 545 },
      vel: [130, 265],
      vida: 1.9,
      g: 140,
      semilla: 707,
    });
  },
});
