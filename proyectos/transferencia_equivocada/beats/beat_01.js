// beat_01 — «LA TRANSFERENCIA NO REGRESA» · Acto 1 (Gancho · Nocturno)
// Escena: Celular app (ENVIAR $500) pulsa botón -> sobre con billetes despega hacia buzón metálico ->
// en tBomba entra por la ranura, cierra bandera roja, baja candado + flash/rayas/partículas.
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
  crearSobreBilletes,
  crearBuzon,
} from '../utileria/buzon.js';

export const beat01 = componerBeatPapel2D({
  numero: 1,
  anclas: ANCLAS,
  fondo: PALETA.portada,
  titular: {
    texto: 'LA TRANSFERENCIA NO REGRESA',
    palabraAcento: 'NO REGRESA',
    colorAcento: PALETA.ambar,
    relleno: '#FFFFFF',
    trazoColor: PALETA.tinta,
  },
  bomba: {
    texto: 'NO REGRESA',
    fondo: PALETA.rojo,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(1),
  construir({ capas, ctx }) {
    const fondoAnim = poblarFondoActo(capas.fondo, 'nocturno', 11);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.ambar,
      x: 495,
      y: 610,
      radio: 195,
    });

    // Arco guía punteado en capa medio conectando celular con ranura del buzón
    const rutaSvg = `
      <svg viewBox="0 0 360 180" width="360" height="180">
        <path class="ruta-arco" d="M24 140 Q180 12 336 112" fill="none" stroke="${PALETA.ambar}" stroke-width="6" stroke-dasharray="14 12" stroke-linecap="round" opacity="0.85"/>
        <polygon points="342,115 322,102 327,124" fill="${PALETA.ambar}"/>
      </svg>`;
    const ruta = objeto(capas.medio, rutaSvg, 360, 180, { sombra: 0 });
    const elArco = ruta.el.querySelector('.ruta-arco');

    // Héroe: celular a la izquierda, buzón metálico a la derecha, sobre volando entre ambos
    const celular = crearCelularApp(capas.heroe, {
      titulo: 'APP BANCO',
      linea1: 'ENVIAR $500',
      linea2: 'CTA ****492',
      boton: 'ENVIAR',
      colorBoton: PALETA.verde,
    });
    const buzon = crearBuzon(capas.heroe, {
      colorCuerpo: PALETA.acero,
      colorPuerta: '#3B4D6B',
      etiqueta: 'OTRA CTA',
    });
    const sobre = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.papel,
      colorSello: PALETA.rojo,
    });

    // Frente: rayas de impacto, anillos de choque y chispas
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.ambar, grosor: 6 });
    const anillo = crearAnillo(capas.frente, { color: PALETA.rojo, grosor: 7 });
    const anilloEco = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 5 });
    const particulas = crearParticulas(capas.frente, 16, 'chispa', {
      colores: [PALETA.ambar, PALETA.rojo, PALETA.blanco],
    });
    const fx = ctx ? crearFXPantalla(null, { ctx }) : null;

    return {
      fondoAnim,
      medioDecor,
      ruta,
      elArco,
      celular,
      buzon,
      sobre,
      rayas,
      anillo,
      anilloEco,
      particulas,
      fx,
    };
  },
  render(o, t, { tBomba, duracion }) {
    const dur = Math.max(0.1, duracion || 6.9);
    const tb = tBomba || dur * 0.66;

    // 1. Fondo y medio vivos de principio a fin
    o.fondoAnim.actualizar(t);
    o.medioDecor.actualizar(t, tb);

    const qRuta = tramo(t, 0.25, 0.9, ease.out);
    if (o.elArco) o.elArco.setAttribute('stroke-dashoffset', (-t * 68).toFixed(1));
    o.ruta.poner({
      x: 355,
      y: 505 + Math.sin(t * 2.2) * 5,
      s: 0.92,
      r: 0,
      op: t < tb + 0.4 ? 0.85 * qRuta : Math.max(0.22, 0.85 * (1 - tramo(t, tb + 0.1, tb + 0.8, ease.out))),
    });

    // 2. Fase A (0 .. tb - 0.25): Portada encuadrada desde Frame 0, toque en ENVIAR y despegue del sobre
    const qPulsoBtn = tramo(t, 0.45, 0.65, ease.in) - tramo(t, 0.65, 0.95, ease.out);
    const escalaBoton = 1 - qPulsoBtn * 0.18 + Math.sin(t * 4.2) * 0.025;
    const qVuelo = tramo(t, 0.85, Math.max(1.6, tb - 0.12), ease.out);

    // 3. Fase B (tb - 0.1 .. tb + 0.9): Sobre entra por la ranura, cierra bandera roja y baja candado
    const qEntra = tramo(t, tb - 0.14, tb + 0.22, ease.in);
    const qCandado = tramo(t, tb - 0.06, tb + 0.34, ease.back);
    const qBandera = tramo(t, tb - 0.02, tb + 0.38, ease.back);
    const golpeB = Math.exp(-Math.pow((t - (tb + 0.06)) / 0.18, 2));

    // 4. Fase C (tb + 0.9 .. duracion): Movimiento continuo visible (oscilación, vibración y eco)
    const faseC = tramo(t, tb + 0.6, dur, ease.out);
    const vibCel = t > tb ? Math.sin(t * 30) * 3.5 * Math.exp(-Math.max(0, t - tb) * 0.65) : 0;
    const derivaY = Math.sin(t * 2.4) * 7;

    // Celular a la izquierda (visible desde Frame 0)
    o.celular.actualizar({
      x: 205 + vibCel - faseC * 10,
      y: 610 + derivaY * 0.7,
      s: 0.72 + Math.sin(t * 1.9) * 0.015,
      r: -3.5 + Math.sin(t * 2.1) * 1.8,
      op: 1,
      escalaBoton,
    });

    // Buzón metálico a la derecha (visible desde Frame 0)
    const sacudidaBuzon = t > tb ? Math.sin((t - tb) * 44) * 7 * Math.exp(-(t - tb) * 3.2) : 0;
    o.buzon.actualizar({
      x: 505 + sacudidaBuzon,
      y: 620 - derivaY * 0.6 + golpeB * 14,
      s: 0.84 * (1 + golpeB * 0.1) + Math.sin(t * 2.8 + 1) * 0.02,
      r: 2 + Math.sin(t * 2.3) * 1.6 - golpeB * 4.5,
      op: 1,
      cerrojos: 0,
      candado: qCandado,
      bandera: qBandera,
    });

    // Sobre con billetes volando desde el celular hacia la ranura del buzón
    const sx = mezcla(230, 505, qVuelo);
    const arcoY = -Math.sin(qVuelo * Math.PI) * 155;
    const sy = mezcla(585, 588, qVuelo) + arcoY + qEntra * 28;
    const escalaSobre = mezcla(0.54, 0.66, Math.sin(qVuelo * Math.PI)) * mezcla(1, 0.22, qEntra);
    const opSobre = t < tb + 0.24 ? 1 - qEntra * 0.95 : 0;
    o.sobre.actualizar({
      x: sx,
      y: sy + Math.sin(t * 4.5) * 4,
      s: escalaSobre,
      r: mezcla(-10, 14, qVuelo) + Math.sin(t * 6) * 4,
      op: opSobre,
      billeteSal: 0.35 + 0.65 * Math.sin(qVuelo * Math.PI),
    });

    // Frente: impacto en tBomba + eco vivo en Fase C
    o.rayas.poner(t, tb - 0.04, {
      x: 505,
      y: 600,
      r0: 55,
      r1: 215,
      largo: 42,
      dur: 0.38,
      modo: 'explosion',
      col: PALETA.ambar,
    });
    o.anillo.poner(t, tb - 0.02, {
      x: 505,
      y: 605,
      r0: 45,
      r1: 235,
      dur: 0.48,
      col: PALETA.rojo,
    });
    const tEco = tb + (dur - tb) * 0.45;
    o.anilloEco.poner(t, tEco, {
      x: 505,
      y: 605,
      r0: 65,
      r1: 210,
      dur: 0.65,
      col: PALETA.ambar,
    });
    o.particulas.poner(t, tb, {
      origen: { x: 505, y: 595 },
      vel: [170, 420],
      ang: [0, Math.PI * 2],
      g: 520,
      vida: 0.72,
      giro: 420,
      semilla: 101,
      escala: 1.05,
    });

    if (o.fx) {
      const p = t / dur;
      const pB = (tb - 0.04) / dur;
      o.fx.flash(p, { inicio: pB, duracion: 0.07, color: PALETA.ambar, opacidad: 0.5 });
      o.fx.lineasImpacto(p, { inicio: pB, duracion: 0.13, color: PALETA.rojo });
    }
  },
});
