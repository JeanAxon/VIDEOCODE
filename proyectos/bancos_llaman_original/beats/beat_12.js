// Beat 12 — «TÚ LO AUTORIZASTE» · Acto 4 · Plantilla F (Botón ACEPTAR + dedo + chips + aliados).
import {
  armarBeat, C, poblarFondoPapel, crearAnillo,
  ease, tramo, mezcla, lim,
} from '../utileria/casa.js';
import {
  crearBotonAceptar, crearNodo, crearBocadilloNota,
} from '../utileria/componentesBanco.js';

export const beat12 = armarBeat(12, {
  fxImpacto: false,
  sacudidaFuerte: false,
  camara(t, { tBomba }) {
    return {
      punch: [{ t: tBomba, amp: 0.08 }],
    };
  },
  construir({ capas }) {
    const fondo = poblarFondoPapel(capas, { semilla: 12, acento: C.oro });
    const boton = crearBotonAceptar(capas.heroe);
    const red = crearNodo(capas.medio, { titulo: 'REDES', color: C.violeta, icono: 'red' });
    const nota = crearBocadilloNota(capas.frente, { texto: 'AUTORIZADO', fondo: C.oro, color: C.tinta, ancho: 220 });
    const anillo = crearAnillo(capas.frente, { color: C.oro, grosor: 9 });
    return { fondo, boton, red, nota, anillo };
  },
  render(o, t, { palabra, tBomba }) {
    o.fondo.actualizar(t);
    const tCuenta = palabra('cuenta', 0, 0.78);
    const tServ = palabra('servicio', 0, 1.84);
    const tTerm = palabra('terminos', 0, 2.94);

    o.boton.activarChip(0, t >= tCuenta);
    o.boton.activarChip(1, t >= tServ);
    o.boton.activarChip(2, t >= tTerm);

    const qToque = tramo(t, tBomba - 0.08, tBomba + 0.90, ease.out);
    o.boton.tocar(qToque);
    o.boton.poner({
      x: 360 + Math.sin(t * 2.0) * 3,
      y: 546 + Math.cos(t * 2.2) * 4,
      s: 0.96,
      op: 1,
    });

    o.red.encender(qToque);
    o.red.poner({
      x: 158,
      y: 774 + Math.sin(t * 2.3) * 3,
      s: 0.72 * lim(0.3 + 0.7 * qToque),
      op: lim(qToque * 1.2),
    });

    o.nota.poner({
      x: 520,
      y: 774 + Math.cos(t * 2.3) * 3,
      s: 0.86 * lim(0.3 + 0.7 * qToque),
      op: lim(qToque * 1.2),
    });

    o.anillo.poner(t, tBomba, { x: 360, y: 565, r0: 60, r1: 270, dur: 0.44, col: C.oro });
  },
});
