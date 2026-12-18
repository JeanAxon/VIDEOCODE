// Beat 08 — «SEGURO DE VIDA ES LA SALIDA» · Vía rápida directa al beneficiario evitando la sucesión.
import {
  armarBeat, C, objeto, poblarFondoPapel, crearAnillo, FUENTE,
  ease, tramo, mezcla,
} from '../utileria/congelada.js';
import { SVG_MONEDA, SVG_CHECK, SVG_X } from '../utileria/componentesHielo.js';

export const beat08 = armarBeat(8, {
  fxImpacto: false,
  camara(t, { palabra, tBomba, duracion }) {
    const tSucesion = palabra('sucesion', 0, 5.12);
    const closeup = t < tSucesion - 0.1
      ? { tIni: tBomba, tFin: tSucesion - 0.12, orig: [360, 535], zoom: 1.09, vuelta: true }
      : { tIni: tSucesion, tFin: duracion - 0.22, orig: [360, 610], zoom: 1.10, vuelta: true };
    return { closeup, punch: [{ t: tBomba, amp: 0.065 }, { t: tSucesion, amp: 0.05 }] };
  },
  construir({ capas }) {
    const decor = poblarFondoPapel(capas, { semilla: 88, acento: C.verde });

    // Puente express en capas.medio (salta por encima de la fila bancaria)
    const puenteExpress = objeto(
      capas.medio,
      `<svg width="460" height="170" viewBox="0 0 460 170" style="display:block;overflow:visible">
        <path d="M50 120 Q230 14 410 120" fill="none" stroke="${C.tinta}" stroke-width="14" stroke-linecap="round"/>
        <path d="M50 120 Q230 14 410 120" fill="none" stroke="${C.verde}" stroke-width="8" stroke-linecap="round" stroke-dasharray="18 10"/>
        <polygon points="416,122 392,106 398,136" fill="${C.verde}" stroke="${C.tinta}" stroke-width="3.5"/>
      </svg>`,
      460, 170, { sombra: 0 }
    );

    // Escudo SEGURO DE VIDA (izq)
    const escudoSeguro = objeto(
      capas.heroe,
      `<svg width="206" height="236" viewBox="0 0 206 236" style="display:block;overflow:visible;font-family:${FUENTE}">
        <path d="M103 14 L188 46 V112 C188 164 148 200 103 222 C58 200 18 164 18 112 V46 Z"
          fill="${C.verde}" stroke="${C.tinta}" stroke-width="7" stroke-linejoin="round"/>
        <path d="M103 32 L170 58 V112 C170 152 138 182 103 202 C68 182 36 152 36 112 V58 Z"
          fill="${C.verdeClaro}" stroke="${C.tinta}" stroke-width="4"/>
        <g transform="translate(88 76)">${SVG_CHECK(C.verde, 34)}</g>
        <text x="103" y="138" text-anchor="middle" font-weight="900" font-size="22" fill="${C.tinta}">SEGURO</text>
        <text x="103" y="164" text-anchor="middle" font-weight="900" font-size="20" fill="${C.verde}">DE VIDA</text>
      </svg>`,
      206, 236, { sombra: 8 }
    );

    // Cartera de BENEFICIARIO (der)
    const beneficiario = objeto(
      capas.heroe,
      `<svg width="218" height="200" viewBox="0 0 218 200" style="display:block;overflow:visible;font-family:${FUENTE}">
        <rect x="10" y="14" width="198" height="172" rx="22" fill="${C.papel}" stroke="${C.tinta}" stroke-width="6.5"/>
        <rect x="10" y="14" width="198" height="52" rx="18" fill="${C.azul}" stroke="${C.tinta}" stroke-width="6.5"/>
        <text x="109" y="48" text-anchor="middle" font-weight="900" font-size="19" fill="${C.blanco}">BENEFICIARIO</text>
        <circle cx="109" cy="108" r="26" fill="${C.oroRealce}" stroke="${C.tinta}" stroke-width="4.5"/>
        <text x="109" y="118" text-anchor="middle" font-weight="900" font-size="28" fill="${C.tinta}">$</text>
        <text x="109" y="166" text-anchor="middle" font-weight="900" font-size="19" fill="${C.verde}">PAGO DIRECTO</text>
      </svg>`,
      218, 200, { sombra: 8 }
    );

    // Obstáculo abajo saltado: SIN SUCESIÓN NI JUICIO
    const sinSucesion = objeto(
      capas.heroe,
      `<svg width="318" height="72" viewBox="0 0 318 72" style="display:block;font-family:${FUENTE}">
        <rect x="4" y="4" width="310" height="64" rx="16" fill="${C.papel}" stroke="${C.rojo}" stroke-width="5" stroke-dasharray="10 6"/>
        <g transform="translate(20 20)">${SVG_X(C.rojo, 32)}</g>
        <text x="176" y="43" text-anchor="middle" font-weight="900" font-size="20" fill="${C.rojo}">SIN SUCESIÓN NI JUICIO</text>
      </svg>`,
      318, 72, { sombra: 4 }
    );

    // 5 monedas viajando por el arco express en capas.frente
    const monedas = Array.from({ length: 5 }, (_, i) => ({
      obj: objeto(capas.frente, SVG_MONEDA(34), 34, 34, { sombra: 3 }),
      i,
    }));

    const anillo = crearAnillo(capas.frente, { color: C.verde, grosor: 8 });
    return { decor, puenteExpress, escudoSeguro, beneficiario, sinSucesion, monedas, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    const tSucesion = palabra('sucesion', 0, 5.12);

    o.decor.actualizar(t);

    const qEnt = tramo(t, 0.0, 0.45, ease.back);
    const qPuente = tramo(t, tBomba - 0.15, tBomba + 0.30, ease.out);
    const qSin = tramo(t, tSucesion - 0.15, tSucesion + 0.28, ease.back);

    o.puenteExpress.poner({ x: 360, y: 472, s: 0.96 * qPuente, op: qPuente });

    const dtB = Math.max(0, t - tBomba);
    const pulso = t >= tBomba ? 1 + 0.06 * Math.sin(dtB * 12) * Math.exp(-dtB * 2.5) : 1;
    o.escudoSeguro.poner({
      x: 185,
      y: 556 + Math.sin(t * 2.2) * 5,
      s: 0.94 * qEnt * pulso,
      r: -2 + Math.sin(t * 1.7) * 1.5,
      op: qEnt,
    });

    o.beneficiario.poner({
      x: 535,
      y: 556 + Math.sin(t * 2.4 + 1) * 5,
      s: 0.94 * qEnt * pulso,
      r: 2 + Math.sin(t * 1.9) * 1.5,
      op: qEnt,
    });

    o.sinSucesion.poner({
      x: 360,
      y: 742 + Math.sin(t * 2.8) * 4,
      s: 0.96 * qSin,
      r: Math.sin(t * 2.1) * 1.5,
      op: qSin,
    });

    o.monedas.forEach(({ obj, i }) => {
      const p = ((t * 0.65 + i * 0.2) % 1);
      const x = mezcla(185, 535, p);
      const y = 510 - Math.sin(p * Math.PI) * 105;
      const op = qPuente * Math.sin(p * Math.PI);
      obj.poner({ x, y, r: t * 90 + i * 35, s: 0.9 + 0.2 * Math.sin(p * Math.PI), op });
    });

    o.anillo.poner(t, tBomba, { x: 535, y: 556, r0: 55, r1: 215, dur: 0.36, col: C.verde });
  },
});
