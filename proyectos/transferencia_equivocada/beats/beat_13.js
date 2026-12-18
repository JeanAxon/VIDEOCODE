// beat_13 — «CUATRO PASOS EN 24 HORAS» · Acto 4 (oficio)
// Escena: Cronómetro 24:00 girando al centro + llave dorada girando → en tBomba se despliegan en arco
// los 4 medallones numerados (1, 2, 3, 4) con crearFXPantalla y destellos.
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
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  transicionDeBeat,
  poblarFondoActo,
  poblarMedioDecor,
  crearCronometro,
  crearLlaveDorada,
  crearMedallonPaso,
} from '../utileria/buzon.js';

const MEDALLONES_CFG = [
  { numero: '1', etiqueta: 'PRUEBA', color: PALETA.azul, x: 120, y: 718, r: -7 },
  { numero: '2', etiqueta: 'FOLIO', color: PALETA.azulClaro, x: 280, y: 762, r: -2 },
  { numero: '3', etiqueta: 'ESCRITO', color: PALETA.dorado, x: 440, y: 762, r: 2 },
  { numero: '4', etiqueta: 'ESCALA', color: PALETA.verde, x: 600, y: 718, r: 7 },
];

export const beat13 = componerBeatPapel2D({
  numero: 13,
  anclas: ANCLAS,
  fondo: PALETA.azulOficio,
  titular: {
    texto: 'CUATRO PASOS EN 24 HORAS',
    palabraAcento: '24 HORAS',
    colorAcento: PALETA.azul,
  },
  bomba: {
    texto: '24 HORAS',
    fondo: PALETA.ambar,
    color: PALETA.tinta,
  },
  transicion: transicionDeBeat(13),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'oficio', 13);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.azulClaro,
      x: 360,
      y: 575,
      radio: 225,
    });

    // Arco guía punteado en capa medio que enlaza los 4 medallones
    const arcoGuia = objeto(
      capas.medio,
      `<svg viewBox="0 0 600 220" width="600" height="220">
         <path d="M52 70 Q300 210 548 70" fill="none" stroke="${PALETA.azul}" stroke-width="6"
               stroke-dasharray="14 12" stroke-linecap="round" opacity="0.45"/>
       </svg>`,
      600,
      220,
      { sombra: 0 }
    );

    const crono = crearCronometro(capas.heroe, { texto: '24:00', color: PALETA.azul });
    const llave = crearLlaveDorada(capas.heroe, { color: PALETA.ambar });
    const medallones = MEDALLONES_CFG.map((cfg) =>
      crearMedallonPaso(capas.heroe, {
        numero: cfg.numero,
        etiqueta: cfg.etiqueta,
        color: cfg.color,
      })
    );

    const anillo = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.azul, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 18, 'chispa', {
      colores: [PALETA.ambar, PALETA.azul, PALETA.azulClaro, PALETA.blanco],
    });
    const fx = crearFXPantalla(null, { ctx: ctx || null });

    return { fondoVivo, medioDecor, arcoGuia, crono, llave, medallones, anillo, rayas, chispas, fx };
  },
  render(o, t, { sfx, duracion, tBomba, progreso }) {
    const dur = duracion || 7.03;
    const tb = Number.isFinite(tBomba) ? tBomba : (sfx?.bomba_riser_hit?.[0] ?? 3.94);
    const tLlave = sfx?.llave_cerradura?.[0] ?? 2.11;
    const p = Number.isFinite(progreso) ? progreso : t / dur;
    const pBomba = tb / dur;

    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tb);

    // Fase A (0..tb-0.25): cronómetro 24:00 al centro girando + llave dorada orbitando
    const qEnt = tramo(t, 0.0, 0.42, ease.back);
    const qBomba = tramo(t, tb - 0.08, tb + 0.48, ease.back);
    const qArco = tramo(t, tb + 0.05, tb + 0.55, ease.out);

    // Cronómetro sube suavemente en Fase B para dejar espacio al arco de 4 medallones
    const cronoY = mezcla(565, 472, qBomba) + Math.sin(t * 2.8) * 5;
    const cronoS = mezcla(0.86, 1.08, qEnt) * mezcla(1.0, 0.82, qBomba);
    const cronoR = Math.sin(t * 2.2) * 3.5;
    o.crono.actualizar({
      x: 360,
      y: cronoY,
      s: cronoS,
      r: cronoR,
      op: 1,
      anguloAguja: t * 145 + qBomba * 180,
    });

    // Llave dorada gira y orbita en Fase A; se asienta bajo el cronómetro en Fase B y brilla en Fase C
    const qGiroLlave = tramo(t, tLlave - 0.15, tLlave + 0.45, ease.inOut);
    const orbX = 360 + Math.cos(t * 1.9 - 0.4) * 158;
    const orbY = 585 + Math.sin(t * 1.9 - 0.4) * 58;
    const llaveX = mezcla(orbX, 360 + Math.sin(t * 2.6) * 14, qBomba);
    const llaveY = mezcla(orbY, 616 + Math.cos(t * 3.1) * 6, qBomba);
    const llaveR = mezcla(-18 + t * 55 + qGiroLlave * 180, Math.sin(t * 3.4) * 10, qBomba);
    const llaveS = mezcla(0.75, 0.94, qEnt) * mezcla(1.0, 0.78, qBomba);
    o.llave.actualizar({
      x: llaveX,
      y: llaveY,
      s: llaveS,
      r: llaveR,
      op: tramo(t, 0.08, 0.35, ease.out),
    });

    // Arco guía visible tras tBomba con respiración continua
    o.arcoGuia.poner({
      x: 360,
      y: 716,
      s: mezcla(0.85, 1.0, qArco) + 0.02 * Math.sin(t * 3.0),
      r: 0,
      op: qArco * 0.9,
    });

    // Fase B y C: 4 medallones desplegados en arco con ola continua en Fase C
    MEDALLONES_CFG.forEach((cfg, i) => {
      const qM = tramo(t, tb - 0.04 + i * 0.09, tb + 0.42 + i * 0.09, ease.back);
      const olaY = qM > 0.01 ? Math.sin(t * 4.0 - i * 0.85) * 7 : 0;
      const olaS = qM > 0.01 ? 1 + 0.045 * Math.sin(t * 4.4 - i * 1.1) : 1;
      o.medallones[i].actualizar({
        x: mezcla(360, cfg.x, qM),
        y: mezcla(580, cfg.y, qM) + olaY,
        s: mezcla(0.25, 0.67, qM) * olaS,
        r: mezcla(cfg.r * 2.2, cfg.r, qM) + Math.sin(t * 2.5 + i) * 2.2,
        op: qM > 0.01 ? 1 : 0,
      });
    });

    // Destellos y FX de pantalla sincronizados con tBomba
    o.anillo.poner(t, tb - 0.04, { x: 360, y: 560, r0: 45, r1: 245, dur: 0.42, col: PALETA.ambar });
    o.rayas.poner(t, tb - 0.04, { x: 360, y: 560, r0: 75, r1: 255, largo: 46, dur: 0.34, col: PALETA.azul });
    o.chispas.poner(t, tb - 0.02, {
      origen: { x: 360, y: 560 },
      vel: [190, 440],
      ang: [0, Math.PI * 2],
      g: 360,
      vida: 0.95,
      giro: 320,
      semilla: 1301,
    });

    o.fx.flash(p, { inicio: pBomba - 0.01, duracion: 0.06, color: '#FFFDF8', opacidadMax: 0.45 });
    o.fx.lineasImpacto(p, { inicio: pBomba - 0.01, duracion: 0.14, color: PALETA.ambar });
  },
});
