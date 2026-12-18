// beat_15 — «2. EXIGE FOLIO AL BANCO HOY» · Acto 4 (oficio)
// Escena: Medallón 2 arriba-izquierda + celular TU BANCO (FOLIO #8492) → en tBomba despega un sobre
// oficial azul desde el celular y golpea/toca la puerta del buzón ajeno a la derecha.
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
  crearMedallonPaso,
  crearCelularApp,
  crearBuzon,
  crearSobreBilletes,
} from '../utileria/buzon.js';

export const beat15 = componerBeatPapel2D({
  numero: 15,
  anclas: ANCLAS,
  fondo: PALETA.azulOficio,
  titular: {
    texto: '2. EXIGE FOLIO AL BANCO HOY',
    palabraAcento: 'FOLIO',
    colorAcento: PALETA.azul,
  },
  bomba: {
    texto: 'PASO 2',
    fondo: PALETA.azul,
    color: PALETA.blanco,
  },
  transicion: transicionDeBeat(15),
  construir({ capas }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'oficio', 15);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.azulClaro,
      x: 360,
      y: 605,
      radio: 225,
    });

    // Arco de conexión punteado entre celular y buzón ajeno
    const rutaEnvio = objeto(
      capas.medio,
      `<svg viewBox="0 0 420 200" width="420" height="200">
         <path d="M32 162 Q210 16 388 148" fill="none" stroke="${PALETA.azul}" stroke-width="7"
               stroke-dasharray="14 12" stroke-linecap="round" opacity="0.55"/>
       </svg>`,
      420,
      200,
      { sombra: 0 }
    );

    const medallon2 = crearMedallonPaso(capas.heroe, {
      numero: '2',
      etiqueta: 'PASO',
      color: PALETA.azulClaro,
    });
    const celular = crearCelularApp(capas.heroe, {
      titulo: 'TU BANCO',
      linea1: 'FOLIO #8492',
      linea2: 'AVISO FORMAL',
      boton: 'ENVIAR',
      colorBoton: PALETA.azul,
    });
    const buzonAjeno = crearBuzon(capas.heroe, {
      colorCuerpo: PALETA.acero,
      colorPuerta: '#3B4D6B',
      etiqueta: 'AJENO',
    });
    const sobreOficial = crearSobreBilletes(capas.heroe, {
      monto: '#8492',
      colorSobre: PALETA.azulOficio,
      colorSello: PALETA.azul,
    });

    const anillo = crearAnillo(capas.frente, { color: PALETA.azul, grosor: 7 });
    const anilloToque = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.azul, grosor: 6 });
    const papeles = crearParticulas(capas.frente, 14, 'papel', {
      colores: [PALETA.azulClaro, PALETA.ambar, PALETA.blanco, PALETA.azul],
    });

    return {
      fondoVivo,
      medioDecor,
      rutaEnvio,
      medallon2,
      celular,
      buzonAjeno,
      sobreOficial,
      anillo,
      anilloToque,
      rayas,
      papeles,
    };
  },
  render(o, t, { sfx, tBomba }) {
    const tb = Number.isFinite(tBomba) ? tBomba : (sfx?.bomba_riser_hit?.[0] ?? 4.14);
    const tVib = sfx?.telefono_vibra?.[0] ?? 1.73;
    const tImpacto = tb + 0.56;

    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tb);

    // Fase A: medallón 2 arriba-izquierda, celular vibrando al llamar, buzón ajeno a la derecha
    const qMed = tramo(t, 0.0, 0.4, ease.back);
    const qCel = tramo(t, 0.04, 0.46, ease.back);
    const qBuz = tramo(t, 0.14, 0.58, ease.back);

    o.medallon2.actualizar({
      x: mezcla(76, 122, qMed),
      y: 416 + Math.sin(t * 2.8) * 5,
      s: mezcla(0.45, 0.66, qMed),
      r: -5 + Math.sin(t * 2.4) * 3,
      op: 1,
    });

    // Vibración del celular en tVib + presión del botón en tb
    const vibEnv = Math.exp(-Math.pow((t - tVib) / 0.32, 2));
    const vibX = Math.sin(t * 58) * 7 * vibEnv;
    const vibR = Math.sin(t * 52) * 3.5 * vibEnv;
    const pulsoBoton =
      1 - 0.12 * Math.exp(-Math.pow((t - tb) / 0.12, 2)) + 0.03 * Math.sin(t * 4.2);

    o.celular.actualizar({
      x: mezcla(110, 192, qCel) + vibX,
      y: 650 + Math.sin(t * 2.3) * 4,
      s: mezcla(0.62, 0.77, qCel),
      r: -3 + vibR + Math.sin(t * 1.9) * 1.2,
      op: 1,
      escalaBoton: pulsoBoton,
    });

    // Ruta curva aparece cuando despega el sobre
    const qRuta = tramo(t, tb - 0.08, tb + 0.35, ease.out);
    o.rutaEnvio.poner({
      x: 365,
      y: 540 + Math.sin(t * 3.0) * 4,
      s: mezcla(0.88, 1.0, qRuta),
      r: 0,
      op: qRuta * 0.85,
    });

    // Fase B: sobre oficial azul despega del celular en tb y golpea la puerta del buzón en tImpacto
    const qVuelo = tramo(t, tb - 0.04, tImpacto, ease.inOut);
    const qPos = tramo(t, tImpacto, tImpacto + 0.35, ease.out);

    // En Fase C, el sobre sigue tocando rítmicamente la puerta del buzón (golpecitos vivos)
    const dtC = Math.max(0, t - (tImpacto + 0.25));
    const toque = qPos > 0.5 ? Math.sin(dtC * 6.5) : 0;
    const golpeX = toque > 0 ? toque * 14 : toque * 4;

    const sobreX = mezcla(205, 452, qVuelo) + golpeX;
    const arcoY = Math.sin(qVuelo * Math.PI) * -155;
    const sobreY = mezcla(615, 628, qVuelo) + arcoY + Math.cos(t * 3.2) * 5;
    const sobreR = mezcla(-14, 10, qVuelo) + Math.sin(qVuelo * Math.PI) * -18 + toque * 6;
    const sobreOp = tramo(t, tb - 0.12, tb + 0.06, ease.out);

    o.sobreOficial.actualizar({
      x: sobreX,
      y: sobreY,
      s: mezcla(0.42, 0.68, qVuelo),
      r: sobreR,
      op: sobreOp,
      billeteSal: 0.2 + 0.25 * Math.sin(t * 4.0),
    });

    // Buzón ajeno reacciona al golpe del sobre y levanta la banderita
    const golpeBuz = Math.exp(-Math.pow((t - tImpacto) / 0.18, 2));
    const qBandera = tramo(t, tImpacto - 0.02, tImpacto + 0.35, ease.back);
    const vibBuz = golpeBuz * Math.sin((t - tImpacto) * 48) * 8;
    o.buzonAjeno.actualizar({
      x: mezcla(620, 536, qBuz) + golpeBuz * 10 + vibBuz,
      y: 646 + Math.sin(t * 2.1 + 1.0) * 4,
      s: mezcla(0.65, 0.8, qBuz),
      r: 2 + golpeBuz * 5 + Math.sin(dtC * 3.6) * (qPos * 2.2),
      op: 1,
      candado: 0.9,
      bandera: qBandera * (0.85 + 0.15 * Math.sin(dtC * 5.2)),
    });

    // FX en el impacto principal y toque secundario en Fase C
    o.anillo.poner(t, tImpacto - 0.02, { x: 495, y: 630, r0: 32, r1: 210, dur: 0.42, col: PALETA.azul });
    o.rayas.poner(t, tImpacto - 0.02, { x: 495, y: 630, r0: 55, r1: 215, largo: 38, dur: 0.34, col: PALETA.azul });
    o.papeles.poner(t, tImpacto, {
      origen: { x: 495, y: 630 },
      vel: [160, 380],
      ang: [-2.7, 0.9],
      g: 460,
      vida: 0.95,
      giro: 340,
      semilla: 1503,
    });
    o.anilloToque.poner(t, tImpacto + 1.55, {
      x: 495,
      y: 630,
      r0: 28,
      r1: 165,
      dur: 0.45,
      col: PALETA.ambar,
    });
  },
});
