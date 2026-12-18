// beat_02 — «OPERACIÓN YA ACREDITADA» · Acto 1 (Correo)
// Escena: Celular vibrando + comprobante bancario con botón CANCELAR ->
// en tBomba cae sello gigante rojo ACREDITADA aplastando el comprobante con impacto y partículas.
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
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  transicionDeBeat,
  poblarFondoActo,
  poblarMedioDecor,
  crearCelularApp,
  crearComprobante,
  crearSelloImpacto,
} from '../utileria/buzon.js';

export const beat02 = componerBeatPapel2D({
  numero: 2,
  anclas: ANCLAS,
  fondo: PALETA.kraft,
  titular: {
    texto: 'OPERACIÓN YA ACREDITADA',
    palabraAcento: 'ACREDITADA',
    colorAcento: PALETA.rojo,
  },
  bomba: {
    texto: 'ACREDITADA',
    fondo: PALETA.rojo,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(2),
  construir({ capas, ctx }) {
    const fondoAnim = poblarFondoActo(capas.fondo, 'correo', 22);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.rojo,
      x: 455,
      y: 600,
      radio: 215,
    });

    // Ondas de llamada telefónica en capa medio detrás del celular
    const ondasSvg = `
      <svg viewBox="0 0 240 240" width="240" height="240">
        <circle cx="120" cy="120" r="76" fill="none" stroke="${PALETA.rojo}" stroke-width="5" stroke-dasharray="18 14" opacity="0.55"/>
        <circle cx="120" cy="120" r="106" fill="none" stroke="${PALETA.ambar}" stroke-width="4" stroke-dasharray="12 16" opacity="0.45"/>
      </svg>`;
    const ondas = objeto(capas.medio, ondasSvg, 240, 240, { sombra: 0 });

    // Héroe: celular vibrando + comprobante + botón CANCELAR + sello gigante ACREDITADA
    const celular = crearCelularApp(capas.heroe, {
      titulo: 'SOPORTE',
      linea1: 'LLAMANDO...',
      linea2: '00:42',
      boton: 'CANCELAR',
      colorBoton: PALETA.rojo,
    });
    const comprobante = crearComprobante(capas.heroe, {
      folio: 'FOLIO #8492',
      monto: '$500.00',
      hora: '10:42 AM',
      colorAcento: PALETA.azul,
    });

    const botonCancelarSvg = `
      <svg viewBox="0 0 240 76" width="240" height="76">
        <rect x="8" y="8" width="224" height="60" rx="16" fill="${PALETA.rojo}" stroke="${PALETA.tinta}" stroke-width="6"/>
        <text x="120" y="48" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="28" fill="${PALETA.blanco}">CANCELAR</text>
      </svg>`;
    const btnCancelar = objeto(capas.heroe, botonCancelarSvg, 240, 76, {
      sombra: 7,
      colorSombra: PALETA.tinta,
    });

    const sello = crearSelloImpacto(capas.heroe, {
      texto: 'ACREDITADA',
      color: PALETA.rojo,
      ancho: 400,
    });

    // Frente: impacto de sello, rayas, partículas de papel y FX pantalla
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.rojo, grosor: 6 });
    const anillo = crearAnillo(capas.frente, { color: PALETA.rojo, grosor: 8 });
    const anilloEco = crearAnillo(capas.frente, { color: PALETA.tinta, grosor: 5 });
    const particulas = crearParticulas(capas.frente, 16, 'papel', {
      colores: [PALETA.rojo, PALETA.ambar, PALETA.papel, PALETA.tinta],
    });
    const fx = ctx ? crearFXPantalla(null, { ctx }) : null;

    return {
      fondoAnim,
      medioDecor,
      ondas,
      celular,
      comprobante,
      btnCancelar,
      sello,
      rayas,
      anillo,
      anilloEco,
      particulas,
      fx,
    };
  },
  render(o, t, { tBomba, duracion }) {
    const dur = Math.max(0.1, duracion || 7.2);
    const tb = tBomba || dur * 0.68;

    o.fondoAnim.actualizar(t);
    o.medioDecor.actualizar(t, tb);

    // Ondas en medio pulsando continuamente
    const ondaCiclo = (t * 1.4) % 1;
    o.ondas.poner({
      x: 200,
      y: 600,
      s: 0.72 + ondaCiclo * 0.55,
      r: t * 18,
      op: 0.7 * (1 - ondaCiclo * 0.6),
    });

    // Fase A (0 .. tb - 0.25): Celular entra vibrando + comprobante y botón CANCELAR intentando anular
    const qEntra = tramo(t, 0.05, 0.52, ease.back);
    const vibX = Math.sin(t * 46) * (t < tb ? 5.5 : 2.8 * Math.exp(-(t - tb) * 0.5));
    const vibR = Math.cos(t * 38) * (t < tb ? 2.4 : 1.1);
    const pulsoCancelar = 1 - 0.09 * Math.abs(Math.sin(t * 6.5)) * (t < tb ? 1 : 0);

    o.celular.actualizar({
      x: mezcla(85, 200, qEntra) + vibX,
      y: 605 + Math.sin(t * 2.5) * 6,
      s: 0.7 * mezcla(0.82, 1, qEntra),
      r: -5 + vibR,
      op: qEntra,
      escalaBoton: pulsoCancelar,
    });

    // Fase B (tb - 0.1 .. tb + 0.9): Sello gigante ACREDITADA cae aplastando comprobante y botón
    const qSello = tramo(t, tb - 0.08, tb + 0.24, ease.back);
    const golpe = Math.exp(-Math.pow((t - (tb + 0.08)) / 0.17, 2));
    const qAplastado = tramo(t, tb - 0.02, tb + 0.3, ease.out);

    // Fase C (tb + 0.9 .. duracion): Movimiento continuo visible (respiración del sello + comprobante inclinado)
    const faseC = tramo(t, tb + 0.8, dur, ease.out);
    const latidoSello = t > tb + 0.25 ? 1 + Math.sin((t - tb) * 5.2) * 0.035 : 1;

    o.comprobante.actualizar({
      x: mezcla(590, 478, qEntra) + golpe * 8,
      y: 565 + qAplastado * 14 + Math.sin(t * 2.1 + 1) * 5,
      s: 0.88 * (1 - golpe * 0.12),
      r: 3 + qAplastado * 4.5 + Math.sin(t * 1.9) * 1.5,
      op: qEntra,
    });

    // Botón CANCELAR debajo del comprobante, se desploma al caer el sello
    o.btnCancelar.poner({
      x: 478 + qAplastado * 16,
      y: 772 + qAplastado * 18 + Math.sin(t * 3.1) * 3,
      s: 0.88 * pulsoCancelar * (1 - qAplastado * 0.14),
      r: qAplastado * 14 + Math.sin(t * 2.8) * 1.5,
      op: qEntra * (1 - qAplastado * 0.55),
    });

    // Sello gigante rojo ACREDITADA cayendo sobre el comprobante
    o.sello.actualizar({
      x: 435 + Math.sin(t * 2.2) * 4 * faseC,
      y: mezcla(370, 615, qSello) + Math.cos(t * 2.6) * 5 * faseC,
      s: mezcla(1.9, 0.96, qSello) * latidoSello,
      r: mezcla(-24, -10, qSello) + Math.sin(t * 3.0) * 2.0 * faseC,
      op: qSello > 0.01 ? 1 : 0,
    });

    // Frente: impacto en tBomba + eco en Fase C
    o.rayas.poner(t, tb - 0.02, {
      x: 450,
      y: 615,
      r0: 60,
      r1: 230,
      largo: 44,
      dur: 0.36,
      modo: 'explosion',
      col: PALETA.rojo,
    });
    o.anillo.poner(t, tb, {
      x: 450,
      y: 615,
      r0: 50,
      r1: 240,
      dur: 0.45,
      col: PALETA.rojo,
    });
    o.anilloEco.poner(t, tb + (dur - tb) * 0.48, {
      x: 450,
      y: 615,
      r0: 70,
      r1: 205,
      dur: 0.62,
      col: PALETA.tinta,
    });
    o.particulas.poner(t, tb + 0.02, {
      origen: { x: 450, y: 615 },
      vel: [180, 440],
      ang: [0, Math.PI * 2],
      g: 560,
      vida: 0.72,
      giro: 440,
      semilla: 202,
      escala: 1.05,
    });

    if (o.fx) {
      const p = t / dur;
      const pB = (tb - 0.02) / dur;
      o.fx.flash(p, { inicio: pB, duracion: 0.07, color: PALETA.rojo, opacidad: 0.42 });
      o.fx.lineasImpacto(p, { inicio: pB, duracion: 0.12, color: PALETA.tinta });
    }
  },
});
