// beat_20 — «CONTACTOS GUARDADOS Y QR» · Acto 5 (menta · prevención sin errores de dedo).
// Escena: a la izquierda tira de 20 dígitos tachada con X roja -> en tBomba entra al centro-derecha
// el escáner QR articulado con haz láser barriendo continuamente y sello VERIFICADO.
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
import { ANCLAS } from '../utileria/anclasPalabras.js';
import {
  PALETA,
  transicionDeBeat,
  poblarFondoActo,
  poblarMedioDecor,
  crearEscanerQR,
  crearSelloImpacto,
} from '../utileria/buzon.js';

export const beat20 = componerBeatPapel2D({
  numero: 20,
  anclas: ANCLAS,
  fondo: PALETA.menta,
  titular: {
    texto: 'CONTACTOS GUARDADOS Y QR',
    palabraAcento: 'QR',
    colorAcento: PALETA.verde,
  },
  bomba: {
    texto: 'USA QR',
    fondo: PALETA.verde,
    color: PALETA.blanco,
    fs: 66,
  },
  transicion: transicionDeBeat(20),
  camara: (t, { tBomba }) => {
    void t;
    return {
      zoom: [1.04, 1.0],
      rot: [0.35, -0.35],
      punch: [{ t: tBomba, amp: 0.065 }],
      sacudidas: [[tBomba, 0.12, 6]],
    };
  },
  construir({ capas }) {
    const fondoVivo = poblarFondoActo(capas.fondo, 'menta', 203);
    const medioDecor = poblarMedioDecor(capas.medio, {
      color: PALETA.verde,
      x: 475,
      y: 575,
      radio: 205,
    });

    // Flecha divisoria animada en capas.medio (de lo manual al QR)
    const flechaCambio = objeto(
      capas.medio,
      `<svg viewBox="0 0 110 70" width="110" height="70">
         <path d="M12 35 L86 35 M64 14 L92 35 L64 56" fill="none" stroke="${PALETA.verde}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
       </svg>`,
      110,
      70,
      { sombra: 0 }
    );

    // Héroe izquierda: tira vertical de 20 dígitos bancarios tecleados a mano
    const tiraDigitos = objeto(
      capas.heroe,
      `<svg viewBox="0 0 240 290" width="240" height="290">
         <rect x="14" y="14" width="212" height="262" rx="18" fill="${PALETA.papel}" stroke="${PALETA.tinta}" stroke-width="6"/>
         <rect x="30" y="30" width="180" height="36" rx="8" fill="${PALETA.coral}" stroke="${PALETA.tinta}" stroke-width="4"/>
         <text x="120" y="55" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="18" fill="${PALETA.rojoOscuro}">20 DÍGITOS</text>
         <rect x="30" y="82" width="180" height="34" rx="7" fill="${PALETA.aceroClaro}" stroke="${PALETA.tinta}" stroke-width="3"/>
         <text x="120" y="106" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="22" fill="${PALETA.tinta}">0194-8821</text>
         <rect x="30" y="128" width="180" height="34" rx="7" fill="${PALETA.aceroClaro}" stroke="${PALETA.tinta}" stroke-width="3"/>
         <text x="120" y="152" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="22" fill="${PALETA.tinta}">7304-9521</text>
         <rect x="30" y="174" width="180" height="34" rx="7" fill="${PALETA.salmon}" stroke="${PALETA.rojo}" stroke-width="3.5"/>
         <text x="120" y="198" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="800" font-size="22" fill="${PALETA.rojoOscuro}">4802-9?10</text>
         <line x1="36" y1="232" x2="204" y2="232" stroke="${PALETA.aceroMedio}" stroke-width="4" stroke-dasharray="10 8"/>
         <text x="120" y="258" text-anchor="middle" font-family="Montserrat, sans-serif" font-weight="900" font-size="16" fill="${PALETA.rojo}">ERROR FÁCIL</text>
       </svg>`,
      240,
      290,
      { sombra: 8, colorSombra: PALETA.tinta }
    );

    // X roja gruesa que tacha la tira de dígitos
    const tacheRojo = objeto(
      capas.frente,
      `<svg viewBox="0 0 220 220" width="220" height="220">
         <line x1="32" y1="32" x2="188" y2="188" stroke="${PALETA.tinta}" stroke-width="26" stroke-linecap="round"/>
         <line x1="188" y1="32" x2="32" y2="188" stroke="${PALETA.tinta}" stroke-width="26" stroke-linecap="round"/>
         <line x1="32" y1="32" x2="188" y2="188" stroke="${PALETA.rojo}" stroke-width="16" stroke-linecap="round"/>
         <line x1="188" y1="32" x2="32" y2="188" stroke="${PALETA.rojo}" stroke-width="16" stroke-linecap="round"/>
       </svg>`,
      220,
      220,
      { sombra: 6, colorSombra: PALETA.tinta }
    );

    // Héroe centro-derecha: escáner QR articulado con haz láser
    const escaner = crearEscanerQR(capas.heroe, { colorMarco: PALETA.verde });

    // Frente: sello VERIFICADO + anillos + rayas + chispas verdes
    const selloVerificado = crearSelloImpacto(capas.frente, {
      texto: 'VERIFICADO',
      color: PALETA.verde,
      ancho: 330,
    });
    const anilloQR = crearAnillo(capas.frente, { color: PALETA.verde, grosor: 7 });
    const anilloPulso = crearAnillo(capas.frente, { color: PALETA.verdeClaro, grosor: 5 });
    const rayas = crearRayas(capas.frente, { cantidad: 8, color: PALETA.verde, grosor: 6 });
    const chispas = crearParticulas(capas.frente, 16, 'chispa', {
      colores: [PALETA.verde, PALETA.verdeClaro, PALETA.ambar, PALETA.blanco],
    });

    return {
      fondoVivo,
      medioDecor,
      flechaCambio,
      tiraDigitos,
      tacheRojo,
      escaner,
      selloVerificado,
      anilloQR,
      anilloPulso,
      rayas,
      chispas,
    };
  },
  render(o, t, { tBomba, duracion, sfx }) {
    o.fondoVivo.actualizar(t);
    o.medioDecor.actualizar(t, tBomba);

    const tTachon = sfx?.tachon_marcador?.[0] ?? Math.max(1.6, tBomba - 1.1);
    const tQrOk = sfx?.qr_verificado?.[0] ?? Math.min(duracion - 1.0, tBomba + 0.55);

    // Fase A (0 .. tBomba - 0.25): tira de 20 dígitos entra y recibe X roja gruesa en tTachon
    const qIn = tramo(t, 0.05, 0.45, ease.back);
    const qTache = tramo(t, tTachon - 0.04, tTachon + 0.26, ease.back);
    const qApartar = tramo(t, tBomba - 0.15, tBomba + 0.45, ease.out);
    const temblorTache = t >= tTachon && t < tTachon + 0.35
      ? Math.sin((t - tTachon) * 42) * 6 * (1 - (t - tTachon) / 0.35)
      : 0;

    const xTira = mezcla(340, 178, qApartar) + temblorTache;
    const yTira = 600 + Math.sin(t * 2.5) * 4;
    const sTira = mezcla(0.96, 0.82, qApartar) * qIn;
    o.tiraDigitos.poner({
      x: xTira,
      y: yTira,
      s: sTira,
      r: mezcla(0, -6.5, qApartar) + Math.sin(t * 1.9) * 1.3,
      op: mezcla(1.0, 0.68, qApartar) * qIn,
    });

    o.tacheRojo.poner({
      x: xTira,
      y: yTira - 4,
      s: mezcla(1.55, 0.86, qTache) * mezcla(1.0, 0.84, qApartar),
      r: mezcla(-18, -4, qTache) + Math.sin(t * 3.0) * 1.5,
      op: qTache,
    });

    // Flecha de transición entre lo manual y el QR
    const qFlecha = tramo(t, tBomba - 0.1, tBomba + 0.35, ease.out);
    o.flechaCambio.poner({
      x: 318 + Math.sin(t * 5.2) * 6,
      y: 590,
      s: 0.72 * qFlecha,
      r: 0,
      op: 0.85 * qFlecha,
    });

    // Fase B (tBomba - 0.1 .. tBomba + 0.9): entra el escáner QR articulado con haz láser continuo
    const qQR = tramo(t, tBomba - 0.08, tBomba + 0.34, ease.back);
    const pulsoQR = Math.exp(-Math.pow((t - tQrOk) / 0.25, 2));
    o.escaner.actualizar({
      x: mezcla(640, 488, qQR),
      y: 565 + Math.sin(t * 2.8) * 6,
      s: (0.9 + pulsoQR * 0.07) * qQR,
      r: Math.sin(t * 1.8) * 2.0,
      op: qQR,
      faseLaser: t * 5.4,
    });

    // Sello VERIFICADO cae cuando el láser confirma el QR y respira vivo en Fase C
    const qSello = tramo(t, tQrOk - 0.05, tQrOk + 0.28, ease.back);
    o.selloVerificado.actualizar({
      x: 478,
      y: 742 + Math.sin(t * 3.4) * 4,
      s: mezcla(1.45, 0.88, qSello) + Math.sin(t * 4.4) * 0.025 * qSello,
      r: -5 + Math.sin(t * 2.4) * 1.8,
      op: qSello,
    });

    // Anillos, rayas y chispas sincronizados (y pulso periódico en Fase C para 0 congelamiento)
    o.anilloQR.poner(t, tBomba, { x: 488, y: 565, r0: 45, r1: 215, dur: 0.42, col: PALETA.verde });
    o.rayas.poner(t, tQrOk, { x: 488, y: 565, r0: 70, r1: 215, largo: 36, dur: 0.36, col: PALETA.verdeClaro });
    o.chispas.poner(t, tQrOk, {
      origen: { x: 488, y: 565 },
      vel: [150, 360],
      ang: [0, Math.PI * 2],
      g: 320,
      vida: 1.5,
      giro: 300,
      semilla: 205,
      escala: 1.0,
    });

    // Pulso de escaneo continuo en Fase C (cada 0.9s después de tQrOk)
    const tPulsoBase = tQrOk + 0.7;
    if (t >= tPulsoBase) {
      const ciclo = Math.floor((t - tPulsoBase) / 0.9);
      const tCiclo = tPulsoBase + ciclo * 0.9;
      o.anilloPulso.poner(t, tCiclo, { x: 488, y: 565, r0: 55, r1: 190, dur: 0.65, col: PALETA.verdeClaro });
    } else {
      o.anilloPulso.poner(t, 999, {});
    }
  },
});
