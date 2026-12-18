// beat_21 — «REVISA EL BUZÓN DOS VECES» · Cierre ritual (cremaDorado · paz financiera).
// Escena: buzón propio luminoso + escudo verde protector -> sobre con $500 entra suavemente ->
// en tBomba cae sello verde VERIFICADO + llave dorada y lluvia festiva viva hasta el final con FX de pantalla.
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
  crearEscudo,
  crearSobreBilletes,
  crearSelloImpacto,
  crearLlaveDorada,
} from '../utileria/buzon.js';

export const beat21 = componerBeatPapel2D({
  numero: 21,
  anclas: ANCLAS,
  fondo: PALETA.cremaDorado,
  titular: {
    texto: 'REVISA EL BUZÓN DOS VECES',
    palabraAcento: 'BUZÓN',
    colorAcento: PALETA.verde,
  },
  bomba: {
    texto: 'VERIFICADO',
    fondo: PALETA.verde,
    color: PALETA.blanco,
    fs: 60,
  },
  transicion: transicionDeBeat(21),
  camara: (t, { tBomba }) => {
    void t;
    return {
      zoom: [1.0, 1.06],
      rot: [-0.35, 0.35],
      punch: [{ t: tBomba, amp: 0.075 }],
      sacudidas: [[tBomba, 0.14, 7]],
    };
  },
  construir({ capas, ctx }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'menta', 217);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.dorado,
      x: 375,
      y: 620,
      radio: 235,
    });

    // Aura radial luminosa giratoria detrás del buzón propio en capas.medio
    const rayosSol = objeto(
      capas.medio,
      `<svg viewBox="0 0 460 460" width="460" height="460">
         <g stroke="${PALETA.ambar}" stroke-width="10" stroke-linecap="round" opacity="0.42">
           <line x1="230" y1="20" x2="230" y2="70"/>
           <line x1="230" y1="390" x2="230" y2="440"/>
           <line x1="20" y1="230" x2="70" y2="230"/>
           <line x1="390" y1="230" x2="440" y2="230"/>
           <line x1="81" y1="81" x2="117" y2="117"/>
           <line x1="343" y1="343" x2="379" y2="379"/>
           <line x1="379" y1="81" x2="343" y2="117"/>
           <line x1="117" y1="343" x2="81" y2="379"/>
         </g>
       </svg>`,
      460,
      460,
      { sombra: 0 }
    );

    // Héroe: buzón propio luminoso + escudo verde protector + sobre $500 + llave dorada
    const buzon = crearBuzon(capas.heroe, {
      colorCuerpo: PALETA.verde,
      colorPuerta: PALETA.verdeClaro,
      etiqueta: 'MI BUZÓN',
    });
    const escudo = crearEscudo(capas.heroe, {
      texto: '2X OK',
      color: PALETA.verde,
    });
    const sobre = crearSobreBilletes(capas.heroe, {
      monto: '$500',
      colorSobre: PALETA.papel,
      colorSello: PALETA.dorado,
    });
    const llave = crearLlaveDorada(capas.heroe, { color: PALETA.ambar });

    // Frente: sello verde VERIFICADO + anillos + rayas + 3 sistemas de confeti para fiesta continua
    const sello = crearSelloImpacto(capas.frente, {
      texto: 'VERIFICADO',
      color: PALETA.verde,
      ancho: 350,
    });
    const anilloA = crearAnillo(capas.frente, { color: PALETA.verde, grosor: 8 });
    const anilloB = crearAnillo(capas.frente, { color: PALETA.dorado, grosor: 6 });
    const rayas = crearRayas(capas.frente, { cantidad: 12, color: PALETA.dorado, grosor: 6 });
    const confeti1 = crearParticulas(capas.frente, 22, 'papel', {
      colores: [PALETA.verde, PALETA.verdeClaro, PALETA.ambar, PALETA.dorado, PALETA.azulClaro],
    });
    const confeti2 = crearParticulas(capas.frente, 20, 'chispa', {
      colores: [PALETA.ambar, PALETA.dorado, PALETA.verdeClaro, PALETA.blanco],
    });
    const confeti3 = crearParticulas(capas.frente, 18, 'papel', {
      colores: [PALETA.verdeClaro, PALETA.ambar, PALETA.dorado, PALETA.verde],
    });

    const fx = crearFXPantalla(null, { ctx });

    return {
      fondoVivo,
      medioDecor,
      rayosSol,
      buzon,
      escudo,
      sobre,
      llave,
      sello,
      anilloA,
      anilloB,
      rayas,
      confeti1,
      confeti2,
      confeti3,
      fx,
    };
  },
  render(o, t, { tBomba, duracion, sfx }) {
    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tBomba);

    const tConfeti = sfx?.confeti_pop?.[0] ?? Math.min(duracion - 2.2, tBomba + 2.8);
    const tRemate = sfx?.remate_exito_01?.[0] ?? Math.min(duracion - 1.2, duracion * 0.84);

    // Fase A (0 .. tBomba - 0.25): buzón luminoso + escudo verde + sobre $500 entrando suavemente
    const qIn = tramo(t, 0.05, 0.55, ease.back);
    const qEscudo = tramo(t, 0.25, 0.85, ease.back);
    const qSobreIn = tramo(t, 0.55, Math.max(2.6, tBomba - 0.45), ease.inOut);
    const qSobreEntra = tramo(t, Math.max(2.6, tBomba - 0.45), tBomba + 0.05, ease.in);

    // Rayos luminosos girando suavemente detrás del buzón durante todo el beat
    o.rayosSol.poner({
      x: 375,
      y: 615,
      s: (0.94 + 0.08 * Math.sin(t * 2.4)) * qIn,
      r: t * 18,
      op: 0.85 * qIn,
    });

    // Fase B (tBomba - 0.1 .. tBomba + 0.9): sello VERIFICADO + llave dorada + bandera arriba
    const qSello = tramo(t, tBomba - 0.04, tBomba + 0.28, ease.back);
    const qLlave = tramo(t, tBomba + 0.06, tBomba + 0.48, ease.back);
    const qBandera = tramo(t, tBomba - 0.02, tBomba + 0.35, ease.back);
    const pulsoB = Math.exp(-Math.pow((t - tBomba) / 0.28, 2));
    const pulsoR = Math.exp(-Math.pow((t - tRemate) / 0.35, 2));

    // Buzón propio luminoso al centro (y <= 765)
    o.buzon.actualizar({
      x: 378,
      y: 632 + Math.sin(t * 2.3) * 5 - pulsoB * 10,
      s: (0.82 + pulsoB * 0.08 + pulsoR * 0.05) * qIn,
      r: Math.sin(t * 1.7) * 1.6,
      op: qIn,
      bandera: qBandera * (0.9 + 0.14 * Math.sin(t * 5.8)),
    });

    // Escudo verde protector al costado izquierdo latiendo continuamente
    o.escudo.actualizar({
      x: mezcla(70, 166, qEscudo),
      y: 622 + Math.cos(t * 2.6) * 6,
      s: (0.76 + 0.03 * Math.sin(t * 3.8) + pulsoB * 0.06) * qEscudo,
      r: -5 + Math.sin(t * 2.1) * 2.5,
      op: qEscudo,
    });

    // Sobre con $500 desciende suavemente desde arriba-derecha y se desliza en la ranura
    const xSobre = mezcla(575, 378, qSobreIn);
    const ySobre = mezcla(430, 588, qSobreIn) - Math.sin(qSobreIn * Math.PI) * 55;
    o.sobre.actualizar({
      x: xSobre,
      y: ySobre + Math.sin(t * 3.6) * 4 * (1 - qSobreEntra),
      s: mezcla(0.76, 0.48, qSobreEntra) * qIn,
      r: mezcla(10, -3, qSobreIn),
      op: qIn * (1 - qSobreEntra * 0.92),
      billeteSal: 0.45 + 0.25 * Math.sin(t * 4.5),
    });

    // Llave dorada entra a la derecha en tBomba y flota brillando hasta el final
    o.llave.actualizar({
      x: mezcla(660, 558, qLlave) + Math.sin(t * 2.4) * 5,
      y: 555 + Math.cos(t * 3.1) * 8,
      s: (0.86 + pulsoR * 0.08) * qLlave,
      r: mezcla(38, -14, qLlave) + Math.sin(t * 3.4) * 5,
      op: qLlave,
    });

    // Sello verde VERIFICADO cae sobre el buzón en tBomba y late vivo hasta duracion
    o.sello.actualizar({
      x: 370,
      y: 446 + Math.sin(t * 2.8) * 4,
      s: mezcla(1.6, 0.94, qSello) + Math.sin(t * 4.2) * 0.03 * qSello + pulsoR * 0.05,
      r: -6 + Math.sin(t * 2.0) * 2.0,
      op: qSello,
    });

    // Fase B + Fase C: lluvia festiva continua de partículas y anillos hasta el final (50%, 75%, 92%)
    o.anilloA.poner(t, tBomba, { x: 375, y: 585, r0: 50, r1: 240, dur: 0.48, col: PALETA.verde });
    o.rayas.poner(t, tBomba, { x: 375, y: 585, r0: 75, r1: 245, largo: 42, dur: 0.42, col: PALETA.dorado });

    o.confeti1.poner(t, tBomba, {
      origen: { x: 375, y: 520 },
      vel: [170, 440],
      ang: [-Math.PI * 0.95, -Math.PI * 0.05],
      g: 420,
      vida: 2.3,
      giro: 380,
      semilla: 211,
      escala: 1.05,
    });

    o.confeti2.poner(t, tConfeti, {
      origen: { x: 360, y: 470 },
      vel: [160, 410],
      ang: [-Math.PI * 0.92, -Math.PI * 0.08],
      g: 360,
      vida: 2.4,
      giro: 340,
      semilla: 217,
      escala: 1.05,
    });

    o.confeti3.poner(t, tRemate, {
      origen: { x: 385, y: 495 },
      vel: [150, 390],
      ang: [-Math.PI * 0.96, -Math.PI * 0.04],
      g: 330,
      vida: 2.2,
      giro: 360,
      semilla: 223,
      escala: 1.08,
    });

    // Anillos dorados periódicos en toda la Fase C para garantizar movimiento continuo hasta el 92%+
    const tAnilloIni = tBomba + 0.9;
    if (t >= tAnilloIni) {
      const idxCiclo = Math.floor((t - tAnilloIni) / 1.15);
      const tCiclo = tAnilloIni + idxCiclo * 1.15;
      o.anilloB.poner(t, tCiclo, { x: 375, y: 590, r0: 55, r1: 230, dur: 0.85, col: PALETA.dorado });
    } else {
      o.anilloB.poner(t, 999, {});
    }

    // FX de pantalla sincronizado con tBomba (flash dorado + líneas de impacto)
    if (t >= tBomba - 0.04 && t <= tBomba + 0.28) {
      o.fx.flash(tramo(t, tBomba - 0.02, tBomba + 0.2), { intensidad: 0.36, color: PALETA.ambar });
      o.fx.lineasImpacto(tramo(t, tBomba - 0.02, tBomba + 0.26), { color: PALETA.dorado });
    } else {
      o.fx.ocultarTodo();
    }
  },
});
