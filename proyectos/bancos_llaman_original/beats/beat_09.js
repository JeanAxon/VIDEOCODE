// Beat 09 — «LOS DATOS VIAJAN» · Acto 3 · Plantilla D (Nube BURÓ al centro + 4 entidades conectadas).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearNodo, crearBocadilloNota,
} from '../utileria/componentesBanco.js';

export const beat09 = armarBeat(9, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { palabra, tBomba }) {
    const tSeg = palabra('aseguradoras', 0, 2.98);
    return {
      punch: [
        { t: tSeg, amp: 0.045 },
        { t: tBomba, amp: 0.075 },
      ],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 9, acento: C.azul });
    const buro = crearNodo(capas.heroe, { titulo: 'BURÓ CRÉDITO', color: C.azul, icono: 'nube' });
    const nBan = crearNodo(capas.heroe, { titulo: 'BANCOS', color: C.verde, icono: 'banco' });
    const nSeg = crearNodo(capas.heroe, { titulo: 'SEGUROS', color: C.ambar, icono: 'banco' });
    const nFin = crearNodo(capas.heroe, { titulo: 'FINANCIERA', color: C.violeta, icono: 'red' });
    const nCen = crearNodo(capas.medio, { titulo: 'CENTRALES', color: C.rojo, icono: 'red' });
    const nota = crearBocadilloNota(capas.frente, { texto: 'DATOS EN RED', fondo: C.azul, ancho: 230 });
    const anillo = crearAnillo(capas.frente, { color: C.azul, grosor: 9 });
    return { fondo, buro, nBan, nSeg, nFin, nCen, nota, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tBan = palabra('bancos', 0, 2.16);
    const tSeg = palabra('aseguradoras', 0, 2.98);
    const tEnt = palabra('entidades', 0, 3.92);
    const tCen = palabra('centrales', 0, 8.58);

    const qBan = tramo(t, tBan - 0.12, tBan + 0.35, ease.back);
    const qSeg = tramo(t, tSeg - 0.12, tSeg + 0.35, ease.back);
    const qEnt = tramo(t, tEnt - 0.12, tEnt + 0.35, ease.back);
    const qBur = tramo(t, tBomba - 0.12, tBomba + 0.35, ease.back);
    const qCen = tramo(t, tCen - 0.12, tCen + 0.35, ease.back);

    const latido = 1 + 0.04 * Math.sin(t * (t >= tBomba ? 7.5 : 3.2));
    o.buro.encender(qBur);
    o.buro.poner({ x: 360, y: 580, s: 1.12 * latido, op: 1 });

    // 4 nodos periféricos entrando en su palabra
    const osc = Math.sin(t * 2.4) * 5;
    o.nBan.encender(qBan);
    o.nBan.poner({ x: 155, y: 454 + osc, s: 0.86 * lim(0.35 + 0.65 * qBan), op: lim(0.5 + 0.5 * qBan) });

    o.nSeg.encender(qSeg);
    o.nSeg.poner({ x: 565, y: 454 - osc, s: 0.86 * lim(0.25 + 0.75 * qSeg), op: lim(qSeg * 1.25) });

    o.nFin.encender(qEnt);
    o.nFin.poner({ x: 155, y: 712 - osc, s: 0.86 * lim(0.25 + 0.75 * qEnt), op: lim(qEnt * 1.25) });

    o.nCen.encender(qCen);
    o.nCen.poner({ x: 565, y: 712 + osc, s: 0.86 * lim(0.25 + 0.75 * qCen), op: lim(qCen * 1.25) });

    o.nota.poner({
      x: 360 + Math.sin(t * 2.0) * 6,
      y: 794,
      s: 0.88,
      op: lim(0.6 + 0.4 * qBur),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 560, r0: 70, r1: 280, dur: 0.48, col: C.azul });
  },
});
