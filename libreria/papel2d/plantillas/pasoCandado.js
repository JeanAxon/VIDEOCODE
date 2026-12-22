// Plantilla 6: `paso_candado` (@libreria/papel2d/plantillas/pasoCandado.js).
// Barra superior de ranuras (pasoActual/totalPasos), prop temático + candado articulado + etiqueta de estado.
import { C, FUENTE, objeto } from '../papel2d.js';
import { ease, tramo, llegadaConPeso, respirarSutil, crearAnillo, crearParticulas } from '../fx2d.js';
import {
  crearPropFabrica,
  crearEtiquetaCapsula,
  aplicarEntradaDeclarativa,
  resolverTiempoEvento,
} from './utilesPlantilla.js';

function crearBarraRanuras(padre, { pasoActual = 1, totalPasos = 4, paleta }) {
  const total = Math.max(1, Math.min(6, Number(totalPasos) || 4));
  const actual = Math.max(1, Math.min(total, Number(pasoActual) || 1));
  const ancho = 540;
  const alto = 56;
  const sep = 12;
  const wRanura = Math.floor((ancho - 24 - sep * (total - 1)) / total);
  const ranuras = Array.from({ length: total }, (_, i) => {
    const x = 12 + i * (wRanura + sep);
    const activa = i + 1 < actual;
    const actualSlot = i + 1 === actual;
    const fill = activa ? paleta.exito : actualSlot ? paleta.acento : paleta.fondoSecundario;
    return `<rect class="ranura-${i}" x="${x}" y="12" width="${wRanura}" height="32" rx="10" fill="${fill}" stroke="${paleta.borde}" stroke-width="4"/>`;
  }).join('');

  const html = `<svg width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}" style="display:block;overflow:visible;font-family:${FUENTE}">
    <rect x="2" y="2" width="${ancho - 4}" height="${alto - 4}" rx="16" fill="${paleta.papel}" stroke="${paleta.borde}" stroke-width="5"/>
    ${ranuras}
  </svg>`;
  const obj = objeto(padre, html, ancho, alto, { sombra: 6, colorSombra: paleta.borde });
  obj.activarPasoActual = (completado) => {
    const el = obj.el.querySelector(`.ranura-${actual - 1}`);
    if (el) el.setAttribute('fill', completado ? paleta.exito : paleta.acento);
  };
  return obj;
}

export function plantillaPasoCandado({ capas, beat, paleta, sincro }) {
  const cfg = beat.datos || {};
  const pasoActual = Number(cfg.pasoActual) || 1;
  const totalPasos = Math.max(pasoActual, Number(cfg.totalPasos) || 4);
  const accionCfg = typeof cfg.accion === 'object' && cfg.accion ? cfg.accion : { tipo: cfg.accion || 'cerrar' };
  const accionTipo = accionCfg.tipo === 'abrir' ? 'abrir' : 'cerrar';

  const barra = crearBarraRanuras(capas.frente, { pasoActual, totalPasos, paleta });
  const prop = crearPropFabrica(capas.heroe, cfg.prop || 'smartphone', cfg.propOpciones || {}, paleta);
  const candado = crearPropFabrica(
    capas.frente,
    'candado_articulado',
    { color: accionTipo === 'cerrar' ? paleta.alerta : paleta.exito },
    paleta
  );

  const etAntes = cfg.etiquetaAntes
    ? crearEtiquetaCapsula(capas.frente, cfg.etiquetaAntes, {
        fondo: paleta.tinta,
        color: '#FFFFFF',
        borde: paleta.borde,
        fs: 23,
      })
    : null;
  const etDespues = cfg.etiquetaDespues
    ? crearEtiquetaCapsula(capas.frente, cfg.etiquetaDespues, {
        fondo: accionTipo === 'cerrar' ? paleta.exito : paleta.acento,
        color: C.tinta,
        borde: paleta.borde,
        fs: 24,
      })
    : null;

  const tAccion = resolverTiempoEvento(cfg.dispararEn || accionCfg.dispararEn || { en: 'bomba' }, {
    sincro,
    duracion: sincro.duracion,
    tBomba: sincro.tBomba,
    respaldoFraccion: 0.56,
  });

  const anillo = crearAnillo(capas.medio, { color: paleta.exito, grosor: 7 });
  const particulas = crearParticulas(capas.frente, 10, 'chispa', {
    colores: [paleta.exito, paleta.acento, paleta.borde],
  });

  return {
    actualizar(t) {
      aplicarEntradaDeclarativa(barra, t, 0.05, {
        animacion: 'subir',
        x: 360,
        y: 412,
        escala: 1,
        respirar: false,
      });

      aplicarEntradaDeclarativa(prop, t, 0.1, {
        animacion: cfg.animacion || 'peso',
        x: 300,
        y: 615,
        escala: 0.84,
        rot: respirarSutil(t, 2.8, 1.5),
        ampRespirar: 4,
      });

      const qAcc = tramo(t, tAccion - 0.12, tAccion + 0.24, ease.inOut);
      const qCerrado = accionTipo === 'cerrar' ? qAcc : 1 - qAcc;
      const colorCandado = qCerrado >= 0.5 ? paleta.exito : paleta.alerta;
      candado.ponerCierre(qCerrado, colorCandado);

      const rebote =
        t >= tAccion
          ? 1 + 0.09 * Math.sin((t - tAccion) * 14) * Math.exp(-(t - tAccion) * 4)
          : 1;
      aplicarEntradaDeclarativa(candado, t, 0.22, {
        animacion: 'escala',
        x: 472,
        y: 642,
        escala: 0.70 * rebote,
        rot: (t >= tAccion ? 0 : -8) + respirarSutil(t, 2.4, 1.8),
        ampRespirar: 3.5,
      });

      barra.activarPasoActual(t >= tAccion);

      if (etAntes && etDespues) {
        const yaCambio = t >= tAccion;
        if (!yaCambio) {
          aplicarEntradaDeclarativa(etAntes, t, 0.3, { animacion: 'subir', x: 360, y: 816, escala: 1, ampRespirar: 2 });
          etDespues.poner({ op: 0 });
        } else {
          etAntes.poner({ op: 0 });
          const qD = llegadaConPeso(tramo(t, tAccion, tAccion + 0.28, ease.lineal), 0.15);
          etDespues.poner({ x: 360, y: 816 + respirarSutil(t, 2.5, 2.5), s: 0.8 + 0.2 * qD, op: 1 });
        }
      } else if (etAntes) {
        aplicarEntradaDeclarativa(etAntes, t, 0.3, { animacion: 'subir', x: 360, y: 816, escala: 1, ampRespirar: 2 });
      } else if (etDespues) {
        aplicarEntradaDeclarativa(etDespues, t, tAccion, { animacion: 'escala', x: 360, y: 816, escala: 1, ampRespirar: 2 });
      }

      anillo.poner(t, tAccion, { x: 472, y: 615, r0: 45, r1: 220, dur: 0.45, col: paleta.exito });
      particulas.poner(t, tAccion, { x: 472, y: 615, rMax: 190, dur: 0.6 });
    },
  };
}
