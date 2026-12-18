// beat_20 — «PRUEBA DEL BILLETE» (Macro borde izquierdo puerta + goma mordiendo billete verde 2.34s -> tirón y sale fácil 3.18s + bomba SALE SIN FRENO -> calor y monedas 1.4x)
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

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('PRUEBA DEL BILLETE', {
    palabraAcento: 'BILLETE',
    colorAcento: PALETA_REFRI.okVerde,
  }),
  bomba: {
    texto: 'SALE SIN FRENO',
    fondo: PALETA_REFRI.caliente,
    color: PALETA_REFRI.marfil,
    fs: 48,
    y: 274,
    t: 3.18,
    rotFinal: -2,
  },
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 120,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.caliente,
      colorHalo: PALETA_REFRI.hielo,
      intensidadHalo: 0.72,
      semilla: 120,
    });

    // Jamba metálica y marco derecho fijo + empaque negro de goma deformable
    const svgMarco = `
      <svg viewBox="0 0 560 480" width="560" height="480">
        <defs>
          <pattern id="b20_ht_puerta" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.4" fill="#182032"/>
          </pattern>
          <linearGradient id="b20_puerta_g" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#58647D"/>
            <stop offset="100%" stop-color="#2D3548"/>
          </linearGradient>
          <linearGradient id="b20_frio_int" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#172A50"/>
            <stop offset="100%" stop-color="#0E172E"/>
          </linearGradient>
        </defs>

        <!-- Interior oscuro del gabinete a la derecha -->
        <rect x="334" y="64" width="186" height="352" rx="16" fill="url(#b20_frio_int)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <!-- Borde metálico del marco fijo -->
        <rect x="308" y="64" width="38" height="352" rx="8" fill="#46536E" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>

        <!-- Empaque de goma negro flojo (suave separación en 3.18s revelando rendija) -->
        <g class="goma-sello">
          <path d="M276 74 H310 V406 H276 C264 406, 260 390, 266 376 V104 C260 90, 264 74, 276 74 Z"
            fill="#161922" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
          <path d="M276 112 V368" fill="none" stroke="#363D4E" stroke-width="4" stroke-linecap="round"/>
        </g>

        <!-- Borde izquierdo de la puerta metálica sólida -->
        <rect x="172" y="54" width="104" height="372" rx="14" fill="url(#b20_puerta_g)" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <rect x="172" y="54" width="104" height="372" rx="14" fill="url(#b20_ht_puerta)" opacity="0.5"/>
        <line x1="184" y1="74" x2="184" y2="406" stroke="${PALETA_REFRI.marfil}" stroke-width="3" opacity="0.24"/>

        <!-- Flechas naranjas de calor colándose por la rendija abierta en 4.24s -->
        <g class="fuga-calor-rendija" opacity="0">
          <path d="M236 168 Q286 154 342 168" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="7.5" stroke-linecap="round"/>
          <path d="M326 156 L346 169 L324 182" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M236 250 Q286 236 342 250" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="8" stroke-linecap="round"/>
          <path d="M326 238 L346 251 L324 264" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M236 332 Q286 318 342 332" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="7.5" stroke-linecap="round"/>
          <path d="M326 320 L346 333 L324 346" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </svg>`;
    const marco = objeto(capas.heroe, svgMarco, 560, 480, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    // Billete verde grande prensado en la junta + mano tirando desde izquierda
    const svgBilleteMano = `
      <svg viewBox="0 0 380 150" width="380" height="150">
        <!-- Billete verde editorial -->
        <rect x="136" y="34" width="224" height="82" rx="10" fill="#2A9D5C" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
        <rect x="148" y="46" width="200" height="58" rx="6" fill="#35B86E" stroke="#1E6B40" stroke-width="3"/>
        <circle cx="248" cy="75" r="20" fill="#227948" stroke="${PALETA_REFRI.marfil}" stroke-width="3"/>
        <text x="248" y="85" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="28" fill="${PALETA_REFRI.marfil}">$</text>

        <!-- Mano desde la izquierda pellizcando el borde del billete -->
        <g class="mano-tiron">
          <rect x="6" y="54" width="66" height="44" rx="8" fill="#2E384D" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>
          <path d="M70 54 C96 46, 128 48, 152 54 C166 57, 166 72, 150 74 L126 76
                   L154 78 C166 80, 164 94, 150 96 C126 100, 94 102, 70 96 Z"
            fill="#DCAA90" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5" stroke-linejoin="round"/>
        </g>
      </svg>`;
    const billeteMano = objeto(capas.heroe, svgBilleteMano, 380, 150, { sombra: 10, colorSombra: PALETA_REFRI.tinta });

    // Monedas doradas cayendo en primer plano 1.4x en 5.72s
    const svgMoneda = `
      <svg viewBox="0 0 76 76" width="76" height="76">
        <circle cx="38" cy="38" r="30" fill="${PALETA_REFRI.tibio}" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
        <circle cx="38" cy="38" r="21" fill="${PALETA_REFRI.tecnico}" stroke="#9C6014" stroke-width="3"/>
        <text x="38" y="48" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="28" fill="${PALETA_REFRI.tinta}">$</text>
      </svg>`;
    const monedasFrente = Array.from({ length: 4 }, () =>
      objeto(capas.frente, svgMoneda, 76, 76, { sombra: 8, colorSombra: PALETA_REFRI.tinta })
    );

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.caliente, grosor: 7.5 });
    const fugaFrente = crearParticulas(capas.frente, 14, 'circulo', {
      colores: [PALETA_REFRI.hielo, PALETA_REFRI.caliente, PALETA_REFRI.okVerde],
    });

    return {
      capas,
      cocina,
      marco,
      gomaSello: marco.el.querySelector('.goma-sello'),
      fugaCalor: marco.el.querySelector('.fuga-calor-rendija'),
      billeteMano,
      monedasFrente,
      anillo,
      fugaFrente,
    };
  },

  render(o, t) {
    const sfx = ANCLAS.beat_20?.sfx || {};
    const tPapel = sfx['banco_cc0/papel_01']?.[0] ?? 2.34;
    const tSale = sfx.barrido_papel?.[0] ?? 3.18;
    const tAire = sfx.aire_ventilacion?.[0] ?? 4.24;
    const tMoneda = sfx.moneda_cae?.[0] ?? 5.72;

    const qEntraBil = tramo(t, tPapel - 0.35, tPapel + 0.1, llegadaConPeso);
    const qSale = tramo(t, tSale - 0.1, tSale + 0.72, anticiparSalida);
    const qPush = tramo(t, tPapel - 0.25, tSale + 0.35, ease.inOut);
    const qCalor = tramo(t, tAire - 0.25, tAire + 0.45, ease.out);
    const qSac =
      tramo(t, tSale - 0.02, tSale + 0.1, ease.out) *
      (1 - tramo(t, tSale + 0.1, tSale + 0.38, ease.out));

    // Encuadre desplazado debajo de bomba SALE SIN FRENO (y: 274)
    const camX = mezcla(356, 336, qPush) + mezcla(0, 32, qCalor);
    const camY = mezcla(556, 540, qPush);
    const zoom = mezcla(1.14, 1.5, qPush) + respirarSutil(t, 2.2, 0.024);
    const rotDeg = mezcla(-0.4, 1.4, qPush);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 7.5,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: 360,
      haloY: 575,
      haloFrioOp: lim(0.68 * (1 - qCalor * 0.45), 0.18, 0.8),
      haloCalorOp: lim(0.2 + qCalor * 0.8, 0, 1.05),
    });

    o.marco.poner({ x: 360, y: 582, s: 1.0, op: 1 });
    if (o.gomaSello) {
      o.gomaSello.setAttribute('transform', `translate(${(-qSale * 10).toFixed(1)} 0)`);
    }
    if (o.fugaCalor) {
      o.fugaCalor.setAttribute('opacity', qCalor.toFixed(2));
      o.fugaCalor.setAttribute('transform', `translate(${(Math.sin(t * 7) * 8).toFixed(1)} 0)`);
    }

    // Billete mordido en junta (x: 248) -> sale fácil hacia la izquierda en 3.18s
    const opBil = tramo(t, tPapel - 0.4, tPapel - 0.05, ease.out) * (1 - tramo(t, tSale + 0.7, tSale + 1.25, ease.inOut));
    o.billeteMano.poner({
      x: mezcla(320, 266, qEntraBil) - mezcla(0, 165, qSale),
      y: 582 + Math.sin(t * 3.5) * 3,
      r: mezcla(0, -10, qSale),
      s: 0.94,
      op: opBil,
    });

    // Monedas cayendo en capas.frente 1.4x en 5.72s..7.13s
    o.monedasFrente.forEach((m, i) => {
      const t0m = tMoneda - 0.35 + i * 0.24;
      const dt = Math.max(0, t - t0m);
      const opM = t >= t0m ? 1 - tramo(t, 6.75, 7.12, ease.in) : 0;
      m.poner({
        x: 344 + (i - 1.5) * 34,
        y: 525 + dt * dt * 135 + dt * 60,
        r: dt * 210 * (i % 2 ? 1 : -1),
        s: 0.84,
        op: opM,
      });
    });

    o.anillo.poner(t, tSale, { x: 256, y: 582, r0: 26, r1: 185, dur: 0.48 });
    o.fugaFrente.poner(t, tAire, {
      origen: { x: 342, y: 582 },
      vel: [110, 235],
      vida: 2.8,
      g: 45,
      semilla: 120,
    });
  },
});
