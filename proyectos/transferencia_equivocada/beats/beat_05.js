// beat_05 — «PROHIBIDO METER LA MANO» · Acto 2 (Frontera legal)
// Escena: Línea divisoria vertical punteada separando tu sobre y el buzón ajeno ->
// en tBomba cae sello PROHIBIDO + cerrojos metálicos bloqueando el buzón con sacudida.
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
  crearSobreBilletes,
  crearBuzon,
  crearSelloImpacto,
} from '../utileria/buzon.js';

export const beat05 = componerBeatPapel2D({
  numero: 5,
  anclas: ANCLAS,
  fondo: PALETA.salmon,
  titular: {
    texto: 'PROHIBIDO METER LA MANO',
    palabraAcento: 'PROHIBIDO',
    colorAcento: PALETA.rojo,
  },
  bomba: {
    texto: 'PROHIBIDO',
    fondo: PALETA.rojo,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(5),
  construir({ capas }) {
    const fondoAnim = poblarFondoActo(capas.fondo, 'alerta', 55);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.rojo,
      x: 360,
      y: 600,
      radio: 225,
    });

    // Línea divisoria vertical punteada en capa medio separando ambos patrimonios
    const divisoriaSvg = `
      <svg viewBox="0 0 80 460" width="80" height="460">
        <line class="linea-div" x1="40" y1="16" x2="40" y2="444" stroke="${PALETA.rojo}" stroke-width="8" stroke-dasharray="18 14" stroke-linecap="round"/>
        <circle cx="40" cy="24" r="10" fill="${PALETA.rojo}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <circle cx="40" cy="436" r="10" fill="${PALETA.rojo}" stroke="${PALETA.tinta}" stroke-width="4"/>
      </svg>`;
    const divisoria = objeto(capas.medio, divisoriaSvg, 80, 460, { sombra: 0 });
    const elLinea = divisoria.el.querySelector('.linea-div');

    // Héroe: tu sobre a la izquierda, buzón ajeno a la derecha, sello PROHIBIDO cayendo en tBomba
    const sobre = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.papel,
      colorSello: PALETA.rojo,
    });
    const buzon = crearBuzon(capas.heroe, {
      colorCuerpo: PALETA.acero,
      colorPuerta: '#3B4D6B',
      etiqueta: 'TITULAR',
    });
    const sello = crearSelloImpacto(capas.heroe, {
      texto: 'PROHIBIDO',
      color: PALETA.rojo,
      ancho: 380,
    });

    // Frente: rayas de bloqueo, anillos y partículas triangulares de alerta
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.rojo, grosor: 6 });
    const anillo = crearAnillo(capas.frente, { color: PALETA.rojo, grosor: 7 });
    const anilloEco = crearAnillo(capas.frente, { color: PALETA.tinta, grosor: 5 });
    const particulas = crearParticulas(capas.frente, 16, 'triangulo', {
      colores: [PALETA.rojo, PALETA.tinta, PALETA.ambar],
    });

    return {
      fondoAnim,
      medioDecor,
      divisoria,
      elLinea,
      sobre,
      buzon,
      sello,
      rayas,
      anillo,
      anilloEco,
      particulas,
    };
  },
  render(o, t, { tBomba, duracion }) {
    const dur = Math.max(0.1, duracion || 7.6);
    const tb = tBomba || dur * 0.56;

    o.fondoAnim.actualizar(t);
    o.medioDecor.actualizar(t, tb);

    // Fase A (0 .. tb - 0.25): Línea divisoria se despliega; tu sobre intenta acercarse al buzón
    const qIn = tramo(t, 0.05, 0.48, ease.back);
    const qAcercar = tramo(t, 0.5, Math.max(1.5, tb - 0.2), ease.out);

    // Fase B (tb - 0.1 .. tb + 0.9): Cae sello PROHIBIDO, cerrojos bloquean buzón, sobre rebota atrás
    const qSello = tramo(t, tb - 0.08, tb + 0.26, ease.back);
    const qCerrojos = tramo(t, tb - 0.04, tb + 0.3, ease.back);
    const qRebote = tramo(t, tb - 0.02, tb + 0.42, ease.out);
    const golpe = Math.exp(-Math.pow((t - (tb + 0.08)) / 0.17, 2));

    // Fase C (tb + 0.9 .. duracion): Movimiento continuo visible (sello palpitando, frontera fluyendo, sobre inquieto)
    const faseC = tramo(t, tb + 0.7, dur, ease.out);
    const sacudida = t > tb ? Math.sin((t - tb) * 46) * 8 * Math.exp(-(t - tb) * 2.7) : 0;

    if (o.elLinea) o.elLinea.setAttribute('stroke-dashoffset', (-t * 54).toFixed(1));
    o.divisoria.poner({
      x: 342,
      y: 605,
      s: mezcla(0.2, 1, qIn),
      r: 0,
      op: 0.92 * qIn,
    });

    // Sobre a la izquierda intentando cruzar y rebotando hacia atrás en tBomba
    const xSobre = mezcla(155, 222, qAcercar) - qRebote * 46 + Math.sin(t * 3.1) * 6 * faseC;
    o.sobre.actualizar({
      x: xSobre,
      y: 615 + Math.sin(t * 2.6) * 9,
      s: 0.8 * mezcla(0.75, 1, qIn),
      r: mezcla(-6, 4, qAcercar) - qRebote * 12 + Math.sin(t * 3.2) * 3,
      op: qIn,
      billeteSal: 0.4 + 0.25 * Math.sin(t * 3.5),
    });

    // Buzón ajeno a la derecha con cerrojos metálicos cerrándose con sacudida
    o.buzon.actualizar({
      x: 520 + sacudida,
      y: 622 + golpe * 10 + Math.cos(t * 2.2) * 5,
      s: 0.86 * mezcla(0.84, 1, qIn) * (1 + golpe * 0.08),
      r: 2 + Math.sin(t * 2.1) * 1.5 - golpe * 4,
      op: qIn,
      cerrojos: qCerrojos,
      candado: qCerrojos,
      bandera: qCerrojos,
    });

    // Sello PROHIBIDO cayendo sobre el centro-derecha
    const latidoSello = t > tb + 0.3 ? 1 + Math.sin((t - tb) * 5.0) * 0.04 : 1;
    o.sello.actualizar({
      x: 375 + Math.sin(t * 2.3) * 5 * faseC,
      y: mezcla(365, 595, qSello) + Math.cos(t * 2.7) * 6 * faseC,
      s: mezcla(1.85, 0.96, qSello) * latidoSello,
      r: mezcla(18, -9, qSello) + Math.sin(t * 2.8) * 2.2 * faseC,
      op: qSello > 0.01 ? 1 : 0,
    });

    // Frente: impacto en tBomba + eco en Fase C
    o.rayas.poner(t, tb - 0.02, {
      x: 440,
      y: 605,
      r0: 60,
      r1: 230,
      largo: 42,
      dur: 0.38,
      modo: 'explosion',
      col: PALETA.rojo,
    });
    o.anillo.poner(t, tb, {
      x: 515,
      y: 615,
      r0: 50,
      r1: 230,
      dur: 0.48,
      col: PALETA.rojo,
    });
    o.anilloEco.poner(t, tb + (dur - tb) * 0.5, {
      x: 375,
      y: 595,
      r0: 65,
      r1: 215,
      dur: 0.65,
      col: PALETA.tinta,
    });
    o.particulas.poner(t, tb + 0.02, {
      origen: { x: 465, y: 605 },
      vel: [170, 420],
      ang: [0, Math.PI * 2],
      g: 540,
      vida: 0.72,
      giro: 420,
      semilla: 505,
      escala: 1.05,
    });
  },
});
