// beat_06 — «EL ERROR QUE CIERRA LA PUERTA» · Acto 2 (Gritos -> doble cerrojo)
// Escena: Burbujas rojas de gritos/mensajes SVG (!, ?!) golpeando el buzón ->
// en tBomba se activan los dobles cerrojos (cerrojos: 1) y candado (candado: 1) con chispas en frente y crearFXPantalla.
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
  crearBuzon,
} from '../utileria/buzon.js';

function crearBurbujaGrito(padre, { simbolo = '!', color = PALETA.rojo, ancho = 156, alto = 116 } = {}) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}">
      <path d="M18 16 L${ancho - 18} 10 L${ancho - 10} ${alto - 32} L${ancho - 48} ${alto - 28} L${ancho - 16} ${alto - 8} L${ancho - 74} ${alto - 28} L14 ${alto - 24} Z"
            fill="${color}" stroke="${trazo}" stroke-width="6" stroke-linejoin="round"/>
      <text x="${ancho * 0.48}" y="${alto * 0.56}" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="46" fill="${PALETA.blanco}">${simbolo}</text>
    </svg>`;
  return objeto(padre, html, ancho, alto, { sombra: 8, colorSombra: trazo });
}

export const beat06 = componerBeatPapel2D({
  numero: 6,
  anclas: ANCLAS,
  fondo: PALETA.coral,
  titular: {
    texto: 'EL ERROR QUE CIERRA LA PUERTA',
    palabraAcento: 'CIERRA',
    colorAcento: PALETA.rojoOscuro,
  },
  bomba: {
    texto: 'CIERRA',
    fondo: PALETA.tinta,
    color: PALETA.rojo,
  },
  transicion: transicionDeBeat(6),
  construir({ capas, ctx }) {
    const fondoAnim = poblarFondoActo(capas.fondo, 'alerta', 66);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.rojoOscuro,
      x: 470,
      y: 615,
      radio: 210,
    });

    // Ondas de choque detrás del buzón en capa medio
    const alertaSvg = `
      <svg viewBox="0 0 320 320" width="320" height="320">
        <polygon points="160,16 196,96 286,78 232,148 304,202 214,218 228,304 160,248 92,304 106,218 16,202 88,148 34,78 124,96"
                 fill="${PALETA.rojo}" opacity="0.22" stroke="${PALETA.rojoOscuro}" stroke-width="4"/>
      </svg>`;
    const estallidoMedio = objeto(capas.medio, alertaSvg, 320, 320, { sombra: 0 });

    // Héroe: buzón a la derecha + 3 burbujas rojas de gritos/mensajes SVG (!, ?!, !!!)
    const buzon = crearBuzon(capas.heroe, {
      colorCuerpo: PALETA.acero,
      colorPuerta: '#3B4D6B',
      etiqueta: 'PUERTA',
    });
    const burbujas = [
      crearBurbujaGrito(capas.heroe, { simbolo: '!', color: PALETA.rojo, ancho: 148, alto: 110 }),
      crearBurbujaGrito(capas.heroe, { simbolo: '?!', color: PALETA.rojoOscuro, ancho: 162, alto: 116 }),
      crearBurbujaGrito(capas.heroe, { simbolo: '!!!', color: PALETA.tinta, ancho: 168, alto: 116 }),
    ];

    // Frente: chispas en los impactos y en tBomba, rayas, anillos y FX de pantalla
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.rojoOscuro, grosor: 7 });
    const anillo = crearAnillo(capas.frente, { color: PALETA.rojoOscuro, grosor: 8 });
    const anilloEco = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 5 });
    const chispasBomba = crearParticulas(capas.frente, 18, 'chispa', {
      colores: [PALETA.ambar, PALETA.rojo, PALETA.blanco, PALETA.tinta],
    });
    const chispasGolpe = crearParticulas(capas.frente, 10, 'chispa', {
      colores: [PALETA.rojo, PALETA.ambar, PALETA.blanco],
    });
    const fx = ctx ? crearFXPantalla(null, { ctx }) : null;

    return {
      fondoAnim,
      medioDecor,
      estallidoMedio,
      buzon,
      burbujas,
      rayas,
      anillo,
      anilloEco,
      chispasBomba,
      chispasGolpe,
      fx,
    };
  },
  render(o, t, { tBomba, duracion }) {
    const dur = Math.max(0.1, duracion || 8.0);
    const tb = tBomba || dur * 0.72;

    o.fondoAnim.actualizar(t);
    o.medioDecor.actualizar(t, tb);

    // Fase A (0 .. tb - 0.25): Las 3 burbujas de gritos golpean el buzón en oleadas
    const qIn = tramo(t, 0.05, 0.45, ease.back);
    const tGolpe1 = Math.max(0.9, tb * 0.34);
    const tGolpe2 = Math.max(1.8, tb * 0.56);
    const tGolpe3 = Math.max(2.6, tb * 0.78);
    const tiemposGolpe = [tGolpe1, tGolpe2, tGolpe3];
    const yBurbujas = [470, 610, 745];

    // Fase B (tb - 0.1 .. tb + 0.9): Dobles cerrojos (cerrojos: 1) y candado (candado: 1) cierran con fuerza
    const qCerrojos = tramo(t, tb - 0.06, tb + 0.28, ease.back);
    const qCandado = tramo(t, tb, tb + 0.34, ease.back);
    const qRechazo = tramo(t, tb - 0.04, tb + 0.45, ease.out);
    const golpeB = Math.exp(-Math.pow((t - (tb + 0.06)) / 0.17, 2));

    // Fase C (tb + 0.9 .. duracion): Buzón blindado vibrando + burbujas rechazadas oscilando sin poder pasar
    const faseC = tramo(t, tb + 0.7, dur, ease.out);

    // Estallido en capa medio
    o.estallidoMedio.poner({
      x: 470,
      y: 615,
      s: 0.82 + golpeB * 0.36 + Math.sin(t * 3.4) * 0.06,
      r: t * 22,
      op: 0.45 + qCerrojos * 0.4,
    });

    // Sacudida acumulada de los 3 golpes + golpe final de doble cerrojo
    let sacudidaGolpes = 0;
    for (const tg of tiemposGolpe) {
      if (t >= tg && t < tb) {
        sacudidaGolpes += Math.sin((t - tg) * 42) * 8 * Math.exp(-(t - tg) * 4.5);
      }
    }
    const sacudidaFinal = t >= tb ? Math.sin((t - tb) * 48) * 10 * Math.exp(-(t - tb) * 2.8) : 0;

    o.buzon.actualizar({
      x: 472 + sacudidaGolpes + sacudidaFinal,
      y: 620 + golpeB * 12 + Math.sin(t * 2.3) * 6,
      s: 0.94 * mezcla(0.84, 1, qIn) * (1 + golpeB * 0.1) + Math.sin(t * 3.0) * 0.02 * faseC,
      r: 1.5 + Math.sin(t * 2.1) * 1.6 - golpeB * 4.2,
      op: qIn,
      cerrojos: qCerrojos,
      candado: qCandado,
      bandera: qCerrojos,
    });

    // Burbujas rojas golpeando desde la izquierda y rebotando rechazadas en tBomba
    o.burbujas.forEach((b, idx) => {
      const tg = tiemposGolpe[idx];
      const qLanza = tramo(t, tg - 0.32, tg, ease.in);
      const qRec = tramo(t, tg, tg + 0.35, ease.out);
      const xBase = mezcla(132, 312, qLanza) - qRec * 78;
      const xRechazo = qRechazo * (72 + idx * 14);
      const xPos = Math.max(108, xBase - xRechazo) + Math.sin(t * 4.0 + idx * 1.9) * 8 * faseC;
      const yPos = yBurbujas[idx] + Math.cos(t * 3.2 + idx * 1.5) * 10;
      const rot = mezcla(-12, 8, qLanza) - qRechazo * (14 + idx * 4) + Math.sin(t * 5 + idx) * 4;
      const opB = tramo(t, tg - 0.42, tg - 0.18, ease.out);
      b.poner({
        x: xPos,
        y: yPos,
        s: 0.88 * (1 + 0.14 * Math.exp(-Math.pow((t - tg) / 0.1, 2))),
        r: rot,
        op: opB,
      });
    });

    // Chispas en el segundo golpe previo y gran estallido de chispas en tBomba
    o.chispasGolpe.poner(t, tGolpe2, {
      origen: { x: 350, y: 610 },
      vel: [130, 300],
      ang: [Math.PI * 0.6, Math.PI * 1.4],
      g: 450,
      vida: 0.48,
      giro: 320,
      semilla: 601,
      escala: 0.9,
    });
    o.chispasBomba.poner(t, tb, {
      origen: { x: 472, y: 615 },
      vel: [190, 460],
      ang: [0, Math.PI * 2],
      g: 560,
      vida: 0.78,
      giro: 460,
      semilla: 606,
      escala: 1.1,
    });
    o.rayas.poner(t, tb - 0.02, {
      x: 472,
      y: 615,
      r0: 60,
      r1: 240,
      largo: 46,
      dur: 0.4,
      modo: 'explosion',
      col: PALETA.rojoOscuro,
    });
    o.anillo.poner(t, tb, {
      x: 472,
      y: 615,
      r0: 55,
      r1: 245,
      dur: 0.48,
      col: PALETA.rojoOscuro,
    });
    o.anilloEco.poner(t, tb + (dur - tb) * 0.46, {
      x: 472,
      y: 615,
      r0: 70,
      r1: 215,
      dur: 0.65,
      col: PALETA.ambar,
    });

    if (o.fx) {
      const p = t / dur;
      const pB = (tb - 0.03) / dur;
      o.fx.flash(p, { inicio: pB, duracion: 0.07, color: PALETA.rojo, opacidad: 0.48 });
      o.fx.lineasImpacto(p, { inicio: pB, duracion: 0.14, color: PALETA.tinta });
    }
  },
});
