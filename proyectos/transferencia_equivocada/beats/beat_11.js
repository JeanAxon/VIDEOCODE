// beat_11 — «CUENTA FANTASMA VS. REAL» · Acto 3 (frio, aceroClaro).
// Escena partida en 2: izquierda buzón fantasma (NO EXISTE) donde el sobre rebota elástico hacia arriba;
// derecha buzón sólido (SÍ EXISTE) donde el sobre queda atrapado con cerrojos=1 y candado=1 en tBomba + crearFXPantalla.
import {
  componerBeatPapel2D,
  crearAnillo,
  crearParticulas,
  crearRayas,
  ease,
  mezcla,
  objeto,
  tramo,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  crearBuzon,
  crearSobreBilletes,
  poblarFondoActo,
  poblarMedioDecor,
  transicionDeBeat,
} from '../utileria/buzon.js';

function crearSeparadorVS(padre) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 76 460" width="76" height="460">
      <line x1="38" y1="12" x2="38" y2="448" stroke="${trazo}" stroke-width="4" stroke-dasharray="12 10" opacity="0.32"/>
      <circle cx="38" cy="76" r="28" fill="${PALETA.tinta}" stroke="${PALETA.papel}" stroke-width="4"/>
      <text x="38" y="85" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="24" fill="${PALETA.ambar}">VS</text>
    </svg>`;
  return objeto(padre, html, 76, 460, { sombra: 4, colorSombra: trazo });
}

function crearFlechaRebote(padre) {
  const html = `
    <svg viewBox="0 0 110 140" width="110" height="140">
      <path d="M55 126 C26 96, 26 52, 55 20" fill="none" stroke="${PALETA.verde}" stroke-width="8" stroke-linecap="round" stroke-dasharray="10 8"/>
      <path d="M36 32 L55 14 L74 34" fill="none" stroke="${PALETA.verde}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  return objeto(padre, html, 110, 140, { sombra: 0 });
}

export const beat11 = componerBeatPapel2D({
  numero: 11,
  anclas: ANCLAS,
  fondo: PALETA.aceroClaro,
  titular: {
    texto: 'CUENTA FANTASMA VS. REAL',
    palabraAcento: 'REAL',
    colorAcento: PALETA.rojo,
  },
  bomba: {
    texto: 'ATRAPADO',
    fondo: PALETA.rojo,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(11),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'frio', 115);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.rojo,
      x: 530,
      y: 660,
      radio: 175,
    });
    const separador = crearSeparadorVS(capas.medio);
    const flechaRebote = crearFlechaRebote(capas.medio);

    const buzonFantasma = crearBuzon(capas.heroe, {
      colorCuerpo: PALETA.aceroMedio,
      colorPuerta: PALETA.gris,
      etiqueta: 'NO EXISTE',
      fantasma: true,
    });
    const sobreRebota = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.menta,
      colorSello: PALETA.verde,
    });

    const buzonReal = crearBuzon(capas.heroe, {
      colorCuerpo: PALETA.acero,
      colorPuerta: '#3B4D6B',
      etiqueta: 'SÍ EXISTE',
      fantasma: false,
    });
    const sobreAtrapado = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.papel,
      colorSello: PALETA.rojo,
    });

    const anilloRebote = crearAnillo(capas.frente, { color: PALETA.verde, grosor: 6 });
    const anilloTrampa = crearAnillo(capas.frente, { color: PALETA.rojo, grosor: 8 });
    const anilloEco = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 5 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.rojo, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 14, 'cuadro', {
      colores: [PALETA.rojo, PALETA.ambar, PALETA.tinta, PALETA.blanco],
    });
    const fx = crearFXPantalla(null, { ctx });

    return {
      fondoVivo,
      medioDecor,
      separador,
      flechaRebote,
      buzonFantasma,
      sobreRebota,
      buzonReal,
      sobreAtrapado,
      anilloRebote,
      anilloTrampa,
      anilloEco,
      rayas,
      chispas,
      fx,
    };
  },
  render(o, t, { tBomba }) {
    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tBomba);
    o.separador.poner({ x: 360, y: 600, s: 1, r: 0, op: 0.95 });

    // Fase A (0..tBomba-0.25): entran ambos buzones; izquierda rebota elástico hacia arriba
    const qEntIzq = tramo(t, 0.05, 0.5, ease.back);
    const qEntDer = tramo(t, 0.16, 0.6, ease.back);

    // Rebote elástico en buzón fantasma (cae hasta ranura y=590 y rebota a y=440)
    const tReb = Math.max(1.3, tBomba - 1.9);
    const qCaeIzq = tramo(t, 0.45, tReb, ease.in);
    const qSubeIzq = tramo(t, tReb, tReb + 0.58, ease.back);
    const flotarIzq = t > tReb + 0.58 ? Math.sin((t - tReb) * 3.4) * 14 : 0;
    const ySobreIzq =
      t < tReb
        ? mezcla(425, 592, qCaeIzq)
        : mezcla(592, 442, qSubeIzq) + flotarIzq;

    o.buzonFantasma.actualizar({
      x: 186,
      y: mezcla(765, 672, qEntIzq) + Math.sin(t * 2.2) * 6,
      s: mezcla(0.58, 0.78, qEntIzq),
      r: Math.sin(t * 1.7) * 2.0,
      op: qEntIzq * 0.88,
      cerrojos: 0,
      candado: 0,
      bandera: 0,
    });
    o.flechaRebote.poner({
      x: 186,
      y: 525 + Math.sin(t * 3.0) * 6,
      s: 0.95 * qSubeIzq,
      r: 0,
      op: qSubeIzq * 0.85,
    });
    o.sobreRebota.actualizar({
      x: 186 + Math.sin(t * 2.1) * 6,
      y: ySobreIzq,
      s: 0.62 * qEntIzq * (1 + (t >= tReb && t < tReb + 0.18 ? 0.14 : 0)),
      r: t < tReb ? mezcla(-6, 8, qCaeIzq) : mezcla(8, -10, qSubeIzq) + Math.sin(t * 2.6) * 4,
      op: qEntIzq,
      billeteSal: 0.25 + 0.12 * Math.sin(t * 3.2),
    });

    // Fase B (tBomba): derecha buzón sólido traga el sobre y cierra cerrojos=1 + candado=1
    const qEntraDer = tramo(t, tBomba - 0.75, tBomba - 0.04, ease.in);
    const qCierre = tramo(t, tBomba - 0.06, tBomba + 0.18, ease.back);
    const sacudida =
      t >= tBomba - 0.04 && t < tBomba + 0.36
        ? Math.sin((t - tBomba) * 58) * Math.exp(-(t - tBomba) * 8) * 10
        : 0;
    // Fase C: leve temblor de presión desde adentro del buzón cerrado
    const pulsoTrampa = t > tBomba + 0.45 ? Math.sin((t - tBomba) * 5.2) * 2.4 : 0;

    o.sobreAtrapado.actualizar({
      x: 534,
      y: mezcla(435, 618, qEntraDer),
      s: mezcla(0.64, 0.38, qEntraDer),
      r: mezcla(8, 0, qEntraDer),
      op: qEntDer * (1 - tramo(t, tBomba - 0.14, tBomba + 0.02, ease.out)),
      billeteSal: 0.15,
    });

    o.buzonReal.actualizar({
      x: 534 + sacudida,
      y: mezcla(765, 672, qEntDer) + pulsoTrampa,
      s: mezcla(0.6, 0.82, qEntDer) * (1 + Math.sin(t * 3.8) * (t > tBomba ? 0.018 : 0.008)),
      r: sacudida * 0.35 + (t > tBomba ? Math.sin(t * 4.5) * 1.1 : 0),
      op: qEntDer,
      cerrojos: qCierre,
      candado: tramo(t, tBomba, tBomba + 0.24, ease.back),
      bandera: qCierre,
    });

    // Efectos en frente + crearFXPantalla en tBomba
    o.anilloRebote.poner(t, tReb, { x: 186, y: 585, r0: 28, r1: 145, dur: 0.44, col: PALETA.verde });
    o.anilloTrampa.poner(t, tBomba, { x: 534, y: 660, r0: 42, r1: 220, dur: 0.48, col: PALETA.rojo });
    o.anilloEco.poner(t, tBomba + 0.9, {
      x: 534,
      y: 660,
      r0: 52,
      r1: 205,
      dur: 0.72,
      col: PALETA.ambar,
    });
    o.rayas.poner(t, tBomba, {
      x: 534,
      y: 660,
      r0: 88,
      r1: 215,
      largo: 36,
      dur: 0.4,
      col: PALETA.rojo,
    });
    o.chispas.poner(t, tBomba, {
      origen: { x: 534, y: 650 },
      vel: [170, 380],
      ang: [-Math.PI, 0],
      g: 500,
      vida: 1.3,
      semilla: 1111,
    });

    o.fx.ocultarTodo();
    if (t >= tBomba - 0.04 && t <= tBomba + 0.28) {
      o.fx.flash(tramo(t, tBomba - 0.03, tBomba + 0.16), {
        intensidad: 0.46,
        color: PALETA.rojo,
      });
      o.fx.lineasImpacto(tramo(t, tBomba - 0.02, tBomba + 0.26), {
        intensidad: 0.76,
        color: PALETA.tinta,
      });
    }
  },
});
