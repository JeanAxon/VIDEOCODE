// Beat 02 — «EL BANCO SABE ANTES» · Acta oficial -> señal de alerta -> banco bloquea la cuenta.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE, FUENTE_MONO,
  ease, tramo, mezcla, lim,
} from '../utileria/congelada.js';
import { crearDocumentoLegal, crearLluviaHielo } from '../utileria/componentesHielo.js';

export const beat02 = armarBeat(2, {
  fxImpacto: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tBloquea = palabra('bloquea', 0, 5.76);
    const closeup = t < tBloquea - 0.1
      ? { tIni: tBomba, tFin: tBloquea - 0.12, orig: [250, 550], zoom: 1.09, vuelta: true }
      : { tIni: tBloquea, tFin: duracion - 0.26, orig: [460, 550], zoom: 1.11, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.055 }, { t: tBloquea, amp: 0.07 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 22, acento: C.rojo });

    // Puente de red de datos en capas.medio
    const cableRed = objeto(
      capas.medio,
      `<svg width="420" height="140" viewBox="0 0 420 140" style="display:block;overflow:visible">
        <path d="M40 70 Q210 10 380 70" fill="none" stroke="${C.tinta}" stroke-width="9" stroke-dasharray="14 12" stroke-linecap="round"/>
        <path d="M40 70 Q210 10 380 70" fill="none" stroke="${C.azul}" stroke-width="4.5" stroke-dasharray="14 12" stroke-linecap="round"/>
        <circle class="pulso-paquete" cx="40" cy="70" r="14" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="4"/>
      </svg>`,
      420, 140, { sombra: 0 }
    );

    const acta = crearDocumentoLegal(capas.heroe, {
      titulo: 'ACTA OFICIAL',
      subtitulo: 'DEFUNCIÓN / REPORTE',
      colorCabecera: C.azul,
      sello: 'ENVIADO',
      colorSello: C.rojo,
    });

    // Pantalla de sistema bancario a la derecha con persiana bloqueadora
    const pantallaBanco = objeto(
      capas.heroe,
      `<svg width="260" height="300" viewBox="0 0 260 300" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="10" y="10" width="240" height="280" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
        <rect x="10" y="10" width="240" height="60" rx="18" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
        <text x="130" y="48" text-anchor="middle" font-weight="900" font-size="22" fill="${C.blanco}">SISTEMA BANCO</text>
        <!-- Estado normal -->
        <rect x="30" y="94" width="200" height="64" rx="12" fill="${C.verdeClaro}" stroke="${C.tinta}" stroke-width="4"/>
        <text x="130" y="134" text-anchor="middle" font-family="${FUENTE_MONO}" font-weight="800" font-size="22" fill="${C.verde}">ACTIVA</text>
        <!-- Persiana roja que baja al bloquear -->
        <g class="cortina-bloq" opacity="0">
          <rect x="22" y="84" width="216" height="186" rx="16" fill="${C.rojo}" stroke="${C.tinta}" stroke-width="5.5"/>
          <circle cx="130" cy="148" r="28" fill="${C.papel}" stroke="${C.tinta}" stroke-width="5"/>
          <rect x="122" y="138" width="16" height="22" rx="4" fill="${C.rojo}"/>
          <text x="130" y="216" text-anchor="middle" font-weight="900" font-size="24" fill="${C.blanco}">BLOQUEADA</text>
          <text x="130" y="246" text-anchor="middle" font-weight="800" font-size="18" fill="${C.oroRealce}">AL INSTANTE</text>
        </g>
      </svg>`,
      260, 300, { sombra: 8 }
    );

    const etiquetaFamilia = objeto(
      capas.frente,
      `<svg width="240" height="62" viewBox="0 0 240 62" style="display:block;font-family:${FUENTE}">
        <rect x="4" y="4" width="232" height="54" rx="14" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="5"/>
        <text x="120" y="39" text-anchor="middle" font-weight="900" font-size="21" fill="${C.tinta}">ANTES QUE FAMILIA</text>
      </svg>`,
      240, 62, { sombra: 5 }
    );

    const particulas = crearLluviaHielo(capas.frente, { n: 6, semilla: 202, tipo: 'hielo' });
    const anillo = crearAnillo(capas.frente, { color: C.rojo, grosor: 8 });
    return { decor, cableRed, acta, pantallaBanco, etiquetaFamilia, particulas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tAntes = palabra('antes', 0, 1.72);
    const tReporte = palabra('reporte', 0, 4.00);
    const tBloquea = palabra('bloquea', 0, 5.76);

    o.decor.actualizar(t);
    o.particulas.actualizar(t, { xMin: 60, xMax: 650, yMin: 350, alto: 440, vel: 105 });

    const qEnt = tramo(t, 0.0, 0.45, ease.out);
    const qActa = tramo(t, 0.25, 0.75, ease.back);
    const qSello = tramo(t, tBomba - 0.08, tBomba + 0.30, ease.back);
    const qEnvio = tramo(t, tBomba, tBloquea, ease.inOut);
    const qBloq = tramo(t, tBloquea - 0.10, tBloquea + 0.35, ease.back);
    const qFamilia = tramo(t, tAntes - 0.12, tAntes + 0.30, ease.back);

    o.cableRed.poner({ x: 360, y: 470, s: 0.96, op: qEnt });
    const paq = o.cableRed.el.querySelector('.pulso-paquete');
    if (paq) {
      const pLoop = t >= tBomba ? ((t - tBomba) * 0.9) % 1 : qEnvio;
      const px = mezcla(40, 380, pLoop);
      const py = 70 - Math.sin(pLoop * Math.PI) * 34;
      paq.setAttribute('cx', px.toFixed(1));
      paq.setAttribute('cy', py.toFixed(1));
      paq.setAttribute('opacity', t >= tBomba ? '1' : '0.35');
    }

    o.acta.poner({
      x: mezcla(110, 200, qActa),
      y: 575 + Math.sin(t * 2.3) * 5,
      s: 0.92 * qActa * (1 + 0.05 * Math.sin(Math.max(0, t - tReporte) * 6) * Math.exp(-Math.max(0, t - tReporte) * 2)),
      r: -3 + Math.sin(t * 1.8) * 1.6,
      op: qActa,
    });
    o.acta.sellar(qSello);

    const dtBl = Math.max(0, t - tBloquea);
    const golpeBl = t >= tBloquea ? 1 + 0.075 * Math.sin(dtBl * 14) * Math.exp(-dtBl * 3.0) : 1;
    o.pantallaBanco.poner({
      x: 505,
      y: 575 + Math.sin(t * 2.1 + 1) * 5,
      s: 0.92 * qEnt * golpeBl,
      r: 2 + Math.sin(t * 1.9) * 1.5,
      op: qEnt,
    });
    const cortina = o.pantallaBanco.el.querySelector('.cortina-bloq');
    if (cortina) cortina.setAttribute('opacity', qBloq.toFixed(3));

    o.etiquetaFamilia.poner({
      x: 360,
      y: 760 + Math.sin(t * 3.0) * 4,
      s: 0.95 * qFamilia,
      r: -1.5 + Math.sin(t * 2.5) * 1.5,
      op: qFamilia,
    });

    o.anillo.poner(t, tBloquea, { x: 505, y: 575, r0: 60, r1: 230, dur: 0.36, col: C.rojo });
  },
});
