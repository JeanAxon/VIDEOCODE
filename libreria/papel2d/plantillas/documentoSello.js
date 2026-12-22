// Plantilla 2: `documento_sello` (@libreria/papel2d/plantillas/documentoSello.js).
// Documento central con firma/progreso opcional + golpe de sello de impacto sincronizado a `dispararEn`.
import { ease, tramo, llegadaConPeso, mezcla, respirarSutil, crearAnillo, crearParticulas } from '../fx2d.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import {
  crearPropFabrica,
  crearEtiquetaCapsula,
  aplicarEntradaDeclarativa,
  resolverTiempoEvento,
} from './utilesPlantilla.js';

export function plantillaDocumentoSello({ capas, ctx, beat, paleta, sincro }) {
  const cfg = beat.datos || {};
  const docOpts = {
    titulo: cfg.tituloDocumento || 'CONTRATO',
    sub: cfg.subtituloDocumento || '',
    acento: cfg.colorDocumento || paleta.acento,
    conFirmas: Number.isFinite(Number(cfg.conFirmas)) ? Number(cfg.conFirmas) : 1,
  };
  const doc = crearPropFabrica(capas.heroe, 'documento', docOpts, paleta);
  // Agregar 3 renglones editoriales sutiles encima de la firma para evitar vacío visual
  const svgDoc = doc.el && doc.el.querySelector('svg');
  if (svgDoc && docOpts.conFirmas > 0) {
    const ns = 'http://www.w3.org/2000/svg';
    const lineas = [
      { y: 118, w: 182 },
      { y: 138, w: 150 },
      { y: 158, w: 168 },
    ];
    for (const ln of lineas) {
      const r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', '34');
      r.setAttribute('y', String(ln.y));
      r.setAttribute('width', String(ln.w));
      r.setAttribute('height', '11');
      r.setAttribute('rx', '5');
      r.setAttribute('fill', '#CBD5E1');
      svgDoc.appendChild(r);
    }
  }

  const selloCfg = typeof cfg.sello === 'object' && cfg.sello ? cfg.sello : { texto: cfg.sello || 'RECHAZADO' };
  const colorSello = selloCfg.color || paleta.alerta;
  const sello = crearPropFabrica(
    capas.frente,
    'sello',
    { texto: selloCfg.texto || 'RECHAZADO', color: colorSello, ancho: 365 },
    paleta
  );

  const pie = cfg.etiquetaPie
    ? crearEtiquetaCapsula(capas.medio, cfg.etiquetaPie, {
        fondo: paleta.tinta,
        color: '#FFFFFF',
        borde: paleta.borde,
        fs: 22,
      })
    : null;

  const anillo = crearAnillo(capas.medio, { color: colorSello, grosor: 7 });
  const particulas = crearParticulas(capas.frente, 8, 'papel', {
    colores: [colorSello, paleta.acento, paleta.papel],
  });
  const fx = crearFXPantalla(null, { ctx });

  const tSello = resolverTiempoEvento(cfg.dispararEn || selloCfg.dispararEn || { en: 'bomba' }, {
    sincro,
    duracion: sincro.duracion,
    tBomba: sincro.tBomba,
    respaldoFraccion: 0.56,
  });

  const animacion = cfg.animacion || 'peso';

  return {
    actualizar(t, { duracion }) {
      // Fase A: entrada del documento + trazado de firma progresivo
      aplicarEntradaDeclarativa(doc, t, 0.06, {
        animacion,
        x: 360,
        y: 555,
        escala: 1.32,
        rot: t > tSello ? -1.5 + respirarSutil(t, 2.8, 1.2) : respirarSutil(t, 3.0, 1.4),
        ampRespirar: 4,
      });

      if (typeof doc.ponerFirma === 'function' && docOpts.conFirmas > 0) {
        const finFirma = Math.max(0.9, tSello - 0.25);
        for (let i = 0; i < docOpts.conFirmas; i += 1) {
          const a = 0.45 + i * 0.45;
          const b = Math.max(a + 0.35, finFirma);
          doc.ponerFirma(i, tramo(t, a, b, ease.inOut));
        }
      }

      if (pie) {
        aplicarEntradaDeclarativa(pie, t, 0.35, {
          animacion: 'subir',
          x: 360,
          y: 792,
          escala: 1,
          ampRespirar: 2.5,
        });
      }

      // Fase B y C: golpe de sello + rebote + vibración sostenida
      const qS = llegadaConPeso(tramo(t, tSello - 0.18, tSello + 0.18, ease.lineal), 0.20);
      const opS = tramo(t, tSello - 0.18, tSello - 0.06, ease.out);
      if (opS > 0.002) {
        const pulso = t > tSello ? 1 + 0.05 * Math.sin((t - tSello) * 9) * Math.exp(-(t - tSello) * 1.4) : 1;
        sello.poner({
          x: 360 + (t > tSello ? Math.sin(t * 3.2) * 3.5 : 0),
          y: mezcla(380, 600, qS),
          s: mezcla(1.85, 1.04, qS) * pulso,
          r: -11 + (t > tSello ? Math.sin(t * 2.6) * 1.8 : 0),
          op: opS,
        });
      } else {
        sello.poner({ op: 0 });
      }

      anillo.poner(t, tSello, { x: 360, y: 600, r0: 65, r1: 270, dur: 0.48, col: colorSello });
      particulas.poner(t, tSello, { x: 360, y: 600, rMax: 230, dur: 0.6 });
      fx.lineasImpacto(tramo(t, tSello, tSello + 0.32, ease.out), {
        color: colorSello,
        opacidadMax: 0.38,
      });
    },
  };
}
