// beat_10 — «TUBITO TAPADO» · Papel 2D Cinético (Stupy Doo · Plano Secuencia Continuo)
// GUION: "Pero a veces la espuma del caldo o una cáscara de frijol sube por ese tubito y lo tapa por completo. La válvula deja de chiflar."
import {
  componerBeatPapel2D,
  objeto,
  crearAnillo,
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
  crearLupaDetalle,
  crearFrenteVapor,
} from '../utileria/ollaExpress.js';
import { camaraOlla, ponerOlla, PIEZAS } from '../utileria/camaraContinua.js';

function crearOndaChiflido(padre) {
  const svg = `
    <svg viewBox="0 0 184 52" width="184" height="52">
      <line x1="6" y1="26" x2="178" y2="26" stroke="${PALETA.aceroOscuro}" stroke-width="1.2" stroke-dasharray="4 5" opacity="0.45"/>
      <path class="onda-sonido" d="M12 26 Q32 12 52 26 T92 26 T132 26 T172 26" fill="none" stroke="${PALETA.laton}" stroke-width="3.2" stroke-linecap="round"/>
      <line class="linea-silencio" x1="12" y1="26" x2="172" y2="26" stroke="${PALETA.cobre}" stroke-width="3.4" stroke-linecap="round" opacity="0"/>
    </svg>`;
  const obj = objeto(padre, svg, 184, 52, { sombra: 0 });
  const onda = obj.el.querySelector('.onda-sonido');
  const silencio = obj.el.querySelector('.linea-silencio');

  return {
    obj,
    actualizar(t, tapado) {
      const esTapado = tapado > 0.5;
      if (onda) {
        onda.setAttribute('opacity', esTapado ? '0' : '1');
        const amp = 0.7 + 0.35 * Math.sin(t * 16);
        onda.setAttribute('transform', `translate(92 26) scale(1 ${amp.toFixed(3)}) translate(-92 -26)`);
      }
      if (silencio) {
        const pul = esTapado ? 0.6 + 0.4 * Math.sin(t * 10) : 0;
        silencio.setAttribute('opacity', pul.toFixed(2));
      }
    },
  };
}

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETA.pizarra,
  titular: titularStupy('TUBITO TAPADO', {
    palabraAcento: 'TAPADO',
    colorAcento: PALETA.cobre,
  }),
  bomba: false,
  subtitulos: false,
  transicion: false,
  camara: false,

  construir({ capas }) {
    const fondoTec = poblarFondoTecnico(capas.fondo, 'alerta', 107);
    const medioTec = poblarMedioTecnico(capas.medio, {
      color: PALETA.cobre,
      alerta: true,
    });
    const olla = crearOllaCorte2D(capas.heroe, { semilla: 10 });
    const lupa = crearLupaDetalle(capas.heroe, {
      modo: 'tubito_tapado',
      colorAro: PALETA.cobre,
    });
    const ondaChiflido = crearOndaChiflido(capas.heroe);
    const frenteVapor = crearFrenteVapor(capas.frente, {
      color: PALETA.cobre,
      cantidad: 10,
      semilla: 103,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.cobre, grosor: 6 });

    return { fondoTec, medioTec, olla, lupa, ondaChiflido, frenteVapor, anillo };
  },

  render(o, t, { ctx, tBomba, duracion }) {
    // Fase A: entrada de lupa circular pura y onda de chiflido sin texto
    const pEntLupa = tramo(t, 0.16, 0.64, ease.back);
    const pEntOnda = tramo(t, 0.24, 0.72, ease.out);

    // Fase B: golpe en tBomba -> obstrucción total y freno en seco de pesoBaila (1 -> 0)
    const pObstruye = tramo(t, tBomba - 0.14, tBomba + 0.16, ease.expoOut);
    const pesoBaila = 1 - pObstruye;

    // Fase C: silencio peligroso -> presión se acumula y tapa vibra
    const pPresionC = tramo(t, tBomba + 0.15, duracion * 0.92, ease.out);
    const progLupa = tramo(t, 0.35, tBomba + 0.15, ease.inOut);

    // Cámara continua: primer plano al ducto tapado centrado en x: 360
    const cam = camaraOlla(10, t, duracion, { tBomba, sacudida: pPresionC * 0.25 });

    o.fondoTec.actualizar(t, { intensidad: mezcla(0.95, 1.35, pPresionC), cam });
    o.medioTec.actualizar(t, { op: tramo(t, 0.04, 0.32) });

    ponerOlla(o.olla, cam);
    o.olla.actualizar(t, {
      flama: 1.15,
      nivelAgua: 0.82,
      hervor: 0.95,
      empaque: 1,
      pestanas: 1,
      vaporInterno: mezcla(0.65, 1.0, pPresionC),
      flechasPresion: mezcla(0.4, 0.88, pPresionC),
      valvulaReg: 1,
      pesoBaila: lim(pesoBaila),
      obstruccion: pObstruye,
      vibrarTapa: pPresionC * 0.45,
      abombar: pPresionC * 0.32,
    });

    // Lupa circular pura sin texto en (555, 385)
    aplicarEntrada2D(o.lupa.obj, pEntLupa, {
      tipo: 'deslizar',
      direccion: 'der',
      distancia: 48,
      x: 555,
      y: 385 + Math.sin(t * 3.8) * 3,
      s: 0.92 + pObstruye * 0.025 * Math.sin(t * 10),
    });
    o.lupa.actualizar(t, progLupa);

    // Onda pura que se aplana en línea roja en (155, 355) — continuidad directa con beat_09
    aplicarEntrada2D(o.ondaChiflido.obj, pEntOnda, {
      tipo: 'deslizar',
      direccion: 'izq',
      distancia: 44,
      x: 155,
      y: 355 + Math.cos(t * 3.4) * 2.5,
      s: 1,
    });
    o.ondaChiflido.actualizar(t, pObstruye);

    // Capa frente: partículas rojas + anillo en el ducto obstruido (mundo)
    const pValv = cam.aPantalla(PIEZAS.valvulaReg[0], PIEZAS.valvulaReg[1]);
    o.frenteVapor.actualizar(t, { intensidad: mezcla(0.85, 1.25, pPresionC) });
    o.anillo.poner(t, tBomba, { x: pValv.x, y: pValv.y, r0: 32, r1: 185, dur: 0.36, col: PALETA.cobre });

    // FX de pantalla: viñeta roja de alerta en Fase B/C
    const fx = crearFXPantalla(null, { ctx });
    fx.ocultarTodo();
    const intVig = mezcla(0.14, 0.44, pObstruye) + 0.14 * Math.sin(t * 8) * pObstruye;
    fx.vigneta(intVig, { color: 'rgba(232,93,63,0.38)', radioInterno: 38 });
  },
});
