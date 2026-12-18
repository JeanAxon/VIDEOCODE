// beat_08 — «TUS GASTOS NO ESPERAN» · Acto 2 (alerta, coral).
// Escena: Balanza legal inclinándose lento a la izquierda vs. pila de 3 recibos (LUZ, RENTA, AGUA)
// cayendo uno tras otro a la derecha + cronómetro girando rápido.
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
  crearBalanza,
  crearCronometro,
  poblarFondoActo,
  poblarMedioDecor,
  transicionDeBeat,
} from '../utileria/buzon.js';

function crearReciboGasto(padre, { etiqueta = 'LUZ', monto = '$120', icono = 'rayo', color = PALETA.ambar } = {}) {
  const trazo = PALETA.tinta;
  const svgIcono =
    icono === 'rayo'
      ? `<polygon points="48,24 34,50 47,50 40,72 62,43 49,43" fill="${color}" stroke="${trazo}" stroke-width="3" stroke-linejoin="round"/>`
      : icono === 'casa'
        ? `<path d="M28 50 L48 30 L68 50 Z" fill="${color}" stroke="${trazo}" stroke-width="3" stroke-linejoin="round"/>
           <rect x="35" y="50" width="26" height="20" rx="2" fill="${PALETA.papel}" stroke="${trazo}" stroke-width="3"/>`
        : `<path d="M48 25 C48 25, 64 46, 64 56 C64 65, 57 72, 48 72 C39 72, 32 65, 32 56 C32 46, 48 25, 48 25 Z" fill="${color}" stroke="${trazo}" stroke-width="3"/>`;

  const html = `
    <svg viewBox="0 0 236 96" width="236" height="96">
      <!-- Recibo con borde lateral dentado -->
      <path d="M10 8 L226 8 L226 88 L212 80 L198 88 L184 80 L170 88 L156 80 L142 88 L128 80 L114 88 L100 80 L86 88 L72 80 L58 88 L44 80 L30 88 L10 88 Z"
            fill="${PALETA.papel}" stroke="${trazo}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="16" y="14" width="10" height="64" rx="4" fill="${color}"/>
      ${svgIcono}
      <text x="132" y="42" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="25" fill="${trazo}">${etiqueta}</text>
      <text x="132" y="70" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="22" fill="${PALETA.rojo}">${monto}</text>
      <rect x="174" y="20" width="42" height="22" rx="6" fill="${PALETA.rojo}"/>
      <text x="195" y="36" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="13" fill="${PALETA.blanco}">HOY</text>
    </svg>`;
  return objeto(padre, html, 236, 96, { sombra: 7, colorSombra: trazo });
}

function crearDivisorEditorial(padre) {
  const html = `
    <svg viewBox="0 0 40 440" width="40" height="440">
      <line x1="20" y1="16" x2="20" y2="424" stroke="${PALETA.tinta}" stroke-width="4" stroke-dasharray="12 10" opacity="0.28"/>
      <circle cx="20" cy="220" r="14" fill="${PALETA.papel}" stroke="${PALETA.tinta}" stroke-width="4" opacity="0.5"/>
    </svg>`;
  return objeto(padre, html, 40, 440, { sombra: 0 });
}

export const beat08 = componerBeatPapel2D({
  numero: 8,
  anclas: ANCLAS,
  fondo: PALETA.coral,
  titular: {
    texto: 'TUS GASTOS NO ESPERAN',
    palabraAcento: 'ESPERAN',
    colorAcento: PALETA.rojo,
  },
  bomba: {
    texto: 'SEMANAS',
    fondo: PALETA.rojo,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(8),
  construir({ capas }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'alerta', 82);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.dorado,
      x: 205,
      y: 625,
      radio: 195,
    });
    const divisor = crearDivisorEditorial(capas.medio);

    const balanza = crearBalanza(capas.heroe, { color: PALETA.dorado });
    const cronometro = crearCronometro(capas.heroe, {
      texto: '21 DÍAS',
      color: PALETA.rojo,
    });
    const reciboLuz = crearReciboGasto(capas.heroe, {
      etiqueta: 'LUZ',
      monto: '$95',
      icono: 'rayo',
      color: PALETA.ambar,
    });
    const reciboRenta = crearReciboGasto(capas.heroe, {
      etiqueta: 'RENTA',
      monto: '$450',
      icono: 'casa',
      color: PALETA.rojo,
    });
    const reciboAgua = crearReciboGasto(capas.heroe, {
      etiqueta: 'AGUA',
      monto: '$60',
      icono: 'gota',
      color: PALETA.azulClaro,
    });

    const anillo = crearAnillo(capas.frente, { color: PALETA.rojo, grosor: 7 });
    const anilloEco = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 5 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.rojo, grosor: 5 });
    const hojas = crearParticulas(capas.frente, 12, 'papel', {
      colores: [PALETA.papel, PALETA.ambar, PALETA.rojo],
    });

    return {
      fondoVivo,
      medioDecor,
      divisor,
      balanza,
      cronometro,
      reciboLuz,
      reciboRenta,
      reciboAgua,
      anillo,
      anilloEco,
      rayas,
      hojas,
    };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tBomba);
    o.divisor.poner({ x: 368, y: 605 + Math.sin(t * 1.6) * 5, s: 1, r: 0, op: 0.9 });

    // Fase A (0..tBomba-0.25): balanza legal entra y empieza a inclinarse lento a la izquierda
    const qEntBal = tramo(t, 0.05, 0.55, ease.back);
    const qInclin = tramo(t, 0.4, duracion * 0.92, ease.inOut);
    const anguloBalanza = mezcla(2, -20, qInclin) + Math.sin(t * 1.5) * 1.6;
    o.balanza.actualizar({
      x: 196,
      y: mezcla(760, 645, qEntBal) + Math.sin(t * 1.8) * 4,
      s: mezcla(0.7, 0.96, qEntBal),
      r: -1.5 + Math.sin(t * 1.2) * 0.9,
      op: qEntBal,
      angulo: anguloBalanza,
    });

    // Cronómetro girando rápido arriba-derecha (acelera tras tBomba para 0 congelamiento)
    const qEntCrono = tramo(t, 0.18, 0.62, ease.back);
    const pulsoCrono =
      t >= tBomba
        ? 1 + Math.sin((t - tBomba) * 8.5) * 0.045
        : 1 + Math.sin(t * 5.0) * 0.02;
    const giroAguja =
      t < tBomba
        ? t * 250
        : tBomba * 250 + (t - tBomba) * 420;
    o.cronometro.actualizar({
      x: 528,
      y: mezcla(350, 442, qEntCrono) + Math.sin(t * 4.2) * 3,
      s: mezcla(0.55, 0.72, qEntCrono) * pulsoCrono,
      r: Math.sin(t * 6.5) * (t >= tBomba ? 4.2 : 2.0),
      op: qEntCrono,
      anguloAguja: giroAguja,
    });

    // Pila de 3 recibos cayendo uno tras otro a la derecha (LUZ, RENTA, AGUA)
    const tRec1 = Math.max(0.85, tBomba - 2.3);
    const tRec2 = Math.max(1.75, tBomba - 1.35);
    const tRec3 = Math.max(2.65, tBomba - 0.35);

    const qLuz = tramo(t, tRec1, tRec1 + 0.42, ease.back);
    const qRenta = tramo(t, tRec2, tRec2 + 0.42, ease.back);
    const qAgua = tramo(t, tRec3, tRec3 + 0.42, ease.back);

    // Fase B y C: rebote de urgencia sobre los recibos en tBomba y vibración continua en Fase C
    const qBomba = tramo(t, tBomba - 0.06, tBomba + 0.24, ease.out);
    const vibraC = t > tBomba ? Math.sin((t - tBomba) * 7.2) * 3.5 : 0;
    const saltaBomba =
      t >= tBomba && t < tBomba + 0.4
        ? -Math.sin(((t - tBomba) / 0.4) * Math.PI) * 14
        : 0;

    // Todos los recibos quedan en x=524, y entre 586 y 768 (zona segura < 850)
    o.reciboLuz.poner({
      x: 524 + vibraC * 0.6,
      y: mezcla(460, 764, qLuz) + saltaBomba * 0.4,
      s: mezcla(0.84, 0.94, qLuz),
      r: -3.5 + Math.sin(t * 2.5) * 1.1,
      op: qLuz,
    });
    o.reciboRenta.poner({
      x: 520 - vibraC * 0.8,
      y: mezcla(430, 678, qRenta) + saltaBomba * 0.75,
      s: mezcla(0.84, 0.96, qRenta) * (1 + qBomba * 0.03 * Math.sin(t * 6)),
      r: 3.0 + Math.cos(t * 2.8) * 1.2,
      op: qRenta,
    });
    o.reciboAgua.poner({
      x: 528 + vibraC,
      y: mezcla(400, 592, qAgua) + saltaBomba,
      s: mezcla(0.84, 0.94, qAgua),
      r: -2.2 + Math.sin(t * 3.1) * 1.4,
      op: qAgua,
    });

    // Ondas y partículas en frente
    o.anillo.poner(t, tBomba, { x: 528, y: 442, r0: 36, r1: 195, dur: 0.46, col: PALETA.rojo });
    o.anilloEco.poner(t, tBomba + 0.95, {
      x: 524,
      y: 678,
      r0: 44,
      r1: 215,
      dur: 0.68,
      col: PALETA.ambar,
    });
    o.rayas.poner(t, tBomba, {
      x: 528,
      y: 442,
      r0: 76,
      r1: 185,
      largo: 32,
      dur: 0.38,
      col: PALETA.rojo,
    });
    o.hojas.poner(t, tBomba, {
      origen: { x: 524, y: 635 },
      vel: [140, 320],
      ang: [-2.6, -0.5],
      g: 420,
      vida: 1.3,
      semilla: 808,
    });
  },
});
