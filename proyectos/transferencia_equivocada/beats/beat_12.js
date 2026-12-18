// beat_12 — «UN SOLO DÍGITO» · Acto 3 (nocturno, tinta).
// Escena: Tira gigante de dígitos bancarios SVG (4920 881[7] 3014, JetBrains Mono) donde el 7
// parpadea en rojo error → en tBomba cae candado/sello sobre el sobre de $500 con crearFXPantalla.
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

function crearTiraDigitos(padre) {
  const html = `
    <svg viewBox="0 0 628 138" width="628" height="138">
      <!-- Carcasa oscura tipo display bancario -->
      <rect x="8" y="10" width="612" height="118" rx="22" fill="#1E293B" stroke="${PALETA.aceroMedio}" stroke-width="5"/>
      <rect x="20" y="22" width="588" height="94" rx="14" fill="#0F172A" stroke="#334155" stroke-width="3"/>

      <!-- Grupo 1: 4920 -->
      <text x="112" y="86" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="48" fill="${PALETA.blanco}">4920</text>
      <!-- Grupo 2 prefijo: 881 -->
      <text x="276" y="86" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="48" fill="${PALETA.blanco}">881</text>

      <!-- Dígito erróneo [7] destacado y animado -->
      <g class="digito-error-grupo">
        <rect class="digito-error-caja" x="330" y="30" width="66" height="78" rx="12" fill="${PALETA.rojo}" stroke="${PALETA.ambar}" stroke-width="4"/>
        <text class="digito-error-txt" x="363" y="86" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="52" fill="${PALETA.blanco}">7</text>
      </g>

      <!-- Grupo 3: 3014 -->
      <text x="506" y="86" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="48" fill="${PALETA.blanco}">3014</text>
    </svg>`;
  const obj = objeto(padre, html, 628, 138, { sombra: 10, colorSombra: '#000000' });
  const elCaja = obj.el.querySelector('.digito-error-caja');
  const elGrupo = obj.el.querySelector('.digito-error-grupo');
  return {
    obj,
    actualizar({ x = 360, y = 458, s = 1, r = 0, op = 1, pulsoError = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (elCaja) {
        elCaja.setAttribute('fill', pulsoError > 0.45 ? PALETA.rojo : PALETA.rojoOscuro);
        elCaja.setAttribute('stroke-width', (3 + pulsoError * 3.5).toFixed(1));
      }
      if (elGrupo) {
        const sc = 1 + pulsoError * 0.1;
        elGrupo.setAttribute(
          'transform',
          `translate(363 69) scale(${sc.toFixed(3)}) translate(-363 -69)`
        );
      }
    },
  };
}

function crearCandadoGigante(padre) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 180 200" width="180" height="200">
      <path d="M52 92 L52 56 C52 24, 128 24, 128 56 L128 92" fill="none" stroke="${PALETA.dorado}" stroke-width="18" stroke-linecap="round"/>
      <path d="M52 92 L52 56 C52 24, 128 24, 128 56 L128 92" fill="none" stroke="${trazo}" stroke-width="5" stroke-linecap="round"/>
      <rect x="24" y="86" width="132" height="102" rx="20" fill="${PALETA.ambar}" stroke="${trazo}" stroke-width="6"/>
      <rect x="38" y="100" width="104" height="74" rx="12" fill="none" stroke="${PALETA.rojo}" stroke-width="4" stroke-dasharray="8 6"/>
      <circle cx="90" cy="130" r="13" fill="${trazo}"/>
      <rect x="83" y="136" width="14" height="28" rx="5" fill="${trazo}"/>
    </svg>`;
  return objeto(padre, html, 180, 200, { sombra: 10, colorSombra: '#000000' });
}

export const beat12 = componerBeatPapel2D({
  numero: 12,
  anclas: ANCLAS,
  fondo: PALETA.portada,
  titular: {
    texto: 'UN SOLO DÍGITO',
    palabraAcento: 'DÍGITO',
    colorAcento: PALETA.rojo,
    relleno: PALETA.blanco,
    trazoColor: PALETA.tinta,
  },
  bomba: {
    texto: '1 DÍGITO',
    fondo: PALETA.rojo,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(12),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'nocturno', 126);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.rojo,
      x: 360,
      y: 630,
      radio: 240,
    });

    const tiraDigitos = crearTiraDigitos(capas.heroe);
    const sobre500 = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.papel,
      colorSello: PALETA.rojo,
    });
    const candado = crearCandadoGigante(capas.heroe);

    const selloEncerrado = crearSelloImpacto(capas.frente, {
      texto: 'ENCERRADO',
      color: PALETA.rojo,
      ancho: 360,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.rojo, grosor: 8 });
    const anilloEco = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.ambar, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 16, 'cuadro', {
      colores: [PALETA.rojo, PALETA.ambar, PALETA.blanco],
    });
    const fx = crearFXPantalla(null, { ctx });

    return {
      fondoVivo,
      medioDecor,
      tiraDigitos,
      sobre500,
      candado,
      selloEncerrado,
      anillo,
      anilloEco,
      rayas,
      chispas,
      fx,
    };
  },
  render(o, t, { tBomba }) {
    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tBomba);

    // Fase A (0..tBomba-0.25): tira de dígitos entra arriba + sobre $500 abajo; el 7 parpadea en rojo error
    const qEntTira = tramo(t, 0.05, 0.48, ease.back);
    const qEntSobre = tramo(t, 0.2, 0.64, ease.back);
    const velParpadeo = t >= tBomba - 0.5 ? 12.5 : 7.5;
    const pulsoError = 0.5 + 0.5 * Math.sin(t * velParpadeo);

    // Fase B (tBomba): cae candado y sello ENCERRADO sobre el sobre de $500
    const qCandado = tramo(t, tBomba - 0.08, tBomba + 0.16, ease.back);
    const qSello = tramo(t, tBomba + 0.02, tBomba + 0.26, ease.back);
    const sacudida =
      t >= tBomba - 0.04 && t < tBomba + 0.34
        ? Math.sin((t - tBomba) * 56) * Math.exp(-(t - tBomba) * 8.5) * 10
        : 0;

    // Fase C: latido grave continuo sobre candado, sello y parpadeo del dígito 7
    const latidoC = t > tBomba + 0.35 ? 1 + Math.sin((t - tBomba) * 4.2) * 0.035 : 1;

    o.tiraDigitos.actualizar({
      x: 360 + sacudida * 0.4,
      y: mezcla(375, 456, qEntTira) + Math.sin(t * 2.1) * 3,
      s: mezcla(0.75, 0.98, qEntTira),
      r: Math.sin(t * 1.5) * 0.8,
      op: qEntTira,
      pulsoError,
    });

    o.sobre500.actualizar({
      x: 360 + sacudida,
      y: mezcla(785, 682, qEntSobre) + Math.cos(t * 2.2) * 4,
      s: mezcla(0.7, 1.08, qEntSobre) * mezcla(1, 0.96, qCandado),
      r: Math.sin(t * 1.8) * 1.8,
      op: qEntSobre,
      billeteSal: mezcla(0.65, 0.15, qCandado),
    });

    o.candado.poner({
      x: 360 - sacudida * 0.5,
      y: mezcla(460, 650, qCandado) + Math.sin(t * 2.8) * 3,
      s: mezcla(1.85, 0.92, qCandado) * latidoC,
      r: mezcla(16, -4, qCandado) + Math.sin(t * 2.4) * 1.5,
      op: qCandado,
    });

    // Sello ENCERRADO asentado en y=782 (782 + 56 = 838 < 850)
    o.selloEncerrado.actualizar({
      x: 360,
      y: mezcla(720, 782, qSello),
      s: mezcla(1.65, 0.88, qSello) * latidoC,
      r: mezcla(-14, -4, qSello),
      op: qSello,
    });

    // Impacto en frente + crearFXPantalla sincronizados con tBomba
    o.anillo.poner(t, tBomba, { x: 360, y: 660, r0: 46, r1: 265, dur: 0.5, col: PALETA.rojo });
    o.anilloEco.poner(t, tBomba + 0.85, {
      x: 360,
      y: 660,
      r0: 58,
      r1: 240,
      dur: 0.72,
      col: PALETA.ambar,
    });
    o.rayas.poner(t, tBomba, {
      x: 360,
      y: 660,
      r0: 100,
      r1: 260,
      largo: 42,
      dur: 0.42,
      col: PALETA.ambar,
    });
    o.chispas.poner(t, tBomba, {
      origen: { x: 360, y: 660 },
      vel: [190, 420],
      ang: [-Math.PI, 0],
      g: 500,
      vida: 1.35,
      semilla: 1212,
    });

    o.fx.ocultarTodo();
    if (t >= tBomba - 0.04 && t <= tBomba + 0.28) {
      o.fx.flash(tramo(t, tBomba - 0.03, tBomba + 0.16), {
        intensidad: 0.52,
        color: PALETA.rojo,
      });
      o.fx.lineasImpacto(tramo(t, tBomba - 0.02, tBomba + 0.26), {
        intensidad: 0.82,
        color: PALETA.ambar,
      });
    }
  },
});
