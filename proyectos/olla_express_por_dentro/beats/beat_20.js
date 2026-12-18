// beat_20 — «CONSTRUISTE UNA OLLA» (plano secuencia continuo — cierre triunfal Stupy Doo)
// GUION: "Ya sabes por qué chifla y por qué no explota. Felicidades, construiste una olla express."
import {
  objeto,
  ease,
  tramo,
  mezcla,
  lim,
  componerBeatPapel2D,
  crearAnillo,
  crearRayas,
  crearParticulas,
} from '@libreria/papel2d/index.js';
import { escalonar } from '@libreria/ritmo.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  titularStupy,
  poblarFondoTecnico,
  poblarMedioTecnico,
  crearOllaCorte2D,
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import {
  camaraOlla,
  ponerOlla,
  ponerEnMundo,
  PIEZAS,
} from '../utileria/camaraContinua.js';

const PUNTOS_CINCO_PIEZAS = [
  PIEZAS.empaqueIzq,
  PIEZAS.valvulaReg,
  PIEZAS.valvulaSeg,
  PIEZAS.mangoDer,
  PIEZAS.fondo,
];

function crearPuntoLuminosoLaton(padre) {
  const svg = `
    <svg viewBox="0 0 64 64" width="64" height="64" style="overflow:visible">
      <circle class="aro-ext" cx="32" cy="32" r="24" fill="none" stroke="${PALETA.laton}" stroke-width="2.2" stroke-dasharray="5 5" opacity="0.78"/>
      <circle class="aro-med" cx="32" cy="32" r="14" fill="none" stroke="${PALETA.laton}" stroke-width="2.8"/>
      <circle class="nucleo" cx="32" cy="32" r="6" fill="${PALETA.laton}"/>
    </svg>`;
  const obj = objeto(padre, svg, 64, 64, { sombra: 0 });
  return {
    obj,
    aroExt: obj.el.querySelector('.aro-ext'),
  };
}

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('CONSTRUISTE UNA OLLA', { palabraAcento: 'CONSTRUISTE', colorAcento: PALETA.laton }),
  bomba: false,
  subtitulos: false,
  camara: false,
  transicion: false,
  construir({ capas }) {
    const bg = poblarFondoTecnico(capas.fondo, 'pizarra', 200);
    const medio = poblarMedioTecnico(capas.medio, {
      etiqueta: '',
      color: PALETA.laton,
      alerta: false,
    });

    const olla = crearOllaCorte2D(capas.heroe, { semilla: 20 });
    const puntos = PUNTOS_CINCO_PIEZAS.map(() => crearPuntoLuminosoLaton(capas.heroe));

    const vapor = crearFrenteVapor(capas.frente, {
      color: PALETA.laton,
      cantidad: 12,
      semilla: 20,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.laton, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.laton, grosor: 4 });
    const particulas = crearParticulas(capas.frente, 20, 'papel', {
      colores: [PALETA.laton, PALETA.cobre, PALETA.aguaClara, PALETA.crema],
    });

    return { bg, medio, olla, puntos, vapor, anillo, rayas, particulas, fx: null };
  },
  render(o, t, { ctx, tBomba, duracion, progreso }) {
    const fx = o.fx || (o.fx = crearFXPantalla(null, { ctx }));
    const pBomba = lim(tBomba / Math.max(0.1, duracion));

    // Fase A: cámara abre al plano general y se encienden en secuencia los 5 puntos en latón
    const pSec = tramo(t, 0.20, Math.max(1.4, tBomba + 0.15), ease.lineal);

    // Fase B/C: golpe festivo en tBomba + zoom celebratorio continuo sCierre (nunca se congela)
    const pFiesta = tramo(t, tBomba, tBomba + 0.35, ease.out);
    const pCierre = tramo(t, tBomba, duracion, ease.lineal);
    const sCierre = mezcla(1.0, 1.07, pCierre);

    const camBase = camaraOlla(20, t, duracion, { tBomba, punch: 0.06 });
    const cam = {
      ...camBase,
      z: camBase.z * sCierre,
      s: camBase.s * sCierre,
      aPantalla(wx, wy) {
        const p = camBase.aPantalla(wx, wy);
        return {
          x: camBase.ax + (p.x - camBase.ax) * sCierre,
          y: camBase.ay + (p.y - camBase.ay) * sCierre,
          s: p.s * sCierre,
        };
      },
    };

    o.bg.actualizar(t, { intensidad: mezcla(1.0, 1.45, pFiesta), cam });
    o.medio.actualizar(t, { op: 1 });

    // Desarme instantáneo al inicio (vista explosiva) -> ensamble de golpe en tBomba
    const qDesarme = 1 - tramo(t, Math.max(0.4, tBomba - 0.55), tBomba, ease.back);
    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.15 + 0.08 * Math.sin(t * 11),
      nivelAgua: 0.62,
      hervor: 0.9,
      empaque: 1,
      pestanas: 1,
      valvulaReg: 1,
      pesoBaila: 0.85,
      desarme: qDesarme,
      valvulaSeg: 1,
      seguroBloqueo: 1,
      pernoArriba: 1,
      difusor: 1,
      calorParejo: 1,
      vaporInterno: 0.65,
    });

    // 5 anillos/puntos luminosos en latón directamente sobre las 5 piezas en el mundo
    for (let i = 0; i < o.puntos.length; i += 1) {
      const [wx, wy] = PUNTOS_CINCO_PIEZAS[i];
      const pi = escalonar(i, o.puntos.length, pSec, {
        inicio: 0.0,
        fin: 0.95,
        solape: 0.38,
        curva: ease.back,
      });
      const pulso = 1 + 0.14 * Math.sin(t * 5.5 - i * 1.1) * pFiesta;
      ponerEnMundo(o.puntos[i].obj, cam, wx, wy, {
        escala: mezcla(0.45, 0.95, pi) * pulso,
        op: lim(pi),
        r: (t * 48 * (i % 2 === 0 ? 1 : -1)) % 360,
        seguirZoom: 0.6,
      });
    }

    // Capa frente festiva proyectada al centro de la olla + FX pantalla en tBomba
    const pCentro = cam.aPantalla(PIEZAS.general[0], PIEZAS.general[1] - 40);
    o.vapor.actualizar(t, { intensidad: mezcla(1.0, 1.45, pFiesta) });
    o.anillo.poner(t, tBomba, { x: pCentro.x, y: pCentro.y, r0: 34, r1: 235, dur: 0.44, col: PALETA.laton });
    o.rayas.poner(t, tBomba, { x: pCentro.x, y: pCentro.y, r0: 54, r1: 210, largo: 38, dur: 0.32, col: PALETA.laton });
    o.particulas.poner(t, tBomba, {
      origen: { x: pCentro.x, y: pCentro.y - 40 },
      vel: [190, 440],
      ang: [-Math.PI * 0.92, -Math.PI * 0.08],
      g: 560,
      vida: 1.15,
      giro: 420,
      semilla: 202,
      escala: 1.1,
    });

    fx.ocultarTodo();
    fx.vigneta(0.16, { color: PALETA.tinta });
    fx.flash(progreso, {
      inicio: pBomba,
      duracion: 0.09,
      color: PALETA.laton,
      intensidad: 0.34,
    });
  },
});
