// beat_07 — «NO ES SUERTE, ES DELITO» · Acto 2 (alerta, salmon).
// Escena: Sobre con billetes saliendo + placa SUERTE tachada en vivo con trazo rojo diagonal
// → en tBomba cae sello gigante DELITO con crearFXPantalla + chispas.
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
  crearSelloImpacto,
  crearSobreBilletes,
  poblarFondoActo,
  poblarMedioDecor,
  transicionDeBeat,
} from '../utileria/buzon.js';

function crearPlacaSuerte(padre) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 360 124" width="360" height="124">
      <!-- Placa estilizada con estrella de 4 puntas -->
      <rect x="12" y="16" width="336" height="92" rx="22" fill="${PALETA.cremaDorado}" stroke="${trazo}" stroke-width="6"/>
      <rect x="24" y="26" width="312" height="72" rx="14" fill="none" stroke="${PALETA.dorado}" stroke-width="3.5" stroke-dasharray="10 7"/>
      <path d="M62 42 L68 56 L82 62 L68 68 L62 82 L56 68 L42 62 L56 56 Z" fill="${PALETA.verde}" stroke="${trazo}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M298 42 L304 56 L318 62 L304 68 L298 82 L292 68 L278 62 L292 56 Z" fill="${PALETA.verde}" stroke="${trazo}" stroke-width="3" stroke-linejoin="round"/>
      <text x="180" y="76" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="42" fill="${PALETA.verde}">SUERTE</text>
      <!-- Trazo rojo diagonal animado en vivo -->
      <line class="trazo-tachon-1" x1="28" y1="104" x2="332" y2="20" stroke="${PALETA.rojo}" stroke-width="14" stroke-linecap="round" stroke-dasharray="330" stroke-dashoffset="330"/>
      <line class="trazo-tachon-2" x1="36" y1="22" x2="324" y2="102" stroke="${PALETA.rojoOscuro}" stroke-width="10" stroke-linecap="round" stroke-dasharray="310" stroke-dashoffset="310"/>
    </svg>`;
  const obj = objeto(padre, html, 360, 124, { sombra: 8, colorSombra: trazo });
  const elTachon1 = obj.el.querySelector('.trazo-tachon-1');
  const elTachon2 = obj.el.querySelector('.trazo-tachon-2');
  return {
    obj,
    actualizar({ x = 360, y = 450, s = 1, r = 0, op = 1, tachon = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (elTachon1) {
        const q1 = Math.max(0, Math.min(1, tachon * 1.45));
        elTachon1.setAttribute('stroke-dashoffset', (330 * (1 - q1)).toFixed(1));
      }
      if (elTachon2) {
        const q2 = Math.max(0, Math.min(1, (tachon - 0.38) / 0.62));
        elTachon2.setAttribute('stroke-dashoffset', (310 * (1 - q2)).toFixed(1));
      }
    },
  };
}

function crearBilleteSuelto(padre, monto = '$100') {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 150 84" width="150" height="84">
      <rect x="6" y="6" width="138" height="72" rx="10" fill="${PALETA.verde}" stroke="${trazo}" stroke-width="5"/>
      <rect x="16" y="15" width="118" height="54" rx="6" fill="none" stroke="${PALETA.menta}" stroke-width="3" stroke-dasharray="7 5"/>
      <text x="75" y="53" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="28" fill="${PALETA.blanco}">${monto}</text>
    </svg>`;
  return objeto(padre, html, 150, 84, { sombra: 6, colorSombra: trazo });
}

function crearCintaAlerta(padre) {
  const html = `
    <svg viewBox="0 0 900 58" width="900" height="58">
      <rect x="0" y="6" width="900" height="46" fill="${PALETA.rojo}" opacity="0.16"/>
      <g fill="${PALETA.rojo}" opacity="0.22">
        <polygon points="0,52 46,6 92,6 46,52"/>
        <polygon points="110,52 156,6 202,6 156,52"/>
        <polygon points="220,52 266,6 312,6 266,52"/>
        <polygon points="330,52 376,6 422,6 376,52"/>
        <polygon points="440,52 486,6 532,6 486,52"/>
        <polygon points="550,52 596,6 642,6 596,52"/>
        <polygon points="660,52 706,6 752,6 706,52"/>
        <polygon points="770,52 816,6 862,6 816,52"/>
      </g>
    </svg>`;
  return objeto(padre, html, 900, 58, { sombra: 0 });
}

export const beat07 = componerBeatPapel2D({
  numero: 7,
  anclas: ANCLAS,
  fondo: PALETA.salmon,
  titular: {
    texto: 'NO ES SUERTE, ES DELITO',
    palabraAcento: 'DELITO',
    colorAcento: PALETA.rojo,
  },
  bomba: {
    texto: 'DELITO',
    fondo: PALETA.rojo,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(7),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'alerta', 71);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.rojo,
      x: 360,
      y: 605,
      radio: 230,
    });
    const cintaSup = crearCintaAlerta(capas.medio);
    const cintaInf = crearCintaAlerta(capas.medio);

    const billeteIzq = crearBilleteSuelto(capas.heroe, '$200');
    const billeteDer = crearBilleteSuelto(capas.heroe, '$300');
    const sobre = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.papel,
      colorSello: PALETA.dorado,
    });
    const placaSuerte = crearPlacaSuerte(capas.heroe);

    const selloDelito = crearSelloImpacto(capas.frente, {
      texto: 'DELITO',
      color: PALETA.rojo,
      ancho: 390,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.rojo, grosor: 8 });
    const anilloEco = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.rojo, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 16, 'cuadro', {
      colores: [PALETA.rojo, PALETA.ambar, PALETA.tinta, PALETA.blanco],
    });
    const fx = crearFXPantalla(null, { ctx });

    return {
      fondoVivo,
      medioDecor,
      cintaSup,
      cintaInf,
      billeteIzq,
      billeteDer,
      sobre,
      placaSuerte,
      selloDelito,
      anillo,
      anilloEco,
      rayas,
      chispas,
      fx,
    };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tBomba);

    // Bandas de alerta deslizándose en medio (movimiento continuo en 50/75/92%)
    const despCinta = ((t * 48) % 110) - 55;
    o.cintaSup.poner({ x: 360 + despCinta, y: 405, s: 1, r: -3, op: 0.9 });
    o.cintaInf.poner({ x: 360 - despCinta, y: 785, s: 1, r: -3, op: 0.9 });

    // Fase A (0..tBomba-0.25): entrada viva del sobre con billetes saliendo + placa SUERTE tachada
    const qEntSobre = tramo(t, 0.05, 0.52, ease.back);
    const qEntPlaca = tramo(t, 0.28, 0.72, ease.back);
    const tTachon = Math.max(1.2, tBomba - 0.92);
    const qTachon = tramo(t, tTachon, tBomba - 0.22, ease.inOut);

    // Fase B (tBomba-0.1..tBomba+0.9): golpe DELITO + retroceso físico
    const qGolpe = tramo(t, tBomba - 0.08, tBomba + 0.16, ease.back);
    const qPost = tramo(t, tBomba + 0.16, duracion, ease.out);
    const sacudida =
      t >= tBomba - 0.05 && t < tBomba + 0.35
        ? Math.sin((t - tBomba) * 58) * Math.exp(-(t - tBomba) * 9) * 10
        : 0;

    // Billetes intentando escapar del sobre en Fase A y cayendo frenados en Fase C
    const qSalBillete = tramo(t, 0.55, tBomba - 0.25, ease.out);
    const derivaC = t > tBomba ? Math.sin((t - tBomba) * 3.1) * 7 : 0;
    o.billeteIzq.poner({
      x: mezcla(310, 178, qSalBillete) - qPost * 18,
      y: mezcla(645, 575, qSalBillete) + qPost * 28 + derivaC,
      s: 0.92 * qEntSobre,
      r: mezcla(-6, -24, qSalBillete) - qPost * 8,
      op: qEntSobre * mezcla(1, 0.72, qGolpe),
    });
    o.billeteDer.poner({
      x: mezcla(410, 542, qSalBillete) + qPost * 18,
      y: mezcla(645, 570, qSalBillete) + qPost * 26 - derivaC,
      s: 0.92 * qEntSobre,
      r: mezcla(6, 22, qSalBillete) + qPost * 8,
      op: qEntSobre * mezcla(1, 0.72, qGolpe),
    });

    // Sobre principal en heroe (y = 665, bien por encima de 850)
    const billeteSal =
      t < tBomba
        ? mezcla(0.1, 1.05, qSalBillete) + Math.sin(t * 3.4) * 0.08
        : mezcla(1.05, 0.35, tramo(t, tBomba, tBomba + 0.35, ease.out)) +
          Math.sin(t * 2.6) * 0.05;
    o.sobre.actualizar({
      x: 360 + sacudida,
      y: mezcla(760, 668, qEntSobre) + Math.sin(t * 2.4) * 5,
      s: mezcla(0.7, 1.06, qEntSobre) * mezcla(1, 0.96, qGolpe),
      r: Math.sin(t * 1.9) * 2.2 - qGolpe * 3,
      op: qEntSobre,
      billeteSal,
    });

    // Placa SUERTE arriba del sobre, tachada en vivo con trazo rojo
    o.placaSuerte.actualizar({
      x: 360 - sacudida * 0.6,
      y: mezcla(370, 466, qEntPlaca) + Math.cos(t * 2.2) * 4,
      s: mezcla(0.72, 0.96, qEntPlaca) * mezcla(1, 0.88, qGolpe),
      r: mezcla(-5, -2, qEntPlaca) - qTachon * 3.5,
      op: qEntPlaca * mezcla(1, 0.78, qGolpe),
      tachon: qTachon,
    });

    // Sello gigante DELITO cayendo en tBomba + latido vivo en Fase C
    const pulsoC = t > tBomba + 0.3 ? 1 + Math.sin((t - tBomba) * 4.4) * 0.035 : 1;
    o.selloDelito.actualizar({
      x: 360 + sacudida * 0.5,
      y: mezcla(430, 642, qGolpe) + Math.sin(t * 2.8) * 3,
      s: mezcla(2.25, 1.04, qGolpe) * pulsoC,
      r: mezcla(-20, -8, qGolpe) + Math.sin(t * 2.1) * 1.4,
      op: qGolpe,
    });

    // Efectos de impacto en frente + crearFXPantalla sincronizados con tBomba
    o.anillo.poner(t, tBomba, { x: 360, y: 642, r0: 46, r1: 260, dur: 0.48, col: PALETA.rojo });
    o.anilloEco.poner(t, tBomba + 0.85, {
      x: 360,
      y: 642,
      r0: 60,
      r1: 235,
      dur: 0.72,
      col: PALETA.ambar,
    });
    o.rayas.poner(t, tBomba, {
      x: 360,
      y: 642,
      r0: 105,
      r1: 265,
      largo: 44,
      dur: 0.42,
      col: PALETA.rojo,
    });
    o.chispas.poner(t, tBomba, {
      origen: { x: 360, y: 642 },
      vel: [190, 420],
      ang: [-Math.PI, 0],
      g: 520,
      vida: 1.35,
      semilla: 707,
    });

    o.fx.ocultarTodo();
    if (t >= tBomba - 0.04 && t <= tBomba + 0.28) {
      o.fx.flash(tramo(t, tBomba - 0.03, tBomba + 0.16), {
        intensidad: 0.48,
        color: PALETA.rojo,
      });
      o.fx.lineasImpacto(tramo(t, tBomba - 0.02, tBomba + 0.26), {
        intensidad: 0.78,
        color: PALETA.tinta,
      });
    }
  },
});
