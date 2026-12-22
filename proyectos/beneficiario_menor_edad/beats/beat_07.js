// Beat ★ estrella 07 (`custom`): cascada de gastos mensuales mientras el fondo está bloqueado.
import { componerBeatPapel2D } from '@libreria/papel2d/index.js';
import { crearCascada } from '@libreria/papel2d/graficos2d.js';
import { crearFXPantalla } from '@libreria/fxPantalla.js';
import { tramo } from '@libreria/papel2d/fx2d.js';
import { crearSincronizadorAnclas } from '@libreria/ritmo.js';
import { ANCLAS } from '../utileria/anclasPalabras.js';

const S = crearSincronizadorAnclas(ANCLAS, 7);

export const beat07 = componerBeatPapel2D({
  numero: 7,
  id: 'beat_07',
  anclas: ANCLAS,
  fondo: '#FBF6EE',
  titular: {
    texto: 'GASTOS NO ESPERAN',
    palabraAcento: 'ESPERAN',
    colorAcento: '#C2410C',
  },
  bomba: {
    texto: 'CADA MES',
    fondo: '#EA580C',
    color: '#FFFFFF',
  },
  construir({ capas }) {
    const cascada = crearCascada(capas.heroe, {
      tipo: 'cascada',
      titulo: 'SALDO BLOQUEADO VS GASTOS',
      formato: 'dinero',
      ancho: 600,
      alto: 396,
      datos: [
        { etiqueta: 'Fondo', valor: 10000 },
        { etiqueta: '-Trámite', valor: -2400 },
        { etiqueta: '-Escuela', valor: -3100 },
        { etiqueta: '-Hogar', valor: -2900 },
        { etiqueta: 'Disponible', valor: 1600, esTotal: true },
      ],
    });
    cascada.poner({ x: 360, y: 572, s: 1, op: 1 });

    // Anillo sutil en medio para vida continua en Fase C
    const lineaBase = document.createElement('div');
    lineaBase.style.cssText =
      'position:absolute;left:64px;top:826px;width:592px;height:6px;border-radius:3px;background:#1C1917;opacity:0.14;';
    capas.medio.appendChild(lineaBase);

    const barraPulso = document.createElement('div');
    barraPulso.style.cssText =
      'position:absolute;left:64px;top:826px;width:0px;height:6px;border-radius:3px;background:#C2410C;opacity:0.85;';
    capas.frente.appendChild(barraPulso);

    return { cascada, barraPulso, fx: null };
  },
  render(o, t, ctx) {
    const dur = ctx?.duracion || 7.93;
    const _pGastos = S.palabra('gastos');
    const _pEscuela = S.palabra('escuela');
    const tGastos = _pGastos.encontrada ? _pGastos.t0 : 4.48;
    const tEscuela = _pEscuela.encontrada ? _pEscuela.t0 : 5.02;

    if (!o.fx && ctx?.escena?.ctx) {
      o.fx = crearFXPantalla(null, { ctx: ctx.escena.ctx });
    }

    // Fase A: entrada escalonada de barras
    const pEntrada = tramo(t, 0.08, Math.max(2.6, tGastos));
    // Foco secuencial: Fondo -> -Trámite -> -Escuela -> -Hogar -> Disponible
    let foco = -1;
    if (t >= 1.9 && t < 3.1) foco = 1;
    else if (t >= 3.1 && t < tEscuela) foco = 2;
    else if (t >= tEscuela && t < tEscuela + 1.1) foco = 3;
    else if (t >= tEscuela + 1.1) foco = 4;

    o.cascada.actualizar(pEntrada, { foco, tSeg: t });

    // Fase B/C: respiración sutil continua + barra de urgencia hasta el final
    const respirar = 1 + Math.sin(t * 2.8) * 0.012;
    o.cascada.poner({ x: 360, y: 572 + Math.sin(t * 1.9) * 3.5, s: respirar, op: 1 });
    const progresoTotal = tramo(t, 0.1, dur - 0.1);
    o.barraPulso.style.width = `${Math.round(592 * progresoTotal)}px`;

    // FX de pantalla: viñeta + desaturación sutil en la alerta
    if (o.fx) {
      const pAlerta = tramo(t, tGastos - 0.25, tGastos + 0.6);
      o.fx.vigneta(0.18 * pAlerta, { color: '#7C2D12' });
      o.fx.desaturarCanvas(0.14 * pAlerta);
    }
  },
});
