// Plantilla 5: `cierre_resumen` (@libreria/papel2d/plantillas/cierreResumen.js).
// Tarjeta guardable con 3–4 puntos con check progresivo + remate compartible (sin CTAs obvios).
import { C, FUENTE, objeto } from '../papel2d.js';
import { ease, tramo, llegadaConPeso, respirarSutil, crearAnillo, crearParticulas } from '../fx2d.js';
import {
  crearPropFabrica,
  crearEtiquetaCapsula,
  aplicarEntradaDeclarativa,
  resolverTiempoEvento,
} from './utilesPlantilla.js';

function crearTarjetaPuntos(padre, { titulo = 'RESUMEN CLAVE', puntos = [], paleta }) {
  const altoItem = 84;
  const alto = Math.min(460, 114 + puntos.length * altoItem);
  const ancho = 580;
  const itemsHtml = puntos
    .map((txt, i) => {
      const y = 98 + i * altoItem;
      return `<g class="punto-${i}" opacity="0" transform="translate(0 18)">
        <rect x="28" y="${y}" width="${ancho - 56}" height="68" rx="16" fill="${paleta.fondoSecundario}" stroke="${paleta.borde}" stroke-width="4"/>
        <circle cx="66" cy="${y + 34}" r="19" fill="${paleta.exito}" stroke="${paleta.borde}" stroke-width="4"/>
        <path class="check-${i}" d="M56 ${y + 34} L63 ${y + 41} L76 ${y + 26}" fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="36" stroke-dashoffset="36"/>
        <text x="102" y="${y + 43}" font-family="${FUENTE}" font-size="25" font-weight="900" fill="${paleta.tinta}">${txt}</text>
      </g>`;
    })
    .join('');

  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="6" y="6" width="${ancho - 12}" height="${alto - 12}" rx="26" fill="${paleta.papel}" stroke="${paleta.borde}" stroke-width="7"/>
    <rect x="28" y="24" width="${ancho - 56}" height="52" rx="14" fill="${paleta.exito}" stroke="${paleta.borde}" stroke-width="4"/>
    <text x="${ancho / 2}" y="58" text-anchor="middle" font-size="25" font-weight="900" letter-spacing="1.2" fill="${C.tinta}">${titulo}</text>
    ${itemsHtml}
  </svg>`;

  const obj = objeto(padre, html, ancho, alto, { sombra: 8, colorSombra: paleta.borde });
  obj.actualizarPunto = (idx, qEntrada, qCheck) => {
    const g = obj.el.querySelector(`.punto-${idx}`);
    const ch = obj.el.querySelector(`.check-${idx}`);
    if (g) {
      g.setAttribute('opacity', qEntrada.toFixed(3));
      const dy = (1 - qEntrada) * 18;
      g.setAttribute('transform', `translate(0 ${dy.toFixed(1)})`);
    }
    if (ch) {
      ch.setAttribute('stroke-dashoffset', ((1 - qCheck) * 36).toFixed(1));
    }
  };
  return obj;
}

export function plantillaCierreResumen({ capas, beat, paleta, sincro }) {
  const cfg = beat.datos || {};
  const puntosCrudos = Array.isArray(cfg.puntos) && cfg.puntos.length > 0
    ? cfg.puntos.slice(0, 4)
    : ['PUNTO CLAVE 1', 'PUNTO CLAVE 2', 'PUNTO CLAVE 3'];

  const puntos = puntosCrudos.map((p, idx) => {
    const texto = typeof p === 'string' ? p : p.texto || `PUNTO ${idx + 1}`;
    const fraccionAuto = 0.14 + idx * (0.52 / Math.max(1, puntosCrudos.length));
    const tEntrada = resolverTiempoEvento(typeof p === 'object' ? p.dispararEn : { fraccion: fraccionAuto }, {
      sincro,
      duracion: sincro.duracion,
      tBomba: sincro.tBomba,
      respaldoFraccion: fraccionAuto,
    });
    return { texto, tEntrada };
  });

  const tarjeta = crearTarjetaPuntos(capas.heroe, {
    titulo: cfg.tituloTarjeta || 'GUARDA ESTOS PASOS',
    puntos: puntos.map((p) => p.texto),
    paleta,
  });

  const escudo = crearPropFabrica(
    capas.frente,
    cfg.propRemate || 'escudo',
    { color: paleta.exito, ...(cfg.propOpciones || {}) },
    paleta
  );

  const insigniaRemate = cfg.remate
    ? crearEtiquetaCapsula(capas.frente, cfg.remate, {
        fondo: paleta.exito,
        color: C.tinta,
        borde: paleta.borde,
        fs: 24,
      })
    : null;

  const tRemate = resolverTiempoEvento(cfg.dispararEn || { en: 'bomba' }, {
    sincro,
    duracion: sincro.duracion,
    tBomba: sincro.tBomba,
    respaldoFraccion: 0.72,
  });

  const anillo = crearAnillo(capas.medio, { color: paleta.exito, grosor: 6 });
  const particulas = crearParticulas(capas.frente, 12, 'chispa', {
    colores: [paleta.exito, paleta.acento, paleta.acentoSecundario],
  });

  return {
    actualizar(t) {
      aplicarEntradaDeclarativa(tarjeta, t, 0.06, {
        animacion: 'peso',
        x: 360,
        y: 550,
        escala: 1,
        ampRespirar: 3.5,
      });

      for (let i = 0; i < puntos.length; i += 1) {
        const qIn = llegadaConPeso(tramo(t, puntos[i].tEntrada, puntos[i].tEntrada + 0.34, ease.lineal), 0.1);
        const qCh = tramo(t, puntos[i].tEntrada + 0.14, puntos[i].tEntrada + 0.44, ease.out);
        tarjeta.actualizarPunto(i, Math.min(1, Math.max(0, qIn)), qCh);
      }

      // Escudo como sello de remate en la esquina inferior derecha (sin rozar bomba ni cabecera)
      const qEsc = llegadaConPeso(tramo(t, tRemate - 0.14, tRemate + 0.26, ease.lineal), 0.16);
      const opEsc = tramo(t, tRemate - 0.14, tRemate - 0.02, ease.out);
      if (opEsc > 0.002) {
        escudo.poner({
          x: 616,
          y: 740 + respirarSutil(t, 2.6, 3),
          s: 0.56 * qEsc,
          r: 8 + respirarSutil(t, 2.2, 2.2),
          op: opEsc,
        });
      } else {
        escudo.poner({ op: 0 });
      }

      if (insigniaRemate) {
        aplicarEntradaDeclarativa(insigniaRemate, t, tRemate, {
          animacion: 'escala',
          x: 360,
          y: 808,
          escala: 1,
          ampRespirar: 2.5,
        });
      }

      anillo.poner(t, tRemate, { x: 360, y: 550, r0: 70, r1: 280, dur: 0.5, col: paleta.exito });
      particulas.poner(t, tRemate, { x: 360, y: 550, rMax: 250, dur: 0.7 });
    },
  };
}
