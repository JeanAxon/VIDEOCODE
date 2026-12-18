// Beat 10 — «CUENTAS CONJUNTAS» · Acto 3: Cuenta conjunta vs usuario autorizado.
import { crearBeat, C, crearDecorFondo, crearTarjetaHerencia, crearPegatina } from '../utileria/buzon.js';
import { crearAnillo, ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat10 = crearBeat(10, {
  construir(esc) {
    const { fondo, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const tar = crearTarjetaHerencia(heroe, {
      tituloIzq: 'USUARIO AUTORIZADO',
      valorIzq: 'NO PAGA',
      tituloDer: 'CUENTA CONJUNTA',
      valorDer: 'SÍ PAGA',
      pie: 'DIFERENCIA CLAVE EN TARJETAS',
    });
    const anillo = crearAnillo(heroe, { color: C.rojoAlerta, grosor: 6 });
    const p1 = crearPegatina(frente, { fs: 24, relleno: '6px 14px', radio: 12, borde: 4 });
    return { tar, anillo, p1 };
  },
  render(o, t, { sfx, tBomba }) {
    const tSello = sfx('sello_llenado', tBomba + 1.1);
    const qIn = tramo(t, 0.08, 0.48, ease.back);
    o.tar.poner({ x: 360, y: 600, s: 0.95 * mezcla(0.84, 1, qIn), r: mezcla(2.5, -1, qIn) });
    const qVerde = tramo(t, tSello - 0.1, tSello + 0.3, ease.out);
    o.tar.progresoBarra(mezcla(0.5, 1.0, qVerde), qVerde > 0.5 ? 'AUTORIZADO ≠ COTITULAR' : 'REVISA EL TIPO DE CUENTA', qVerde > 0.5 ? C.verdeSolucion : C.rojoAlerta);
    o.anillo.poner(t, tBomba, { x: 360, y: 580, r0: 60, r1: 230, dur: 10 / 30, col: C.rojoAlerta });
    o.p1.poner({ texto: 'EN GENERAL: SOLO EL COTITULAR RESPONDE', fondo: C.azulNoche, color: '#fff', x: 360, y: 822, op: tramo(t, tSello, tSello + 0.4, ease.back) });
  },
  camara: (t, { tBomba }) => ({ zoom: [1.0, 1.05], rot: [-0.35, 0.35], punch: [{ t: tBomba, amp: 0.06 }] }),
});
