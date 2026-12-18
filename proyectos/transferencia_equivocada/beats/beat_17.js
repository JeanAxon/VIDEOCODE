// beat_17 — «DIEZ SEGUNDOS QUE TE SALVAN» · Acto 5 (menta · prevención)
// Escena: Cronómetro 00:10 + sobre con billetes flotando hacia el centro → en tBomba se despliega
// el escudo verde gigante 10 SEG protegiendo el sobre con partículas verdes/doradas.
import {
  ease,
  tramo,
  mezcla,
  objeto,
  componerBeatPapel2D,
  crearParticulas,
  crearAnillo,
  crearRayas,
} from '@libreria/papel2d/index.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  transicionDeBeat,
  poblarFondoActo,
  poblarMedioDecor,
  crearCronometro,
  crearSobreBilletes,
  crearEscudo,
} from '../utileria/buzon.js';

export const beat17 = componerBeatPapel2D({
  numero: 17,
  anclas: ANCLAS,
  fondo: PALETA.menta,
  titular: {
    texto: 'DIEZ SEGUNDOS QUE TE SALVAN',
    palabraAcento: 'DIEZ SEGUNDOS',
    colorAcento: PALETA.verde,
  },
  bomba: {
    texto: '10 SEGUNDOS',
    fondo: PALETA.verde,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(17),
  construir({ capas }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'menta', 17);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.verdeClaro,
      x: 360,
      y: 600,
      radio: 230,
    });

    // Aura radial de protección en capas.medio que se expande al desplegar el escudo
    const auraProtectora = objeto(
      capas.medio,
      `<svg viewBox="0 0 460 460" width="460" height="460">
         <circle cx="230" cy="230" r="206" fill="${PALETA.verdeClaro}" opacity="0.16"/>
         <circle cx="230" cy="230" r="180" fill="none" stroke="${PALETA.verde}" stroke-width="6"
                 stroke-dasharray="20 14" opacity="0.65"/>
       </svg>`,
      460,
      460,
      { sombra: 0 }
    );

    const crono = crearCronometro(capas.heroe, { texto: '00:10', color: PALETA.verde });
    const sobre = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.papel,
      colorSello: PALETA.verde,
    });
    const escudo = crearEscudo(capas.heroe, { texto: '10 SEG', color: PALETA.verde });

    const anillo = crearAnillo(capas.frente, { color: PALETA.verde, grosor: 8 });
    const anilloDorado = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 5 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.verde, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 20, 'chispa', {
      colores: [PALETA.verde, PALETA.verdeClaro, PALETA.ambar, PALETA.dorado],
    });

    return {
      fondoVivo,
      medioDecor,
      auraProtectora,
      crono,
      sobre,
      escudo,
      anillo,
      anilloDorado,
      rayas,
      chispas,
    };
  },
  render(o, t, { sfx, tBomba }) {
    const tb = Number.isFinite(tBomba) ? tBomba : (sfx?.bomba_riser_hit?.[0] ?? 4.82);

    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tb);

    // Fase A: cronómetro 00:10 corriendo + sobre con billetes flotando hacia el centro
    const qEnt = tramo(t, 0.0, 0.45, ease.back);
    const qFlota = tramo(t, 0.25, tb - 0.15, ease.inOut);
    const qEscudo = tramo(t, tb - 0.06, tb + 0.42, ease.back);
    const dtC = Math.max(0, t - tb);

    // Cronómetro entra a la izquierda y se acomoda arriba-izquierda cuando sale el escudo
    o.crono.actualizar({
      x: mezcla(210, 152, qEscudo),
      y: mezcla(540, 472, qEscudo) + Math.sin(t * 3.1) * 5,
      s: mezcla(0.75, 0.92, qEnt) * mezcla(1.0, 0.76, qEscudo),
      r: -5 + Math.sin(t * 2.4) * 3,
      op: 1,
      anguloAguja: t * 135,
    });

    // Sobre con billetes flota desde la derecha hacia el centro y queda protegido tras el escudo
    const sobreX = mezcla(545, 378, qFlota) + mezcla(0, -108, qEscudo) + Math.sin(t * 2.8) * 6;
    const sobreY = mezcla(670, 625, qFlota) + mezcla(0, 64, qEscudo) + Math.cos(t * 3.2) * 7;
    o.sobre.actualizar({
      x: sobreX,
      y: sobreY,
      s: mezcla(0.78, 0.94, qFlota) * mezcla(1.0, 0.82, qEscudo),
      r: mezcla(10, -8, qFlota) + Math.sin(t * 2.5) * 3.5,
      op: tramo(t, 0.05, 0.35, ease.out),
      billeteSal: 0.35 + 0.25 * Math.sin(t * 3.8),
    });

    // Aura verde se expande y gira de forma continua en Fase B y C
    o.auraProtectora.poner({
      x: 412,
      y: 615,
      s: mezcla(0.35, 1.0, qEscudo) * (1 + 0.04 * Math.sin(t * 3.6)),
      r: -t * 18,
      op: qEscudo * 0.92,
    });

    // Fase B y C: escudo verde gigante 10 SEG desplegado y pulsando con energía protectora
    const pulsoEsc = qEscudo > 0.8 ? 1 + 0.04 * Math.sin(dtC * 5.0) : 1;
    o.escudo.actualizar({
      x: 418,
      y: mezcla(660, 612, qEscudo) + Math.sin(t * 2.9) * 6,
      s: mezcla(0.22, 1.24, qEscudo) * pulsoEsc,
      r: mezcla(-14, 2, qEscudo) + Math.sin(t * 2.3) * 2.2,
      op: qEscudo > 0.01 ? 1 : 0,
    });

    // Partículas verdes y doradas + anillos sincronizados con tBomba
    o.anillo.poner(t, tb - 0.04, { x: 418, y: 612, r0: 45, r1: 250, dur: 0.44, col: PALETA.verde });
    o.anilloDorado.poner(t, tb + 0.14, { x: 418, y: 612, r0: 36, r1: 215, dur: 0.42, col: PALETA.ambar });
    o.rayas.poner(t, tb - 0.04, { x: 418, y: 612, r0: 78, r1: 255, largo: 46, dur: 0.36, col: PALETA.verde });
    o.chispas.poner(t, tb - 0.02, {
      origen: { x: 418, y: 612 },
      vel: [190, 440],
      ang: [0, Math.PI * 2],
      g: 340,
      vida: 1.05,
      giro: 320,
      semilla: 1705,
    });
  },
});
