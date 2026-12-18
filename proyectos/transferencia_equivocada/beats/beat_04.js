// beat_04 — «SOLO ÉL TIENE LA LLAVE» · Acto 1 (Propiedad exclusiva de la llave)
// Escena: Buzón sellado a la izquierda + sobre ya adentro ->
// en tBomba aparece llave dorada gigante girando a la derecha fuera de alcance con halo dorado y anillos de pulso.
import {
  componerBeatPapel2D,
  crearParticulas,
  crearAnillo,
  crearRayas,
  objeto,
  ease,
  tramo,
  mezcla,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  transicionDeBeat,
  poblarFondoActo,
  poblarMedioDecor,
  crearBuzon,
  crearSobreBilletes,
  crearLlaveDorada,
} from '../utileria/buzon.js';

export const beat04 = componerBeatPapel2D({
  numero: 4,
  anclas: ANCLAS,
  fondo: PALETA.kraft,
  titular: {
    texto: 'SOLO ÉL TIENE LA LLAVE',
    palabraAcento: 'LA LLAVE',
    colorAcento: PALETA.dorado,
  },
  bomba: {
    texto: 'LA LLAVE',
    fondo: PALETA.ambar,
    color: PALETA.tinta,
  },
  transicion: transicionDeBeat(4),
  construir({ capas }) {
    const fondoAnim = poblarFondoActo(capas.fondo, 'correo', 44);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.ambar,
      x: 515,
      y: 590,
      radio: 175,
    });

    // Halo dorado brillante y brecha punteada en capa medio
    const haloLlaveSvg = `
      <svg viewBox="0 0 300 300" width="300" height="300">
        <circle cx="150" cy="150" r="126" fill="${PALETA.ambar}" opacity="0.22"/>
        <circle cx="150" cy="150" r="96" fill="${PALETA.cremaDorado}" opacity="0.55" stroke="${PALETA.dorado}" stroke-width="5" stroke-dasharray="16 10"/>
      </svg>`;
    const haloLlave = objeto(capas.medio, haloLlaveSvg, 300, 300, { sombra: 0 });

    const brechaSvg = `
      <svg viewBox="0 0 180 60" width="180" height="60">
        <line class="linea-brecha" x1="12" y1="30" x2="168" y2="30" stroke="${PALETA.aceroMedio}" stroke-width="6" stroke-dasharray="10 10" stroke-linecap="round"/>
      </svg>`;
    const brecha = objeto(capas.medio, brechaSvg, 180, 60, { sombra: 0 });
    const elBrecha = brecha.el.querySelector('.linea-brecha');

    // Héroe: buzón sellado a la izquierda, sobre metiéndose/adentro y llave dorada gigante a la derecha
    const buzon = crearBuzon(capas.heroe, {
      colorCuerpo: PALETA.acero,
      colorPuerta: '#3B4D6B',
      etiqueta: 'SELLADO',
    });
    const sobre = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.papel,
      colorSello: PALETA.rojo,
    });
    const llave = crearLlaveDorada(capas.heroe, { color: PALETA.ambar });

    // Frente: rayas doradas, anillos de pulso escalonados y destellos
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.dorado, grosor: 6 });
    const anillo1 = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 7 });
    const anillo2 = crearAnillo(capas.frente, { color: PALETA.dorado, grosor: 5 });
    const particulas = crearParticulas(capas.frente, 16, 'chispa', {
      colores: [PALETA.ambar, PALETA.dorado, PALETA.blanco, PALETA.tinta],
    });

    return {
      fondoAnim,
      medioDecor,
      haloLlave,
      brecha,
      elBrecha,
      buzon,
      sobre,
      llave,
      rayas,
      anillo1,
      anillo2,
      particulas,
    };
  },
  render(o, t, { tBomba, duracion }) {
    const dur = Math.max(0.1, duracion || 7.2);
    const tb = tBomba || dur * 0.58;

    o.fondoAnim.actualizar(t);
    o.medioDecor.actualizar(t, tb);

    // Fase A (0 .. tb - 0.25): Buzón sellado a la izquierda y sobre entrando completamente dentro
    const qIn = tramo(t, 0.05, 0.45, ease.back);
    const qSobreDentro = tramo(t, 0.45, Math.max(1.3, tb - 0.3), ease.in);

    // Fase B (tb - 0.1 .. tb + 0.9): Llave dorada gigante irrumpe girando a la derecha fuera de alcance
    const qLlave = tramo(t, tb - 0.1, tb + 0.42, ease.back);
    const giroEntrada = mezcla(-210, 0, qLlave);

    // Fase C (tb + 0.9 .. duracion): Llave orbitando/girando con halo pulsante + anillos continuos
    const faseC = tramo(t, tb + 0.5, dur, ease.out);
    const levitacion = Math.sin(t * 3.1) * 14;
    const giroContinuo = Math.sin((t - tb) * 2.6) * 24 * faseC;

    // Brecha punteada animada
    if (o.elBrecha) o.elBrecha.setAttribute('stroke-dashoffset', (-t * 42).toFixed(1));
    o.brecha.poner({
      x: 365,
      y: 605,
      s: 0.9,
      r: 0,
      op: 0.75 * qLlave,
    });

    // Halo dorado detrás de la llave
    o.haloLlave.poner({
      x: 520,
      y: 590 + levitacion * 0.5,
      s: mezcla(0.4, 1.0, qLlave) * (1 + 0.08 * Math.sin(t * 3.8)),
      r: t * 28,
      op: 0.95 * qLlave,
    });

    // Buzón sellado a la izquierda
    o.buzon.actualizar({
      x: mezcla(115, 212, qIn) + Math.sin(t * 2.4) * 4,
      y: 625 + Math.cos(t * 2.1) * 6,
      s: 0.85 * mezcla(0.85, 1, qIn),
      r: -2 + Math.sin(t * 1.9) * 1.6,
      op: qIn,
      cerrojos: 0,
      candado: 1,
      bandera: 1,
    });

    // Sobre entrando en la ranura y quedando sellado dentro
    o.sobre.actualizar({
      x: 212,
      y: mezcla(510, 588, qSobreDentro),
      s: mezcla(0.58, 0.24, qSobreDentro),
      r: mezcla(-6, 0, qSobreDentro),
      op: qIn * (1 - qSobreDentro * 0.92),
      billeteSal: 0.45 * (1 - qSobreDentro),
    });

    // Llave dorada gigante a la derecha fuera de alcance
    o.llave.actualizar({
      x: 520 + Math.cos(t * 2.2) * 8 * faseC,
      y: 590 + levitacion,
      s: 1.18 * mezcla(0.2, 1.0, qLlave) * (1 + 0.05 * Math.sin(t * 4.4) * faseC),
      r: giroEntrada - 22 + giroContinuo,
      op: qLlave > 0.01 ? 1 : 0,
    });

    // Frente: explosión de rayas + dos anillos de pulso (tb y Fase C) + chispas
    o.rayas.poner(t, tb - 0.04, {
      x: 520,
      y: 590,
      r0: 55,
      r1: 210,
      largo: 38,
      dur: 0.42,
      modo: 'explosion',
      col: PALETA.dorado,
    });
    o.anillo1.poner(t, tb, {
      x: 520,
      y: 590,
      r0: 50,
      r1: 225,
      dur: 0.55,
      col: PALETA.ambar,
    });
    o.anillo2.poner(t, tb + (dur - tb) * 0.46, {
      x: 520,
      y: 590,
      r0: 55,
      r1: 215,
      dur: 0.72,
      col: PALETA.dorado,
    });
    o.particulas.poner(t, tb + 0.02, {
      origen: { x: 520, y: 590 },
      vel: [150, 380],
      ang: [0, Math.PI * 2],
      g: 360,
      vida: 0.78,
      giro: 400,
      semilla: 404,
      escala: 1.0,
    });
  },
});
