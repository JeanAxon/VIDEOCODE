// beat_16 — «3. SOLICITUD + 4. ESCALA» · Acto 4 (oficio)
// Escena: Medallones 3 y 4 + comprobante con sello RECIBIDO a la izquierda y balanza legal articulada
// a la derecha inclinándose y equilibrándose en tBomba + crearFXPantalla.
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
  crearMedallonPaso,
  crearComprobante,
  crearSelloImpacto,
  crearBalanza,
} from '../utileria/buzon.js';

export const beat16 = componerBeatPapel2D({
  numero: 16,
  anclas: ANCLAS,
  fondo: PALETA.cremaArchivo,
  titular: {
    texto: '3. SOLICITUD + 4. ESCALA',
    palabraAcento: 'ESCALA',
    colorAcento: PALETA.dorado,
  },
  bomba: {
    texto: 'PASOS 3 Y 4',
    fondo: PALETA.dorado,
    color: PALETA.tinta,
  },
  transicion: transicionDeBeat(16),
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'oficio', 16);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.dorado,
      x: 360,
      y: 605,
      radio: 230,
    });

    // Flecha conectora en capas.medio del paso 3 al paso 4
    const flechaEscala = objeto(
      capas.medio,
      `<svg viewBox="0 0 260 110" width="260" height="110">
         <path d="M20 70 Q130 16 226 58" fill="none" stroke="${PALETA.dorado}" stroke-width="8"
               stroke-dasharray="14 10" stroke-linecap="round"/>
         <path d="M210 38 L236 60 L206 76" fill="none" stroke="${PALETA.dorado}" stroke-width="8"
               stroke-linecap="round" stroke-linejoin="round"/>
       </svg>`,
      260,
      110,
      { sombra: 0 }
    );

    const medallon3 = crearMedallonPaso(capas.heroe, {
      numero: '3',
      etiqueta: 'ESCRITO',
      color: PALETA.azul,
    });
    const medallon4 = crearMedallonPaso(capas.heroe, {
      numero: '4',
      etiqueta: 'ESCALA',
      color: PALETA.dorado,
    });

    const comprobante = crearComprobante(capas.heroe, {
      folio: 'FOLIO #8492',
      monto: '$500.00',
      hora: 'SOLICITUD',
      colorAcento: PALETA.azul,
    });
    const selloRecibido = crearSelloImpacto(capas.heroe, {
      texto: 'RECIBIDO',
      color: PALETA.verde,
      ancho: 290,
    });
    const balanza = crearBalanza(capas.heroe, { color: PALETA.dorado });

    const anillo = crearAnillo(capas.frente, { color: PALETA.dorado, grosor: 7 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.dorado, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 18, 'chispa', {
      colores: [PALETA.dorado, PALETA.ambar, PALETA.verde, PALETA.azulClaro],
    });
    const fx = crearFXPantalla(null, { ctx: ctx || null });

    return {
      fondoVivo,
      medioDecor,
      flechaEscala,
      medallon3,
      medallon4,
      comprobante,
      selloRecibido,
      balanza,
      anillo,
      rayas,
      chispas,
      fx,
    };
  },
  render(o, t, { sfx, duracion, tBomba, progreso }) {
    const dur = duracion || 10.33;
    const tb = Number.isFinite(tBomba) ? tBomba : (sfx?.bomba_riser_hit?.[0] ?? 5.58);
    const tSello = sfx?.sello_oficina?.[0] ?? 3.72;
    const p = Number.isFinite(progreso) ? progreso : t / dur;
    const pBomba = tb / dur;

    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tb);

    // Fase A: entra Paso 3 + comprobante a la izquierda; cae sello RECIBIDO; balanza entra inclinada
    const qM3 = tramo(t, 0.0, 0.42, ease.back);
    const qComp = tramo(t, 0.08, 0.52, ease.back);
    const qSello = tramo(t, Math.min(tSello - 0.1, tb - 1.5), Math.min(tSello + 0.25, tb - 1.15), ease.back);
    const qBalEnt = tramo(t, 0.55, 1.15, ease.back);

    // Fase B: entra Paso 4 y la balanza se equilibra con rebote elástico en tb
    const qM4 = tramo(t, tb - 0.12, tb + 0.36, ease.back);
    const qFlecha = tramo(t, tb - 0.35, tb + 0.15, ease.out);
    const qEquilibrio = tramo(t, tb - 0.05, tb + 0.78, ease.elastico);

    o.medallon3.actualizar({
      x: 178,
      y: mezcla(380, 424, qM3) + Math.sin(t * 2.7) * 5,
      s: mezcla(0.45, 0.65, qM3) * (1 + 0.03 * Math.sin(t * 3.1)),
      r: -5 + Math.sin(t * 2.1) * 2.5,
      op: 1,
    });

    o.medallon4.actualizar({
      x: 536,
      y: mezcla(360, 424, qM4) + Math.sin(t * 2.7 + 1.4) * 5,
      s: mezcla(0.3, 0.68, qM4) * (1 + 0.04 * Math.sin(t * 3.6 + 1.1)),
      r: 5 + Math.sin(t * 2.3 + 1.2) * 2.5,
      op: qM4 > 0.01 ? 1 : 0,
    });

    o.flechaEscala.poner({
      x: 358,
      y: 446 + Math.sin(t * 3.0) * 4,
      s: mezcla(0.75, 0.96, qFlecha),
      r: 0,
      op: qFlecha * 0.9,
    });

    const golpeSello = Math.exp(-Math.pow((t - tSello) / 0.15, 2));
    o.comprobante.actualizar({
      x: mezcla(110, 192, qComp),
      y: 666 + Math.sin(t * 2.1) * 4 + golpeSello * 6,
      s: mezcla(0.7, 0.87, qComp),
      r: -3 + Math.sin(t * 1.8) * 1.4,
      op: 1,
    });

    o.selloRecibido.actualizar({
      x: 196,
      y: 678 + Math.sin(t * 2.1) * 4,
      s: mezcla(1.45, 0.78, qSello) * (1 + 0.025 * Math.sin(t * 4.5)),
      r: mezcla(-20, -10, qSello),
      op: qSello > 0.01 ? 1 : 0,
    });

    // Balanza legal: en Fase A inclinada (-21° + tensión); en Fase B se nivela a 0°; en Fase C respira viva
    const anguloDesequilibrio = -21 + Math.sin(t * 3.6) * 4.5;
    const anguloEquilibrado = Math.sin((t - tb) * 2.8) * 3.2;
    const anguloBalanza = mezcla(anguloDesequilibrio, anguloEquilibrado, qEquilibrio);
    const pulsoBal = Math.exp(-Math.pow((t - tb) / 0.22, 2));

    o.balanza.actualizar({
      x: mezcla(625, 512, qBalEnt),
      y: 668 + Math.sin(t * 2.2 + 0.8) * 4,
      s: mezcla(0.72, 0.94, qBalEnt) * (1 + pulsoBal * 0.07),
      r: Math.sin(t * 1.9) * 1.2,
      op: qBalEnt,
      angulo: anguloBalanza,
    });

    // Destellos y FX de pantalla sincronizados con tBomba
    o.anillo.poner(t, tb - 0.04, { x: 512, y: 635, r0: 42, r1: 235, dur: 0.44, col: PALETA.dorado });
    o.rayas.poner(t, tb - 0.04, { x: 512, y: 635, r0: 68, r1: 245, largo: 44, dur: 0.36, col: PALETA.dorado });
    o.chispas.poner(t, tb - 0.02, {
      origen: { x: 512, y: 635 },
      vel: [180, 420],
      ang: [0, Math.PI * 2],
      g: 380,
      vida: 0.95,
      giro: 320,
      semilla: 1604,
    });

    o.fx.flash(p, { inicio: pBomba - 0.01, duracion: 0.06, color: '#FFF5D6', opacidadMax: 0.42 });
    o.fx.lineasImpacto(p, { inicio: pBomba - 0.01, duracion: 0.14, color: PALETA.dorado });
  },
});
