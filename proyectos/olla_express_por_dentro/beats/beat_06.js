// beat_06 — «120 °C ADENTRO» · Papel 2D Cinético (Stupy Doo · Plano Secuencia Continuo)
// GUION: "El agua sigue líquida hasta llegar a ciento veinte grados. Con veinte grados extra de calor, los frijoles quedan listos en un tercio del tiempo."
import {
  componerBeatPapel2D,
  objeto,
  crearAnillo,
  crearRayas,
  ease,
  tramo,
  mezcla,
  lim,
} from '@libreria/papel2d/index.js';
import { aplicarEntrada2D } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  crearOllaCorte2D,
  crearOdometroTecnico,
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import { camaraOlla, ponerOlla, PIEZAS } from '../utileria/camaraContinua.js';

function crearBarraComparativa3X(padre) {
  const svg = `
    <svg viewBox="0 0 220 76" width="220" height="76">
      <!-- Barra superior de referencia: 3 bloques -->
      <rect x="8" y="8" width="62" height="16" rx="3" fill="${PALETA.aceroOscuro}" opacity="0.72"/>
      <rect x="76" y="8" width="62" height="16" rx="3" fill="${PALETA.aceroOscuro}" opacity="0.72"/>
      <rect x="144" y="8" width="62" height="16" rx="3" fill="${PALETA.aceroOscuro}" opacity="0.72"/>
      <!-- Barra inferior express: se acorta de 3 bloques a 1 bloque + 3X grande -->
      <rect x="8" y="38" width="62" height="24" rx="4" fill="${PALETA.cobre}"/>
      <rect class="bloque-2" x="76" y="38" width="62" height="24" rx="4" fill="${PALETA.laton}"/>
      <rect class="bloque-3" x="144" y="38" width="62" height="24" rx="4" fill="${PALETA.laton}"/>
      <g class="sello-3x" opacity="0">
        <text x="128" y="60" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-weight="900" font-size="28" fill="${PALETA.laton}">3X</text>
      </g>
    </svg>`;
  const obj = objeto(padre, svg, 220, 76, { sombra: 0 });
  const b2 = obj.el.querySelector('.bloque-2');
  const b3 = obj.el.querySelector('.bloque-3');
  const sello = obj.el.querySelector('.sello-3x');

  return {
    obj,
    actualizar(t, pAcortar) {
      const q = ease.out(lim(pAcortar));
      if (b2) {
        const s2 = Math.max(0.001, 1 - lim(q * 1.4));
        b2.setAttribute('transform', `translate(76 50) scale(${s2.toFixed(3)} 1) translate(-76 -50)`);
        b2.setAttribute('opacity', (1 - lim(q * 1.35)).toFixed(2));
      }
      if (b3) {
        const s3 = Math.max(0.001, 1 - lim(q * 1.8));
        b3.setAttribute('transform', `translate(144 50) scale(${s3.toFixed(3)} 1) translate(-144 -50)`);
        b3.setAttribute('opacity', (1 - lim(q * 1.7)).toFixed(2));
      }
      if (sello) {
        const pSello = lim((q - 0.35) / 0.65);
        const pulso = 1 + Math.sin(t * 7.5) * 0.04 * pSello;
        sello.setAttribute('opacity', pSello.toFixed(2));
        sello.setAttribute('transform', `translate(128 50) scale(${(mezcla(0.65, 1, ease.back(pSello)) * pulso).toFixed(3)}) translate(-128 -50)`);
      }
    },
  };
}

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('120 °C ADENTRO', {
    palabraAcento: '120 °C',
    colorAcento: PALETA.laton,
  }),
  bomba: false,
  subtitulos: false,
  transicion: false,
  camara: false,

  construir({ capas }) {
    const fondoTec = poblarFondoTecnico(capas.fondo, 'pizarra', 61);
    const medioTec = poblarMedioTecnico(capas.medio, {
      color: PALETA.laton,
      alerta: false,
    });
    const olla = crearOllaCorte2D(capas.heroe, { semilla: 6 });
    const odometro = crearOdometroTecnico(capas.heroe, {
      valorInicial: '100 °C',
      colorAcento: PALETA.laton,
      ancho: 180,
    });
    const barra3x = crearBarraComparativa3X(capas.heroe);
    const frenteVapor = crearFrenteVapor(capas.frente, {
      color: PALETA.laton,
      cantidad: 10,
      semilla: 66,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.laton, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.cobre, grosor: 4 });

    return { fondoTec, medioTec, olla, odometro, barra3x, frenteVapor, anillo, rayas };
  },

  render(o, t, { ctx, tBomba, progreso, duracion }) {
    const pBomba = lim(tBomba / Math.max(0.1, duracion));

    // Cámara continua centrada sobre el agua a 120 °C
    const cam = camaraOlla(6, t, duracion, { tBomba });

    // Fase A: entrada minimalista de termómetro vertical y barra 3X
    const pEntOdo = tramo(t, 0.14, 0.58, ease.back);
    const pEntBarra = tramo(t, 0.3, 0.8, ease.out);

    // Fase B: golpe en tBomba (salto a 120 °C + acortamiento de 3 bloques a 1)
    const pSaltoTemp = tramo(t, tBomba - 0.15, tBomba + 0.52, ease.expoOut);
    const pAcortar = tramo(t, tBomba + 0.08, tBomba + 0.82, ease.out);

    // Fase C: vida continua notoria entre 50 %, 75 % y 92 %
    const pulsoC = t >= tBomba ? Math.sin((t - tBomba) * 7.2) * 0.025 : 0;

    o.fondoTec.actualizar(t, { intensidad: mezcla(0.9, 1.35, pSaltoTemp), cam });
    o.medioTec.actualizar(t, { op: tramo(t, 0.04, 0.35) });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: mezcla(1.0, 1.25, pSaltoTemp),
      nivelAgua: 0.64,
      hervor: 1.0,
      empaque: 1,
      pestanas: 1,
      vaporInterno: 0.9,
      flechasPresion: 0.85,
      vibrarTapa: 0.12 + 0.14 * pSaltoTemp,
    });

    // Termómetro vertical estilo Stupy Doo en (555, 390)
    const tempBase = 100 + Math.round(tramo(t, 0.3, tBomba - 0.15, ease.lineal) * 4 + pSaltoTemp * 16);
    const tempFinal = Math.min(120, tempBase);
    const colorOdo = pSaltoTemp > 0.55 ? PALETA.flama : PALETA.laton;
    o.odometro.fijar(`${tempFinal} °C`, colorOdo);
    aplicarEntrada2D(o.odometro.obj, pEntOdo, {
      tipo: 'deslizar',
      direccion: 'der',
      distancia: 48,
      x: 555,
      y: 390 + Math.sin(t * 3.8) * 3,
      s: 1 + pulsoC,
    });

    // Barra comparativa 3X pura abajo derecha (cero texto < 24 px)
    aplicarEntrada2D(o.barra3x.obj, pEntBarra, {
      tipo: 'deslizar',
      direccion: 'abajo',
      distancia: 44,
      x: 545,
      y: 872 + Math.cos(t * 3.2) * 3,
      s: 1,
    });
    o.barra3x.actualizar(t, pAcortar);

    // Capa frente: vapor + anillo sobre el agua en mundo y rayas en el termómetro
    const pAgua = cam.aPantalla(PIEZAS.agua[0], PIEZAS.agua[1]);
    o.frenteVapor.actualizar(t, { intensidad: mezcla(0.95, 1.35, pSaltoTemp) });
    o.anillo.poner(t, tBomba, { x: pAgua.x, y: pAgua.y, r0: 36, r1: 200, dur: 0.36, col: PALETA.laton });
    o.rayas.poner(t, tBomba, { x: 555, y: 390, r0: 44, r1: 140, largo: 28, dur: 0.28, col: PALETA.cobre });

    // FX de pantalla en tBomba
    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();
    fx.flash(progreso, { inicio: pBomba, duracion: 0.075, intensidad: 0.24, color: PALETA.laton });
    fx.lineasImpacto(progreso, {
      inicio: pBomba,
      duracion: 0.16,
      cantidad: 12,
      color: 'rgba(226,201,59,0.32)',
      centro: [pAgua.x, pAgua.y],
      intensidad: 0.8,
    });
  },
});
