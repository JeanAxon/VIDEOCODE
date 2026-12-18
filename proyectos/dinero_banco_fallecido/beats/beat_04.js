// Beat 04 — «FALLECE EL TITULAR» · Acto 1 (durazno · sobrio).
// Idea: retrato de Don Carlos se aleja con sobriedad; familia llega al cajero con tarjeta y clave -> ERROR con glitch local T12 (8f).
import { C, obtenerPapel, crearTarjeta } from '../utileria/papel2d.js';
import { crearRetratoCarlos, crearCajero, crearSilueta } from '../utileria/papelExtra.js';
import { ease, tramo, mezcla, sfxEn, tiempoPalabra } from '../utileria/fx2d.js';
import { crearTitular, crearBomba, crearSubtitulos } from '../utileria/texto2d.js';
import { camaraCapas } from '../utileria/camara2d.js';
import { transicionBeat } from '../utileria/transiciones2d.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const A = ANCLAS.beat_04;
const SFX = sfxEn(4);
const tC = SFX.click_ui?.[0] ?? 2.30;
const tK = SFX.clank_metal?.[0] ?? 4.86;
const tErr = tiempoPalabra(4, 'error').t0;
const tBomba = Math.max(0.5, A.tBomba - 0.05);

function construir(esc) {
  const { fondo, medio, heroe, frente } = esc.capas;
  const retrato = crearRetratoCarlos(fondo);
  const cajero = crearCajero(heroe);
  const tarjeta = crearTarjeta(frente, { saldo: '$12.000' });
  const fam1 = crearSilueta(medio, { color: C.naranja });
  const fam2 = crearSilueta(medio, { color: C.naranja });
  const titular = crearTitular(esc.ui.titular, {
    texto: A.titular || 'FALLECE EL TITULAR',
    palabraAcento: 'FALLECE',
    colorAcento: C.rojo,
    sobrio: true,
  });
  const bomba = crearBomba(esc.ui.bomba, {
    texto: 'CLAVE',
    fondo: C.rojo,
    color: C.blanco,
    fs: 66,
    x: 360,
    y: 292,
    rotFinal: -2.5,
    sobrio: true,
  });
  const subtitulos = crearSubtitulos(esc.ui.subtitulos, 'beat_04', { colorBomba: { bg: C.rojo, fg: C.blanco } });
  return { retrato, cajero, tarjeta, fam1, fam2, titular, bomba, subtitulos };
}

function render(o, t) {
  // Retrato de Don Carlos se aleja suavemente al fondo
  const qAleja = tramo(t, 0.25, 1.3, ease.out);
  o.retrato.poner({
    x: mezcla(360, 128, qAleja),
    y: mezcla(540, 412, qAleja),
    s: mezcla(1.0, 0.56, qAleja),
    r: -4,
    op: mezcla(1, 0.65, qAleja),
  });

  // Cajero entra desde 0.9 s
  const qCaj = tramo(t, 0.85, 1.5, ease.out);
  o.cajero.poner({ x: 394, y: mezcla(920, 594, qCaj), s: 0.92, r: 1, op: qCaj });

  // Estado de la pantalla del cajero: PIN en c2.30 -> ERROR con glitch T12 (8 frames) en tErr
  if (t >= tErr - 0.03) {
    const fGlitch = Math.floor((t - (tErr - 0.03)) * 30);
    o.cajero.ponerPantalla({
      fondo: C.rojo,
      titulo: 'OPERACIÓN DENEGADA',
      texto: 'ERROR',
      glitchFrame: fGlitch < 8 ? fGlitch : -1,
    });
  } else if (t >= tC - 0.04) {
    const digitos = Math.min(4, 1 + Math.floor((t - tC) * 4));
    o.cajero.ponerPantalla({
      fondo: '#1A2438',
      titulo: 'INGRESANDO CLAVE',
      texto: '•'.repeat(digitos).padEnd(4, '_'),
    });
  } else {
    o.cajero.ponerPantalla({ fondo: '#1A2438', titulo: 'INSERTE TARJETA', texto: 'ATM' });
  }

  // Siluetas de familia llegan a la izquierda del cajero (y <= 820)
  const qFam = tramo(t, 1.15, 1.85, ease.back);
  o.fam1.poner({ x: mezcla(-120, 108, qFam), y: 726, s: 0.66, r: -3, op: qFam });
  o.fam2.poner({ x: mezcla(-120, 184, qFam), y: 742, s: 0.58, r: 2, op: qFam });

  // Tarjeta se acerca a la ranura (3.0..4.86) y golpea en k4.86
  const qTarIn = tramo(t, 2.9, 3.6, ease.back);
  const qMete = tramo(t, tK - 0.25, tK, ease.in);
  o.tarjeta.poner({
    x: mezcla(620, 500, qMete),
    y: mezcla(760, 668, qMete),
    s: mezcla(0.38, 0.24, qMete),
    r: -8,
    op: qTarIn * (1 - tramo(t, tK + 0.04, tK + 0.16, ease.lineal)),
  });

  o.titular.poner(t);
  o.bomba.poner(t, tBomba, {
    durBeat: A.duracion,
    efectoExtra: { tipo: 'T7', suave: true, t: Math.max(0, t - tBomba) },
  });
  o.subtitulos.poner(t);
}

export const beat04 = {
  id: 'beat_04',
  duracion: A.duracion,
  papel2d: true,
  actualizar(ctx, tLocal, progreso) {
    const papel = obtenerPapel(ctx);
    const esc = papel.escena(4, C.durazno, construir, progreso);
    render(esc.api, tLocal);
    camaraCapas(esc, progreso, A.duracion, {
      zoom: [1.0, 1.04],
      rot: [0.9, -0.9],
      sacudidas: [[tK - 0.04, 0.14, 14]],
    });
    transicionBeat(papel, progreso, A.duracion, {
      entra: { tipo: 'X4', color: C.blanco },
      sale: { tipo: 'X1', color: C.rojo, dir: 'izq' },
    });
  },
};
