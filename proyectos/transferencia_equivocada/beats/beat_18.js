// beat_18 — «VERIFICA EL NOMBRE ANTES» · Acto 5 (menta · prevención)
// Escena: Celular app (VERIFICAR, JUAN PEREZ, DEST: J. LOPEZ, botón rojo FRENAR) con pulso de alerta
// → en tBomba cae sello rojo FRENA deteniendo el sobre antes de salir + crearFXPantalla.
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
  crearCelularApp,
  crearSobreBilletes,
  crearSelloImpacto,
} from '../utileria/buzon.js';

export const beat18 = componerBeatPapel2D({
  numero: 18,
  anclas: ANCLAS,
  fondo: PALETA.menta,
  titular: {
    texto: 'VERIFICA EL NOMBRE ANTES',
    palabraAcento: 'NOMBRE',
    colorAcento: PALETA.rojo,
  },
  bomba: {
    texto: 'FRENA',
    fondo: PALETA.rojo,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(18),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'menta', 18);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.rojo,
      x: 360,
      y: 600,
      radio: 225,
    });

    // Ondas concéntricas de alerta en capas.medio que laten detrás del celular
    const ondasAlerta = objeto(
      capas.medio,
      `<svg viewBox="0 0 460 460" width="460" height="460">
         <circle cx="230" cy="230" r="150" fill="none" stroke="${PALETA.rojo}" stroke-width="6" opacity="0.45"/>
         <circle cx="230" cy="230" r="205" fill="none" stroke="${PALETA.rojo}" stroke-width="5"
                 stroke-dasharray="16 14" opacity="0.35"/>
       </svg>`,
      460,
      460,
      { sombra: 0 }
    );

    const celular = crearCelularApp(capas.heroe, {
      titulo: 'VERIFICAR',
      linea1: 'JUAN PEREZ',
      linea2: 'DEST: J. LOPEZ',
      boton: 'FRENAR',
      colorBoton: PALETA.rojo,
    });
    const sobre = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.papel,
      colorSello: PALETA.rojo,
    });

    const selloFrena = crearSelloImpacto(capas.frente, {
      texto: 'FRENA',
      color: PALETA.rojo,
      ancho: 350,
    });
    const anillo = crearAnillo(capas.frente, { color: PALETA.rojo, grosor: 8 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.rojo, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 18, 'triangulo', {
      colores: [PALETA.rojo, PALETA.ambar, PALETA.tinta, PALETA.blanco],
    });
    const fx = crearFXPantalla(null, { ctx: ctx || null });

    return {
      fondoVivo,
      medioDecor,
      ondasAlerta,
      celular,
      sobre,
      selloFrena,
      anillo,
      rayas,
      chispas,
      fx,
    };
  },
  render(o, t, { sfx, duracion, tBomba, progreso }) {
    const dur = duracion || 8.7;
    const tb = Number.isFinite(tBomba) ? tBomba : (sfx?.bomba_riser_hit?.[0] ?? 6.79);
    const tAlerta = sfx?.alerta_ping?.[0] ?? 4.87;
    const p = Number.isFinite(progreso) ? progreso : t / dur;
    const pBomba = tb / dur;

    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tb);

    // Fase A: celular con nombres distintos late en alerta mientras el sobre avanza hacia la salida
    const qCel = tramo(t, 0.0, 0.45, ease.back);
    const qAlerta = tramo(t, tAlerta - 0.3, tAlerta + 0.5, ease.out);
    const qAvance = tramo(t, 0.6, tb - 0.08, ease.inOut);
    const qFreno = tramo(t, tb - 0.04, tb + 0.32, ease.back);
    const dtC = Math.max(0, t - tb);

    // Ondas de alerta pulsan cada vez más intenso tras tAlerta y siguen vivas en Fase C
    const ampOnda = 0.05 + qAlerta * 0.07;
    o.ondasAlerta.poner({
      x: 270,
      y: 600,
      s: 0.92 + ampOnda * Math.sin(t * 6.5),
      r: t * 14,
      op: 0.35 + qAlerta * 0.5,
    });

    // Pulso de alerta en el botón FRENAR del celular + micro sacudida en tb
    const sacudidaCel = Math.exp(-Math.pow((t - tb) / 0.14, 2)) * Math.sin((t - tb) * 55) * 6;
    const pulsoBoton = 1 + (0.045 + qAlerta * 0.055) * Math.sin(t * 7.5);
    o.celular.actualizar({
      x: mezcla(180, 256, qCel) + sacudidaCel,
      y: 604 + Math.sin(t * 2.4) * 4,
      s: mezcla(0.78, 0.98, qCel),
      r: -2.5 + Math.sin(t * 2.1) * 1.3,
      op: 1,
      escalaBoton: pulsoBoton,
    });

    // Sobre intenta deslizarse hacia la derecha; en tb rebota hacia atrás frenado por el sello
    const sobreAvanceX = mezcla(390, 548, qAvance);
    const sobreFrenadoX = 486 + Math.sin(dtC * 3.8) * 5;
    const sobreX = mezcla(sobreAvanceX, sobreFrenadoX, qFreno);
    const sobreY = 668 + Math.sin(t * 3.1) * 7 - Math.sin(qAvance * Math.PI) * 28;
    const sobreR = mezcla(-4, 14, qAvance) + mezcla(0, -18, qFreno) + Math.sin(dtC * 3.2) * 2.5;

    o.sobre.actualizar({
      x: sobreX,
      y: sobreY,
      s: 0.78,
      r: sobreR,
      op: tramo(t, 0.2, 0.55, ease.out),
      billeteSal: mezcla(0.45, 0.08, qFreno) + 0.08 * Math.sin(t * 4.0),
    });

    // Fase B y C: cae sello rojo FRENA deteniendo el sobre + pulso continuo en Fase C
    const pulsoSello = qFreno > 0.85 ? 1 + 0.045 * Math.sin(dtC * 6.5) : 1;
    o.selloFrena.actualizar({
      x: 458,
      y: mezcla(460, 626, qFreno) + Math.sin(t * 2.8) * 3,
      s: mezcla(1.75, 0.98, qFreno) * pulsoSello,
      r: mezcla(-24, -10, qFreno) + Math.sin(dtC * 4.2) * 1.6,
      op: qFreno > 0.01 ? 1 : 0,
    });

    // Anillo, rayas, partículas y crearFXPantalla sincronizados con tBomba
    o.anillo.poner(t, tb - 0.03, { x: 458, y: 626, r0: 42, r1: 245, dur: 0.42, col: PALETA.rojo });
    o.rayas.poner(t, tb - 0.03, { x: 458, y: 626, r0: 72, r1: 250, largo: 46, dur: 0.34, col: PALETA.rojo });
    o.chispas.poner(t, tb - 0.01, {
      origen: { x: 458, y: 626 },
      vel: [190, 440],
      ang: [0, Math.PI * 2],
      g: 450,
      vida: 0.95,
      giro: 360,
      semilla: 1806,
    });

    o.fx.flash(p, { inicio: pBomba - 0.01, duracion: 0.06, color: '#FCE6E2', opacidadMax: 0.48 });
    o.fx.lineasImpacto(p, { inicio: pBomba - 0.01, duracion: 0.14, color: PALETA.rojo });
  },
});
