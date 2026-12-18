// beat_10 — «CADA HORA ENFRÍA EL RASTRO» · Acto 3 (frio, aceroClaro).
// Escena: Cronómetro girando arriba + sobre principal en el centro que en tBomba se divide
// en 3 sobres chicos volando hacia bordes distintos mientras su opacidad se enfría.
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
  crearCronometro,
  crearSobreBilletes,
  poblarFondoActo,
  poblarMedioDecor,
  transicionDeBeat,
} from '../utileria/buzon.js';

function crearRastrosDispersion(padre) {
  const html = `
    <svg viewBox="0 0 640 420" width="640" height="420">
      <path class="rastro-1" d="M320 210 Q210 150 90 95" fill="none" stroke="${PALETA.azulClaro}" stroke-width="6" stroke-linecap="round" stroke-dasharray="14 10"/>
      <path class="rastro-2" d="M320 210 Q440 165 560 140" fill="none" stroke="${PALETA.azulClaro}" stroke-width="6" stroke-linecap="round" stroke-dasharray="14 10"/>
      <path class="rastro-3" d="M320 210 Q255 280 145 335" fill="none" stroke="${PALETA.azul}" stroke-width="6" stroke-linecap="round" stroke-dasharray="14 10"/>
    </svg>`;
  return objeto(padre, html, 640, 420, { sombra: 0 });
}

export const beat10 = componerBeatPapel2D({
  numero: 10,
  anclas: ANCLAS,
  fondo: PALETA.aceroClaro,
  titular: {
    texto: 'CADA HORA ENFRÍA EL RASTRO',
    palabraAcento: 'EL RASTRO',
    colorAcento: PALETA.azul,
  },
  bomba: {
    texto: 'EL RASTRO',
    fondo: PALETA.azul,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(10),
  construir({ capas }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'frio', 104);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.azulClaro,
      x: 360,
      y: 635,
      radio: 225,
    });
    const rastros = crearRastrosDispersion(capas.medio);

    const cronometro = crearCronometro(capas.heroe, {
      texto: '+1 HORA',
      color: PALETA.azul,
    });
    const sobreCentro = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.papel,
      colorSello: PALETA.rojo,
    });
    const sobreIzq = crearSobreBilletes(capas.heroe, {
      monto: '$150',
      colorSobre: PALETA.azulOficio,
      colorSello: PALETA.azulClaro,
    });
    const sobreDer = crearSobreBilletes(capas.heroe, {
      monto: '$200',
      colorSobre: PALETA.azulOficio,
      colorSello: PALETA.azulClaro,
    });
    const sobreAbajo = crearSobreBilletes(capas.heroe, {
      monto: '$150',
      colorSobre: PALETA.azulOficio,
      colorSello: PALETA.azul,
    });

    const anillo = crearAnillo(capas.frente, { color: PALETA.azulClaro, grosor: 7 });
    const anilloFrio = crearAnillo(capas.frente, { color: PALETA.azul, grosor: 5 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.azulClaro, grosor: 5 });
    const escarcha = crearParticulas(capas.frente, 16, 'cuadro', {
      colores: [PALETA.azulClaro, PALETA.blanco, PALETA.azul, PALETA.aceroMedio],
    });

    return {
      fondoVivo,
      medioDecor,
      rastros,
      cronometro,
      sobreCentro,
      sobreIzq,
      sobreDer,
      sobreAbajo,
      anillo,
      anilloFrio,
      rayas,
      escarcha,
    };
  },
  render(o, t, { tBomba, duracion }) {
    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tBomba);

    // Fase A (0..tBomba-0.25): cronómetro gira arriba y sobre central entra firme
    const qEntCrono = tramo(t, 0.05, 0.48, ease.back);
    const qEntSobre = tramo(t, 0.16, 0.62, ease.back);

    // Fase B (tBomba-0.1..tBomba+0.9): división física en 3 sobres chicos
    const qDivide = tramo(t, tBomba - 0.05, tBomba + 0.72, ease.out);
    // Fase C (tBomba+0.9..duracion): deriva fría continua hacia los bordes mientras baja la opacidad
    const qEnfria = tramo(t, tBomba + 0.35, duracion, ease.inOut);

    // Cronómetro arriba (y = 445), aguja gira rápido durante todo el beat
    const giroAguja = t < tBomba ? t * 220 : tBomba * 220 + (t - tBomba) * 360;
    const pulsoCrono = 1 + Math.sin(t * 5.2) * 0.025;
    o.cronometro.actualizar({
      x: 360,
      y: mezcla(350, 444, qEntCrono) + Math.sin(t * 2.8) * 3,
      s: mezcla(0.56, 0.74, qEntCrono) * pulsoCrono,
      r: Math.sin(t * 4.5) * 2.4,
      op: qEntCrono,
      anguloAguja: giroAguja,
    });

    // Rastros punteados aparecen en medio al dividirse y se enfrían suavemente
    o.rastros.poner({
      x: 360,
      y: 660,
      s: mezcla(0.45, 1.02, qDivide),
      r: 0,
      op: qDivide * mezcla(0.85, 0.35, qEnfria),
    });

    // Sobre principal en el centro: vibra antes de tBomba y queda como silueta fría tras dividirse
    const preTemblor =
      t > tBomba - 0.55 && t < tBomba
        ? Math.sin(t * 46) * 5
        : 0;
    o.sobreCentro.actualizar({
      x: 360 + preTemblor,
      y: mezcla(760, 668, qEntSobre) + Math.sin(t * 2.3) * 4,
      s: mezcla(0.68, 1.0, qEntSobre) * mezcla(1, 0.84, qDivide),
      r: Math.sin(t * 1.9) * 2.2,
      op: qEntSobre * mezcla(1, 0.22, qDivide),
      billeteSal: mezcla(0.45, 0.05, qDivide),
    });

    // 3 sobres chicos volando hacia bordes distintos mientras su opacidad se enfría
    const opHijos = qDivide * mezcla(1, 0.34, qEnfria);
    const escHijos = mezcla(0.35, 0.68, qDivide) * mezcla(1, 0.86, qEnfria);

    o.sobreIzq.actualizar({
      x: mezcla(360, 142, qDivide) - qEnfria * 34,
      y: mezcla(668, 568, qDivide) - qEnfria * 22 + Math.sin(t * 2.9) * 6,
      s: escHijos,
      r: mezcla(0, -18, qDivide) - qEnfria * 12,
      op: opHijos,
      billeteSal: 0.25,
    });
    o.sobreDer.actualizar({
      x: mezcla(360, 578, qDivide) + qEnfria * 32,
      y: mezcla(668, 598, qDivide) - qEnfria * 14 + Math.cos(t * 2.6) * 6,
      s: escHijos,
      r: mezcla(0, 16, qDivide) + qEnfria * 11,
      op: opHijos,
      billeteSal: 0.25,
    });
    o.sobreAbajo.actualizar({
      x: mezcla(360, 218, qDivide) - qEnfria * 26,
      y: mezcla(668, 772, qDivide) + qEnfria * 16 + Math.sin(t * 2.4 + 1) * 5,
      s: escHijos,
      r: mezcla(0, -11, qDivide) - qEnfria * 9,
      op: opHijos,
      billeteSal: 0.2,
    });

    // Ondas y partículas frías en frente
    o.anillo.poner(t, tBomba, { x: 360, y: 668, r0: 42, r1: 245, dur: 0.5, col: PALETA.azulClaro });
    o.anilloFrio.poner(t, tBomba + 0.88, {
      x: 360,
      y: 668,
      r0: 55,
      r1: 230,
      dur: 0.72,
      col: PALETA.azul,
    });
    o.rayas.poner(t, tBomba, {
      x: 360,
      y: 668,
      r0: 80,
      r1: 230,
      largo: 36,
      dur: 0.4,
      col: PALETA.azulClaro,
    });
    o.escarcha.poner(t, tBomba, {
      origen: { x: 360, y: 668 },
      vel: [160, 380],
      ang: [-Math.PI, Math.PI],
      g: 180,
      vida: 1.5,
      semilla: 1010,
    });
  },
});
