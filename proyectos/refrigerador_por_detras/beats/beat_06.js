// beat_06 — «SE VUELVE GAS» (Corte macro de tubo diagonal 1.15x->1.95x: líquido azul -> ebullición gas naranja 3.48s -> saturación 100% 4.98/5.90s)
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

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('SE VUELVE GAS', {
    palabraAcento: 'GAS',
    colorAcento: PALETA_REFRI.tibio,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 106,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: false,
      acento: PALETA_REFRI.tibio,
      colorHalo: PALETA_REFRI.hielo,
      intensidadHalo: 0.8,
      semilla: 106,
    });

    // Corte macro transversal de UN tubo único en diagonal ascendente + indicador radial editorial 100%
    const burbujasSvg = Array.from({ length: 14 }, (_, i) => {
      const cx = 148 + (i % 7) * 52;
      const cy = 222 + ((i * 23) % 72);
      const r = 7 + (i % 4) * 4.5;
      return `<circle class="burbuja-gas" cx="${cx}" cy="${cy}" r="${r}" fill="${PALETA_REFRI.tibio}" stroke="${PALETA_REFRI.tinta}" stroke-width="2.5" opacity="0"/>`;
    }).join('');

    const svgMacroTubo = `
      <svg viewBox="0 0 600 540" width="600" height="540">
        <defs>
          <linearGradient id="b06_metal_corte" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#606F8E"/>
            <stop offset="50%" stop-color="#333E54"/>
            <stop offset="100%" stop-color="#1E2534"/>
          </linearGradient>
          <linearGradient id="b06_mezcla_fluido" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="${PALETA_REFRI.frio}"/>
            <stop class="stop-frente" offset="38%" stop-color="${PALETA_REFRI.hielo}"/>
            <stop class="stop-gas" offset="62%" stop-color="${PALETA_REFRI.tibio}"/>
            <stop offset="100%" stop-color="${PALETA_REFRI.caliente}"/>
          </linearGradient>
          <clipPath id="b06_clip_int">
            <rect x="46" y="198" width="508" height="122" rx="18"/>
          </clipPath>
        </defs>

        <!-- Cuerpo exterior seccionado en diagonal -22° -->
        <g transform="rotate(-22 300 265)">
          <ellipse cx="300" cy="404" rx="235" ry="22" fill="#05070B" opacity="0.72"/>
          <!-- Paredes metálicas superior e inferior -->
          <rect x="28" y="176" width="544" height="166" rx="26" fill="url(#b06_metal_corte)" stroke="${PALETA_REFRI.tinta}" stroke-width="6"/>
          <!-- Cavidad interior del corte -->
          <rect x="46" y="198" width="508" height="122" rx="16" fill="#0F182D" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5"/>

          <g clip-path="url(#b06_clip_int)">
            <!-- Líquido azul base -->
            <rect class="capa-liquido" x="46" y="198" width="508" height="122" fill="url(#b06_mezcla_fluido)" opacity="0.92"/>
            <!-- Onda de gas expandiéndose desde derecha -->
            <rect class="capa-gas" x="180" y="198" width="380" height="122" fill="${PALETA_REFRI.caliente}" opacity="0"/>
            <path class="flujo-ondas" d="M56 244 Q140 220 220 244 T384 244 T544 244"
              fill="none" stroke="${PALETA_REFRI.marfil}" stroke-width="5" stroke-dasharray="24 18" opacity="0.65"/>
            <path class="flujo-ondas" d="M56 278 Q140 298 220 278 T384 278 T544 278"
              fill="none" stroke="${PALETA_REFRI.hielo}" stroke-width="4.5" stroke-dasharray="18 16" opacity="0.7"/>
            <!-- Burbujas en expansión -->
            ${burbujasSvg}
          </g>

          <!-- Chispas de calor entrando desde abajo hacia el tubo -->
          <g class="calor-entrada">
            <path d="M170 392 V336 M156 350 L170 332 L184 350" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M292 392 V336 M278 350 L292 332 L306 350" fill="none" stroke="${PALETA_REFRI.tibio}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M414 392 V336 M400 350 L414 332 L428 350" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </g>

        <!-- Indicador circular editorial integrado junto a la zona de gas (cero tarjetita HUD) -->
        <g class="medidor-carga" opacity="0">
          <circle cx="290" cy="148" r="56" fill="#141B2B" stroke="${PALETA_REFRI.tinta}" stroke-width="6"/>
          <circle cx="290" cy="148" r="42" fill="none" stroke="#28334A" stroke-width="10"/>
          <circle class="arco-lleno" cx="290" cy="148" r="42" fill="none" stroke="${PALETA_REFRI.caliente}" stroke-width="10"
            stroke-linecap="round" stroke-dasharray="264" stroke-dashoffset="264" transform="rotate(-90 290 148)"/>
          <text class="txt-lleno" x="290" y="159" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="30"
            fill="${PALETA_REFRI.marfil}" stroke="${PALETA_REFRI.tinta}" stroke-width="5" paint-order="stroke fill">100%</text>
        </g>
      </svg>`;
    const tuboMacro = objeto(capas.heroe, svgMacroTubo, 600, 540, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.tibio, grosor: 7.5 });
    const particulasFrente = crearParticulas(capas.frente, 16, 'circulo', {
      colores: [PALETA_REFRI.tibio, PALETA_REFRI.caliente, PALETA_REFRI.hielo],
    });

    return {
      capas,
      cocina,
      tuboMacro,
      capaGas: tuboMacro.el.querySelector('.capa-gas'),
      flujoOndas: Array.from(tuboMacro.el.querySelectorAll('.flujo-ondas')),
      burbujas: Array.from(tuboMacro.el.querySelectorAll('.burbuja-gas')),
      calorEntrada: tuboMacro.el.querySelector('.calor-entrada'),
      medidor: tuboMacro.el.querySelector('.medidor-carga'),
      arcoLleno: tuboMacro.el.querySelector('.arco-lleno'),
      txtLleno: tuboMacro.el.querySelector('.txt-lleno'),
      anillo,
      particulasFrente,
    };
  },

  render(o, t, { duracion }) {
    const sfx = ANCLAS.beat_06?.sfx || {};
    const tBurbuja = sfx['banco_cc0/burbuja_02']?.[0] ?? 3.48;
    const tTick1 = sfx['banco_cc0/tick_cuenta_01']?.[0] ?? 4.98;
    const tTick2 = sfx['banco_cc0/tick_01']?.[0] ?? 5.9;

    const qPush = tramo(t, 0.25, tBurbuja + 0.55, anticiparSalida);
    const qGas = tramo(t, tBurbuja - 0.12, tBurbuja + 0.65, ease.inOut);
    const qPulso1 =
      tramo(t, tTick1 - 0.04, tTick1 + 0.14, ease.out) *
      (1 - tramo(t, tTick1 + 0.14, tTick1 + 0.45, ease.out));
    const qPulso2 =
      tramo(t, tTick2 - 0.04, tTick2 + 0.14, ease.out) *
      (1 - tramo(t, tTick2 + 0.14, tTick2 + 0.5, ease.out));
    const qSac =
      tramo(t, tBurbuja - 0.02, tBurbuja + 0.12, ease.out) *
      (1 - tramo(t, tBurbuja + 0.12, tBurbuja + 0.45, ease.out)) +
      (qPulso1 + qPulso2) * 0.7;

    const camX = mezcla(342, 412, qPush) + mezcla(0, -14, tramo(t, tTick1, duracion, ease.inOut));
    const camY = mezcla(572, 514, qPush);
    const zoom =
      mezcla(1.15, 1.82, qPush) +
      mezcla(0, 0.13, tramo(t, tTick1, duracion, ease.out)) +
      respirarSutil(t, 2.0, 0.03);
    const rotDeg = mezcla(0.5, -1.5, qPush);

    aplicarCamaraEditorial(o.capas, {
      x: camX,
      y: camY,
      zoom,
      rotDeg,
      sacudida: qSac * 8.5,
      t,
    });

    o.cocina.actualizar(t, {
      haloX: camX,
      haloY: camY,
      haloFrioOp: lim(0.8 * (1 - qGas), 0.08, 0.9),
      haloCalorOp: lim(0.25 + qGas * 0.85, 0, 1.1),
    });

    o.tuboMacro.poner({ x: 360, y: 556, s: 1.0, op: 1 });
    if (o.capaGas) o.capaGas.setAttribute('opacity', (qGas * 0.82).toFixed(2));
    o.flujoOndas.forEach((fEl, i) => {
      const vel = i === 0 ? 155 : 120;
      fEl.setAttribute('stroke-dashoffset', (-(t * vel)).toFixed(1));
    });

    // Burbujas expandiéndose continuamente tras 3.48s hasta el final
    o.burbujas.forEach((bEl, i) => {
      const fase = (t * (0.9 + (i % 3) * 0.35) + i * 0.19) % 1;
      const dx = mezcla(0, 48, fase);
      const dy = mezcla(18, -32, fase);
      const sc = 0.75 + 0.55 * fase + qGas * 0.35;
      bEl.setAttribute('opacity', (qGas * (1 - fase * 0.55) * 0.92).toFixed(2));
      bEl.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)}) scale(${sc.toFixed(2)})`);
    });

    if (o.calorEntrada) {
      const yPulse = Math.sin(t * 7) * 7;
      o.calorEntrada.setAttribute('transform', `translate(0 ${yPulse.toFixed(1)})`);
      o.calorEntrada.setAttribute('opacity', lim(1 - qGas * 0.7, 0.25, 1).toFixed(2));
    }

    // Medidor radial integrado sube a 100% en la zona de ticks (4.98 / 5.90s)
    const opMed = tramo(t, tBurbuja + 0.35, tTick1, ease.out);
    const pct = Math.round(mezcla(45, 100, tramo(t, tBurbuja + 0.2, tTick1 + 0.25, ease.out)));
    if (o.medidor) {
      const sMed = 1 + (qPulso1 + qPulso2) * 0.14;
      o.medidor.setAttribute('opacity', opMed.toFixed(2));
      o.medidor.setAttribute('transform', `translate(290 148) scale(${sMed.toFixed(3)}) translate(-290 -148)`);
    }
    if (o.arcoLleno) {
      o.arcoLleno.setAttribute('stroke-dashoffset', (264 * (1 - pct / 100)).toFixed(1));
    }
    if (o.txtLleno) o.txtLleno.textContent = `${pct}%`;

    o.anillo.poner(t, tBurbuja, { x: 410, y: 515, r0: 28, r1: 195, dur: 0.52 });
    o.particulasFrente.poner(t, tBurbuja, {
      origen: { x: 405, y: 520 },
      vel: [110, 240],
      vida: 2.6,
      g: -95,
      semilla: 606,
    });
  },
});
