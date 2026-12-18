// beat_03 — «EL BUZÓN AJENO» · Acto 1 (Metáfora central del correo)
// Escena: Buzón metálico ajeno (OTRO EDIFICIO) en el centro -> sobre con $500 desliza desde arriba y cae dentro ->
// en tBomba se cierra la compuerta, aparece candado dorado y bandera roja salta.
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
} from '../utileria/buzon.js';

export const beat03 = componerBeatPapel2D({
  numero: 3,
  anclas: ANCLAS,
  fondo: PALETA.kraft,
  titular: {
    texto: 'EL BUZÓN AJENO',
    palabraAcento: 'BUZÓN',
    colorAcento: PALETA.rojo,
  },
  bomba: {
    texto: 'NO ES TUYO',
    fondo: PALETA.tinta,
    color: PALETA.ambar,
  },
  transicion: transicionDeBeat(3),
  construir({ capas }) {
    const fondoAnim = poblarFondoActo(capas.fondo, 'correo', 33);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.dorado,
      x: 360,
      y: 625,
      radio: 220,
    });

    // Silueta arquitectónica de edificio ajeno en capa medio con dintel «OTRO EDIFICIO»
    const fachadaSvg = `
      <svg viewBox="0 0 540 420" width="540" height="420">
        <rect x="40" y="34" width="460" height="370" rx="18" fill="${PALETA.cremaArchivo}" stroke="${PALETA.tinta}" stroke-width="6"/>
        <rect x="20" y="14" width="500" height="44" rx="10" fill="${PALETA.acero}" stroke="${PALETA.tinta}" stroke-width="5"/>
        <text x="270" y="45" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PALETA.ambar}">OTRO EDIFICIO</text>
        <rect x="76" y="88" width="76" height="72" rx="8" fill="${PALETA.aceroClaro}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="388" y="88" width="76" height="72" rx="8" fill="${PALETA.aceroClaro}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="76" y="190" width="76" height="72" rx="8" fill="${PALETA.aceroClaro}" stroke="${PALETA.tinta}" stroke-width="4"/>
        <rect x="388" y="190" width="76" height="72" rx="8" fill="${PALETA.aceroClaro}" stroke="${PALETA.tinta}" stroke-width="4"/>
      </svg>`;
    const fachada = objeto(capas.medio, fachadaSvg, 540, 420, { sombra: 6, colorSombra: PALETA.tinta });

    // Héroe: buzón metálico centrado + sobre con $500 cayendo desde arriba
    const buzon = crearBuzon(capas.heroe, {
      colorCuerpo: PALETA.acero,
      colorPuerta: '#3B4D6B',
      etiqueta: 'AJENO',
    });
    const sobre = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.papel,
      colorSello: PALETA.rojo,
    });

    // Frente: rayas, anillos y chispas doradas al cerrarse la compuerta
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.dorado, grosor: 6 });
    const anillo = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 7 });
    const anilloEco = crearAnillo(capas.frente, { color: PALETA.rojo, grosor: 5 });
    const particulas = crearParticulas(capas.frente, 16, 'chispa', {
      colores: [PALETA.ambar, PALETA.dorado, PALETA.rojo, PALETA.tinta],
    });

    return {
      fondoAnim,
      medioDecor,
      fachada,
      buzon,
      sobre,
      rayas,
      anillo,
      anilloEco,
      particulas,
    };
  },
  render(o, t, { tBomba, duracion }) {
    const dur = Math.max(0.1, duracion || 7.6);
    const tb = tBomba || dur * 0.64;

    o.fondoAnim.actualizar(t);
    o.medioDecor.actualizar(t, tb);

    const qFachada = tramo(t, 0.04, 0.48, ease.out);
    o.fachada.poner({
      x: 360 + Math.sin(t * 1.1) * 5,
      y: 620 + Math.cos(t * 1.3) * 4,
      s: 0.92 * mezcla(0.9, 1, qFachada),
      r: 0,
      op: 0.78 * qFachada,
    });

    // Fase A (0 .. tb - 0.25): Buzón se planta y sobre con $500 desciende hacia la ranura
    const qBuzonIn = tramo(t, 0.05, 0.45, ease.back);
    const qDescenso = tramo(t, 0.55, Math.max(1.8, tb - 0.15), ease.out);

    // Fase B (tb - 0.1 .. tb + 0.9): Sobre entra por la ranura, cierra compuerta, aparece candado y salta bandera
    const qTraga = tramo(t, tb - 0.18, tb + 0.18, ease.in);
    const qCandado = tramo(t, tb - 0.04, tb + 0.34, ease.back);
    const qBandera = tramo(t, tb, tb + 0.38, ease.back);
    const golpe = Math.exp(-Math.pow((t - (tb + 0.08)) / 0.17, 2));

    // Fase C (tb + 0.9 .. duracion): Balanceo continuo, bandera vibrando y pulso de cierre
    const faseC = tramo(t, tb + 0.7, dur, ease.out);
    const sacudida = t > tb ? Math.sin((t - tb) * 38) * 6 * Math.exp(-(t - tb) * 2.8) : 0;
    const banderaViva = qBandera * (1 + Math.sin(t * 6.2) * 0.08 * faseC);

    o.buzon.actualizar({
      x: 360 + sacudida,
      y: 662 + golpe * 15 + Math.sin(t * 2.2) * 6,
      s: 0.98 * mezcla(0.84, 1, qBuzonIn) * (1 + golpe * 0.09) + Math.sin(t * 2.6) * 0.02,
      r: Math.sin(t * 2.0) * 1.8 - golpe * 3.5,
      op: qBuzonIn,
      cerrojos: 0,
      candado: qCandado,
      bandera: banderaViva,
    });

    // Sobre deslizándose desde arriba hacia la ranura del buzón
    const ySobre = mezcla(390, 610, qDescenso) + qTraga * 36;
    const opSobre = t < tb + 0.2 ? tramo(t, 0.35, 0.65, ease.out) * (1 - qTraga) : 0;
    o.sobre.actualizar({
      x: 360 + Math.sin(t * 4.2) * 12 * (1 - qTraga),
      y: ySobre,
      s: mezcla(0.86, 0.72, qDescenso) * mezcla(1, 0.28, qTraga),
      r: Math.sin(t * 3.8) * 8 * (1 - qTraga),
      op: opSobre,
      billeteSal: 0.65 * (1 - qTraga),
    });

    // Frente: impacto en tBomba + eco en Fase C
    o.rayas.poner(t, tb - 0.02, {
      x: 360,
      y: 625,
      r0: 60,
      r1: 235,
      largo: 42,
      dur: 0.38,
      modo: 'explosion',
      col: PALETA.dorado,
    });
    o.anillo.poner(t, tb, {
      x: 360,
      y: 645,
      r0: 55,
      r1: 240,
      dur: 0.48,
      col: PALETA.ambar,
    });
    o.anilloEco.poner(t, tb + (dur - tb) * 0.5, {
      x: 360,
      y: 645,
      r0: 70,
      r1: 210,
      dur: 0.65,
      col: PALETA.rojo,
    });
    o.particulas.poner(t, tb + 0.02, {
      origen: { x: 360, y: 630 },
      vel: [160, 410],
      ang: [0, Math.PI * 2],
      g: 520,
      vida: 0.72,
      giro: 380,
      semilla: 303,
      escala: 1.0,
    });
  },
});
