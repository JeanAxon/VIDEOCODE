// beat_21 — «¿CUÁNTO DEJASTE?» (Borde trasero sólido + pared con cinta métrica amarilla gigante 0·5·10 cm + encuesta limpia interactiva 0.52s/3.02s/4.50s)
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

export const beat21 = componerBeatPapel2D({
  numero: 21,
  anclas: ANCLAS,
  fondo: PALETA_REFRI.pizarra,
  velos: true,
  titular: titularEditorial('¿CUÁNTO DEJASTE?', {
    palabraAcento: 'DEJASTE',
    colorAcento: PALETA_REFRI.tecnico,
  }),
  bomba: false,
  subtitulos: true,
  camara: () => null,
  transicion: false,
  semilla: 121,

  construir({ capas }) {
    const cocina = dibujarCocinaBase(capas.fondo, {
      mostrarCocina: true,
      acento: PALETA_REFRI.tecnico,
      colorHalo: PALETA_REFRI.okVerde,
      intensidadHalo: 0.72,
      ySuelo: 816,
      semilla: 121,
    });

    // Borde trasero del refri a la izquierda + pared a la derecha + gran cinta métrica amarilla 0·5·10 cm + encuesta limpia
    const svgEncuestaRegla = `
      <svg viewBox="0 0 580 520" width="580" height="520">
        <defs>
          <pattern id="b21_ht" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="1.4" fill="#171D2A"/>
          </pattern>
        </defs>

        <!-- Borde trasero del refri sólido (izquierda) y pared (derecha) -->
        <rect x="44" y="46" width="124" height="420" rx="14" fill="#323B4F" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <rect x="44" y="46" width="124" height="420" rx="14" fill="url(#b21_ht)" opacity="0.52"/>
        <path d="M168 88 V364" stroke="${PALETA_REFRI.tinta}" stroke-width="10" stroke-linecap="round"/>
        <path d="M168 88 V364" stroke="${PALETA_REFRI.caliente}" stroke-width="4.5" stroke-linecap="round"/>

        <rect x="430" y="46" width="106" height="420" rx="10" fill="#272E3F" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
        <rect x="430" y="46" width="106" height="420" rx="10" fill="url(#b21_ht)" opacity="0.58"/>

        <!-- Franja verde de ventilación iluminada en 4.50s -->
        <rect class="franja-aire" x="176" y="64" width="248" height="384" rx="10" fill="${PALETA_REFRI.okVerde}" opacity="0"/>

        <!-- GRAN CINTA MÉTRICA AMARILLA EDITORIAL (0 · 5 · 10 cm) arriba -->
        <g class="cinta-metrica">
          <rect x="168" y="88" width="262" height="74" rx="10" fill="${PALETA_REFRI.tecnico}" stroke="${PALETA_REFRI.tinta}" stroke-width="5"/>
          <g stroke="${PALETA_REFRI.tinta}" stroke-width="3.5" stroke-linecap="round">
            <line x1="184" y1="88" x2="184" y2="114"/>
            <line x1="234" y1="88" x2="234" y2="106"/>
            <line x1="298" y1="88" x2="298" y2="118"/>
            <line x1="358" y1="88" x2="358" y2="106"/>
            <line x1="414" y1="88" x2="414" y2="114"/>
          </g>
          <text x="192" y="148" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PALETA_REFRI.tinta}">0</text>
          <text x="298" y="148" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PALETA_REFRI.tinta}">5</text>
          <text class="txt-10cm" x="382" y="148" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="25" fill="${PALETA_REFRI.tinta}">10 cm</text>
        </g>

        <!-- Tarjeta visual limpia de encuesta (2 opciones grandes sin texto menudo) -->
        <g class="tarjeta-encuesta">
          <rect x="184" y="218" width="230" height="202" rx="22" fill="#141A29" stroke="${PALETA_REFRI.tinta}" stroke-width="5.5"/>
          <!-- Opción A: 0 cm (tache rojo) -->
          <g class="opc-cero">
            <rect x="204" y="242" width="190" height="68" rx="14" fill="#22293B" stroke="${PALETA_REFRI.tinta}" stroke-width="4"/>
            <circle cx="238" cy="276" r="18" fill="${PALETA_REFRI.caliente}" stroke="${PALETA_REFRI.tinta}" stroke-width="3"/>
            <path d="M230 268 L246 284 M246 268 L230 284" stroke="${PALETA_REFRI.marfil}" stroke-width="4" stroke-linecap="round"/>
            <text x="318" y="287" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="30" fill="${PALETA_REFRI.marfil}">0 cm</text>
          </g>
          <!-- Opción B: 10 cm (seleccionada en 3.02s) -->
          <g class="opc-diez">
            <rect class="caja-diez" x="204" y="328" width="190" height="72" rx="14" fill="#1C3A2B" stroke="${PALETA_REFRI.okVerde}" stroke-width="4.5"/>
            <circle cx="238" cy="364" r="18" fill="${PALETA_REFRI.okVerde}" stroke="${PALETA_REFRI.tinta}" stroke-width="3"/>
            <path d="M228 364 L235 371 L248 356" fill="none" stroke="${PALETA_REFRI.tinta}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="318" y="375" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="30" fill="${PALETA_REFRI.marfil}">10 cm</text>
          </g>
        </g>
      </svg>`;
    const escena = objeto(capas.heroe, svgEncuestaRegla, 580, 520, { sombra: 14, colorSombra: PALETA_REFRI.tinta });

    const anillo = crearAnillo(capas.frente, { color: PALETA_REFRI.tecnico, grosor: 7.5 });
    const chispasFrente = crearParticulas(capas.frente, 14, 'cuadro', {
      colores: [PALETA_REFRI.tecnico, PALETA_REFRI.okVerde, PALETA_REFRI.marfil],
    });

    return {
      capas,
      cocina,
      escena,
      cinta: escena.el.querySelector('.cinta-metrica'),
      franjaAire: escena.el.querySelector('.franja-aire'),
      tarjeta: escena.el.querySelector('.tarjeta-encuesta'),
      opcDiez: escena.el.querySelector('.opc-diez'),
      anillo,
      chispasFrente,
    };
  },

  render(o, t) {
    const sfx = ANCLAS.beat_21?.sfx || {};
    const tPop = sfx['banco_cc0/pop_entrada_01']?.[0] ?? 0.52;
    const tClick = sfx.click_ui?.[0] ?? 3.02;
    const tCm = sfx['banco_cc0/tick_cuenta_01']?.[0] ?? 4.5;

    const qRegla = tramo(t, tPop - 0.15, tPop + 0.45, llegadaConPeso);
    const qClick = tramo(t, tClick - 0.08, tClick + 0.25, anticiparSalida);
    const qCm = tramo(t, tCm - 0.08, tCm + 0.35, llegadaConPeso);
    const qPush = tramo(t, tPop, tCm + 0.2, ease.inOut);

    const zoom = mezcla(1.06, 1.28, qPush) + respirarSutil(t, 2.2, 0.022);
    const camX = 360;
    const camY = mezcla(564, 540, qPush);
    const rotDeg = mezcla(-0.4, 0.8, qPush);

    aplicarCamaraEditorial(o.capas, { x: camX, y: camY, zoom, rotDeg, t });

    o.cocina.actualizar(t, {
      haloX: 360,
      haloY: 540,
      haloFrioOp: lim(0.55 + qCm * 0.45, 0.2, 1.05),
      haloCalorOp: lim(0.25 * (1 - qCm * 0.6), 0.05, 0.35),
    });

    o.escena.poner({ x: 360, y: 552, s: 1.0, op: 1 });

    if (o.cinta) {
      const sxC = mezcla(0.18, 1.0, qRegla);
      o.cinta.setAttribute('transform', `translate(168 0) scale(${sxC.toFixed(3)} 1) translate(-168 0)`);
    }
    if (o.tarjeta) {
      o.tarjeta.setAttribute('opacity', tramo(t, tPop + 0.1, tPop + 0.45, ease.out).toFixed(2));
    }
    if (o.opcDiez) {
      const sOpc = 1 + qClick * 0.07 + qCm * Math.abs(Math.sin(t * 5.5)) * 0.04;
      o.opcDiez.setAttribute('transform', `translate(299 364) scale(${sOpc.toFixed(3)}) translate(-299 -364)`);
    }
    if (o.franjaAire) {
      o.franjaAire.setAttribute('opacity', lim(qCm * (0.14 + 0.08 * Math.sin(t * 5.2)), 0, 0.25).toFixed(2));
    }

    o.anillo.poner(t, tCm, { x: 360, y: 460, r0: 28, r1: 185, dur: 0.48 });
    o.chispasFrente.poner(t, tCm - 0.1, {
      origen: { x: 360, y: 460 },
      vel: [105, 225],
      vida: 2.55,
      g: -85,
      semilla: 121,
    });
  },
});
