// beat_19 — «LA PRUEBA DEL DÓLAR» · Acto 5 (menta · solución práctica).
// Escena: sobre pequeño $1 cruza hacia el buzón verde DESTINO -> en tBomba cae sello OK
// y despega el sobre grande $500 cruzando seguro con FX de pantalla y confeti vivo hasta el final.
import {
  ease,
  tramo,
  mezcla,
  componerBeatPapel2D,
  crearParticulas,
  crearAnillo,
  crearRayas,
  objeto,
} from '@libreria/papel2d/index.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  transicionDeBeat,
  poblarFondoActo,
  poblarMedioDecor,
  crearBuzon,
  crearSobreBilletes,
  crearSelloImpacto,
} from '../utileria/buzon.js';

export const beat19 = componerBeatPapel2D({
  numero: 19,
  anclas: ANCLAS,
  fondo: PALETA.menta,
  titular: {
    texto: 'LA PRUEBA DEL DÓLAR',
    palabraAcento: 'PRUEBA',
    colorAcento: PALETA.verde,
  },
  bomba: {
    texto: '$1 PRIMERO',
    fondo: PALETA.verde,
    color: PALETA.blanco,
    fs: 62,
  },
  transicion: transicionDeBeat(19),
  camara: (t, { tBomba }) => {
    void t;
    return {
      zoom: [1.0, 1.05],
      rot: [-0.4, 0.4],
      punch: [{ t: tBomba, amp: 0.07 }],
      sacudidas: [[tBomba, 0.14, 7]],
    };
  },
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'menta', 191);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.verdeClaro,
      x: 500,
      y: 615,
      radio: 215,
    });

    // Riel punteado de ruta segura en capas.medio (izquierda -> buzón DESTINO)
    const riel = objeto(
      capas.medio,
      `<svg viewBox="0 0 460 220" width="460" height="220">
         <path d="M24 148 Q225 22 426 116" fill="none" stroke="${PALETA.verde}" stroke-width="7" stroke-dasharray="14 12" stroke-linecap="round" opacity="0.62"/>
         <path d="M406 96 L432 118 L400 130" fill="none" stroke="${PALETA.verde}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/>
         <circle cx="24" cy="148" r="10" fill="${PALETA.ambar}" stroke="${PALETA.tinta}" stroke-width="4"/>
       </svg>`,
      460,
      220,
      { sombra: 0 }
    );

    // Héroe: buzón verde DESTINO + sobre pequeño $1 + sobre grande $500
    const buzon = crearBuzon(capas.heroe, {
      colorCuerpo: PALETA.verde,
      colorPuerta: PALETA.verdeClaro,
      etiqueta: 'DESTINO',
    });
    const sobrePrueba = crearSobreBilletes(capas.heroe, {
      monto: '$1',
      colorSobre: PALETA.cremaDorado,
      colorSello: PALETA.ambar,
    });
    const sobreGrande = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.papel,
      colorSello: PALETA.verde,
    });

    // Frente: sello OK, anillos, rayas y confeti festivo
    const selloOk = crearSelloImpacto(capas.frente, {
      texto: 'OK',
      color: PALETA.verde,
      ancho: 200,
    });
    const anilloBomba = crearAnillo(capas.frente, { color: PALETA.verde, grosor: 8 });
    const anilloLlegada = crearAnillo(capas.frente, { color: PALETA.ambar, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 10, color: PALETA.verde, grosor: 6 });
    const confetiA = crearParticulas(capas.frente, 20, 'papel', {
      colores: [PALETA.verde, PALETA.verdeClaro, PALETA.ambar, PALETA.dorado, PALETA.blanco],
    });
    const confetiB = crearParticulas(capas.frente, 18, 'chispa', {
      colores: [PALETA.ambar, PALETA.verdeClaro, PALETA.verde, PALETA.papel],
    });

    const fx = crearFXPantalla(null, { ctx });

    return {
      fondoVivo,
      medioDecor,
      riel,
      buzon,
      sobrePrueba,
      sobreGrande,
      selloOk,
      anilloBomba,
      anilloLlegada,
      rayas,
      confetiA,
      confetiB,
      fx,
    };
  },
  render(o, t, { tBomba, duracion, sfx }) {
    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tBomba);

    const tConfirma = sfx?.qr_verificado?.[0] ?? Math.min(duracion - 1.2, tBomba + 1.15);
    const tCierre = sfx?.cierre_feliz?.[0] ?? Math.min(duracion - 0.6, tBomba + 2.1);

    // Fase A (0 .. tBomba - 0.25): entrada viva, riel y viaje del sobre pequeño $1 hacia DESTINO
    const qIn = tramo(t, 0.04, 0.48, ease.back);
    const qRiel = tramo(t, 0.25, 0.85, ease.out);
    const qVuelo1 = tramo(t, 0.85, Math.max(2.6, tBomba - 0.35), ease.inOut);
    const qEntra1 = tramo(t, Math.max(2.6, tBomba - 0.35), tBomba - 0.05, ease.in);

    o.riel.poner({
      x: 335,
      y: 545 + Math.sin(t * 2.4) * 4,
      s: mezcla(0.85, 1.0, qRiel),
      r: Math.sin(t * 1.4) * 1.2,
      op: 0.9 * qRiel,
    });

    // Sobre pequeño $1 cruza de izquierda a derecha en arco hacia la ranura del buzón
    const x1 = mezcla(150, 495, qVuelo1);
    const y1 = mezcla(515, 595, qVuelo1) - Math.sin(qVuelo1 * Math.PI) * 105;
    const s1 = mezcla(0.56, 0.42, qEntra1);
    o.sobrePrueba.actualizar({
      x: x1,
      y: y1 + Math.sin(t * 4.2) * 4 * (1 - qEntra1),
      s: s1 * qIn,
      r: mezcla(-10, 12, qVuelo1) + Math.sin(t * 5) * 2.5,
      op: qIn * (1 - qEntra1),
      billeteSal: 0.35 + 0.25 * Math.sin(t * 4),
    });

    // Fase B (tBomba - 0.1 .. tBomba + 0.9): sello OK + despegue del sobre grande $500
    const qSello = tramo(t, tBomba - 0.04, tBomba + 0.26, ease.back);
    const qVuelo500 = tramo(t, tBomba + 0.12, Math.min(duracion - 0.9, tBomba + 1.65), ease.inOut);
    const qAterriza500 = tramo(t, tConfirma, Math.min(duracion - 0.3, tConfirma + 0.55), ease.out);
    const pulsoOk = Math.exp(-Math.pow((t - tBomba) / 0.25, 2));
    const pulsoLlegada = Math.exp(-Math.pow((t - tConfirma) / 0.3, 2));

    // Buzón verde DESTINO con respiración viva, bandera que sube en tBomba y late hasta el final
    const qBandera = tramo(t, tBomba - 0.02, tBomba + 0.32, ease.back);
    const reboteBuzon = pulsoOk * 0.09 + pulsoLlegada * 0.07;
    o.buzon.actualizar({
      x: 515,
      y: 635 + Math.sin(t * 2.6) * 5 - pulsoOk * 10,
      s: (0.78 + reboteBuzon) * qIn,
      r: Math.sin(t * 1.9) * 1.6 + pulsoOk * 3,
      op: qIn,
      bandera: qBandera * (0.92 + 0.12 * Math.sin(t * 6.5)),
    });

    // Sobre grande $500: espera listo en Fase A, despega en Fase B y cruza seguro en Fase C
    const x500 = mezcla(175, 498, qVuelo500);
    const y500 = mezcla(695, 595, qVuelo500) - Math.sin(qVuelo500 * Math.PI) * 125;
    const esperaPulso = t < tBomba ? Math.sin(t * 3.8) * 6 : 0;
    const oscC = qVuelo500 >= 0.99 ? Math.sin(t * 4.5) * 6 : 0;
    o.sobreGrande.actualizar({
      x: x500,
      y: y500 + esperaPulso + oscC,
      s: mezcla(0.8, 0.72, qAterriza500) * qIn + pulsoLlegada * 0.08,
      r: mezcla(-5, 6, qVuelo500) + Math.sin(t * 3.1) * 2.4,
      op: qIn,
      billeteSal: 0.2 + 0.6 * qVuelo500 + 0.18 * Math.sin(t * 5.2),
    });

    // Sello OK cae en tBomba y se mantiene vivo con respiración en Fase C
    o.selloOk.actualizar({
      x: 515 + Math.sin(t * 2.2) * 4,
      y: 452 + Math.cos(t * 2.8) * 4,
      s: mezcla(1.65, 0.92, qSello) + Math.sin(t * 4.0) * 0.03 * qSello,
      r: -9 + Math.sin(t * 2.5) * 2.2,
      op: qSello,
    });

    // Anillos, rayas y confeti (Fase B y Fase C viva en 50%, 75%, 92%)
    o.anilloBomba.poner(t, tBomba, { x: 515, y: 590, r0: 45, r1: 230, dur: 0.42, col: PALETA.verde });
    o.rayas.poner(t, tBomba, { x: 515, y: 590, r0: 70, r1: 235, largo: 40, dur: 0.34, col: PALETA.verde });
    o.confetiA.poner(t, tBomba, {
      origen: { x: 510, y: 540 },
      vel: [170, 420],
      ang: [-Math.PI * 0.92, -Math.PI * 0.08],
      g: 460,
      vida: 1.8,
      giro: 380,
      semilla: 191,
      escala: 1.05,
    });

    // Segunda ola festiva en confirmación + pulso final para 0 congelamiento al 75% y 92%
    const tOla2 = t >= tCierre ? tCierre : tConfirma;
    o.anilloLlegada.poner(t, tOla2, { x: 505, y: 595, r0: 40, r1: 225, dur: 0.55, col: PALETA.ambar });
    o.confetiB.poner(t, tOla2, {
      origen: { x: 495, y: 560 },
      vel: [140, 360],
      ang: [-Math.PI * 0.95, -Math.PI * 0.05],
      g: 390,
      vida: 1.6,
      giro: 320,
      semilla: 199,
      escala: 1.0,
    });

    // FX de pantalla sincronizado con tBomba
    if (t >= tBomba - 0.04 && t <= tBomba + 0.24) {
      o.fx.flash(tramo(t, tBomba - 0.02, tBomba + 0.18), { intensidad: 0.34, color: PALETA.verdeClaro });
      o.fx.lineasImpacto(tramo(t, tBomba - 0.02, tBomba + 0.22), { color: PALETA.verde });
    } else {
      o.fx.ocultarTodo();
    }
  },
});
