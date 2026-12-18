// beat_09 — «EL PROTOCOLO QUE NO SE ACTIVA SOLO» · Acto 3 (frio, aceroClaro).
// Escena: Tablero metálico SVG con palanca PROTOCOLO inmóvil en OFF + luz ámbar parpadeando
// → en tBomba cae sello APAGADO y ondas de alerta en frente.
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
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  crearSelloImpacto,
  poblarFondoActo,
  poblarMedioDecor,
  transicionDeBeat,
} from '../utileria/buzon.js';

function crearTableroProtocolo(padre) {
  const trazo = PALETA.tinta;
  const html = `
    <svg viewBox="0 0 460 410" width="460" height="410">
      <!-- Carcasa metálica con remaches -->
      <rect x="20" y="20" width="420" height="370" rx="28" fill="${PALETA.acero}" stroke="${trazo}" stroke-width="7"/>
      <rect x="38" y="38" width="384" height="334" rx="18" fill="#334563" stroke="${trazo}" stroke-width="4"/>
      <circle cx="54" cy="54" r="7" fill="${PALETA.aceroClaro}" stroke="${trazo}" stroke-width="3"/>
      <circle cx="406" cy="54" r="7" fill="${PALETA.aceroClaro}" stroke="${trazo}" stroke-width="3"/>
      <circle cx="54" cy="356" r="7" fill="${PALETA.aceroClaro}" stroke="${trazo}" stroke-width="3"/>
      <circle cx="406" cy="356" r="7" fill="${PALETA.aceroClaro}" stroke="${trazo}" stroke-width="3"/>

      <!-- Placa superior PROTOCOLO -->
      <rect x="86" y="54" width="288" height="54" rx="12" fill="${PALETA.papel}" stroke="${trazo}" stroke-width="5"/>
      <text x="230" y="90" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="28" fill="${trazo}">PROTOCOLO</text>

      <!-- Ranura de la palanca a la izquierda -->
      <rect x="112" y="138" width="116" height="202" rx="18" fill="${PALETA.tinta}" stroke="${PALETA.aceroClaro}" stroke-width="4"/>
      <rect x="158" y="160" width="24" height="158" rx="12" fill="#0B101B"/>
      <text x="170" y="156" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="18" fill="${PALETA.gris}">ON</text>
      <text x="170" y="334" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="20" fill="${PALETA.rojo}">OFF</text>

      <!-- Brazo articulado de la palanca (inmóvil en OFF con ligeros tirones) -->
      <g class="palanca-brazo">
        <rect x="154" y="226" width="32" height="72" rx="10" fill="${PALETA.aceroClaro}" stroke="${trazo}" stroke-width="4"/>
        <rect x="116" y="274" width="108" height="34" rx="14" fill="${PALETA.rojo}" stroke="${trazo}" stroke-width="5"/>
        <line x1="136" y1="291" x2="204" y2="291" stroke="${PALETA.papel}" stroke-width="4" stroke-linecap="round" opacity="0.65"/>
      </g>

      <!-- Indicador circular ámbar parpadeante a la derecha -->
      <circle cx="324" cy="212" r="56" fill="${PALETA.tinta}" stroke="${PALETA.aceroClaro}" stroke-width="5"/>
      <circle class="luz-ambar-halo" cx="324" cy="212" r="46" fill="${PALETA.ambar}" opacity="0.25"/>
      <circle class="luz-ambar" cx="324" cy="212" r="32" fill="${PALETA.ambar}" stroke="${trazo}" stroke-width="4"/>
      <circle cx="313" cy="200" r="9" fill="${PALETA.blanco}" opacity="0.65"/>

      <!-- Medidor analógico inferior derecho -->
      <rect x="266" y="286" width="116" height="52" rx="10" fill="${PALETA.tinta}" stroke="${PALETA.aceroClaro}" stroke-width="3.5"/>
      <path d="M284 328 A40 40 0 0 1 364 328" fill="none" stroke="${PALETA.gris}" stroke-width="5"/>
      <g class="aguja-medidor">
        <line x1="324" y1="330" x2="292" y2="310" stroke="${PALETA.ambar}" stroke-width="5" stroke-linecap="round"/>
      </g>
      <circle cx="324" cy="330" r="6" fill="${PALETA.papel}"/>
    </svg>`;
  const obj = objeto(padre, html, 460, 410, { sombra: 10, colorSombra: trazo });
  const elPalanca = obj.el.querySelector('.palanca-brazo');
  const elLuz = obj.el.querySelector('.luz-ambar');
  const elHalo = obj.el.querySelector('.luz-ambar-halo');
  const elAguja = obj.el.querySelector('.aguja-medidor');

  return {
    obj,
    actualizar({ x = 360, y = 605, s = 1, r = 0, op = 1, intentoSubir = 0, brilloLuz = 0.6, angAguja = 0 } = {}) {
      obj.poner({ x, y, s, r, op });
      if (elPalanca) {
        const dy = -intentoSubir * 16;
        elPalanca.setAttribute('transform', `translate(0, ${dy.toFixed(1)})`);
      }
      if (elLuz) elLuz.setAttribute('opacity', (0.32 + brilloLuz * 0.68).toFixed(2));
      if (elHalo) elHalo.setAttribute('opacity', (0.08 + brilloLuz * 0.46).toFixed(2));
      if (elAguja) elAguja.setAttribute('transform', `rotate(${angAguja.toFixed(1)} 324 330)`);
    },
  };
}

function crearTramaTuberia(padre) {
  const html = `
    <svg viewBox="0 0 680 380" width="680" height="380">
      <path d="M20 90 L130 90 L130 290 L20 290" fill="none" stroke="${PALETA.aceroMedio}" stroke-width="10" stroke-linecap="round" opacity="0.22"/>
      <path d="M660 90 L550 90 L550 290 L660 290" fill="none" stroke="${PALETA.aceroMedio}" stroke-width="10" stroke-linecap="round" opacity="0.22"/>
      <circle cx="130" cy="90" r="10" fill="${PALETA.aceroMedio}" opacity="0.28"/>
      <circle cx="550" cy="290" r="10" fill="${PALETA.aceroMedio}" opacity="0.28"/>
    </svg>`;
  return objeto(padre, html, 680, 380, { sombra: 0 });
}

export const beat09 = componerBeatPapel2D({
  numero: 9,
  anclas: ANCLAS,
  fondo: PALETA.aceroClaro,
  titular: {
    texto: 'EL PROTOCOLO QUE NO SE ACTIVA SOLO',
    palabraAcento: 'NO SE ACTIVA',
    colorAcento: PALETA.rojo,
  },
  bomba: {
    texto: 'NO SE ACTIVA',
    fondo: PALETA.acero,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(9),
  construir({ capas }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'frio', 93);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.acero,
      x: 360,
      y: 605,
      radio: 235,
    });
    const tuberia = crearTramaTuberia(capas.medio);

    const tablero = crearTableroProtocolo(capas.heroe);
    const selloApagado = crearSelloImpacto(capas.frente, {
      texto: 'APAGADO',
      color: PALETA.rojo,
      ancho: 370,
    });
    const onda1 = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 7 });
    const onda2 = crearAnillo(capas.frente, { color: PALETA.rojo, grosor: 6 });
    const onda3 = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 5 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.ambar, grosor: 5 });
    const chispas = crearParticulas(capas.frente, 12, 'cuadro', {
      colores: [PALETA.ambar, PALETA.rojo, PALETA.acero, PALETA.blanco],
    });

    return {
      fondoVivo,
      medioDecor,
      tuberia,
      tablero,
      selloApagado,
      onda1,
      onda2,
      onda3,
      rayas,
      chispas,
    };
  },
  render(o, t, { tBomba }) {
    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tBomba);
    o.tuberia.poner({ x: 360, y: 605 + Math.sin(t * 1.4) * 6, s: 1, r: 0, op: 0.9 });

    // Fase A: entrada del tablero + dos tirones fallidos de la palanca oxidada en OFF
    const qEnt = tramo(t, 0.06, 0.54, ease.back);
    const tTiron1 = Math.max(1.2, tBomba - 1.5);
    const tTiron2 = Math.max(1.8, tBomba - 0.85);
    const intento1 =
      t >= tTiron1 && t < tTiron1 + 0.36
        ? Math.sin(((t - tTiron1) / 0.36) * Math.PI)
        : 0;
    const intento2 =
      t >= tTiron2 && t < tTiron2 + 0.36
        ? Math.sin(((t - tTiron2) / 0.36) * Math.PI) * 0.75
        : 0;
    // En Fase C la palanca hace un leve temblor mecánico continuo en OFF
    const temblorOff = t > tBomba + 0.4 ? Math.max(0, Math.sin(t * 7.5)) * 0.16 : 0;

    // Luz ámbar parpadeando constantemente (alta visibilidad en 50%, 75% y 92%)
    const brilloLuz = 0.5 + 0.5 * Math.sin(t * 8.5);
    const angAguja = Math.sin(t * 4.2) * 8 + (intento1 + intento2) * 18;

    const sacudida =
      t >= tBomba - 0.04 && t < tBomba + 0.32
        ? Math.sin((t - tBomba) * 52) * Math.exp(-(t - tBomba) * 8.5) * 9
        : 0;

    o.tablero.actualizar({
      x: 360 + sacudida,
      y: mezcla(760, 608, qEnt) + Math.sin(t * 2.1) * 4,
      s: mezcla(0.72, 1.0, qEnt),
      r: Math.sin(t * 1.6) * 1.1,
      op: qEnt,
      intentoSubir: Math.max(intento1, intento2, temblorOff),
      brilloLuz,
      angAguja,
    });

    // Fase B (tBomba): cae sello APAGADO + ondas de alerta escalonadas en frente
    const qSello = tramo(t, tBomba - 0.08, tBomba + 0.18, ease.back);
    const pulsoSello = t > tBomba + 0.3 ? 1 + Math.sin((t - tBomba) * 4.0) * 0.035 : 1;
    o.selloApagado.actualizar({
      x: 360 - sacudida * 0.4,
      y: mezcla(430, 622, qSello) + Math.cos(t * 2.4) * 3,
      s: mezcla(2.15, 1.02, qSello) * pulsoSello,
      r: mezcla(-18, -7, qSello) + Math.sin(t * 2.0) * 1.2,
      op: qSello,
    });

    // Ondas de alerta desde la luz ámbar (x ~ 454, y ~ 615) y el centro
    o.onda1.poner(t, tBomba, { x: 360, y: 622, r0: 44, r1: 255, dur: 0.52, col: PALETA.ambar });
    o.onda2.poner(t, tBomba + 0.34, { x: 454, y: 615, r0: 28, r1: 190, dur: 0.58, col: PALETA.rojo });
    o.onda3.poner(t, tBomba + 0.92, { x: 454, y: 615, r0: 28, r1: 210, dur: 0.78, col: PALETA.ambar });
    o.rayas.poner(t, tBomba, {
      x: 360,
      y: 622,
      r0: 95,
      r1: 245,
      largo: 38,
      dur: 0.4,
      col: PALETA.ambar,
    });
    o.chispas.poner(t, tBomba, {
      origen: { x: 360, y: 622 },
      vel: [160, 360],
      ang: [-Math.PI, 0],
      g: 460,
      vida: 1.25,
      semilla: 909,
    });
  },
});
