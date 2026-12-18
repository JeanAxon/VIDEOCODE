// beat_19 — «REGLA DE DOS TERCIOS» (plano secuencia continuo, estilo Stupy Doo sin textos chicos)
// GUION: "Y si nunca la llenas más arriba de dos tercios, le dejas espacio libre a la espuma para que jamás alcance a tapar el tubito."
import {
  objeto,
  ease,
  tramo,
  mezcla,
  lim,
  componerBeatPapel2D,
  crearAnillo,
  crearRayas,
} from '@libreria/papel2d/index.js';
import { aplicarEntrada2D, oscilacion } from '@libreria/ritmo.js';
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
import {
  camaraOlla,
  ponerOlla,
  localAMundo,
} from '../utileria/camaraContinua.js';

const POS_LINEA_23 = localAMundo(240, 248);

function crearInsigniaEspacioLibre(padre) {
  const svg = `
    <svg viewBox="0 0 210 56" width="210" height="56">
      <line x1="16" y1="10" x2="194" y2="10" stroke="${PALETA.aguaClara}" stroke-width="2" stroke-dasharray="6 5" opacity="0.65"/>
      <text x="105" y="44" text-anchor="middle" font-family="'JetBrains Mono', monospace"
        font-weight="900" font-size="28" fill="${PALETA.aguaClara}">1/3 LIBRE</text>
    </svg>`;
  return objeto(padre, svg, 210, 56, { sombra: 0 });
}

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('REGLA DE DOS TERCIOS', { palabraAcento: 'TERCIOS', colorAcento: PALETA.aguaClara }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  construir({ capas }) {
    const bg = poblarFondoTecnico(capas.fondo, 'pizarra', 190);
    const medio = poblarMedioTecnico(capas.medio, {
      etiqueta: '',
      color: PALETA.aguaClara,
      alerta: false,
    });

    const olla = crearOllaCorte2D(capas.heroe, { semilla: 19 });
    const odo = crearOdometroTecnico(capas.heroe, {
      valorInicial: 'LLENO',
      colorAcento: PALETA.cobre,
      ancho: 188,
    });
    const espacio = crearInsigniaEspacioLibre(capas.heroe);

    const vapor = crearFrenteVapor(capas.frente, {
      color: PALETA.aguaClara,
      cantidad: 10,
      semilla: 19,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.petroleo, grosor: 5 });
    const rayas = crearRayas(capas.frente, { cantidad: 8, color: PALETA.aguaClara, grosor: 4 });

    return { bg, medio, olla, odo, espacio, vapor, anillo, rayas, fx: null };
  },
  render(o, t, { ctx, tBomba, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const pBomba = lim(tBomba / Math.max(0.1, duracion));

    // Fase A: nivel baja de 0.85 a 0.62
    const pBajada = tramo(t, 0.25, tBomba, ease.inOut);
    const pOdo = tramo(t, 0.22, 0.66, ease.back);

    // Fase B: en tBomba pasa a 2/3 OK y aparece 1/3 LIBRE (>= 28 px)
    const yaSeguro = t >= tBomba;
    const pEsp = tramo(t, tBomba + 0.05, tBomba + 0.45, ease.back);

    // Fase C: nivel seguro con oleaje vivo y válvula chiflando sin obstrucción
    const nivelBase = mezcla(0.85, 0.62, pBajada);
    const nivelVivo = nivelBase + Math.sin(t * 4.2) * 0.015;

    const cam = camaraOlla(19, t, duracion, { tBomba, punch: 0.05 });

    o.bg.actualizar(t, { intensidad: mezcla(1.15, 0.92, pBajada), cam });
    o.medio.actualizar(t, { op: 1 });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.1,
      nivelAgua: nivelVivo,
      hervor: 0.85,
      empaque: 1,
      pestanas: 1,
      valvulaReg: 1,
      pesoBaila: mezcla(0.35, 0.76, pBajada),
      obstruccion: lim(1 - pBajada * 1.35) * 0.7,
      valvulaSeg: 1,
      seguroBloqueo: 1,
      pernoArriba: 1,
      difusor: 1,
      calorParejo: 0.85,
      reglaDosTercios: 1,
    });

    // Indicador LLENO -> 2/3 OK (36 px) y 1/3 LIBRE (28 px) abajo
    aplicarEntrada2D(o.odo.obj, pOdo, {
      tipo: 'deslizar',
      direccion: 'abajo',
      distancia: 32,
      x: 220,
      y: 875 + oscilacion(t, { frecuencia: 2.2, amplitud: 2.2 }),
      s: yaSeguro ? 0.96 + 0.025 * Math.sin(t * 7.5) : 0.94,
      r: 0,
    });
    o.odo.fijar(yaSeguro ? '2/3 OK' : 'LLENO', yaSeguro ? PALETA.aguaClara : PALETA.cobre);

    aplicarEntrada2D(o.espacio, pEsp, {
      tipo: 'deslizar',
      direccion: 'abajo',
      distancia: 32,
      x: 510,
      y: 875 + oscilacion(t, { frecuencia: 1.9, amplitud: 2.2, fase: 1.2 }),
      s: 0.98,
      r: 0,
    });

    // Capa frente + impactos proyectados a la línea 2/3 del agua + FX pantalla
    const p23 = cam.aPantalla(POS_LINEA_23[0], POS_LINEA_23[1]);
    o.vapor.actualizar(t, { intensidad: 1.05 });
    o.anillo.poner(t, tBomba, { x: p23.x, y: p23.y, r0: 30, r1: 195, dur: 0.38, col: PALETA.petroleo });
    o.rayas.poner(t, tBomba, { x: p23.x, y: p23.y, r0: 44, r1: 175, largo: 30, dur: 0.28, col: PALETA.aguaClara });

    fx.ocultarTodo();
    fx.lineasImpacto(progreso, {
      inicio: pBomba,
      duracion: 0.10,
      color: PALETA.aguaClara,
      intensidad: 0.32,
    });
  },
});
