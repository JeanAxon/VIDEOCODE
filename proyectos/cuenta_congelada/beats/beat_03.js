// Beat 03 — «EL CONGELADOR DEL BANCO» · Acto 1 gancho.
// El congelador-caja abre la tapa y muestra el saldo congelado (billete dentro de un
// bloque de hielo, visto a través del cristal).
import { crearBeat, C, crearCongelador, crearBloqueHielo, crearCopitos, volarCopitos, crearDecorFondo, crearPegatina, etiquetaVertical } from '../utileria/hielada.js';
import { ease, tramo, mezcla } from '@libreria/papel2d/index.js';

export const beat03 = crearBeat(3, {
  construir(esc) {
    const { fondo, medio, heroe, frente } = esc.capas;
    crearDecorFondo(fondo);
    const copitos = crearCopitos(fondo);
    // El bloque se crea ANTES que el congelador para quedar por debajo del cristal.
    const bloque = crearBloqueHielo(heroe, { w: 300, h: 250, conBillete: true });
    const cong = crearCongelador(medio, heroe, { temp: '-18°' });
    const etq = crearPegatina(frente, { fs: 34, relleno: '5px 18px 6px', radio: 14, borde: 5 });
    return { copitos, bloque, cong, etq };
  },
  render(o, t, { sfx, tBomba }) {
    const tVent = sfx('aire_ventilacion', 2.6);
    volarCopitos(o.copitos, t);
    // Congelador (459×385 a escala .82 → y 450..835; tapa abre a 0.55 para no chocar con bomba/titular)
    o.cong.poner({ x: 392, y: 642, s: 0.82, r: -1 });
    o.cong.abrirTapa(tramo(t, tVent - 0.1, tVent + 0.5, ease.out) * 0.55);
    // El bloque aparece dentro de la cavidad (tras el vidrio)
    const qB = tramo(t, tVent + 0.15, tVent + 0.85, ease.back);
    o.bloque.poner({ x: 392, y: 670, s: mezcla(0.52, 0.78, qB), r: mezcla(-8, 2, qB), op: qB > 0.01 ? 1 : 0 });
    etiquetaVertical(o.etq, { texto: 'EL MÁS ESTRICTO', fondo: '#FFFFFF', x: 84, y: 642, op: tramo(t, tBomba, tBomba + 0.3, ease.back) });
  },
  camara: (t, { sfx, tBomba }) => {
    const tVent = sfx('aire_ventilacion', 2.6);
    return { zoom: [1.0, 1.06], rot: [0.4, -0.7], punch: [{ t: tBomba, amp: 0.07 }], closeup: { tIni: tVent + 0.3, orig: [360, 640], zoom: 1.12, vuelta: true } };
  },
});
