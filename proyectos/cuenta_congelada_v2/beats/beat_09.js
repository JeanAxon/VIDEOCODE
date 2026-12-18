// Beat 09 — «BENEFICIARIO OLVIDADO» · Póliza desactualizada atrapada + alerta de revisión anual.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE, FUENTE_MONO,
  ease, tramo, mezcla,
} from '../utileria/congelada.js';

export const beat09 = armarBeat(9, {
  fxImpacto: true,
  camara(t, { palabra, tBomba, duracion }) {
    const tPolizas = palabra('polizas', 0, 7.92);
    const closeup = t < tPolizas - 0.1
      ? { tIni: tBomba, tFin: tPolizas - 0.12, orig: [360, 560], zoom: 1.09, vuelta: true }
      : { tIni: tPolizas, tFin: duracion - 0.22, orig: [360, 620], zoom: 1.11, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.07 }, { t: tPolizas, amp: 0.055 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 99, acento: C.rojo });

    // Jaula de barras en capas.medio
    const barras = objeto(
      capas.medio,
      `<svg width="410" height="320" viewBox="0 0 410 320" style="display:block">
        <rect x="14" y="14" width="382" height="292" rx="26" fill="rgba(196,59,46,0.12)" stroke="${C.tinta}" stroke-width="6"/>
        <line x1="88" y1="14" x2="88" y2="306" stroke="${C.tinta}" stroke-width="5" stroke-dasharray="14 10" opacity="0.35"/>
        <line x1="205" y1="14" x2="205" y2="306" stroke="${C.tinta}" stroke-width="5" stroke-dasharray="14 10" opacity="0.35"/>
        <line x1="322" y1="14" x2="322" y2="306" stroke="${C.tinta}" stroke-width="5" stroke-dasharray="14 10" opacity="0.35"/>
      </svg>`,
      410, 320, { sombra: 0 }
    );

    // Póliza vieja con campo de beneficiario desactualizado
    const polizaVieja = objeto(
      capas.heroe,
      `<svg width="318" height="270" viewBox="0 0 318 270" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="10" y="10" width="298" height="250" rx="20" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
        <rect x="10" y="10" width="298" height="58" rx="18" fill="${C.gris}" stroke="${C.tinta}" stroke-width="6.5"/>
        <text x="159" y="47" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">PÓLIZA ANTIGUA</text>
        <text x="32" y="104" font-weight="800" font-size="18" fill="${C.tinta}">BENEFICIARIO:</text>
        <rect x="28" y="118" width="262" height="54" rx="12" fill="${C.hielo}" stroke="${C.rojo}" stroke-width="4.5" stroke-dasharray="10 6"/>
        <text x="159" y="153" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="900" font-size="24" fill="${C.rojo}">??? OLVIDADO</text>
        <g class="sello-trabado" opacity="0">
          <rect x="44" y="186" width="230" height="52" rx="12" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5"/>
          <text x="159" y="220" text-anchor="middle" font-weight="900" font-size="23" fill="${C.blanco}">DINERO TRABADO</text>
        </g>
      </svg>`,
      318, 270, { sombra: 8 }
    );

    // Lupa animada + etiqueta REVISA CADA AÑO en capas.frente
    const lupa = objeto(
      capas.frente,
      `<svg width="110" height="110" viewBox="0 0 110 110" style="display:block;overflow:visible">
        <line x1="66" y1="66" x2="98" y2="98" stroke="${C.tinta}" stroke-width="14" stroke-linecap="round"/>
        <line x1="66" y1="66" x2="98" y2="98" stroke="${C.oro}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="44" cy="44" r="32" fill="rgba(191,227,242,0.52)" stroke="${C.tinta}" stroke-width="6.5"/>
        <path d="M26 32 Q34 22 48 24" fill="none" stroke="${C.blanco}" stroke-width="4.5" stroke-linecap="round"/>
      </svg>`,
      110, 110, { sombra: 4 }
    );

    const etiquetaAnual = objeto(
      capas.frente,
      `<svg width="268" height="64" viewBox="0 0 268 64" style="display:block;font-family:${FUENTE}">
        <rect x="4" y="4" width="260" height="56" rx="14" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5"/>
        <text x="134" y="40" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">REVISA CADA AÑO</text>
      </svg>`,
      268, 64, { sombra: 5 }
    );

    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, barras, polizaVieja, lupa, etiquetaAnual, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tRevisa = palabra('revisa', 0, 7.36);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.back);
    const qTrab = tramo(t, tBomba - 0.12, tBomba + 0.30, ease.back);
    const qRev = tramo(t, tRevisa - 0.18, tRevisa + 0.30, ease.back);

    o.barras.poner({ x: 360, y: 556, s: 0.98 * qEnt, op: 0.85 * qEnt });

    const dtB = Math.max(0, t - tBomba);
    const golpe = t >= tBomba ? 1 + 0.07 * Math.sin(dtB * 13) * Math.exp(-dtB * 2.6) : 1;
    o.polizaVieja.poner({
      x: 360,
      y: 552 + Math.sin(t * 2.2) * 5,
      s: 0.98 * qEnt * golpe,
      r: -2 + Math.sin(t * 1.7) * 1.6,
      op: qEnt,
    });
    const st = o.polizaVieja.el.querySelector('.sello-trabado');
    if (st) st.setAttribute('opacity', qTrab.toFixed(3));

    o.lupa.poner({
      x: 425 + Math.sin(t * 2.6) * 55,
      y: 530 + Math.cos(t * 3.1) * 26,
      s: 0.96 * qEnt,
      r: Math.sin(t * 2.0) * 10,
      op: qEnt,
    });

    o.etiquetaAnual.poner({
      x: 360,
      y: 745 + Math.sin(t * 3.0) * 4,
      s: 0.96 * qRev,
      r: Math.sin(t * 2.4) * 1.5,
      op: qRev,
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 552, r0: 65, r1: 245, dur: 0.36, col: C.rojo });
  },
});
